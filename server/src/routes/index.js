import { Router } from 'express'
import authRoutes from './authRoutes.js'
import adminRoutes from './adminRoutes.js'
import attachmentRoutes from './attachmentRoutes.js'
import catalogRoutes from './catalogRoutes.js'
import grievanceRoutes from './grievanceRoutes.js'
import healthRoutes from './healthRoutes.js'
import notificationRoutes from './notificationRoutes.js'
import officerRoutes from './officerRoutes.js'
import protectedTestRoutes from './protectedTestRoutes.js'
import studentRoutes from './studentRoutes.js'

const router = Router()

router.use('/health', healthRoutes)
router.use('/auth', authRoutes)
router.use('/attachments', attachmentRoutes)
router.use(protectedTestRoutes)
router.use('/students', studentRoutes)
router.use('/grievances', grievanceRoutes)
router.use('/notifications', notificationRoutes)
router.use(catalogRoutes)

router.use('/officers', officerRoutes)
router.use('/admin', adminRoutes)

export default router
