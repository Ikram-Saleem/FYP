/**
 * Results card showing rust detection output — light theme.
 */

const SEVERITY_STYLES = {
  Low:      'bg-green-50 text-green-700 border-green-200',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  High:     'bg-red-50   text-red-700   border-red-200',
}

const BAR_COLOR = {
  Low:      'bg-green-500',
  Moderate: 'bg-amber-500',
  High:     'bg-red-500',
}

const PCT_COLOR = {
  Low:      'text-green-600',
  Moderate: 'text-amber-600',
  High:     'text-red-600',
}

export default function ResultsCard({ result, originalImage }) {
  if (!result) {
    return (
      <div className="card flex flex-col items-center justify-center min-h-[340px] text-brand-muted">
        <span className="text-5xl mb-3">📊</span>
        <p className="text-sm">Results will appear here after analysis</p>
      </div>
    )
  }

  const { rust_percentage, severity_level, processed_image } = result
  const pct = rust_percentage.toFixed(2)

  return (
    <div className="card flex flex-col gap-5">
      <h2 className="section-title">Detection Results</h2>

      {/* Percentage + badge */}
      <div className="flex items-center gap-5">
        <div className={`text-5xl font-extrabold ${PCT_COLOR[severity_level]}`}>
          {pct}%
        </div>
        <div>
          <p className="text-xs text-brand-muted mb-1">Rust Coverage</p>
          <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border ${SEVERITY_STYLES[severity_level]}`}>
            {severity_level} Severity
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-100 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full transition-all duration-700 ${BAR_COLOR[severity_level]}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>

      {/* Severity legend */}
      <div className="grid grid-cols-3 gap-2 text-xs text-center">
        <div className="bg-green-50 border border-green-200 rounded-lg py-2">
          <span className="text-green-700 font-semibold">0–10%</span>
          <p className="text-brand-muted mt-0.5">Low</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg py-2">
          <span className="text-amber-700 font-semibold">10–25%</span>
          <p className="text-brand-muted mt-0.5">Moderate</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg py-2">
          <span className="text-red-700 font-semibold">25%+</span>
          <p className="text-brand-muted mt-0.5">High</p>
        </div>
      </div>

      {/* Image comparison */}
      <div className="grid grid-cols-2 gap-4">
        {originalImage && (
          <div>
            <p className="text-xs text-brand-muted mb-2 font-medium">Original</p>
            <img src={originalImage} alt="original" className="rounded-xl w-full object-cover border border-brand-border shadow-sm" />
          </div>
        )}
        <div>
          <p className="text-xs text-brand-muted mb-2 font-medium">Rust Highlighted</p>
          <img
            src={`data:image/jpeg;base64,${processed_image}`}
            alt="processed"
            className="rounded-xl w-full object-cover border border-brand-border shadow-sm"
          />
        </div>
      </div>
    </div>
  )
}
