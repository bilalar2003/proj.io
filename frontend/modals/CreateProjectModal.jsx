import { useCallback, useEffect, useRef, useState } from 'react'
import { protectedRequest } from '../src/api.js'
import './modal.css'

export default function CreateProjectModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isClosing, setIsClosing] = useState(false)
  const closeTimer = useRef(null)
  const isClosingRef = useRef(false)

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true
    setIsClosing(true)
    closeTimer.current = window.setTimeout(onClose, 180)
  }, [onClose])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') handleClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      window.clearTimeout(closeTimer.current)
    }
  }, [handleClose])

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Project name is required.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data } = await protectedRequest('/api/projects', {
        method: 'POST',
        data: {
          name: form.name.trim(),
          description: form.description.trim(),
        },
      })
      onCreated(data)
      handleClose()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create project.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className={`project-modal-backdrop${isClosing ? ' is-closing' : ''}`}
      onMouseDown={(event) => event.target === event.currentTarget && handleClose()}
    >
      <section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="create-project-title">
        <div className="project-modal-header">
          <h2 id="create-project-title">Create Project</h2>
          <button type="button" onClick={handleClose} aria-label="Close create project form">×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            Project name
            <input name="name" value={form.name} onChange={updateField} maxLength={100} required />
          </label>
          <label>
            Project description
            <textarea name="description" value={form.description} onChange={updateField} maxLength={1000} />
          </label>
          {error && <p className="project-modal-error" role="alert">{error}</p>}

          <div className="project-modal-actions">
            <button type="button" className="home-button home-button-secondary" onClick={handleClose}>Cancel</button>
            <button type="submit" className="home-button home-button-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
