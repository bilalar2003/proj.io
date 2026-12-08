import { useEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { loadSlim } from '@tsparticles/slim'
import { ParticlesProvider } from '@tsparticles/react'
import Home from '../pages/Home.jsx'
import Auth from '../pages/Auth.jsx'
import Features from '../pages/Features.jsx'
import Dashboard from '../pages/Dashboard.jsx'

const initializeParticles = (engine) => loadSlim(engine)

function App() {
  return (
    <ParticlesProvider init={initializeParticles}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ParticlesProvider>
  )
}

function AppRoutes() {
  const { pathname } = useLocation()
  const hasLeftLanding = useRef(pathname !== '/')

  useEffect(() => {
    if (pathname !== '/') 
      hasLeftLanding.current = true
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<Home animateIntro={!hasLeftLanding.current} />} />
      <Route path="/features" element={<Features />} />
      <Route path="/auth" element={<Auth />} />
      <Route
        path="/dashboard"
        element={(
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        )}
      />
    </Routes>
  )
}

function ProtectedRoute({ children }) {
  const token = useSelector(state => state.auth.accessToken)
  if (!token) {
    return <Navigate to="/auth" replace />
  }
  return children
}

export default App