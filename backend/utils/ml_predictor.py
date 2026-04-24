"""
ml_predictor.py
---------------
Loads the pre-trained ML models (from code.ipynb) and performs
environmental corrosion / rust growth prediction.

The models were trained on a steel corrosion dataset with the following features:
  Temperature_C, Rel_Humidity_percent, Time_of_Wetness, Precipitation_mm,
  SO2_ugm3, Chloride_mgm2day, C_percent, Si_percent, Mn_percent, P_percent,
  S_percent, Cu_percent, Ni_percent, Cr_percent, Exposure_years, Corrosivity_Ratio

The target is Corrosion_Rate_um_year (log-transformed during training).
"""

import os
import numpy as np
import joblib

# ── Absolute path to the models directory ─────────────────────────────────────
MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")

# ── Load saved artifacts once at module import ────────────────────────────────
# This avoids re-loading from disk on every API request.
_scaler = None
_lr_model = None
_rf_model = None
_gb_model = None
_feature_names = None


def _load_models():
    """Lazily load all joblib artifacts when first needed."""
    global _scaler, _lr_model, _rf_model, _gb_model, _feature_names

    if _lr_model is not None:
        return  # already loaded

    scaler_path = os.path.join(MODELS_DIR, "scaler.joblib")
    lr_path = os.path.join(MODELS_DIR, "linear_regression.joblib")
    rf_path = os.path.join(MODELS_DIR, "random_forest.joblib")
    gb_path = os.path.join(MODELS_DIR, "gradient_boosting.joblib")
    feat_path = os.path.join(MODELS_DIR, "feature_names.joblib")

    missing = [
        p for p in [scaler_path, lr_path, rf_path, gb_path, feat_path]
        if not os.path.exists(p)
    ]
    if missing:
        raise FileNotFoundError(
            f"Model file(s) not found: {missing}. "
            "Please copy the .joblib files into backend/models/."
        )

    _scaler = joblib.load(scaler_path)
    _lr_model = joblib.load(lr_path)
    _rf_model = joblib.load(rf_path)
    _gb_model = joblib.load(gb_path)
    _feature_names = joblib.load(feat_path)


def predict_rust_growth(
    humidity: float,
    temperature: float,
    exposure_years: float,
    so2: float,
    precipitation: float,
    model_type: str = "gradient_boosting",
) -> dict:
    """
    Predict environmental rust / corrosion growth rate.

    The user supplies simplified environmental inputs from the frontend form.
    We map these to the full 16-feature vector expected by the trained model:

      humidity          → Rel_Humidity_percent (0–100 %)
      temperature       → Temperature_C
      exposure_years    → Exposure_years
    so2               → SO2_ugm3 (direct)
    precipitation     → Precipitation_mm (direct)

    Default / average values are used for steel composition features
    (Cu, Ni, Cr, etc.) because the frontend only collects environmental params.

    The Corrosivity_Ratio engineered feature is recalculated inline.

    Parameters
    ----------
    humidity           : Relative humidity in % (0–100)
    temperature        : Ambient temperature in °C
    exposure_years     : Bridge age / exposure time in years
    so2                : Annual average SO₂ concentration (μg/m³)
    precipitation      : Annual precipitation (mm/year)
    model_type         : One of 'linear', 'random_forest', 'gradient_boosting'

    Returns
    -------
    dict
        {
            predicted_rust_growth: float   (μm/year, original scale),
            risk_index: float              (0–100 normalised risk score)
        }
    """
    _load_models()

    # ── Map simplified inputs to full feature vector ──────────────────────────
    # Steel composition: use typical weathering steel averages
    Cu = 0.26
    Ni = 0.25
    Cr = 0.42
    C  = 0.17
    Si = 0.38
    Mn = 0.90
    P  = 0.046
    S  = 0.025

    # Environmental feature mapping
    so2_ugm3 = max(0.0, float(so2))
    precipitation = max(0.0, float(precipitation))

    # Chloride is not directly collected in the simplified UI;
    # estimate it from wetness/rainfall as a conservative proxy.
    chloride = min(400.0, max(10.0, (humidity * 1.8) + (precipitation * 0.05)))

    time_of_wetness = min(1.0, humidity / 100.0 * 0.7)  # fraction 0–1

    # Corrosivity ratio (engineered feature from training)
    corrosivity_ratio = (chloride + so2_ugm3) / (Cu + Ni + Cr + 0.01)

    # Full ordered feature vector (must match features_selected in code.ipynb)
    feature_values = [
        temperature,        # Temperature_C
        humidity,           # Rel_Humidity_percent
        time_of_wetness,    # Time_of_Wetness
        precipitation,      # Precipitation_mm
        so2_ugm3,           # SO2_ugm3
        chloride,           # Chloride_mgm2day
        C,                  # C_percent
        Si,                 # Si_percent
        Mn,                 # Mn_percent
        P,                  # P_percent
        S,                  # S_percent
        Cu,                 # Cu_percent
        Ni,                 # Ni_percent
        Cr,                 # Cr_percent
        exposure_years,     # Exposure_years
        corrosivity_ratio,  # Corrosivity_Ratio
    ]

    X = np.array([feature_values])

    # ── Always use Gradient Boosting (best model for this dataset) ───────────
    log_pred = _gb_model.predict(X)[0]

    # Inverse log-transform (target was log1p-transformed during training)
    predicted_rate = float(np.expm1(log_pred))
    predicted_rate = max(0.0, predicted_rate)  # clamp negatives

    # ── Compute Risk Index (0–100) ────────────────────────────────────────────
    # Normalise against a known "extreme" corrosion threshold (2000 μm/year ≈ 2 mm/yr)
    MAX_CORROSION = 2000.0
    risk_index = min(100.0, (predicted_rate / MAX_CORROSION) * 100)

    # ── Generate human-readable explanation ──────────────────────────────────
    explanation = _build_explanation(
        predicted_rate=predicted_rate,
        risk_index=risk_index,
        temperature=temperature,
        humidity=humidity,
        age=exposure_years,
        precipitation=precipitation,
        so2_ugm3=so2_ugm3,
        chloride=chloride,
    )

    return {
        "predicted_rust_growth": round(predicted_rate, 2),
        "risk_index": round(risk_index, 2),
        "explanation": explanation,
    }


def _build_explanation(
    predicted_rate, risk_index, temperature, humidity, age,
    precipitation, so2_ugm3, chloride
) -> dict:
    """
    Build a structured explanation of what drives the predicted corrosion rate.
    Returns a dict with:
      - summary         : one-sentence plain-English summary
      - risk_label      : 'Low' | 'Moderate' | 'High' | 'Critical'
      - risk_color      : CSS colour token for the frontend badge
      - interpretation  : 2–3 sentence interpretation
      - dominant_factors: list of { factor, value, impact, detail }
      - recommendation  : maintenance advice
    """

    # Risk label
    if risk_index < 20:
        risk_label, risk_color = "Low",      "green"
    elif risk_index < 45:
        risk_label, risk_color = "Moderate", "amber"
    elif risk_index < 70:
        risk_label, risk_color = "High",     "orange"
    else:
        risk_label, risk_color = "Critical", "red"

    # Classify each factor contribution
    factors = []

    if humidity >= 80:
        factors.append({
            "factor": "High Relative Humidity",
            "value": f"{humidity:.0f}%",
            "impact": "High",
            "detail": "Humidity above 80% sustains electrolytic films on steel surfaces, accelerating electrochemical corrosion."
        })
    elif humidity >= 60:
        factors.append({
            "factor": "Moderate Relative Humidity",
            "value": f"{humidity:.0f}%",
            "impact": "Moderate",
            "detail": "Humidity between 60–80% provides intermittent moisture, driving gradual corrosion."
        })
    else:
        factors.append({
            "factor": "Low Relative Humidity",
            "value": f"{humidity:.0f}%",
            "impact": "Low",
            "detail": "Humidity below 60% limits electrolyte availability, slowing corrosion significantly."
        })

    if temperature >= 35:
        factors.append({
            "factor": "High Temperature",
            "value": f"{temperature:.1f}°C",
            "impact": "High",
            "detail": "Elevated temperatures increase the kinetics of oxidation reactions, doubling corrosion rate roughly every 10°C."
        })
    elif temperature >= 20:
        factors.append({
            "factor": "Moderate Temperature",
            "value": f"{temperature:.1f}°C",
            "impact": "Moderate",
            "detail": "Temperatures in the 20–35°C range accelerate corrosion moderately compared to cold climates."
        })
    else:
        factors.append({
            "factor": "Low Temperature",
            "value": f"{temperature:.1f}°C",
            "impact": "Low",
            "detail": "Cooler temperatures slow electrochemical reactions, reducing the corrosion rate."
        })

    if age >= 40:
        factors.append({
            "factor": "Aged Structure",
            "value": f"{age:.0f} years",
            "impact": "High",
            "detail": "Bridges older than 40 years typically have degraded protective coatings, leaving bare steel exposed to the environment."
        })
    elif age >= 20:
        factors.append({
            "factor": "Mature Structure",
            "value": f"{age:.0f} years",
            "impact": "Moderate",
            "detail": "After 20 years of exposure, paint and coating systems often show partial failure, increasing corrosion risk."
        })
    else:
        factors.append({
            "factor": "Relatively New Structure",
            "value": f"{age:.0f} years",
            "impact": "Low",
            "detail": "A younger bridge is likely to still have intact protective coatings, limiting corrosion initiation."
        })

    if chloride >= 200:
        factors.append({
            "factor": "Very High Chloride Deposition",
            "value": f"{chloride:.0f} mg/m²/day",
            "impact": "High",
            "detail": "Marine proximity causes intense chloride deposition. Chloride ions break down the passive oxide layer on steel, triggering pitting corrosion."
        })
    elif chloride >= 80:
        factors.append({
            "factor": "Moderate Chloride Deposition",
            "value": f"{chloride:.0f} mg/m²/day",
            "impact": "Moderate",
            "detail": "Moderate chloride levels from sea spray or de-icing salts contribute to localised pitting."
        })
    else:
        factors.append({
            "factor": "Low Chloride Deposition",
            "value": f"{chloride:.0f} mg/m²/day",
            "impact": "Low",
            "detail": "Minimal chloride exposure; not a primary driver of corrosion in this case."
        })

    if so2_ugm3 >= 30:
        factors.append({
            "factor": "High SO₂ / Industrial Pollution",
            "value": f"{so2_ugm3:.1f} μg/m³",
            "impact": "High",
            "detail": "High SO₂ leads to the formation of sulphuric acid on wet steel surfaces, causing rapid uniform corrosion."
        })
    elif so2_ugm3 >= 10:
        factors.append({
            "factor": "Moderate Air Pollution (SO₂)",
            "value": f"{so2_ugm3:.1f} μg/m³",
            "impact": "Moderate",
            "detail": "Moderate industrial pollution contributes to acidic rainfall and surface contamination."
        })
    else:
        factors.append({
            "factor": "Clean Air (Low SO₂)",
            "value": f"{so2_ugm3:.1f} μg/m³",
            "impact": "Low",
            "detail": "Low pollution levels; acid attack is not a significant concern."
        })

    if precipitation >= 1200:
        factors.append({
            "factor": "High Precipitation",
            "value": f"{precipitation:.0f} mm/year",
            "impact": "High",
            "detail": "Heavy rainfall increases wash-off cycles and wet-dry exposure, accelerating corrosion progression."
        })
    elif precipitation >= 600:
        factors.append({
            "factor": "Moderate Precipitation",
            "value": f"{precipitation:.0f} mm/year",
            "impact": "Moderate",
            "detail": "Moderate rainfall contributes to periodic wetness and sustained corrosion activity over time."
        })
    else:
        factors.append({
            "factor": "Low Precipitation",
            "value": f"{precipitation:.0f} mm/year",
            "impact": "Low",
            "detail": "Lower rainfall generally means shorter wetness duration and reduced corrosion acceleration."
        })

    # Recommendation
    if risk_label == "Low":
        recommendation = (
            "Routine annual visual inspection is sufficient. "
            "Ensure drainage systems are clear and repaint any minor coating damage promptly."
        )
    elif risk_label == "Moderate":
        recommendation = (
            "Schedule a detailed inspection within 12 months. "
            "Apply spot-repair coatings in areas of coating damage. "
            "Consider cathodic protection for submerged or splash-zone elements."
        )
    elif risk_label == "High":
        recommendation = (
            "Initiate immediate detailed inspection and non-destructive testing (NDT). "
            "Full re-coating of exposed surfaces is recommended within 6 months. "
            "Evaluate load-bearing capacity to account for section loss from corrosion."
        )
    else:
        recommendation = (
            "URGENT: Commission an emergency structural assessment. "
            "The predicted corrosion rate exceeds critical thresholds — section loss may compromise structural integrity. "
            "Consider temporary load restrictions and expedite remediation works."
        )

    # Summary sentence
    summary = (
        f"The Gradient Boosting model predicts a corrosion rate of "
        f"{predicted_rate:.2f} μm/year — classified as {risk_label} risk "
        f"(Risk Index: {risk_index:.1f}/100)."
    )

    # Interpretation paragraph
    interpretation = (
        f"At {predicted_rate:.2f} μm/year, the steel section would lose approximately "
        f"{predicted_rate / 1000:.3f} mm of thickness per year. "
        f"Over the {age:.0f}-year exposure period, the total estimated section loss is "
        f"{predicted_rate * age / 1000:.2f} mm. "
        f"The primary drivers are {'humidity and chloride exposure' if humidity > 70 and chloride > 100 else 'temperature and pollution' if temperature > 30 and so2_ugm3 > 20 else 'the combined environmental conditions'}."
    )

    return {
        "summary": summary,
        "risk_label": risk_label,
        "risk_color": risk_color,
        "interpretation": interpretation,
        "dominant_factors": factors,
        "recommendation": recommendation,
    }
