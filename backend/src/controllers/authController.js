import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth',
  }
}

function clearRefreshCookie(res) {
  res.clearCookie('refreshToken', refreshCookieOptions())
}

export async function login(req, res) {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }
  if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
    console.error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be configured.')
    return res.status(500).json({ message: 'Login is not configured.' })
  }

  try {
    const result = await pool.query(
      'SELECT id, email, password, role FROM users WHERE lower(email) = lower($1) LIMIT 1',
      [email.trim()],
    )
    const user = result.rows[0]
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const accessToken = jwt.sign(
      { sub: String(user.id), email: user.email, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' },
    )
    const refreshToken = jwt.sign(
      { sub: String(user.id) },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' },
    )

    res.cookie('refreshToken', refreshToken, {
      ...refreshCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    res.json({ accessToken })
  } catch (error) {
    console.error('Login failed:', error)
    res.status(500).json({ message: 'Unable to log in.' })
  }
}

export async function refresh(req, res) {
  const refreshToken = req.cookies?.refreshToken
  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token is required.' })
  }
  if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
    console.error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be configured.')
    return res.status(500).json({ message: 'Token refresh is not configured.' })
  }

  let payload
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
  } catch {
    clearRefreshCookie(res)
    return res.status(401).json({ message: 'Refresh token is invalid or expired.' })
  }

  try {
    const result = await pool.query(
      'SELECT id, email, role FROM users WHERE id = $1 LIMIT 1',
      [payload.sub],
    )
    const user = result.rows[0]
    if (!user) {
      clearRefreshCookie(res)
      return res.status(401).json({ message: 'Refresh token is invalid or expired.' })
    }

    const accessToken = jwt.sign(
      { sub: String(user.id), email: user.email, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' },
    )
    res.json({ accessToken })
  } catch (error) {
    console.error('Token refresh failed:', error)
    res.status(500).json({ message: 'Unable to refresh access token.' })
  }
}

export function logout(req, res) {
  clearRefreshCookie(res)
  res.status(200).json({ message: 'Logged out.' })
}

export async function verifySignupEmail(req, res) {
  try {
    const { email } = req.body

    const result = await pool.query(
      'SELECT 1 FROM users WHERE lower(email) = lower($1) LIMIT 1',
      [email.trim()],
    )

    if (result.rowCount) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    res.status(200).json({ message: 'Sign-up details verified.' })
  } catch (error) {
    console.error('Sign-up email verification failed:', error)
    res.status(500).json({ message: 'Unable to verify your sign-up details.' })
  }
}

export async function createAccount(req, res) {
  try {
    const {
      name, gender, date_of_birth: dateOfBirth, email, password, role,
      sub_role: subRole,
    } = req.body

    const passwordHash = await bcrypt.hash(password, 12)

    await pool.query(
      `INSERT INTO users (name, gender, date_of_birth, email, password, role, sub_role)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        name.trim(),
        gender,
        dateOfBirth,
        email.trim().toLowerCase(),
        passwordHash,
        role,
        subRole || null,
      ],
    )

    res.status(201).json({ message: 'Account created.' })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    console.error('Sign-up failed:', error)
    res.status(500).json({ message: 'Unable to create your account.' })
  }
}
