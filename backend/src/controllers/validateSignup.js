const genders = new Set(['male', 'female', 'prefer_not_to_say'])
const subRoles = new Set(['software_engineer', 'qa_tester'])

export function validateSignup(req, res, next) {
  const body = req.body || {}
  const { name, gender, date_of_birth: dateOfBirth, email, password } = body
  const dateIsValid = !Number.isNaN(Date.parse(dateOfBirth)) &&
    new Date(dateOfBirth).toISOString().slice(0, 10) === dateOfBirth
  // new Date(dateOfBirth): Creates a JavaScript Date object.
  // .toISOString(): Converts the date into ISO format (YYYY-MM-DDTHH:mm:ss.sssZ).
  // .slice(0, 10): Extracts only the date portion (YYYY-MM-DD).
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Please enter your name.' })
  }
  if (name.trim().length > 100) {
    return res.status(400).json({ message: 'Name must be 100 characters or fewer.' })
  }
  if (!genders.has(gender)) {
    return res.status(400).json({ message: 'Please select a valid gender.' })
  }
  if (!dateIsValid) {
    return res.status(400).json({ message: 'Please enter a valid date of birth.' })
  }
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' })
  }
  if (email.length > 255) {
    return res.status(400).json({ message: 'Email must be 255 characters or fewer.' })
  }
  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Please enter a password.' })
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' })
  }
  if (password.length > 255) {
    return res.status(400).json({ message: 'Password must be 255 characters or fewer.' })
  }
  if (!/[^\w\s]/.test(password)) {
    return res.status(400).json({ message: 'Password must include at least one special character.' })
  }

  if (req.route.path === '/signup') {
    const { role, sub_role: subRole } = body
    const validRole = role === 'team_lead' || role === 'team_member'

    if (!validRole) {
      return res.status(400).json({ message: 'Please select Team Lead or Team Member.' })
    }
    if (role === 'team_lead' && subRole != null) {
      return res.status(400).json({ message: 'Team Leads cannot have a sub-role.' })
    }
    if (role === 'team_member' && !subRoles.has(subRole)) {
      return res.status(400).json({ message: 'Please select a valid sub-role for Team Member.' })
    }
  }

  next()
}
