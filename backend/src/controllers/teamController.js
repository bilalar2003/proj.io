import pool from '../config/db.js'

export async function getTeamOptions(req, res) {
  if (req.user.role !== 'team_lead') {
    return res.status(403).json({ message: 'Only Team Leads can create teams.' })
  }

  try {
    const [projects, members] = await Promise.all([
      pool.query(
        `SELECT projects.id, projects.name
         FROM projects
         LEFT JOIN teams ON teams.project_id = projects.id
         WHERE projects.team_lead_id = $1
           AND teams.id IS NULL
         ORDER BY projects.name`,
        [req.user.id]
      ),
      pool.query(
        `SELECT id, name, role, sub_role AS "subRole"
         FROM users
         WHERE role = 'team_member'
         ORDER BY name`
      ),
    ])

    res.json({
      projects: projects.rows,
      members: members.rows,
    })
  } catch (error) {
    console.error('Unable to fetch team creation options:', error)
    res.status(500).json({ message: 'Unable to fetch team creation options.' })
  }
}

export async function createTeam(req, res) {
  if (req.user.role !== 'team_lead') {
    return res.status(403).json({ message: 'Only Team Leads can create teams.' })
  }

  const { name, projectId, memberIds = [] } = req.body || {}
  const teamName = typeof name === 'string' ? name.trim() : ''
  const selectedMemberIds = Array.isArray(memberIds)
    ? [...new Set(memberIds)]
    : null

  if (!teamName || teamName.length > 100) {
    return res.status(400).json({ message: 'Team name is required and must be 100 characters or less.' })
  }
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return res.status(400).json({ message: 'A valid project is required.' })
  }
  if (!selectedMemberIds || !selectedMemberIds.every((id) => Number.isInteger(id) && id > 0)) {
    return res.status(400).json({ message: 'Selected team members are invalid.' })
  }

  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    let teamMembers = []

    const project = await client.query(
      `SELECT projects.id, projects.description
       FROM projects
       LEFT JOIN teams ON teams.project_id = projects.id
       WHERE projects.id = $1
         AND projects.team_lead_id = $2
         AND teams.id IS NULL`,
      [projectId, req.user.id]
    )

    if (project.rowCount === 0) {
      await client.query('ROLLBACK')
      return res.status(400).json({ message: 'Project is unavailable or already has a team.' })
    }

    if (selectedMemberIds.length > 0) {
      const validMembers = await client.query(
        `SELECT id, name, role, sub_role AS "subRole"
         FROM users
         WHERE role = 'team_member'
           AND id = ANY($1::bigint[])`,
        [selectedMemberIds]
      )
      if (validMembers.rowCount !== selectedMemberIds.length) {
        await client.query('ROLLBACK')
        return res.status(400).json({ message: 'One or more selected team members are invalid.' })
      }
      teamMembers = validMembers.rows
    }

    const team = await client.query(
      `INSERT INTO teams (name, project_id)
       VALUES ($1, $2)
       RETURNING id, name, project_id`,
      [teamName, projectId]
    )
    const teamRow = team.rows[0]

    if (selectedMemberIds.length > 0) {
      await client.query(
        `INSERT INTO team_members (team_id, user_id)
         SELECT $1, member_id
         FROM unnest($2::bigint[]) AS member_id
         ON CONFLICT DO NOTHING`,
        [teamRow.id, selectedMemberIds]
      )
    }

    await client.query('COMMIT')

    res.status(201).json({
      projectId: String(projectId),
      team: {
        id: String(teamRow.id),
        name: teamRow.name,
        description: project.rows[0].description,
        yourRole: 'team_lead',
        members: teamMembers,
      },
    })
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Unable to create team:', error)
    res.status(500).json({ message: 'Unable to create team.' })
  } finally {
    client.release()
  }
}
