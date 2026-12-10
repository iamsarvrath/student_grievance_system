export const GRIEVANCE_STATUSES = Object.freeze({
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  REOPENED: 'REOPENED',
})

export const GRIEVANCE_PRIORITIES = Object.freeze(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])

export const ALLOWED_TRANSITIONS = Object.freeze({
  SUBMITTED: ['UNDER_REVIEW'],
  UNDER_REVIEW: ['ASSIGNED'],
  ASSIGNED: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: ['CLOSED', 'REOPENED'],
  REOPENED: ['IN_PROGRESS'],
  CLOSED: [],
})

export const ROLE_TRANSITIONS = Object.freeze({
  STUDENT: ['RESOLVED:CLOSED', 'RESOLVED:REOPENED'],
  OFFICER: ['UNDER_REVIEW:ASSIGNED', 'ASSIGNED:IN_PROGRESS', 'IN_PROGRESS:RESOLVED', 'REOPENED:IN_PROGRESS'],
  ADMIN: Object.entries(ALLOWED_TRANSITIONS).flatMap(([currentStatus, nextStatuses]) => nextStatuses.map((nextStatus) => `${currentStatus}:${nextStatus}`)),
})

export function canTransition(currentStatus, nextStatus, role) {
  if (!ALLOWED_TRANSITIONS[currentStatus]?.includes(nextStatus)) return false
  return ROLE_TRANSITIONS[role]?.includes(`${currentStatus}:${nextStatus}`) || false
}

export function isKnownStatus(status) {
  return Object.values(GRIEVANCE_STATUSES).includes(status)
}
