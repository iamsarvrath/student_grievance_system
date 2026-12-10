import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function Unauthorized() {
  const { user } = useAuth()
  const destination = user ? '/dashboard' : '/login'

  return <main className="dashboard-page"><div className="container placeholder-wrap"><span className="placeholder-icon"><ShieldAlert size={26} /></span><p className="eyebrow">Access restricted</p><h1>You do not have permission to view this page.</h1><p>Your account can only access the workspace assigned to its role.</p><Link className="button button-primary" to={destination}>Return to dashboard</Link></div></main>
}

export default Unauthorized
