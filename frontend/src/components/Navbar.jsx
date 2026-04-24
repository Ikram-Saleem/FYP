import { Link, useLocation } from 'react-router-dom'

const links = [
  { to: '/',               label: 'Home' },
  { to: '/dashboard',      label: 'Rust Detection' },
  { to: '/predictor',      label: 'Corrosion Predictor' },
  { to: '/documentation',  label: 'Documentation' },
  { to: '/team',           label: 'Team' },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav className="bg-white border-b border-brand-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🌉</span>
          <span className="font-bold text-brand-navy tracking-tight text-lg">
            Corrosion <span className="text-brand-blue">Information Management</span>
          </span>
        </Link>

        {/* Nav links */}
        <ul className="flex gap-1">
          {links.map(({ to, label }) => {
            const active = pathname === to
            return (
              <li key={to}>
                <Link
                  to={to}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-brand-blue text-white shadow-sm'
                      : 'text-brand-muted hover:text-brand-navy hover:bg-brand-blueSoft'
                  }`}
                >
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Badge */}
        <span className="hidden md:inline text-xs bg-brand-blueSoft text-brand-blue px-3 py-1 rounded-full border border-brand-blueMid font-medium">
          GIKI Civil Engineering · FYP
        </span>
      </div>
    </nav>
  )
}
