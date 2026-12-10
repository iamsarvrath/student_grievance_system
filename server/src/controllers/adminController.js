import { createCategory, createDepartment, createOfficer, getDashboard, getProfile, listAllGrievances, listCategories, listDepartments, listOfficers, listStudents, listUsers, setOfficerActive, setUserActive, updateCategory, updateDepartment } from '../services/adminService.js'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../services/studentService.js'
import { assignGrievance } from '../services/grievanceWorkflowService.js'

export async function dashboard(request, response) { response.json({ success: true, data: await getDashboard() }) }
export async function users(request, response) { response.json({ success: true, data: { users: await listUsers(request.query) } }) }
export async function students(request, response) { response.json({ success: true, data: { students: await listStudents(request.query) } }) }
export async function officers(request, response) { response.json({ success: true, data: { officers: await listOfficers() } }) }
export async function createOfficerAccount(request, response) { response.status(201).json({ success: true, data: { officer: await createOfficer(request.body) } }) }
export async function activateUser(request, response) { response.json({ success: true, data: { user: await setUserActive(request.params.id, request.body.isActive) } }) }
export async function activateOfficer(request, response) { response.json({ success: true, data: { officer: await setOfficerActive(request.params.id, request.body.isActive) } }) }
export async function departments(request, response) { response.json({ success: true, data: { departments: await listDepartments() } }) }
export async function createDepartmentRecord(request, response) { response.status(201).json({ success: true, data: { department: await createDepartment(request.body) } }) }
export async function updateDepartmentRecord(request, response) { response.json({ success: true, data: { department: await updateDepartment(request.params.id, request.body) } }) }
export async function categories(request, response) { response.json({ success: true, data: { categories: await listCategories() } }) }
export async function createCategoryRecord(request, response) { response.status(201).json({ success: true, data: { category: await createCategory(request.body) } }) }
export async function updateCategoryRecord(request, response) { response.json({ success: true, data: { category: await updateCategory(request.params.id, request.body) } }) }
export async function grievances(request, response) { response.json({ success: true, data: { grievances: await listAllGrievances(request.query) } }) }
export async function assign(request, response) { response.json({ success: true, data: { transition: await assignGrievance(Number(request.params.id), Number(request.body.officerId), request.user.id, 'ADMIN', request.body.remark || 'Grievance assigned by administrator.') } }) }
export async function profile(request, response) { response.json({ success: true, data: { profile: await getProfile(request.user.id) } }) }
export async function notifications(request, response) { response.json({ success: true, data: { notifications: await getNotifications(request.user.id) } }) }
export async function readNotification(request, response) { response.json({ success: true, data: { notification: await markNotificationRead(request.user.id, Number(request.params.id)) } }) }
export async function readAllNotifications(request, response) { response.json({ success: true, data: { notifications: await markAllNotificationsRead(request.user.id) } }) }
