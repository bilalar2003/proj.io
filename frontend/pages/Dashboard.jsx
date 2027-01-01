import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { clearAccessToken } from '../src/features/authSlice.js'
import { api, protectedRequest } from '../src/api.js'
import ParticleBackground from '../src/particleBackground.jsx'
import CreateProjectModal from '../modals/CreateProjectModal.jsx'
import CreateTeamModal from '../modals/CreateTeamModal.jsx'
import './Dashboard.css'

let dashboardRequest

function getDashboard() {
  if (!dashboardRequest) {
    dashboardRequest = protectedRequest('/api/dashboard/home').finally(() => {
      dashboardRequest = null
    })
  }
  return dashboardRequest
}

function DashboardPanelAction({ hasItems, viewLabel, createLabel, onCreate }) {
  return (
    <button
      type="button"
      className={hasItems
        ? 'dashboard-panel-link'
        : 'home-button home-button-primary home-button-large dashboard-create-button'}
      onClick={onCreate}
    >
      {hasItems ? viewLabel : createLabel}
      <b aria-hidden="true">{hasItems ? '→' : '+'}</b>
    </button>
  )
}

function Dashboard() {
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false)
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false)
  const [notification, setNotification] = useState('')
  const [isNotificationClosing, setIsNotificationClosing] = useState(false)
  const [dashboard, setDashboard] = useState(null)
  const [dashboardError, setDashboardError] = useState('')
  const accountRef = useRef(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const nameParts = dashboard?.userName?.trim().split(/\s+/).filter(Boolean) || []
  const firstName = nameParts[0] || ''
  const initials = nameParts.length > 1
    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
    : firstName.slice(0, 1).toUpperCase()
  const roleLabel = dashboard?.userRole
    ?.replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
  const closeCreateProject = useCallback(() => setIsCreateProjectOpen(false), [])
  const closeCreateTeam = useCallback(() => setIsCreateTeamOpen(false), [])

  function showNotification(message) {
    setIsNotificationClosing(false)
    setNotification(message)
  }

  function handleProjectCreated(project) {
    setDashboard((current) => ({
      ...current,
      projectCount: current.projectCount + 1,
      projects: [project, ...current.projects],
    }))
    showNotification('Project created successfully.')
  }

  function handleTeamCreated({ team, projectId }) {
    setDashboard((current) => ({
      ...current,
      teamCount: current.teamCount + 1,
      teams: [team, ...current.teams],
      projects: current.projects.map((project) => (
        String(project.id) === projectId
          ? { ...project, team: { id: team.id, name: team.name } }
          : project
      )),
    }))
    showNotification('Team created successfully.')
  }

  useEffect(() => {
    if (!notification) return
    const fadeOutTimer = window.setTimeout(() => setIsNotificationClosing(true), 4820)
    const clearTimer = window.setTimeout(() => setNotification(''), 5000)
    return () => {
      window.clearTimeout(fadeOutTimer)
      window.clearTimeout(clearTimer)
    }
  }, [notification])

  useEffect(() => {
    let isMounted = true

    getDashboard()
      .then(({ data }) => {
        if (isMounted) setDashboard(data)
      })
      .catch((error) => {
        if (isMounted) {
          setDashboardError(error.response?.data?.message || 'Unable to load dashboard data.')
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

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

  async function handleLogout() {
    try {
      await api.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      dispatch(clearAccessToken())
      navigate('/auth')
    }
  }

  return (
    <main className="dashboard-page">
      {notification && (
        <div
          className={`dashboard-notification${isNotificationClosing ? ' is-closing' : ''}`}
          role="status"
        >
          {notification}
        </div>
      )}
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
        <ParticleBackground />
        <header className="dashboard-header dashboard-panel">
          <div>
            <h1>Welcome back{firstName ? `, ${firstName}` : ''}!</h1>
            <p>Here’s an overview of your workspace.</p>
          </div>
          <div className="dashboard-account" ref={accountRef}>
            {roleLabel && <span className="dashboard-user-role">{roleLabel}</span>}
            <button
              type="button"
              className="dashboard-user"
              aria-label={dashboard?.userName ? `${dashboard.userName}’s account` : 'Account'}
              aria-expanded={isAccountMenuOpen}
              onClick={() => setIsAccountMenuOpen((isOpen) => !isOpen)}
            >
              <span className="dashboard-user-avatar">{initials}</span>
              <span aria-hidden="true">⌄</span>
            </button>
            {isAccountMenuOpen && (
              <div className="dashboard-account-menu">
                <button type="button" onClick={handleLogout}>Log out</button>
              </div>
            )}
          </div>
        </header>

        {!dashboard && !dashboardError && <p className="dashboard-empty">Loading dashboard...</p>}
        {dashboardError && <p className="dashboard-empty" role="alert">{dashboardError}</p>}

        <div className="dashboard-stats">
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon">
              <img src="/info-roles.svg" alt="" />
            </span>
            <div><strong>{dashboard?.teamCount ?? '—'}</strong><span>{dashboard?.teamCount === 1 ? 'Team' : 'Teams'}</span></div>
          </article>
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon dashboard-stat-hash">#</span>
            <div><strong>{dashboard?.channelCount ?? '—'}</strong><span>{dashboard?.channelCount === 1 ? 'Channel' : 'Channels'}</span></div>
          </article>
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon">
              <span className="dashboard-projects-icon dashboard-stat-folder" />
            </span>
            <div><strong>{dashboard?.projectCount ?? '—'}</strong><span>{dashboard?.projectCount === 1 ? 'Project' : 'Projects'}</span></div>
          </article>
          <article className="dashboard-stat-card">
            <span className="dashboard-stat-icon">
              <span className="dashboard-tasks-icon" />
            </span>
            <div><strong>{dashboard?.taskCount ?? '—'}</strong><span>{dashboard?.taskCount === 1 ? 'Task' : 'Tasks'}</span></div>
          </article>
        </div>

        <div className="dashboard-panels">
          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <img src="/info-roles.svg" alt="" />
                <h2>Your Teams</h2>
              </div>
              {dashboard && (
                <DashboardPanelAction
                  hasItems={dashboard.teams.length > 0 || dashboard.userRole !== 'team_lead'}
                  viewLabel="View Teams"
                  createLabel="Create Team"
                  onCreate={dashboard.userRole === 'team_lead' && dashboard.teams.length === 0
                    ? () => setIsCreateTeamOpen(true)
                    : undefined}
                />
              )}
            </header>
            {dashboard?.teams.length === 0 && <p className="dashboard-empty">No teams yet.</p>}
            {dashboard?.teams.map((team) => (
              <div className="dashboard-team-summary" key={team.id}>
                <div className="dashboard-team-image">
                  <img src="/info-roles.svg" alt="" />
                </div>
                <div className="dashboard-team-details">
                  <strong>{team.name}</strong>
                  <span>{team.description || 'No description available.'}</span>
                  <small>{team.yourRole.replace('_', ' ')}</small>
                </div>
                <div className="dashboard-team-members">
                  <div className="dashboard-member-avatars">
                    {team.members.slice(0, 3).map((member) => (
                      <span key={member.id} title={member.name}>
                        {member.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
                      </span>
                    ))}
                    {team.members.length > 3 && <span>+{team.members.length - 3}</span>}
                  </div>
                  <span>{team.members.length} {team.members.length === 1 ? 'member' : 'members'}</span>
                </div>
              </div>
            ))}
          </article>

          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <span className="dashboard-panel-hash">#</span>
                <h2>Channels</h2>
              </div>
              {dashboard && (
                <DashboardPanelAction
                  hasItems={dashboard.channels.length > 0}
                  viewLabel="View Channels"
                  createLabel="Create Channel"
                />
              )}
            </header>
            {dashboard?.channels.length === 0 && <p className="dashboard-empty">No channels yet.</p>}
            {dashboard?.channels.map((channel) => (
              channel.latestMessages.length
                ? channel.latestMessages.map((message) => (
                  <div className="dashboard-message" key={`${channel.id}-${message.id}`}>
                    <span className="dashboard-message-icon">#</span>
                    <div>
                      <strong>{channel.name}</strong>
                      <span>{message.message}</span>
                    </div>
                    <span className="dashboard-message-time">
                      <span>{message.createdBy}</span>
                      <time dateTime={message.createdAt}>
                        {new Date(message.createdAt).toLocaleString()}
                      </time>
                    </span>
                  </div>
                ))
                : (
                  <div className="dashboard-message" key={channel.id}>
                    <span className="dashboard-message-icon">#</span>
                    <div>
                      <strong>{channel.name}</strong>
                      <span>No messages yet.</span>
                    </div>
                  </div>
                )
            ))}
          </article>

          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <span className="dashboard-projects-icon" />
                <h2>Your Projects</h2>
              </div>
              {dashboard && (
                <DashboardPanelAction
                  hasItems={dashboard.projects.length > 0 || dashboard.userRole !== 'team_lead'}
                  viewLabel="View Projects"
                  createLabel="Create Project"
                  onCreate={dashboard.userRole === 'team_lead' && dashboard.projects.length === 0
                    ? () => setIsCreateProjectOpen(true)
                    : undefined}
                />
              )}
            </header>
            {dashboard?.projects.length === 0 && <p className="dashboard-empty">No projects yet.</p>}
            {dashboard?.projects.map((project) => (
              <div className="dashboard-project-summary" key={project.id}>
                <div className="dashboard-project-image">
                  <svg className="dashboard-project-folder" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 12a3 3 0 0 1 3-3h10l4 4h14a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V12Z" />
                  </svg>
                </div>
                <div className="dashboard-project-details">
                  <strong>{project.name}</strong>
                  <span>{project.description || 'No description available.'}</span>
                  <small>{project.team?.name || 'No team assigned.'}</small>
                </div>
              </div>
            ))}
          </article>

          <article className="dashboard-panel">
            <header className="dashboard-panel-header">
              <div className="dashboard-panel-title">
                <span className="dashboard-tasks-icon" />
                <h2>Your Tasks</h2>
              </div>
              {dashboard && (
                <DashboardPanelAction
                  hasItems={dashboard.tasks.length > 0}
                  viewLabel="View Tasks"
                  createLabel="Create Task"
                />
              )}
            </header>
            {dashboard?.tasks.length === 0 && <p className="dashboard-empty">No tasks yet.</p>}
            {dashboard?.tasks.map((task) => (
              <div className="dashboard-task-row" key={task.id}>
                <span className="dashboard-task-check" aria-hidden="true" />
                <span>{task.title}</span>
                <small className={`dashboard-priority-${task.priority}`}>{task.priority}</small>
                <small className="dashboard-task-status">{task.status.replace('_', ' ')}</small>
              </div>
            ))}
          </article>
        </div>
      </section>
      {isCreateProjectOpen && (
        <CreateProjectModal onClose={closeCreateProject} onCreated={handleProjectCreated} />
      )}
      {isCreateTeamOpen && (
        <CreateTeamModal onClose={closeCreateTeam} onCreated={handleTeamCreated} />
      )}
    </main>
  )
}

export default Dashboard
