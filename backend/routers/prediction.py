"""
prediction.py  –  /predict-rust router
-----------------------------------------
Accepts environmental parameters as JSON and returns a predicted rust
growth rate (μm/year) plus a normalised risk index using the trained ML models.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from utils.ml_predictor import predict_rust_growth

router = APIRouter(prefix="", tags=["ML Prediction"])


class PredictionRequest(BaseModel):
    humidity: float = Field(..., ge=0, le=100, description="Relative humidity in % (0–100)")
    temperature: float = Field(..., description="Ambient temperature in °C")
    exposure_years: float = Field(..., ge=0, description="Exposure / service years (Exposure_years)")
    so2: float = Field(..., ge=0, description="Annual average SO₂ concentration in μg/m³")
    precipitation: float = Field(..., ge=0, description="Annual precipitation in mm/year")


class FactorDetail(BaseModel):
    factor: str
    value: str
    impact: str   # "Low" | "Moderate" | "High"
    detail: str


class ExplanationModel(BaseModel):
    summary: str
    risk_label: str
    risk_color: str
    interpretation: str
    dominant_factors: list[FactorDetail]
    recommendation: str


class PredictionResponse(BaseModel):
    predicted_rust_growth: float    # μm/year
    risk_index: float               # 0–100 normalised risk score
    explanation: ExplanationModel   # rich human-readable breakdown


@router.post("/predict-rust", response_model=PredictionResponse)
async def predict_rust_endpoint(body: PredictionRequest):
    """
    POST /predict-rust

    Supply environmental conditions and receive:
    - predicted_rust_growth : corrosion rate in μm/year (inverse-log-transformed)
    - risk_index            : normalised 0–100 risk score
    """
    try:
        result = predict_rust_growth(
            humidity=body.humidity,
            temperature=body.temperature,
            exposure_years=body.exposure_years,
            so2=body.so2,
            precipitation=body.precipitation,
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(exc)}")

    return PredictionResponse(**result)
