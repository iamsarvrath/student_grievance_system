import { databasePool } from '../config/database.js'
import { canTransition, GRIEVANCE_STATUSES } from '../constants/grievanceStatus.js'
import { AppError } from '../utils/appError.js'
import { createNotification, notifyAssignedOfficer, notifyGrievanceOwner } from './notificationService.js'

const minimumRemarkLength = 10

async function getWorkflowGrievance(connection, grievanceId) {
  const [rows] = await connection.query(
    `SELECT g.id, g.grievance_number AS grievanceNumber, g.student_id AS studentId, g.department_id AS departmentId,
            g.assigned_officer_id AS assignedOfficerId, g.status, g.priority, s.user_id AS ownerUserId,
            o.user_id AS officerUserId
     FROM grievances g JOIN students s ON s.id = g.student_id
     LEFT JOIN officers o ON o.id = g.assigned_officer_id
     WHERE g.id = ? FOR UPDATE`,
    [grievanceId],
  )
  if (!rows[0]) throw new AppError('Grievance not found.', 404)
  return rows[0]
}

async function getOfficer(connection, officerId, departmentId) {
  const [rows] = await connection.query(
    `SELECT o.id, o.user_id AS userId, o.department_id AS departmentId, u.is_active AS isActive
     FROM officers o JOIN users u ON u.id = o.user_id
     WHERE o.id = ? LIMIT 1`,
    [officerId],
  )
  if (!rows[0] || !rows[0].isActive) throw new AppError('Assigned officer is not active.', 400)
  if (Number(rows[0].departmentId) !== Number(departmentId)) throw new AppError('Officer department does not match the grievance department.', 400)
  return rows[0]
}

function validateTransition(grievance, nextStatus, role, actorUserId) {
  if (!canTransition(grievance.status, nextStatus, role)) {
    throw new AppError(`Transition from ${grievance.status} to ${nextStatus} is not allowed for ${role}.`, 409)
  }
  if (role === 'STUDENT' && grievance.ownerUserId !== actorUserId) {
    throw new AppError('You do not own this grievance.', 404)
  }
  if (role === 'OFFICER' && grievance.officerUserId !== actorUserId) {
    throw new AppError('This grievance is not assigned to you.', 403)
  }
}

function validateRemark(nextStatus, remark) {
  if (['RESOLVED', 'REOPENED', 'CLOSED'].includes(nextStatus) && (!remark || remark.trim().length < minimumRemarkLength)) {
    throw new AppError(`A meaningful remark of at least ${minimumRemarkLength} characters is required.`, 400)
  }
}

function lifecycleUpdates(nextStatus) {
  if (nextStatus === GRIEVANCE_STATUSES.ASSIGNED) return ', assigned_at = COALESCE(assigned_at, CURRENT_TIMESTAMP)'
  if (nextStatus === GRIEVANCE_STATUSES.RESOLVED) return ', resolved_at = COALESCE(resolved_at, CURRENT_TIMESTAMP), resolution_remark = ?'
  if (nextStatus === GRIEVANCE_STATUSES.CLOSED) return ', closed_at = COALESCE(closed_at, CURRENT_TIMESTAMP)'
  return ''
}

export async function transitionGrievance({ grievanceId, actorUserId, role, nextStatus, remark, assignedOfficerId }) {
  const connection = await databasePool.getConnection()
  try {
    await connection.beginTransaction()
    const grievance = await getWorkflowGrievance(connection, grievanceId)
    validateTransition(grievance, nextStatus, role, actorUserId)
    validateRemark(nextStatus, remark)

    let officer = null
    if (nextStatus === GRIEVANCE_STATUSES.ASSIGNED) {
      if (!assignedOfficerId) throw new AppError('An active officer is required for assignment.', 400)
      officer = await getOfficer(connection, assignedOfficerId, grievance.departmentId)
    }
    if (nextStatus === GRIEVANCE_STATUSES.IN_PROGRESS && !grievance.assignedOfficerId) {
      throw new AppError('A grievance must be assigned before work can begin.', 400)
    }

    const lifecycleClause = lifecycleUpdates(nextStatus)
    const updateParams = [nextStatus]
    if (nextStatus === GRIEVANCE_STATUSES.RESOLVED) updateParams.push(remark.trim())
    updateParams.push(grievanceId, grievance.status)
    const assignmentClause = officer ? ', assigned_officer_id = ?' : ''
    if (officer) updateParams.splice(1, 0, officer.id)
    const [result] = await connection.execute(
      `UPDATE grievances SET status = ?${assignmentClause}${lifecycleClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND status = ?`,
      updateParams,
    )
    if (result.affectedRows !== 1) throw new AppError('The grievance changed before this transition completed. Please retry.', 409)

    await connection.execute(
      `INSERT INTO grievance_updates (grievance_id, updated_by, old_status, new_status, remark)
       VALUES (?, ?, ?, ?, ?)`,
      [grievanceId, actorUserId, grievance.status, nextStatus, remark?.trim() || null],
    )
    await notifyGrievanceOwner(connection, { grievanceId, ownerUserId: grievance.ownerUserId, actorUserId, status: nextStatus, grievanceNumber: grievance.grievanceNumber })
    if (officer) await notifyAssignedOfficer(connection, { officerUserId: officer.userId, grievanceId, grievanceNumber: grievance.grievanceNumber })
    await connection.commit()
    return { grievanceId: Number(grievanceId), oldStatus: grievance.status, newStatus: nextStatus }
  } catch (error) {
    try {
      await connection.rollback()
    } catch (rollbackError) {
      console.error('Failed to roll back grievance transition:', rollbackError)
    }
    throw error
  } finally {
    connection.release()
  }
}

export async function assignGrievance(grievanceId, officerId, actorUserId, role, remark) {
  return transitionGrievance({ grievanceId, actorUserId, role, nextStatus: GRIEVANCE_STATUSES.ASSIGNED, assignedOfficerId: officerId, remark })
}

export async function reviewGrievance(grievanceId, actorUserId, role, remark) {
  return transitionGrievance({ grievanceId, actorUserId, role, nextStatus: GRIEVANCE_STATUSES.UNDER_REVIEW, remark })
}

export async function startGrievance(grievanceId, actorUserId, role, remark) {
  return transitionGrievance({ grievanceId, actorUserId, role, nextStatus: GRIEVANCE_STATUSES.IN_PROGRESS, remark })
}

export async function resolveGrievance(grievanceId, actorUserId, role, remark) {
  return transitionGrievance({ grievanceId, actorUserId, role, nextStatus: GRIEVANCE_STATUSES.RESOLVED, remark })
}

export async function closeGrievance(grievanceId, actorUserId, role, remark) {
  return transitionGrievance({ grievanceId, actorUserId, role, nextStatus: GRIEVANCE_STATUSES.CLOSED, remark })
}

export async function reopenGrievance(grievanceId, actorUserId, role, remark) {
  return transitionGrievance({ grievanceId, actorUserId, role, nextStatus: GRIEVANCE_STATUSES.REOPENED, remark })
}
