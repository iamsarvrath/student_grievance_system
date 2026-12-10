import { ArrowRight, CheckCircle2, Clock3, FilePlus2, RefreshCw } from 'lucide-react'
import { startTransition, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import ErrorMessage from '../components/common/ErrorMessage'
import LoadingSpinner from '../components/common/LoadingSpinner'
import PriorityBadge from '../components/common/PriorityBadge'
import StatusBadge from '../components/common/StatusBadge'
import { studentAPI } from '../services/api'
import { useAuth } from '../hooks/useAuth'

const cards = [['total', 'Total grievances'], ['submitted', 'Submitted'], ['underReview', 'Under review'], ['inProgress', 'In progress'], ['resolved', 'Resolved'], ['closed', 'Closed'], ['reopened', 'Reopened']]

function StudentDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    startTransition(() => setLoading(true))
    try { const response = await studentAPI.dashboard(); startTransition(() => { setError(''); setData(response.data.data) }) } catch { startTransition(() => setError('Unable to load your dashboard.')) } finally { startTransition(() => setLoading(false)) }
  }, [])
  useEffect(() => { loadDashboard() }, [loadDashboard])

  return <main className="student-page"><div className="student-container"><header className="student-page-heading"><div><p className="eyebrow">Student workspace</p><h1>Welcome, {user?.firstName || 'student'}.</h1><p>Keep your concerns visible, organized and moving forward.</p></div><Button to="/student/grievances/new"><FilePlus2 size={17} /> Submit grievance</Button></header>{loading ? <div className="student-loading"><LoadingSpinner /></div> : error ? <div className="student-panel"><ErrorMessage>{error}</ErrorMessage><Button variant="outline" onClick={loadDashboard}><RefreshCw size={16} /> Try again</Button></div> : <><section className="stat-grid">{cards.map(([key, label]) => <div className={`stat-card ${key === 'total' ? 'stat-card-primary' : ''}`} key={key}><span>{label}</span><strong>{data?.statistics?.[key] ?? 0}</strong></div>)}</section><section className="student-panel"><div className="panel-heading"><div><p className="eyebrow">Recent activity</p><h2>Your latest grievances</h2></div><Link to="/student/grievances">View all <ArrowRight size={15} /></Link></div>{data?.recentGrievances?.length ? <div className="recent-list">{data.recentGrievances.map((grievance) => <Link className="recent-row" to={`/student/grievances/${grievance.id}`} key={grievance.id}><span className="recent-id">{grievance.grievanceNumber}</span><span className="recent-title">{grievance.title}<small>{grievance.category} · {grievance.department}</small></span><PriorityBadge priority={grievance.priority} /><StatusBadge status={grievance.status} /><span className="recent-date">{new Date(grievance.updatedAt).toLocaleDateString()}</span></Link>)}</div> : <EmptyState title="No grievances yet" description="Submit your first grievance and track its progress here." action={<Button to="/student/grievances/new">Submit a grievance</Button>} />}</section><div className="student-support-row"><div><Clock3 size={19} /><div><strong>Stay informed</strong><span>Updates and comments will appear on each grievance timeline.</span></div></div><div><CheckCircle2 size={19} /><div><strong>Your data is private</strong><span>Only your own grievances are returned by the API.</span></div></div></div></>}</div></main>
}

export default StudentDashboard
