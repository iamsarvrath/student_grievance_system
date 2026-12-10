import { Router } from 'express'
import { getDatabaseHealthStatus, getHealth } from '../controllers/healthController.js'

const router = Router()

router.get('/', getHealth)
router.get('/db', getDatabaseHealthStatus)

export default router
