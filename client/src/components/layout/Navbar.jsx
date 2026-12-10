import { NavLink } from 'react-router-dom'
import { ClipboardList, Menu, X } from 'lucide-react'
import { useState } from 'react'
import Button from '../common/Button'
import { useAuth } from '../../hooks/useAuth'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const closeMenu = () => setIsOpen(false)

  const handleLogout = async () => {
    closeMenu()
    await logout()
  }

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <NavLink className="brand" to="/" onClick={closeMenu}>
          <span className="brand-mark"><ClipboardList size={19} /></span>
          <span>Student Grievance <strong>Portal</strong></span>
        </NavLink>
        <button className="menu-toggle" type="button" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle navigation">
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={`main-nav ${isOpen ? 'is-open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
          {isAuthenticated && user.role === 'STUDENT' && (
            <>
              <NavLink to="/student/grievances" onClick={closeMenu}>My grievances</NavLink>
              <NavLink to="/student/notifications" onClick={closeMenu}>Updates</NavLink>
              <NavLink to="/student/profile" onClick={closeMenu}>Profile</NavLink>
            </>
          )}
          {isAuthenticated && user.role === 'OFFICER' && (
            <>
              <NavLink to="/officer/grievances" onClick={closeMenu}>My grievances</NavLink>
              <NavLink to="/officer/notifications" onClick={closeMenu}>Updates</NavLink>
              <NavLink to="/officer/profile" onClick={closeMenu}>Profile</NavLink>
            </>
          )}
          {isAuthenticated && user.role === 'ADMIN' && (
            <>
              <NavLink to="/admin/grievances" onClick={closeMenu}>Grievances</NavLink>
              <NavLink to="/admin/users" onClick={closeMenu}>Users</NavLink>
              <NavLink to="/admin/profile" onClick={closeMenu}>Profile</NavLink>
            </>
          )}
          <span className="nav-divider" />
          {isAuthenticated ? (
            <>
              <Button
                to={user.role === 'ADMIN' ? '/admin/dashboard' : user.role === 'OFFICER' ? '/officer/dashboard' : '/dashboard'}
                variant="outline"
                className="nav-button"
                onClick={closeMenu}
              >
                Dashboard
              </Button>
              <button className="nav-link-button" type="button" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Button to="/login" variant="outline" className="nav-button" onClick={closeMenu}>Log in</Button>
              <Button to="/register" className="nav-button" onClick={closeMenu}>Register</Button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
