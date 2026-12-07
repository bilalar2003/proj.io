
import jwt from 'jsonwebtoken'

export default function authenticate(req, res, next) {
  const authorization = req.get('Authorization')

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  const token = authorization.split(' ')[1]

  if (!process.env.JWT_ACCESS_SECRET) {
    console.error('JWT_ACCESS_SECRET must be configured.')
    return res.status(500).json({ message: 'Authentication is not configured.' })
  }

  try {
    const user = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

    if (!user.sub || !['admin', 'team_lead', 'team_member'].includes(user.role)) {
      return res.status(401).json({ message: 'Invalid access token.' })
    }
    // user.sub stores authenticated user's ID.
    req.user = {
      id: user.sub,
      role: user.role,
    }

    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired access token.' })
  }
}
