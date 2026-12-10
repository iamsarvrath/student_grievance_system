import { Pencil, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import Input from '../components/common/Input'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { studentAPI } from '../services/api'

function StudentProfile() {
  const [profile, setProfile] = useState(null)
  const [phone, setPhone] = useState('')
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { studentAPI.profile().then((response) => { const next = response.data.data.profile; setProfile(next); setPhone(next.phone || '') }).catch(() => setError('Unable to load your profile.')) }, [])
  const save = async (event) => { event.preventDefault(); try { setError(''); const response = await studentAPI.updateProfile({ phone }); setProfile(response.data.data.profile); setEditing(false); setMessage('Profile updated successfully.') } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to update your profile.') } }
  if (!profile && !error) return <main className="student-page"><div className="student-loading"><LoadingSpinner /></div></main>
  return <main className="student-page"><div className="student-container narrow-container"><header className="student-page-heading"><div><p className="eyebrow">Account</p><h1>Your profile</h1><p>Review the identity information connected to your student account.</p></div><span className="profile-avatar"><UserRound size={24} /></span></header>{error && <ErrorMessage>{error}</ErrorMessage>}{profile && <section className="student-panel profile-panel"><div className="profile-intro"><div className="profile-avatar large"><UserRound size={28} /></div><div><h2>{profile.name}</h2><p>{profile.email}</p></div></div><div className="profile-fields"><span><small>Student ID</small><strong>{profile.studentId}</strong></span><span><small>Course</small><strong>{profile.course || 'Not provided'}</strong></span><span><small>Branch</small><strong>{profile.branch || 'Not provided'}</strong></span><span><small>Year / Division</small><strong>{profile.year || '-'} · {profile.division || '-'}</strong></span><span><small>Batch</small><strong>{profile.batch || 'Not provided'}</strong></span></div>{editing ? <form className="profile-edit" onSubmit={save}><Input id="profile-phone" label="Phone number" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} minLength={10} title="Enter exactly 10 digits." value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))} required /><small className="field-hint">Enter exactly 10 digits.</small><div className="form-actions"><Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button><Button type="submit">Save changes</Button></div></form> : <div className="profile-phone"><span><small>Phone</small><strong>{profile.phone || 'Not provided'}</strong></span><Button variant="outline" onClick={() => { setMessage(''); setEditing(true) }}><Pencil size={15} /> Edit phone</Button></div>}{message && <p className="success-message">{message}</p>}</section>}</div></main>
}

export default StudentProfile
