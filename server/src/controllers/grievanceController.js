import { addComment, addFeedback, createGrievance, getComments, getFeedback, getGrievanceDetails, getUpdates, listGrievances, reopenGrievance } from '../services/studentService.js'
import { closeGrievance, transitionGrievance } from '../services/grievanceWorkflowService.js'

export async function list(request, response) {
  const query = request.query
  const data = await listGrievances(request.user.id, {
    search: typeof query.search === 'string' ? query.search.trim() : '',
    status: query.status,
    priority: query.priority,
    categoryId: Number(query.categoryId),
    departmentId: Number(query.departmentId),
    dateFrom: query.dateFrom,
    dateTo: query.dateTo,
    page: query.page,
    limit: query.limit,
    sort: query.sort,
  })
  response.json({ success: true, data })
}

export async function create(request, response) {
  const data = await createGrievance(request.user.id, request.body, request.file)
  response.status(201).json({ success: true, message: 'Grievance submitted.', data: { grievance: data } })
}

export async function details(request, response) {
  response.json({ success: true, data: { grievance: await getGrievanceDetails(request.user.id, Number(request.params.id)) } })
}

export async function updates(request, response) {
  response.json({ success: true, data: { updates: await getUpdates(request.user.id, Number(request.params.id)) } })
}

export async function comments(request, response) {
  response.json({ success: true, data: { comments: await getComments(request.user.id, Number(request.params.id)) } })
}

export async function comment(request, response) {
  response.status(201).json({ success: true, message: 'Comment added.', data: { comments: await addComment(request.user.id, Number(request.params.id), request.body.commentText) } })
}

export async function reopen(request, response) {
  response.json({ success: true, message: 'Grievance reopened.', data: { grievance: await reopenGrievance(request.user.id, Number(request.params.id), request.body.reason) } })
}

export async function transition(request, response) {
  const result = await transitionGrievance({ grievanceId: Number(request.params.id), actorUserId: request.user.id, role: request.user.role, nextStatus: request.body.status, remark: request.body.remark, assignedOfficerId: request.body.assignedOfficerId })
  response.json({ success: true, message: 'Grievance status updated.', data: result })
}

export async function close(request, response) {
  const result = await closeGrievance(Number(request.params.id), request.user.id, request.user.role, request.body.remark)
  response.json({ success: true, message: 'Grievance closed.', data: result })
}

export async function feedback(request, response) {
  response.json({ success: true, data: { feedback: await getFeedback(request.user.id, Number(request.params.id)) } })
}

export async function submitFeedback(request, response) {
  response.status(201).json({ success: true, message: 'Feedback submitted.', data: { feedback: await addFeedback(request.user.id, Number(request.params.id), request.body.rating, request.body.comment) } })
}
