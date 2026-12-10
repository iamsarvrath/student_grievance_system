import { Router } from 'express'
import { listNotifications, readAllNotifications, readNotification } from '../controllers/notificationController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()
const studentOnly = [authenticate, authorizeRoles('STUDENT')]

router.get('/', studentOnly, listNotifications)
router.patch('/:id/read', studentOnly, readNotification)
router.patch('/read-all', studentOnly, readAllNotifications)

export default router
