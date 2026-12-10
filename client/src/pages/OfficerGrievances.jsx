import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import ErrorMessage from '../components/common/ErrorMessage'
import LoadingSpinner from '../components/common/LoadingSpinner'
import PriorityBadge from '../components/common/PriorityBadge'
import StatusBadge from '../components/common/StatusBadge'
import { officerAPI } from '../services/api'

function OfficerGrievances() {
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sort: 'newest' }); const [data, setData] = useState(null); const [error, setError] = useState('')
  useEffect(() => { officerAPI.grievances(filters).then((response) => setData(response.data.data)).catch(() => setError('Unable to load assigned grievances.')) }, [filters])
  const update = (event) => setFilters({ ...filters, [event.target.name]: event.target.value })
  return <main className="student-page"><div className="student-container"><header className="student-page-heading"><div><p className="eyebrow">Officer workspace</p><h1>My grievances</h1><p>Only grievances assigned to your officer account are shown.</p></div></header><section className="student-panel filter-panel"><div className="filter-search"><Search size={17} /><input name="search" value={filters.search} onChange={update} placeholder="Search number or title" /></div><div className="filter-controls"><select name="status" value={filters.status} onChange={update}><option value="">All statuses</option>{['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'].map((status) => <option key={status}>{status}</option>)}</select><select name="priority" value={filters.priority} onChange={update}><option value="">All priorities</option>{['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((priority) => <option key={priority}>{priority}</option>)}</select><select name="sort" value={filters.sort} onChange={update}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="priority">Highest priority</option><option value="dueSoon">Due soon</option></select></div></section>{error ? <ErrorMessage>{error}</ErrorMessage> : !data ? <div className="student-loading"><LoadingSpinner /></div> : <section className="student-panel table-panel"><div className="grievance-table-wrap"><table className="grievance-table"><thead><tr><th>Grievance</th><th>Student</th><th>Priority</th><th>Status</th><th>Due</th><th /></tr></thead><tbody>{data.grievances.map((item) => <tr key={item.id}><td><Link className="table-title" to={`/officer/grievances/${item.id}`}>{item.grievanceNumber}<span>{item.title}</span></Link></td><td>{item.studentName}<small>{item.department}</small></td><td><PriorityBadge priority={item.priority} /></td><td><StatusBadge status={item.status} /></td><td className={item.isOverdue ? 'overdue-text' : ''}>{item.isOverdue ? 'Overdue' : new Date(item.dueAt).toLocaleDateString()}</td><td><Link className="table-action" to={`/officer/grievances/${item.id}`}>Open</Link></td></tr>)}</tbody></table></div>{!data.grievances.length && <EmptyState title="No assigned grievances" description="Your assigned work will appear here." />}</section>}</div></main>
}
export default OfficerGrievances
