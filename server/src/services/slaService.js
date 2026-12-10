const slaDaysByPriority = Object.freeze({ LOW: 7, MEDIUM: 5, HIGH: 3, URGENT: 1 })

export function getSlaDays(priority) {
  return slaDaysByPriority[priority] || slaDaysByPriority.MEDIUM
}

export function calculateDueAt(priority, submittedAt = new Date()) {
  const dueAt = new Date(submittedAt)
  dueAt.setDate(dueAt.getDate() + getSlaDays(priority))
  return dueAt
}

export function getSlaState(priority, submittedAt, status, dueAt) {
  const dueDate = dueAt ? new Date(dueAt) : calculateDueAt(priority, submittedAt)
  const isComplete = ['RESOLVED', 'CLOSED'].includes(status)
  return { dueAt: dueDate, isOverdue: !isComplete && Date.now() > dueDate.getTime(), slaDays: getSlaDays(priority) }
}
