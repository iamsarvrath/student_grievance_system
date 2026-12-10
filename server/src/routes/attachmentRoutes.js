import { Router } from 'express'
import { downloadAttachment } from '../controllers/attachmentController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'

const router = Router()
router.get('/:id/download', authenticate, authorizeRoles('STUDENT', 'OFFICER', 'ADMIN'), downloadAttachment)
export default router
