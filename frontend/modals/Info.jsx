import { useEffect, useState } from 'react'
import './info.css'

function Info({ onClose, onGetStarted }) {
  const [isClosing, setIsClosing] = useState(false)
  const features = [
    {
      title: 'Vast roles',
      description: 'Lead a project, its manager, or a contributor.',
      icon: '/info-roles.svg',
    },
    {
      title: 'Create and keep track of tasks',
      description: 'Stay organized with an intuitive task board.',
      icon: '/info-tasks.svg',
    },
    {
      title: 'Communicate with members in real-time',
      description: 'Discuss, share updates, and stay in sync.',
      icon: '/info-chat.svg',
    },
    {
      title: 'Manage your projects seamlessly',
      description: 'Track progress and meet your goals, effortlessly.',
      icon: '/info-projects.svg',
    },
  ]

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !isClosing) {
        setIsClosing(true)
        window.setTimeout(onClose, 180)
      }
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isClosing, onClose]) // onClose added here:
  // React's rule to include external values used in a useEffect in its dependency array.

  const closeModal = () => {
    if (isClosing)
      return
    setIsClosing(true)
    window.setTimeout(onClose, 180)
  }

  return (
    <div className={`info-backdrop${isClosing ? ' is-closing' : ''}`} role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget)
        closeModal()
    }}>
      <section className="info-modal" role="dialog" aria-modal="true" aria-labelledby="info-title">
        <button type="button" className="info-close" aria-label="Close" onClick={closeModal}>
          <span aria-hidden="true">×</span>
        </button>
        <h2 id="info-title" className="info-brand">proj<span>.</span>io</h2>
        <p className="info-description">
          A modern project management platform to help teams<br />
          work smarter, stay aligned, and achieve more together.
        </p>
        <div className="info-grid">
          {features.map((feature) => (
            <article className="info-card" key={feature.title}>
              <div className="info-icon">
                <img src={feature.icon} alt="" />
              </div>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </article>
          ))}
        </div>
        <button type="button" className="info-start" onClick={onGetStarted}>Get Started</button>
      </section>
    </div>
  )
}

export default Info
