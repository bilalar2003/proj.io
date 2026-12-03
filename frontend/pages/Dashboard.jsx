import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { clearAccessToken } from '../src/features/authSlice.js'
import './Dashboard.css'

function Dashboard() {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
  const accountRef = useRef(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAccountMenuOpen) return

    function handleOutsideClick(event) {
      if (!accountRef.current?.contains(event.target)) {
        setIsAccountMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    return () => document.removeEventListener('pointerdown', handleOutsideClick)
  }, [isAccountMenuOpen])

  function handleLogout() {
    dispatch(clearAccessToken())
    navigate('/auth')
  }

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
          <button type="button" className="dashboard-nav-item">
            <span className="dashboard-teams-icon" aria-hidden="true" />
            Teams
          </button>
          <button type="button" className="dashboard-nav-item">
            <span className="dashboard-channels-icon" aria-hidden="true">#</span>
            Channels
          </button>
          <button type="button" className="dashboard-nav-item">
            <span className="dashboard-projects-icon" aria-hidden="true" />
            Projects
          </button>
          <button type="button" className="dashboard-nav-item">
            <span className="dashboard-tasks-icon" aria-hidden="true" />
            Tasks
          </button>
          <div className="dashboard-nav-item">
            <span className="dashboard-profile-icon" aria-hidden="true" />
            Profile
          </div>
        </nav>
      </aside>

      <section className="dashboard-content" aria-label="Home dashboard">
        <header className="dashboard-header">
          <div>
            <h1>Welcome back, Bilal!</h1>
            <p>Here’s an overview of your workspace.</p>
          </div>
          <div className="dashboard-account" ref={accountRef}>
            <button
              type="button"
              className="dashboard-user"
              aria-label="Bilal’s account"
              aria-expanded={isAccountMenuOpen}
              onClick={() => setIsAccountMenuOpen((isOpen) => !isOpen)}
            >
              <span className="dashboard-user-avatar">BA</span>
              <span aria-hidden="true">⌄</span>
            </button>
            {isAccountMenuOpen && (
              <div className="dashboard-account-menu">
                <button type="button" onClick={handleLogout}>Log out</button>
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-stats">
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon">
              <img src="/info-roles.svg" alt="" />
            </span>
            <div><strong>1</strong><span>Teams</span></div>
          </article>
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon dashboard-stat-hash">#</span>
            <div><strong>1</strong><span>Channels</span></div>
          </article>
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon">
              <span className="dashboard-projects-icon dashboard-stat-folder" />
            </span>
            <div><strong>1</strong><span>Projects</span></div>
          </article>
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon">
              <span className="dashboard-tasks-icon" />
            </span>
            <div><strong>2</strong><span>Tasks</span></div>
          </article>
        </div>

        <div className="dashboard-panels">
          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <img src="/info-roles.svg" alt="" />
                <h2>Your Team</h2>
              </div>
              <span className="dashboard-panel-link">View Team <b>→</b></span>
            </header>
            <div className="dashboard-team-summary">
              <div className="dashboard-team-image">
                <img src="/info-roles.svg" alt="" />
              </div>
              <div className="dashboard-team-details">
                <strong>Dev Team</strong>
                <span>Software Development</span>
                <small>Team Lead</small>
              </div>
              <div className="dashboard-team-members">
                <div className="dashboard-member-avatars">
                  <span>BA</span><span>●</span><span>●</span><span>+1</span>
                </div>
                <span>3 members</span>
              </div>
            </div>
          </article>

          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <span className="dashboard-panel-hash">#</span>
                <h2>Channels</h2>
              </div>
              <span className="dashboard-panel-link">View Channel <b>→</b></span>
            </header>
            <div className="dashboard-message">
              <span className="dashboard-message-icon">#</span>
              <div>
                <strong>general</strong>
                <span>Welcome to the channel!</span>
              </div>
              <span className="dashboard-message-time">2m ago <i /></span>
            </div>
          </article>

          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <span className="dashboard-projects-icon" />
                <h2>Your Projects</h2>
              </div>
              <span className="dashboard-panel-link">View All <b>→</b></span>
            </header>
            <div className="dashboard-project-summary">
              <div className="dashboard-project-image">
                <span className="dashboard-project-folder" />
              </div>
              <div className="dashboard-project-details">
                <strong>proj.io</strong>
                <span>Project management platform</span>
              </div>
              <span className="dashboard-project-status">In Progress</span>
            </div>
          </article>

          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <span className="dashboard-tasks-icon" />
                <h2>Your Tasks</h2>
              </div>
              <span className="dashboard-panel-link">View All <b>→</b></span>
            </header>
            <div className="dashboard-task-list">
              <div className="dashboard-task-row">
                <span className="dashboard-task-check" />
                <span>Fix navbar responsiveness</span>
                <small className="dashboard-priority-high">High</small>
              </div>
              <div className="dashboard-task-row">
                <span className="dashboard-task-check" />
                <span>Update database schema</span>
                <small className="dashboard-priority-medium">Medium</small>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  )
}

export default Dashboard
