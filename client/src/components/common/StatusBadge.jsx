const labels = { SUBMITTED: 'Submitted', UNDER_REVIEW: 'Under review', ASSIGNED: 'Assigned', IN_PROGRESS: 'In progress', RESOLVED: 'Resolved', CLOSED: 'Closed', REOPENED: 'Reopened' }

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status?.toLowerCase()}`}>{labels[status] || status}</span>
}

export default StatusBadge
