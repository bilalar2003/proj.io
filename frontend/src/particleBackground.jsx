import Particles from '@tsparticles/react'

const options = {
  fullScreen: { enable: false },
  background: { color: 'transparent' },
  fpsLimit: 60,
  particles: {
    number: { value: 200 },
    paint: {
      color: { value: '#000000' },
      fill: { enable: true, opacity: 0.3 },
    },
    links: {
      enable: true,
      color: '#000000',
      distance: 100,
      opacity: 0.2,
      width: 1,
    },
    move: {
      enable: true,
      speed: 0.6,
      direction: 'none',
      random: true,
      straight: false,
      outModes: { default: 'bounce' },
    },
    opacity: { value: 1 },
    size: { value: { min: 2, max: 4 } },
  },
  detectRetina: true,
}

function distributeParticles(container) {
  const count = container.particles.count
  const { width, height } = container.canvas.size
  const columns = Math.ceil(Math.sqrt((count * width) / height))
  const rows = Math.ceil(count / columns)
  const cellWidth = width / columns
  const cellHeight = height / rows

  for (let index = 0; index < count; index++) {
    const particle = container.particles.get(index)
    if (!particle) continue

    const x = (index % columns + 0.5) * cellWidth + (Math.random() - 0.5) * cellWidth * 0.4
    const y = (Math.floor(index / columns) + 0.5) * cellHeight + (Math.random() - 0.5) * cellHeight * 0.4

    particle.position.x = x
    particle.position.y = y
    particle.initialPosition.x = x
    particle.initialPosition.y = y
  }
}

export default function ParticleBackground() {
  return (
    <div className="particle-background" aria-hidden="true">
      <Particles
        id="proj-particles"
        options={options}
        particlesLoaded={distributeParticles}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  )
}
