import { Router } from 'express'
import { body, query } from 'express-validator'
import { comment, dashboard, details, list, notifications, profile, readAllNotifications, readNotification, transition, updateOfficerProfile } from '../controllers/officerController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'
import { handleValidationErrors } from '../middleware/validation.js'

const router = Router()
const officerOnly = [authenticate, authorizeRoles('OFFICER')]
router.get('/dashboard', officerOnly, dashboard)
router.get('/grievances', officerOnly, [query('limit').optional().isInt({ min: 1, max: 50 }), handleValidationErrors], list)
router.get('/grievances/:id', officerOnly, details)
router.post('/grievances/:id/comments', officerOnly, [body('commentText').trim().isLength({ min: 2, max: 2000 }), handleValidationErrors], comment)
router.patch('/grievances/:id/status', officerOnly, [body('status').isIn(['UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED']), body('remark').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }), handleValidationErrors], transition)
router.get('/profile', officerOnly, profile)
router.put('/profile', officerOnly, [body('phone').matches(/^\d{10}$/).withMessage('Phone number must contain exactly 10 digits.'), handleValidationErrors], updateOfficerProfile)
router.get('/notifications', officerOnly, notifications)
router.patch('/notifications/:id/read', officerOnly, readNotification)
router.patch('/notifications/read-all', officerOnly, readAllNotifications)
export default router
