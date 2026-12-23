import pool from '../config/db.js'

export async function getHomeDashboard(req, res) {
  try {
    const result = await pool.query(
      `WITH accessible_teams AS (
         SELECT teams.id, teams.name, teams.project_id,
                projects.description, projects.team_lead_id
         FROM teams
         JOIN projects ON projects.id = teams.project_id
         WHERE $2 = 'admin'
            OR ($2 = 'team_lead' AND projects.team_lead_id = $1)
            OR ($2 = 'team_member' AND EXISTS (
              SELECT 1
              FROM team_members
              WHERE team_members.team_id = teams.id
                AND team_members.user_id = $1
            ))
       ),
       accessible_projects AS (
         SELECT projects.id, projects.name, projects.description,
                teams.id AS team_id, teams.name AS team_name
         FROM projects
         LEFT JOIN teams ON teams.project_id = projects.id
         WHERE $2 = 'admin'
            OR ($2 = 'team_lead' AND projects.team_lead_id = $1)
            OR ($2 = 'team_member' AND teams.id IN (
              SELECT id FROM accessible_teams
            ))
       ),
       accessible_tasks AS (
         SELECT tasks.id, tasks.title, tasks.status, tasks.priority,
                accessible_teams.name AS team_name
         FROM tasks
         JOIN accessible_teams ON accessible_teams.id = tasks.team_id
         WHERE $2 <> 'team_member' OR tasks.assigned_to = $1
       )
       SELECT
         (SELECT name FROM users WHERE id = $1) AS "userName",
           (SELECT role FROM users WHERE id = $1) AS "userRole",
         (SELECT count(*)::int FROM accessible_teams) AS "teamCount",
         COALESCE((
           SELECT json_agg(
             json_build_object(
               'id', teams.id::text,
               'name', teams.name,
               'description', teams.description,
               'yourRole', CASE
                 WHEN teams.team_lead_id = $1 THEN 'team_lead'
                 WHEN EXISTS (
                   SELECT 1
                   FROM team_members
                   WHERE team_members.team_id = teams.id
                     AND team_members.user_id = $1
                 ) THEN 'team_member'
                 ELSE 'admin'
               END,
               'members', COALESCE((
                 SELECT json_agg(json_build_object(
                   'id', users.id::text,
                   'name', users.name,
                   'role', users.role
                 ) ORDER BY users.id)
                 FROM team_members
                 JOIN users ON users.id = team_members.user_id
                 WHERE team_members.team_id = teams.id
               ), '[]'::json)
             ) ORDER BY teams.id
           )
           FROM accessible_teams AS teams
         ), '[]'::json) AS teams,
         (SELECT count(*)::int
          FROM channels
          JOIN accessible_teams ON accessible_teams.id = channels.team_id
         ) AS "channelCount",
         COALESCE((
           SELECT json_agg(
             json_build_object(
               'id', channels.id::text,
               'name', channels.name,
               'teamName', accessible_teams.name,
               'latestMessages', COALESCE((
                 SELECT json_agg(json_build_object(
                   'id', recent_messages.id::text,
                   'message', recent_messages.message,
                   'createdBy', recent_messages.created_by,
                   'createdAt', recent_messages.created_at
                 ) ORDER BY recent_messages.created_at DESC)
                 FROM (
                   SELECT messages.id, messages.message,
                          users.name AS created_by, messages.created_at
                   FROM messages
                   JOIN users ON users.id = messages.created_by
                   WHERE messages.channel_id = channels.id
                   ORDER BY messages.created_at DESC, messages.id DESC
                   LIMIT 3
                 ) AS recent_messages
               ), '[]'::json)
             ) ORDER BY channels.id
           )
           FROM channels
           JOIN accessible_teams ON accessible_teams.id = channels.team_id
         ), '[]'::json) AS channels,
         (SELECT count(*)::int FROM accessible_projects) AS "projectCount",
         COALESCE((
           SELECT json_agg(json_build_object(
             'id', projects.id::text,
             'name', projects.name,
             'description', projects.description,
             'team', CASE
               WHEN projects.team_id IS NOT NULL THEN
                 json_build_object('id', projects.team_id::text, 'name', projects.team_name)
             END
           ) ORDER BY projects.id)
           FROM accessible_projects AS projects
         ), '[]'::json) AS projects,
         (SELECT count(*)::int FROM accessible_tasks) AS "taskCount",
         COALESCE((
           SELECT json_agg(json_build_object(
             'id', tasks.id::text,
             'title', tasks.title,
             'status', tasks.status,
             'priority', tasks.priority,
             'teamName', tasks.team_name
           ) ORDER BY tasks.id)
           FROM accessible_tasks AS tasks
         ), '[]'::json) AS tasks`,
      [req.user.id, req.user.role],
    )

    res.json(result.rows[0])
  } catch (error) {
    console.error('Unable to fetch dashboard data:', error)
    res.status(500).json({ message: 'Unable to fetch dashboard data.' })
  }
}
