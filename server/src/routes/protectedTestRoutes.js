import { Router } from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()

router.get('/student/test', authenticate, authorizeRoles('STUDENT'), (request, response) => {
  response.json({ success: true, message: 'Student test route reached.' })
})

router.get('/officer/test', authenticate, authorizeRoles('OFFICER'), (request, response) => {
  response.json({ success: true, message: 'Officer test route reached.' })
})

router.get('/admin/test', authenticate, authorizeRoles('ADMIN'), (request, response) => {
  response.json({ success: true, message: 'Admin test route reached.' })
})

export default router
