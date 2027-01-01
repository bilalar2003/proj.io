import { useCallback, useEffect, useRef, useState } from 'react'
import { protectedRequest } from '../src/api.js'
import './modal.css'

const roleLabels = {
  team_member: 'Team Member',
  team_lead: 'Team Lead',
  qa_tester: 'QA Tester',
  software_engineer: 'Software Engineer',
}

function getRoleLabel(role) {
  return roleLabels[role] || role
}

export default function CreateTeamModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '',
    projectId: '',
    memberIds: [],
  })
  const [projects, setProjects] = useState([])
  const [members, setMembers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isClosing, setIsClosing] = useState(false)
  const [isProjectListOpen, setIsProjectListOpen] = useState(false)
  const [isMemberListOpen, setIsMemberListOpen] = useState(false)
  const closeTimer = useRef(null)
  const isClosingRef = useRef(false)
  const projectFieldRef = useRef(null)
  const memberFieldRef = useRef(null)

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true
    setIsClosing(true)
    closeTimer.current = window.setTimeout(onClose, 180)
  }, [onClose])

  useEffect(() => {
    let isMounted = true

    protectedRequest('/api/teams/options')
      .then(({ data }) => {
        if (isMounted) {
          setProjects(data.projects)
          setMembers(data.members)
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(requestError.response?.data?.message || 'Unable to load team options.')
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    function handleKeyDown(event) {
      if (event.key === 'Escape') handleClose()
    }
    function handleOutsideClick(event) {
      if (!projectFieldRef.current?.contains(event.target)) {
        setIsProjectListOpen(false)
      }
      if (!memberFieldRef.current?.contains(event.target)) {
        setIsMemberListOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handleOutsideClick)
    return () => {
      isMounted = false
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handleOutsideClick)
      window.clearTimeout(closeTimer.current)
    }
  }, [handleClose])

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  function selectProject(projectId) {
    setForm((current) => ({ ...current, projectId: String(projectId) }))
    setIsProjectListOpen(false)
  }

  function toggleMember(memberId) {
    setForm((current) => {
      const isSelected = current.memberIds.includes(memberId)
      return {
        ...current,
        memberIds: isSelected
          ? current.memberIds.filter((id) => id !== memberId)
          : [...current.memberIds, memberId],
      }
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Team name is required.')
      return
    }
    if (!form.projectId) {
      setError('A project is required.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data } = await protectedRequest('/api/teams', {
        method: 'POST',
        data: {
          name: form.name.trim(),
          projectId: Number(form.projectId),
          memberIds: form.memberIds,
        },
      })
      onCreated(data)
      handleClose()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create team.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className={`project-modal-backdrop${isClosing ? ' is-closing' : ''}`}
      onMouseDown={(event) => event.target === event.currentTarget && handleClose()}
    >
      <section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="create-team-title">
        <div className="project-modal-header">
          <h2 id="create-team-title">Create Team</h2>
          <button type="button" onClick={handleClose} aria-label="Close create team form">×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            Team name
            <input name="name" value={form.name} onChange={updateField} maxLength={100} required />
          </label>

          <div className="team-dropdown-field" ref={projectFieldRef}>
            <span>Project</span>
            {isLoading && <p className="team-dropdown-status">Loading projects...</p>}
            {!isLoading && projects.length === 0 && (
              <p className="team-dropdown-status">No available projects</p>
            )}
            {!isLoading && projects.length > 0 && (
              <>
                <button
                  type="button"
                  className="team-dropdown-select"
                  onClick={() => setIsProjectListOpen((isOpen) => !isOpen)}
                  aria-expanded={isProjectListOpen}
                >
                  <span>
                    {projects.find((project) => String(project.id) === form.projectId)?.name || 'Select a project'}
                  </span>
                  <span aria-hidden="true">⌄</span>
                </button>
                {isProjectListOpen && (
                  <div className="team-dropdown-list">
                    {projects.map((project) => (
                      <button
                        type="button"
                        className={`team-dropdown-row${String(project.id) === form.projectId ? ' is-selected' : ''}`}
                        onClick={() => selectProject(project.id)}
                        key={project.id}
                      >
                        {project.name}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="team-dropdown-field" ref={memberFieldRef}>
            <span>Team members</span>
            {isLoading && <p className="team-dropdown-status">Loading users...</p>}
            {!isLoading && members.length === 0 && (
              <p className="team-dropdown-status">No users available</p>
            )}
            {!isLoading && members.length > 0 && (
              <>
                <button
                  type="button"
                  className="team-dropdown-select"
                  onClick={() => setIsMemberListOpen((isOpen) => !isOpen)}
                  aria-expanded={isMemberListOpen}
                >
                  <span>
                    {form.memberIds.length === 0
                      ? 'Select team members'
                      : `${form.memberIds.length} selected`}
                  </span>
                  <span aria-hidden="true">⌄</span>
                </button>
                {isMemberListOpen && (
                  <div className="team-dropdown-list">
                    {members.map((member) => {
                      const isSelected = form.memberIds.includes(member.id)
                      return (
                        <button
                          type="button"
                          className={`team-dropdown-row${isSelected ? ' is-selected' : ''}`}
                          onClick={() => toggleMember(member.id)}
                          key={member.id}
                          aria-pressed={isSelected}
                        >
                          <span>
                            {member.name} ({getRoleLabel(member.role)}{member.subRole ? ` · ${getRoleLabel(member.subRole)}` : ''})
                          </span>
                          <span className="team-dropdown-checkbox" aria-hidden="true" />
                        </button>
                      )
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {error && <p className="project-modal-error" role="alert">{error}</p>}

          <div className="project-modal-actions">
            <button type="button" className="home-button home-button-secondary" onClick={handleClose}>Cancel</button>
            <button type="submit" className="home-button home-button-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
