import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import './Home.css'
import Info from '../modals/Info.jsx'

function Home({ animateIntro }) {
  const navigate = useNavigate()
  const [isInfoOpen, setIsInfoOpen] = useState(false)
  const features = [
    {
      icon: '/feature-productivity.svg',
      title: 'Boost Productivity',
      description: 'Get more done with an intuitive and easy-to-use interface.',
    },
    {
      icon: '/feature-collaboration.svg',
      title: 'Collaborate Seamlessly',
      description: 'Work together with your team in real-time.',
    },
    {
      icon: '/feature-progress.svg',
      title: 'Track Progress',
      description: 'Stay on top of your goals with clear insights.',
    },
    {
      icon: '/feature-security.svg',
      title: 'Reliable & Secure',
      description: 'Your data is always safe with us.',
    },
  ]

  return (
    <main className={`home-page${animateIntro ? ' home-page-intro' : ''}`} id="home">
      <header className="home-header">
        <a className="home-brand" aria-label="ProjectFlow home">
          <img src="/logo.svg" alt="ProjectFlow" />
        </a>

        <nav className="home-nav" aria-label="Main navigation">
          <NavLink end className={({ isActive }) => `home-nav-link${isActive ? ' is-active' : ''}`} to="/">
            Home
          </NavLink>
          <NavLink className={({ isActive }) => `home-nav-link${isActive ? ' is-active' : ''}`} to="/features">
            Features
          </NavLink>
        </nav>

        <div className="home-header-actions">
          <button type="button" className="home-button home-button-secondary" onClick={() => navigate('/auth?mode=login')}>
            Log In
          </button>
          <button type="button" className="home-button home-button-primary" onClick={() => navigate('/auth?mode=signup')}>
            Register
          </button>
        </div>
      </header>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <div className="home-eyebrow">
            <span>Work Smarter. Together.</span>
          </div>

          <h1 id="home-title">
            The Modern
            <br />
            Project Management
            <br />
            Platform
          </h1>

          <p className="home-description">
            Plan, organize and track your projects with ease.
            <br className="desktop-break" />
            {' '}Work together, stay productive, and meet your goals.
          </p>

          <div className="home-hero-actions">
            <button type="button" className="home-button home-button-primary home-button-large" onClick={() => navigate('/auth')}>
              Get Started Free <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="home-button home-button-secondary home-button-large" onClick={() => setIsInfoOpen(true)}>
              Learn More 
            </button>
          </div>
        </div>

        <div className="home-dashboard-stage" id="workspace-preview">
          <div className="home-dashboard-orb" aria-hidden="true" />
          <img className="home-dashboard" src="/dashboard.svg" alt="ProjectFlow dashboard preview" />
        </div>
      </section>

      <section className="home-features" id="home-features" aria-label="ProjectFlow benefits">
        {features.map((feature) => (
          <article className="home-feature" key={feature.title}>
            <span className="home-feature-icon" aria-hidden="true">
              <img src={feature.icon} alt="" />
            </span>
            <h2>{feature.title}</h2>
            <p>{feature.description}</p>
          </article>
        ))}
      </section>
      {isInfoOpen && (
        <Info
          onClose={() => setIsInfoOpen(false)}
          onGetStarted={() => navigate('/auth')}
        />
      )}
    </main>
  )
}

export default Home
