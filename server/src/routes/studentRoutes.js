import { Router } from 'express'
import { body } from 'express-validator'
import { dashboard, profile, updateStudentProfile } from '../controllers/studentController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'
import { handleValidationErrors } from '../middleware/validation.js'

const router = Router()
const studentOnly = [authenticate, authorizeRoles('STUDENT')]

router.get('/dashboard', studentOnly, dashboard)
router.get('/profile', studentOnly, profile)
router.put('/profile', studentOnly, [body('phone').matches(/^\d{10}$/).withMessage('Phone number must contain exactly 10 digits.'), handleValidationErrors], updateStudentProfile)

export default router
