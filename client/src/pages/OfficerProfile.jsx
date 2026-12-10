import { useEffect, useState } from 'react'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import Input from '../components/common/Input'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { officerAPI } from '../services/api'

function OfficerProfile() {
  const [profile, setProfile] = useState(null)
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    officerAPI.profile()
      .then((response) => {
        const next = response.data.data.profile
        setProfile(next)
        setPhone(next.phone || '')
      })
      .catch(() => setError('Unable to load profile.'))
  }, [])

  const save = async (event) => {
    event.preventDefault()
    try {
      const response = await officerAPI.updateProfile({ phone })
      setProfile(response.data.data.profile)
      setMessage('Profile updated.')
      setError('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update profile.')
    }
  }

  if (!profile) {
    return <main className="student-page"><div className="student-loading">{error ? <ErrorMessage>{error}</ErrorMessage> : <LoadingSpinner />}</div></main>
  }

  return (
    <main className="student-page">
      <div className="student-container narrow-container">
        <header className="student-page-heading">
          <div><p className="eyebrow">Officer account</p><h1>{profile.name}</h1><p>{profile.email}</p></div>
        </header>
        <section className="student-panel profile-panel">
          <div className="profile-fields">
            <span><small>Employee ID</small><strong>{profile.employeeId}</strong></span>
            <span><small>Department</small><strong>{profile.department}</strong></span>
            <span><small>Designation</small><strong>{profile.designation}</strong></span>
          </div>
          <form className="profile-edit" onSubmit={save}>
            <Input
              id="officer-phone"
              label="Phone"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              minLength={10}
              title="Enter exactly 10 digits."
              value={phone}
              onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
              required
            />
            <small className="field-hint">Enter exactly 10 digits.</small>
            <Button type="submit">Save phone</Button>
          </form>
          {message && <p className="success-message">{message}</p>}
          {error && <ErrorMessage>{error}</ErrorMessage>}
        </section>
      </div>
    </main>
  )
}
export default OfficerProfile
