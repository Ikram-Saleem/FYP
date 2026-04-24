import { useNavigate } from 'react-router-dom'

const stats = [
  { label: 'Detection Method',  value: 'HSV Thresholding',       icon: '🔬' },
  { label: 'ML Models',         value: '3 Trained Models',        icon: '🤖' },
  { label: 'Severity Levels',   value: 'Low / Moderate / High',   icon: '📊' },
  { label: 'Department',        value: 'GIKI Civil Engineering',  icon: '🎓' },
]

const features = [
  {
    icon: '📸',
    title: 'Upload Image',
    desc: 'Upload any photograph of a steel bridge component. JPG, PNG, BMP and WEBP are all accepted.',
  },
  {
    icon: '🔬',
    title: 'HSV Rust Detection',
    desc: 'Dual-range HSV thresholding isolates rust pixels. Morphological cleaning removes noise before computing coverage percentage.',
  },
  {
    icon: '📊',
    title: 'ML Risk Prediction',
    desc: 'Environmental inputs feed our Gradient Boosting model to forecast corrosion rate in μm/year with a full factor-by-factor explanation.',
  },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <main className="min-h-[calc(100vh-64px)]">

      {/* ── Hero ── */}
      <section className="bg-white border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-6 py-24 flex flex-col md:flex-row items-center gap-14">

          {/* Text side */}
          <div className="flex-1">
            <span className="inline-block bg-brand-blueSoft text-brand-blue text-xs font-semibold px-4 py-1.5 rounded-full border border-brand-blueMid mb-6 tracking-wide uppercase">
              Final Year Project · GIKI Civil Engineering
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold text-brand-navy leading-tight mb-6">
              Identify rust presence{' '}
              <span className="text-brand-blue">using AI</span>
            </h1>
            <p className="text-brand-muted text-lg leading-relaxed mb-10 max-w-xl">
              Upload a photo of a corroded component to detect percent corrosion instantly.
              Enter environmental conditions to predict future corrosion rate using
              our trained <strong className="text-brand-text">Gradient Boosting</strong> model 
              developed at the{' '} 
              <span className="text-brand-navy font-medium">
                Ghulam Ishaq Khan Institute of Engineering Sciences &amp; Technology
              </span>.
            </p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate('/dashboard')} className="btn-primary text-base px-8 py-3.5">
                🚀 Start Analysis
              </button>
              <button onClick={() => navigate('/predictor')} className="btn-secondary text-base px-8 py-3.5">
                📈 Corrosion Predictor
              </button>
            </div>
          </div>

          {/* Visual side */}
          <div className="flex-shrink-0 w-full md:w-[400px]">
            <div className="bg-brand-blueSoft border-2 border-dashed border-brand-blueMid rounded-3xl p-10 flex flex-col items-center justify-center gap-5">
              <span className="text-7xl">📸</span>
              <div className="text-center">
                <p className="font-bold text-brand-navy text-lg">Drop image or click to select</p>
                <p className="text-brand-muted text-sm mt-1">JPG, PNG, BMP, or WEBP</p>
              </div>
              <div className="flex gap-2 flex-wrap justify-center">
                {['JPG','PNG','BMP','WEBP'].map(f => (
                  <span key={f} className="bg-white text-brand-blue text-xs font-semibold px-3 py-1 rounded-full border border-brand-blueMid shadow-sm">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section className="bg-brand-blueSoft border-b border-brand-blueMid py-10 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ label, value, icon }) => (
            <div key={label} className="text-center">
              <div className="text-2xl mb-1">{icon}</div>
              <p className="text-brand-navy font-bold text-base">{value}</p>
              <p className="text-brand-muted text-xs mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Feature cards ── */}
      <section className="py-20 px-6 bg-brand-bg">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-brand-navy text-center mb-2">How It Works</h2>
          <p className="text-brand-muted text-center mb-12">Three-step pipeline from image to actionable report</p>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map(({ icon, title, desc }) => (
              <div key={title} className="card-hover cursor-default">
                <div className="w-12 h-12 bg-brand-blueSoft rounded-xl flex items-center justify-center text-2xl mb-4 border border-brand-blueMid">
                  {icon}
                </div>
                <h3 className="text-brand-navy font-semibold text-lg mb-2">{title}</h3>
                <p className="text-brand-muted text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </main>
  )
}
