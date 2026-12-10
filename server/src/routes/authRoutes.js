import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { body } from 'express-validator'
import { authTest, login, logout, me, register } from '../controllers/authController.js'
import { optionalAuthenticate, authenticate } from '../middleware/authMiddleware.js'
import { handleValidationErrors } from '../middleware/validation.js'

const router = Router()
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Too many authentication attempts. Please try again later.' } })
const email = body('email').trim().isEmail().withMessage('A valid email is required.').normalizeEmail()
const password = body('password').isString().isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
const courseOptions = ['B.Tech']
const branchOptions = ['CS', 'AIDS', 'IT', 'CSAI', 'CSAIML', 'Computer Engineering', 'Information Technology', 'Electronics Engineering', 'Mechanical Engineering', 'Civil Engineering']

const registrationRules = [
  body('firstName').trim().notEmpty().withMessage('First name is required.'),
  body('lastName').trim().notEmpty().withMessage('Last name is required.'),
  body('studentId').trim().notEmpty().withMessage('Student ID is required.'),
  email,
  body('phone').optional({ values: 'falsy' }).matches(/^\d{10}$/).withMessage('Phone number must contain exactly 10 digits.'),
  body('course').optional({ values: 'falsy' }).isIn(courseOptions).withMessage('Select a valid course.'),
  body('branch').optional({ values: 'falsy' }).isIn(branchOptions).withMessage('Select a valid branch.'),
  body('year').optional({ values: 'falsy' }).isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4.'),
  body('division').optional({ values: 'falsy' }).matches(/^[A-Z]$/).withMessage('Division must be a letter from A to Z.'),
  body('batch').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  password,
  body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords must match.'),
  handleValidationErrors,
]

router.post('/register', authLimiter, registrationRules, register)
router.post('/login', authLimiter, [email, password, handleValidationErrors], login)
router.post('/logout', logout)
router.get('/me', optionalAuthenticate, me)
router.get('/test', authenticate, authTest)

export default router
