import { addComment, getDashboard, getDetails, getNotifications, getProfile, listGrievances, markNotificationRead, updateProfile } from '../services/officerService.js'
import { markAllNotificationsRead } from '../services/studentService.js'
import { transitionGrievance } from '../services/grievanceWorkflowService.js'

export async function dashboard(request, response) { response.json({ success: true, data: await getDashboard(request.user.id) }) }
export async function list(request, response) { response.json({ success: true, data: await listGrievances(request.user.id, request.query) }) }
export async function details(request, response) { response.json({ success: true, data: { grievance: await getDetails(request.user.id, Number(request.params.id)) } }) }
export async function comment(request, response) { response.status(201).json({ success: true, data: { grievance: await addComment(request.user.id, Number(request.params.id), request.body.commentText) } }) }
export async function transition(request, response) { response.json({ success: true, message: 'Workflow transition completed.', data: await transitionGrievance({ grievanceId: Number(request.params.id), actorUserId: request.user.id, role: 'OFFICER', nextStatus: request.body.status, remark: request.body.remark }) }) }
export async function profile(request, response) { response.json({ success: true, data: { profile: await getProfile(request.user.id) } }) }
export async function updateOfficerProfile(request, response) { response.json({ success: true, data: { profile: await updateProfile(request.user.id, request.body.phone) } }) }
export async function notifications(request, response) { response.json({ success: true, data: { notifications: await getNotifications(request.user.id) } }) }
export async function readNotification(request, response) { response.json({ success: true, data: { notification: await markNotificationRead(request.user.id, Number(request.params.id)) } }) }
export async function readAllNotifications(request, response) { response.json({ success: true, data: { notifications: await markAllNotificationsRead(request.user.id) } }) }
