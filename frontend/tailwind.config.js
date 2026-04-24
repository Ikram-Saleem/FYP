/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg:      '#f8fafc',       /* page background — near-white */
          surface: '#ffffff',       /* card / panel background */
          border:  '#e2e8f0',       /* subtle card border */
          navy:    '#1e3a5f',       /* primary heading colour */
          blue:    '#2563eb',       /* accent / CTA blue */
          blueSoft:'#eff6ff',       /* very light blue tint for sections */
          blueMid: '#dbeafe',       /* light blue badge/chip bg */
          text:    '#1e293b',       /* body text */
          muted:   '#64748b',       /* secondary text */
          rust:    '#b45309',
          low:     '#16a34a',
          mod:     '#d97706',
          high:    '#dc2626',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 24px rgba(0,0,0,0.12)',
      }
    },
  },
  plugins: [],
}
