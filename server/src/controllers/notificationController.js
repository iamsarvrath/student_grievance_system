import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../services/studentService.js'

export async function listNotifications(request, response) {
  response.json({ success: true, data: { notifications: await getNotifications(request.user.id) } })
}

export async function readNotification(request, response) {
  response.json({ success: true, message: 'Notification marked as read.', data: { notification: await markNotificationRead(request.user.id, Number(request.params.id)) } })
}

export async function readAllNotifications(request, response) {
  response.json({ success: true, message: 'Notifications marked as read.', data: { notifications: await markAllNotificationsRead(request.user.id) } })
}
