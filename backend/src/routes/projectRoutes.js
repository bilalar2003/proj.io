import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { createProject } from '../controllers/projectController.js'

const router = Router()

router.post('/', authenticate, createProject)

export default router
