import pool from '../config/db.js'

export async function createProject(req, res) {
  if (req.user.role !== 'team_lead') {
    return res.status(403).json({ message: 'Only Team Leads can create projects.' })
  }

  const { name, description = '' } = req.body || {}
  const projectName = typeof name === 'string' ? name.trim() : ''
  const descriptionValue = typeof description === 'string' ? description.trim() : ''

  if (!projectName || projectName.length > 100) {
    return res.status(400).json({ message: 'Project name is required and must be 100 characters or less.' })
  }
  if (descriptionValue.length > 1000) {
    return res.status(400).json({ message: 'Description must be 1000 characters or less.' })
  }
  if (description !== undefined && description !== null && typeof description !== 'string') {
    return res.status(400).json({ message: 'Description must be text.' })
  }

  try {
    const project = await pool.query(
      `INSERT INTO projects (name, description, team_lead_id)
       VALUES ($1, NULLIF($2, ''), $3)
       RETURNING id, name, description`,
      [projectName, descriptionValue, req.user.id]
    )

    res.status(201).json(project.rows[0])
  } catch (error) {
    console.error('Unable to create project:', error)
    res.status(500).json({ message: 'Unable to create project.' })
  }
}
