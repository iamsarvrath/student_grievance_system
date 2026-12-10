import { Router } from 'express'
import { body, query } from 'express-validator'
import { activateOfficer, activateUser, assign, categories, createCategoryRecord, createDepartmentRecord, createOfficerAccount, dashboard, departments, grievances, notifications, officers, profile, readAllNotifications, readNotification, students, updateCategoryRecord, updateDepartmentRecord, users } from '../controllers/adminController.js'
import { authenticate } from '../middleware/authMiddleware.js'
import { authorizeRoles } from '../middleware/roleMiddleware.js'
import { handleValidationErrors } from '../middleware/validation.js'

const router = Router()
const adminOnly = [authenticate, authorizeRoles('ADMIN')]
router.get('/dashboard', adminOnly, dashboard)
router.get('/users', adminOnly, [query('role').optional().isIn(['STUDENT', 'OFFICER', 'ADMIN']), handleValidationErrors], users)
router.patch('/users/:id/status', adminOnly, [body('isActive').isBoolean(), handleValidationErrors], activateUser)
router.get('/students', adminOnly, students)
router.get('/officers', adminOnly, officers)
router.post('/officers', adminOnly, [body('firstName').trim().notEmpty(), body('lastName').trim().notEmpty(), body('email').isEmail(), body('employeeId').trim().notEmpty(), body('departmentId').isInt({ min: 1 }), body('designation').trim().notEmpty(), body('temporaryPassword').isLength({ min: 8 }), handleValidationErrors], createOfficerAccount)
router.patch('/officers/:id/status', adminOnly, [body('isActive').isBoolean(), handleValidationErrors], activateOfficer)
router.get('/departments', adminOnly, departments)
router.post('/departments', adminOnly, [body('name').trim().isLength({ min: 2, max: 120 }), handleValidationErrors], createDepartmentRecord)
router.put('/departments/:id', adminOnly, [body('name').trim().isLength({ min: 2, max: 120 }), handleValidationErrors], updateDepartmentRecord)
router.get('/categories', adminOnly, categories)
router.post('/categories', adminOnly, [body('name').trim().isLength({ min: 2, max: 150 }), body('departmentId').isInt({ min: 1 }), handleValidationErrors], createCategoryRecord)
router.put('/categories/:id', adminOnly, [body('name').trim().isLength({ min: 2, max: 150 }), body('departmentId').isInt({ min: 1 }), handleValidationErrors], updateCategoryRecord)
router.get('/grievances', adminOnly, grievances)
router.patch('/grievances/:id/assign', adminOnly, [body('officerId').isInt({ min: 1 }), handleValidationErrors], assign)
router.get('/profile', adminOnly, profile)
router.get('/notifications', adminOnly, notifications)
router.patch('/notifications/:id/read', adminOnly, readNotification)
router.patch('/notifications/read-all', adminOnly, readAllNotifications)
export default router
