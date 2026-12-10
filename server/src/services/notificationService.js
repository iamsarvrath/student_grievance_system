export async function createNotification(connection, { userId, grievanceId = null, title, message, type = 'SYSTEM' }) {
  await connection.execute(
    `INSERT INTO notifications (user_id, grievance_id, title, message, type)
     SELECT ?, ?, ?, ?, ?
     WHERE NOT EXISTS (
       SELECT 1 FROM notifications
       WHERE user_id = ? AND grievance_id <=> ? AND type = ? AND title = ? AND created_at >= DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 1 MINUTE)
     )`,
    [userId, grievanceId, title, message, type, userId, grievanceId, type, title],
  )
}

export async function notifyGrievanceOwner(connection, { grievanceId, ownerUserId, actorUserId, status, grievanceNumber }) {
  if (ownerUserId === actorUserId) return
  const labels = { UNDER_REVIEW: 'under review', ASSIGNED: 'assigned', IN_PROGRESS: 'in progress', RESOLVED: 'resolved', CLOSED: 'closed', REOPENED: 'reopened' }
  await createNotification(connection, {
    userId: ownerUserId,
    grievanceId,
    title: 'Grievance status updated',
    message: `Your grievance ${grievanceNumber} is now ${labels[status] || status.toLowerCase()}.`,
    type: status === 'RESOLVED' ? 'GRIEVANCE_RESOLVED' : 'STATUS_UPDATED',
  })
}

export async function notifyAssignedOfficer(connection, { officerUserId, grievanceId, grievanceNumber }) {
  if (!officerUserId) return
  await createNotification(connection, {
    userId: officerUserId,
    grievanceId,
    title: 'Grievance assigned',
    message: `Grievance ${grievanceNumber} has been assigned to you.`,
    type: 'GRIEVANCE_ASSIGNED',
  })
}
