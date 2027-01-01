import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { createTeam, getTeamOptions } from '../controllers/teamController.js'

const router = Router()

router.get('/options', authenticate, getTeamOptions)
router.post('/', authenticate, createTeam)

export default router
