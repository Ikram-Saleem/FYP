import { useState } from 'react'
import { predictRust } from '../api/rustApi'

/**
 * Environmental prediction form.
 * Calls POST /predict-rust and shows predicted rust growth + risk index.
 */
export default function EnvironmentalForm() {
  const [form, setForm] = useState({
    humidity: '',
    temperature: '',
    age: '',
    pollution_index: '',
    distance_from_sea: '',
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, parseFloat(v)])
      )
      const data = await predictRust(payload)
      setResult(data)
    } catch (err) {
      setError('Prediction failed. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'humidity',          label: 'Humidity (%)',            placeholder: 'e.g. 75' },
    { name: 'temperature',       label: 'Temperature (°C)',        placeholder: 'e.g. 30' },
    { name: 'age',               label: 'Bridge Age (years)',      placeholder: 'e.g. 25' },
    { name: 'pollution_index',   label: 'Pollution Index (0–1)',   placeholder: 'e.g. 0.4' },
    { name: 'distance_from_sea', label: 'Distance from Sea (km)',  placeholder: 'e.g. 50' },
  ]

  return (
    <div className="card mt-5">
      <h2 className="section-title">🌡️ Environmental Prediction</h2>
      <p className="section-sub">Predict rust growth from environmental factors</p>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3">
        {fields.map(({ name, label, placeholder }) => (
          <div key={name}>
            <label className="text-xs text-gray-400 mb-1 block">{label}</label>
            <input
              type="number"
              step="any"
              name={name}
              value={form[name]}
              onChange={handleChange}
              placeholder={placeholder}
              required
              className="input-field"
            />
          </div>
        ))}

        {error && <p className="text-red-400 text-xs">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex items-center justify-center gap-2 disabled:opacity-40"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              Predicting…
            </>
          ) : '📈 Predict Rust Growth'}
        </button>
      </form>

      {/* Result panel */}
      {result && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-brand-blue/40 rounded-xl p-4 text-center border border-white/10">
            <p className="text-xs text-gray-400 mb-1">Predicted Growth</p>
            <p className="text-3xl font-extrabold text-brand-light">
              {result.predicted_rust_growth.toFixed(2)}%
            </p>
          </div>
          <div className="bg-brand-blue/40 rounded-xl p-4 text-center border border-white/10">
            <p className="text-xs text-gray-400 mb-1">Risk Index</p>
            <p className="text-3xl font-extrabold text-amber-400">
              {result.risk_index.toFixed(3)}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
