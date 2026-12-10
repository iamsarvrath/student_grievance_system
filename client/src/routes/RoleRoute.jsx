import { Navigate } from 'react-router-dom'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useAuth } from '../hooks/useAuth'

function RoleRoute({ children, allowedRoles = [] }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="route-loading"><LoadingSpinner /></div>
  if (!user) return <Navigate to="/login" replace />
  return allowedRoles.includes(user.role) ? children : <Navigate to="/unauthorized" replace />
}

export default RoleRoute
