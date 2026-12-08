import { Router } from 'express'
import { createAccount, login, logout, verifySignupEmail } from '../controllers/authController.js'
import { validateSignup } from '../controllers/validateSignup.js'

const router = Router()

router.post('/login', login)
router.post('/logout', logout)
router.post('/signup/verify-email', validateSignup, verifySignupEmail)
router.post('/signup', validateSignup, createAccount)

export default router
