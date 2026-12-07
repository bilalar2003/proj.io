import { Router } from 'express'
import { getHomeDashboard } from '../controllers/dashboardController.js'
import authenticate from '../middleware/authenticate.js'

const router = Router()

router.get('/home', authenticate, getHomeDashboard)

export default router
