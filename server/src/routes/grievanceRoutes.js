import { Router } from 'express'
import { body, query } from 'express-validator'
import { close, comment, comments, create, details, feedback, list, reopen, submitFeedback, transition, updates } from '../controllers/grievanceController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'
import { handleValidationErrors } from '../middleware/validation.js'
import { grievanceUpload } from '../middleware/uploadMiddleware.js'

const router = Router()
const studentOnly = [authenticate, authorizeRoles('STUDENT')]
const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
const statuses = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED']

const createRules = [
  body('title').trim().isLength({ min: 10, max: 200 }).withMessage('Title must be between 10 and 200 characters.'),
  body('description').trim().isLength({ min: 20, max: 10000 }).withMessage('Description must be between 20 and 10000 characters.'),
  body('categoryId').isInt({ min: 1 }).withMessage('A valid category is required.'),
  body('departmentId').isInt({ min: 1 }).withMessage('A valid department is required.'),
  body('priority').isIn(priorities).withMessage('Priority is invalid.'),
  handleValidationErrors,
]

const listRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive number.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.'),
  query('status').optional().isIn(['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED']),
  query('priority').optional().isIn(priorities),
  handleValidationErrors,
]

router.get('/', studentOnly, listRules, list)
router.post('/', studentOnly, grievanceUpload.single('attachment'), createRules, create)
router.patch('/:id/status', authenticate, [body('status').isIn(statuses).withMessage('Status is invalid.'), body('remark').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }).withMessage('Remark is too long.'), body('assignedOfficerId').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('Officer ID is invalid.'), handleValidationErrors], transition)
router.get('/:id', studentOnly, details)
router.get('/:id/updates', studentOnly, updates)
router.get('/:id/comments', studentOnly, comments)
router.post('/:id/comments', studentOnly, [body('commentText').trim().isLength({ min: 2, max: 2000 }).withMessage('Comment must be between 2 and 2000 characters.'), handleValidationErrors], comment)
router.post('/:id/reopen', studentOnly, [body('reason').trim().isLength({ min: 10, max: 2000 }).withMessage('Reopen reason must be between 10 and 2000 characters.'), handleValidationErrors], reopen)
router.post('/:id/close', studentOnly, [body('remark').trim().isLength({ min: 10, max: 2000 }).withMessage('Closure remark must be between 10 and 2000 characters.'), handleValidationErrors], close)
router.get('/:id/feedback', studentOnly, feedback)
router.post('/:id/feedback', studentOnly, [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'), body('comment').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }).withMessage('Feedback comment is too long.'), handleValidationErrors], submitFeedback)

export default router
