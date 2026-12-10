import { CheckCircle2 } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'

function GrievanceTimeline({ updates = [] }) {
  return <div className="timeline">{updates.map((update) => <div className="timeline-item" key={update.id}><span className="timeline-icon"><CheckCircle2 size={16} /></span><div><div className="timeline-heading"><StatusBadge status={update.newStatus} /><time>{new Date(update.createdAt).toLocaleString()}</time></div><p>{update.remark || `Status changed to ${update.newStatus}.`}</p>{update.updatedBy && <small>Updated by {update.updatedBy}</small>}</div></div>)}</div>
}

export default GrievanceTimeline
