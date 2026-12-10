import { Router } from 'express'
import { categories, departments } from '../controllers/catalogController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()
const studentOnly = [authenticate, authorizeRoles('STUDENT')]

router.get('/categories', studentOnly, categories)
router.get('/departments', studentOnly, departments)

export default router
