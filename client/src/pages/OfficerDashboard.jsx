/* oxlint-disable react/set-state-in-effect */
import { ArrowRight, BriefcaseBusiness, Clock3, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import LoadingSpinner from '../components/common/LoadingSpinner'
import PriorityBadge from '../components/common/PriorityBadge'
import StatusBadge from '../components/common/StatusBadge'
import { officerAPI } from '../services/api'
import { useAuth } from '../hooks/useAuth'

function OfficerDashboard() {
  const { user } = useAuth(); const [data, setData] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true)
  const load = async () => { setLoading(true); try { setData((await officerAPI.dashboard()).data.data); setError('') } catch { setError('Unable to load the officer dashboard.') } finally { setLoading(false) } }
  useEffect(() => { load() }, [])
  return <main className="student-page"><div className="student-container"><header className="student-page-heading"><div><p className="eyebrow">Officer workspace</p><h1>Welcome, {user?.firstName || 'officer'}.</h1><p>Review assigned grievances and keep resolutions moving.</p></div><Button to="/officer/grievances"><BriefcaseBusiness size={17} /> My grievances</Button></header>{loading ? <div className="student-loading"><LoadingSpinner /></div> : error ? <div className="student-panel"><ErrorMessage>{error}</ErrorMessage><Button onClick={load} variant="outline"><RefreshCw size={15} /> Try again</Button></div> : <><div className="stat-grid officer-stat-grid">{[['assigned', 'Assigned'], ['pendingReview', 'Pending review'], ['inProgress', 'In progress'], ['resolved', 'Resolved'], ['closed', 'Closed'], ['reopened', 'Reopened'], ['overdue', 'Overdue']].map(([key, label]) => <div className="stat-card" key={key}><span>{label}</span><strong>{data.statistics[key] ?? 0}</strong></div>)}</div><section className="student-panel"><div className="panel-heading"><div><p className="eyebrow">Queue</p><h2>Recent assigned grievances</h2></div><Link to="/officer/grievances">View all <ArrowRight size={15} /></Link></div>{data.recentGrievances.length ? <div className="recent-list">{data.recentGrievances.map((item) => <Link className="recent-row" to={`/officer/grievances/${item.id}`} key={item.id}><span className="recent-id">{item.grievanceNumber}</span><span className="recent-title">{item.title}<small>{item.studentName} · {item.category}</small></span><PriorityBadge priority={item.priority} /><StatusBadge status={item.status} /><span className="recent-date">{item.isOverdue ? 'Overdue' : new Date(item.dueAt).toLocaleDateString()}</span></Link>)}</div> : <div className="empty-state"><Clock3 size={22} /><h3>No assigned grievances</h3><p>New assignments will appear here.</p></div>}</section></>}</div></main>
}
export default OfficerDashboard
