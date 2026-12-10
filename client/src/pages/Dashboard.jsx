import { ArrowRight, ClipboardList, Construction } from 'lucide-react'
import Button from '../components/common/Button'

function Dashboard() {
  return <main className="dashboard-page"><div className="container placeholder-wrap"><span className="placeholder-icon"><Construction size={26} /></span><p className="eyebrow">Student workspace</p><h1>Your dashboard is being prepared.</h1><p>Protected access and grievance tracking will be introduced in a later project level. The route is ready for that work.</p><Button to="/">Return home <ArrowRight size={17} /></Button><div className="placeholder-meta"><ClipboardList size={16} /> No active grievances yet</div></div></main>
}

export default Dashboard
