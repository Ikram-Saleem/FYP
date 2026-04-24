const sections = [
  {
    id: 'problem',
    icon: '🏗️',
    title: '1. Problem Statement',
    content: `Steel bridges are critical infrastructure assets exposed to harsh environmental conditions — 
humidity, temperature extremes, marine air, and industrial pollution. Corrosion (rust) is the leading 
cause of structural degradation in steel bridges, reducing their load-bearing capacity and service life.

Manual inspection is expensive, infrequent, and subjective. This project proposes an AI-assisted 
pipeline that (a) detects rust from photographic imagery using computer-vision, and (b) predicts 
future rust growth from environmental parameters using trained machine-learning models.`,
  },
  {
    id: 'dataset',
    icon: '📦',
    title: '2. Dataset Description',
    content: `The image dataset consists of photographs of steel bridge components collected from 
publicly available bridge inspection datasets and field photography. Images cover a range of rust 
severities — from clean painted surfaces to heavily corroded sections.

The environmental / tabular dataset contains synthetic and real-world records with the following 
features used in the deployed predictor form: Humidity (%), Temperature (°C), SO₂ concentration (μg/m³),
Precipitation (mm/year), and Exposure Years (years). The target variable is rust growth percentage over a monitoring period.`,
  },
  {
    id: 'detection',
    icon: '🔬',
    title: '3. Rust Detection Method — HSV Thresholding',
    content: `Images are first converted from BGR (OpenCV default) to the HSV (Hue-Saturation-Value) 
colour space. HSV is preferred over RGB for colour-based segmentation because hue is largely 
invariant to illumination changes.

A binary mask is created by thresholding pixels whose HSV values fall within the rust colour 
range. Rust appears as orange-brown tones; in HSV this corresponds approximately to:
  • Hue: 0–20° and 160–180° (wrapping around 0°)
  • Saturation: ≥ 50 (moderately saturated)
  • Value: ≥ 30 (not too dark)

The two masks are combined with a bitwise OR to form the final rust mask.`,
  },
  {
    id: 'hsv-ranges',
    icon: '🎨',
    title: '4. Why Two HSV Ranges?',
    content: `Rust colour spans an orange-red-brown range that straddles the hue wrap-around boundary 
in OpenCV's HSV representation (0–180°).

  Range 1: Hue 0–20  → captures orange and reddish-brown rust
  Range 2: Hue 160–180 → captures the deep red-brown tones near hue=0

Using a single range would miss one side of this boundary. Combining both with cv2.bitwise_or() 
ensures complete coverage of all rust hue values.`,
  },
  {
    id: 'morphology',
    icon: '🧹',
    title: '5. Morphological Operations',
    content: `Raw HSV masks often contain isolated noise pixels or have small holes within genuine 
rust regions. Two morphological operations are applied:

  1. Opening  (erosion → dilation): Removes small isolated noise specks (false positives).
  2. Closing  (dilation → erosion): Fills small holes inside rust blobs (false negatives).

A 5×5 elliptical structuring element is used. These operations improve mask quality 
before computing the rust coverage percentage.`,
  },
  {
    id: 'formula',
    icon: '📐',
    title: '6. Rust Percentage Formula',
    content: `After morphological cleaning the rust coverage is computed as:

    Rust % = (rust_pixels / total_pixels) × 100

where:
  • rust_pixels   = number of non-zero pixels in the cleaned binary mask
  • total_pixels  = total number of pixels in the image (H × W)

The result is mapped to a severity level:
  • 0 – 10%   → Low
  • 10 – 25%  → Moderate
  • 25%+      → High`,
  },
  {
    id: 'models',
    icon: '🤖',
    title: '7. Machine Learning Models',
    content: `Three regression models are trained to predict rust growth percentage from 
environmental inputs:

  1. Linear Regression — baseline model; captures linear relationships between 
     environmental factors and rust growth.

  2. Random Forest Regressor — ensemble of decision trees; handles non-linear 
     interactions and is robust to outliers.

  3. Gradient Boosting Regressor — sequential boosting of weak learners; typically 
     the best-performing model for tabular data with complex feature interactions.

Input features (deployed form): Humidity, Temperature, SO₂, Precipitation, Exposure Years.
All features are standardised with sklearn StandardScaler before model inference.`,
  },
  {
    id: 'metrics',
    icon: '📊',
    title: '8. Model Evaluation Metrics',
    content: `Models are evaluated on a held-out test split using three regression metrics:

  • MAE  (Mean Absolute Error)       — average absolute prediction error
  • RMSE (Root Mean Squared Error)   — penalises large errors more heavily
  • R²   (Coefficient of Determination) — proportion of variance explained (1.0 = perfect)

The best-performing model (by R²) is selected for production inference. 
Results are stored in model_results_summary.json and model_comparison.csv.`,
  },
  {
    id: 'limitations',
    icon: '⚠️',
    title: '9. Limitations',
    content: `• HSV thresholding may confuse rust with similarly-coloured materials 
  (dried mud, red paint, terracotta brick) in the background.

• The model was trained on a limited dataset; predictions may be less accurate 
  for bridges in geographies not represented in the training data.

• Image quality heavily affects detection accuracy — blurry, overexposed, 
  or very dark images reduce mask quality.

• The current system does not localise individual rust spots or provide 
  per-region severity — it returns a global image-level percentage.`,
  },
  {
    id: 'future',
    icon: '🔭',
    title: '10. Future Work',
    content: `• Deep-learning segmentation (U-Net / DeepLab) for pixel-accurate rust masks.

• Multi-class severity mapping: generate a heat-map overlaying severity zones 
  directly on the original image.

• Real-time drone / CCTV video feed support for continuous monitoring.

• Time-series modelling to predict rust progression over future inspection cycles.

• Mobile application for on-site inspectors with offline inference capability.

• Integration with BMS (Bridge Management Systems) databases for automated 
  maintenance scheduling.`,
  },
]

export default function Documentation() {
  return (
    <main className="bg-brand-bg min-h-[calc(100vh-64px)]">
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="mb-12 text-center">
          <span className="inline-block bg-brand-blueSoft text-brand-blue text-xs font-semibold px-4 py-1.5 rounded-full border border-brand-blueMid mb-4">
            Technical Documentation
          </span>
          <h1 className="text-4xl font-extrabold text-brand-navy mb-3">
            System Documentation
          </h1>
          <p className="text-brand-muted">
            Corrosion Information Management System ·{' '}
            <span className="text-brand-navy font-medium">GIKI Civil Engineering FYP</span>
          </p>
        </div>

        {/* Sections */}
        <div className="flex flex-col gap-6">
          {sections.map(({ id, icon, title, content }) => (
            <div key={id} className="card">
              <h2 className="text-xl font-bold text-brand-navy mb-3 flex items-center gap-2">
                <span>{icon}</span> {title}
              </h2>
              <pre className="text-brand-muted text-sm leading-relaxed whitespace-pre-wrap font-sans">
                {content}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
