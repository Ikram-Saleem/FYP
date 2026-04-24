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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between h-14 sm:h-16">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <span className="text-xl sm:text-2xl">🌉</span>
          <span className="font-bold text-brand-navy tracking-tight text-xs sm:text-sm md:text-lg hidden sm:inline">
            Corrosion <span className="text-brand-blue">Info</span>
          </span>
          <span className="font-bold text-brand-navy tracking-tight text-xs sm:hidden">
            CIM
          </span>
        </Link>

        {/* Nav links - horizontal scroll on mobile, flex on larger screens */}
        <ul className="flex gap-0.5 sm:gap-1 overflow-x-auto flex-1 sm:flex-none justify-center px-2 sm:px-0 scrollbar-hide">
          {links.map(({ to, label }) => {
            const active = pathname === to
            return (
              <li key={to} className="flex-shrink-0">
                <Link
                  to={to}
                  className={`px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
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
        <span className="hidden md:inline text-xs bg-brand-blueSoft text-brand-blue px-3 py-1 rounded-full border border-brand-blueMid font-medium flex-shrink-0">
          GIKI Civil Engineering · FYP
        </span>
      </div>
    </nav>
  )
}
