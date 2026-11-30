import bcrypt from 'bcrypt'
import pool from '../config/db.js'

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
