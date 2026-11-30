import { useEffect, useRef } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Home from '../pages/Home.jsx'
import Auth from '../pages/Auth.jsx'
import Features from '../pages/Features.jsx'

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

function AppRoutes() {
  const { pathname } = useLocation()
  const hasLeftLanding = useRef(pathname !== '/')

  useEffect(() => {
    if (pathname !== '/') hasLeftLanding.current = true
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<Home animateIntro={!hasLeftLanding.current} />} />
      <Route path="/features" element={<Features />} />
      <Route path="/auth" element={<Auth />} />
    </Routes>
  )
}

export default App
