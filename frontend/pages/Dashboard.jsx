import { Link } from 'react-router-dom'
import './Dashboard.css'

function Dashboard() {
  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <span className="dashboard-brand-mark" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
          <span className="dashboard-brand-name">proj.io</span>
        </div>

        <nav className="dashboard-nav" aria-label="Dashboard">
          <Link className="dashboard-nav-item is-active" to="/dashboard" aria-current="page">
            <span className="dashboard-home-icon" aria-hidden="true" />
            Home
          </Link>
          <div className="dashboard-nav-item">
            <span className="dashboard-profile-icon" aria-hidden="true" />
            Profile
          </div>
        </nav>
      </aside>

      <section className="dashboard-content" aria-label="Home dashboard">
        <h2>Build in progress</h2>
      </section>
    </main>
  )
}

export default Dashboard
