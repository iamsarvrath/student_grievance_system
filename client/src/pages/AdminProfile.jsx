import { useEffect, useState } from 'react'
import ErrorMessage from '../components/common/ErrorMessage'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { adminAPI } from '../services/api'
function AdminProfile() { const [profile, setProfile] = useState(null); const [error, setError] = useState(''); useEffect(() => { adminAPI.profile().then((response) => setProfile(response.data.data.profile)).catch(() => setError('Unable to load profile.')) }, []); return <main className="student-page"><div className="student-container narrow-container"><header className="student-page-heading"><div><p className="eyebrow">Administration</p><h1>Admin profile</h1></div></header>{profile ? <section className="student-panel profile-panel"><div className="profile-fields"><span><small>Name</small><strong>{profile.name}</strong></span><span><small>Email</small><strong>{profile.email}</strong></span><span><small>Role</small><strong>{profile.role}</strong></span></div></section> : <div className="student-loading">{error ? <ErrorMessage>{error}</ErrorMessage> : <LoadingSpinner />}</div>}</div></main> }
export default AdminProfile
