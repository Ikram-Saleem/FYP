import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

const links = [
  { to: '/',               label: 'Home' },
  { to: '/dashboard',      label: 'Rust Detection' },
  { to: '/predictor',      label: 'Corrosion Predictor' },
  { to: '/documentation',  label: 'Documentation' },
  { to: '/team',           label: 'Team' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="bg-white border-b border-brand-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0" onClick={() => setIsOpen(false)}>
          <span className="text-2xl">🌉</span>
          <span className="font-bold text-brand-navy tracking-tight hidden sm:inline">
            Corrosion <span className="text-brand-blue">Information Management</span>
          </span>
          <span className="font-bold text-brand-navy tracking-tight text-sm sm:hidden">
            CIM
          </span>
        </Link>

        {/* Desktop Nav links */}
        <ul className="hidden md:flex gap-1 items-center">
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

        {/* Badge - Hidden on mobile */}
        <span className="hidden lg:inline text-xs bg-brand-blueSoft text-brand-blue px-3 py-1 rounded-full border border-brand-blueMid font-medium flex-shrink-0">
          GIKI Civil Engineering · FYP
        </span>

        {/* Mobile menu button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-brand-blueSoft transition-colors"
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6 text-brand-navy"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-brand-border bg-white">
          <ul className="flex flex-col">
            {links.map(({ to, label }) => {
              const active = pathname === to
              return (
                <li key={to}>
                  <Link
                    to={to}
                    onClick={() => setIsOpen(false)}
                    className={`block px-4 py-3 text-sm font-medium border-b border-brand-border transition-colors ${
                      active
                        ? 'bg-brand-blue text-white'
                        : 'text-brand-muted hover:text-brand-navy hover:bg-brand-blueSoft'
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </nav>
  )
}
