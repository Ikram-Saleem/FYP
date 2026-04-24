import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Predictor from './pages/Predictor'
import Documentation from './pages/Documentation'
import Team from './pages/Team'

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-brand-dark">
        <Navbar />
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/dashboard"     element={<Dashboard />} />
          <Route path="/predictor"     element={<Predictor />} />
          <Route path="/documentation" element={<Documentation />} />
          <Route path="/team"          element={<Team />} />
        </Routes>
      </div>
    </Router>
  )
}
