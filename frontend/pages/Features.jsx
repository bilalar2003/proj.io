import { NavLink, useNavigate } from 'react-router-dom'
import './Home.css'
import './Features.css'

function Features() {
  const navigate = useNavigate()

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
    <main className="home-page features-page">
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

      <section className="features-content" aria-labelledby="features-title">
        <div className="features-heading">
          <h1 id="features-title">Powerful Features</h1>
          <p>Everything you need to manage your projects effectively.</p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article className="features-card" key={feature.title}>
              <span className="features-card-icon" aria-hidden="true">
                <img src={feature.icon} alt="" />
              </span>
              <div>
                <h2>{feature.title}</h2>
                <p>{feature.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Features
