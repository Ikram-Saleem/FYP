import { useState } from 'react'
import { predictRust } from '../api/rustApi'

const IMPACT_STYLES = {
  Low:      'bg-green-50 text-green-700 border-green-200',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  High:     'bg-red-50   text-red-700   border-red-200',
}

const RISK_STYLES = {
  Low:      { bar: 'bg-green-500',  badge: 'bg-green-50  text-green-700  border-green-200'  },
  Moderate: { bar: 'bg-amber-500',  badge: 'bg-amber-50  text-amber-700  border-amber-200'  },
  High:     { bar: 'bg-orange-500', badge: 'bg-orange-50 text-orange-700 border-orange-200' },
  Critical: { bar: 'bg-red-500',    badge: 'bg-red-50    text-red-700    border-red-200'    },
}

const REC_BORDER = {
  Low:      'border-green-200  bg-green-50',
  Moderate: 'border-amber-200  bg-amber-50',
  High:     'border-orange-200 bg-orange-50',
  Critical: 'border-red-200    bg-red-50',
}

const fields = [
  { name: 'humidity',          label: 'Relative Humidity',   unit: '%',      placeholder: 'e.g. 75',  hint: 'Annual average relative humidity at the bridge site (0–100)', min: 0,   max: 100  },
  { name: 'temperature',       label: 'Ambient Temperature', unit: '°C',     placeholder: 'e.g. 30',  hint: 'Mean annual ambient temperature in degrees Celsius',           min: -30, max: 60   },
  { name: 'so2',               label: 'SO₂ Concentration',   unit: 'μg/m³',  placeholder: 'e.g. 18',  hint: 'Annual average sulfur dioxide concentration in air',          min: 0,   max: 300  },
  { name: 'precipitation',     label: 'Precipitation',       unit: 'mm/year',placeholder: 'e.g. 900', hint: 'Annual precipitation at the bridge location',                min: 0,   max: 5000 },
  { name: 'exposure_years',    label: 'Exposure Years',      unit: 'years',  placeholder: 'e.g. 10',  hint: 'Total years the structure has been exposed / in service (Exposure_years)', min: 0, max: 150 },
]

export default function Predictor() {
  const [form, setForm] = useState({ humidity:'', temperature:'', exposure_years:'', so2:'', precipitation:'' })
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([k,v]) => [k, parseFloat(v)]))
      setResult(await predictRust(payload))
    } catch {
      setError('Prediction failed. Please make sure the backend is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  const rs = result ? RISK_STYLES[result.explanation.risk_label] : null

  return (
    <main className="bg-brand-bg min-h-[calc(100vh-64px)]">
      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Page header */}
        <div className="mb-10">
          <span className="inline-block bg-brand-blueSoft text-brand-blue text-xs font-semibold px-4 py-1.5 rounded-full border border-brand-blueMid mb-4">
            Gradient Boosting Model · Corrosion Rate Prediction
          </span>
          <h1 className="text-4xl font-extrabold text-brand-navy mb-2">
            Corrosion Rate Predictor
          </h1>
          <p className="text-brand-muted max-w-2xl">
            Enter environmental conditions at the bridge site. The trained{' '}
            <span className="text-brand-navy font-semibold">Gradient Boosting</span> model
            predicts the steel corrosion rate in{' '}
            <span className="text-brand-navy font-semibold">μm/year</span> and explains
            the dominant risk factors driving corrosion.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">

          {/* ── LEFT: Input form ── */}
          <div className="card h-fit">
            <h2 className="section-title">🌡️ Environmental Parameters</h2>
            <p className="section-sub">All fields are required</p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {fields.map(({ name, label, unit, placeholder, hint, min, max }) => (
                <div key={name}>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-semibold text-brand-text">{label}</label>
                    <span className="text-xs text-brand-blue font-mono bg-brand-blueSoft px-2 py-0.5 rounded border border-brand-blueMid">
                      {unit}
                    </span>
                  </div>
                  <input
                    type="number" step="any" name={name} value={form[name]}
                    onChange={handleChange} placeholder={placeholder}
                    min={min} max={max} required className="input-field"
                  />
                  <p className="text-xs text-brand-muted mt-1">{hint}</p>
                </div>
              ))}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm">
                  ⚠️ {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="btn-primary flex items-center justify-center gap-2 disabled:opacity-40 mt-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    Running Model…
                  </>
                ) : '📈 Predict Corrosion Rate'}
              </button>
            </form>
          </div>

          {/* ── RIGHT: Results ── */}
          {!result ? (
            <div className="card flex flex-col items-center justify-center text-brand-muted min-h-[400px]">
              <span className="text-6xl mb-4">🧪</span>
              <p className="text-sm text-center">
                Fill in the form and click{' '}
                <span className="text-brand-navy font-medium">"Predict Corrosion Rate"</span>
                <br />to see the model output and explanation here.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">

              {/* Rate + Risk card */}
              <div className="card">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs text-brand-muted mb-1">Predicted Corrosion Rate</p>
                    <p className="text-5xl font-extrabold text-brand-navy">
                      {result.predicted_rust_growth.toFixed(2)}
                      <span className="text-xl font-medium text-brand-muted ml-2">μm/year</span>
                    </p>
                  </div>
                  <span className={`inline-block text-sm font-bold px-4 py-1.5 rounded-full border mt-1 ${rs.badge}`}>
                    {result.explanation.risk_label} Risk
                  </span>
                </div>

                <div className="mb-1 flex justify-between text-xs text-brand-muted">
                  <span>Risk Index</span>
                  <span className="font-mono font-semibold">{result.risk_index.toFixed(1)} / 100</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div className={`h-3 rounded-full transition-all duration-700 ${rs.bar}`}
                    style={{ width: `${Math.min(result.risk_index, 100)}%` }} />
                </div>

                <p className="mt-4 text-sm text-brand-muted leading-relaxed border-t border-brand-border pt-4">
                  {result.explanation.summary}
                </p>
              </div>

              {/* Interpretation */}
              <div className="card">
                <h3 className="text-brand-navy font-semibold mb-2 flex items-center gap-2">
                  <span>🔍</span> Interpretation
                </h3>
                <p className="text-brand-muted text-sm leading-relaxed">
                  {result.explanation.interpretation}
                </p>
              </div>

              {/* Dominant Factors */}
              <div className="card">
                <h3 className="text-brand-navy font-semibold mb-3 flex items-center gap-2">
                  <span>⚡</span> Dominant Risk Factors
                </h3>
                <div className="flex flex-col gap-3">
                  {result.explanation.dominant_factors.map((f, i) => (
                    <div key={i} className="bg-brand-bg rounded-xl p-4 border border-brand-border">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-brand-text text-sm font-semibold">{f.factor}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-brand-blue font-semibold">{f.value}</span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${IMPACT_STYLES[f.impact]}`}>
                            {f.impact}
                          </span>
                        </div>
                      </div>
                      <p className="text-brand-muted text-xs leading-relaxed">{f.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendation */}
              <div className={`card border ${REC_BORDER[result.explanation.risk_label]}`}>
                <h3 className="text-brand-navy font-semibold mb-2 flex items-center gap-2">
                  <span>🛠️</span> Maintenance Recommendation
                </h3>
                <p className="text-brand-text text-sm leading-relaxed">
                  {result.explanation.recommendation}
                </p>
              </div>

            </div>
          )}
        </div>
      </div>
    </main>
  )
}
