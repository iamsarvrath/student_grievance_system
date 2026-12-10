import { ArrowRight, UserRoundPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import Input from '../components/common/Input'
import { useAuth } from '../hooks/useAuth'
import '../styles/registration.css'

const initialForm = {
  firstName: '',
  lastName: '',
  studentId: '',
  email: '',
  phone: '',
  course: '',
  branch: '',
  year: '',
  division: '',
  batch: '',
  password: '',
  confirmPassword: '',
}

const courseOptions = ['B.Tech']
const branchOptions = [
  'CS',
  'AIDS',
  'IT',
  'CSAI',
  'CSAIML',
  'Computer Engineering',
  'Information Technology',
  'Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
]
const yearOptions = [1, 2, 3, 4]
const divisionOptions = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index))

function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((currentForm) => ({
      ...currentForm,
      [name]: name === 'phone' ? value.replace(/\D/g, '').slice(0, 10) : value,
    }))
  }

  const passwordChecks = [
    form.password.length >= 8,
    /[a-z]/.test(form.password),
    /[A-Z]/.test(form.password),
    /\d/.test(form.password),
    /[^a-zA-Z0-9]/.test(form.password),
  ]
  const strengthLabels = ['Very weak', 'Very weak', 'Weak', 'Fair', 'Good', 'Strong']
  const passwordStrength = form.password
    ? strengthLabels[passwordChecks.filter(Boolean).length]
    : 'Choose a password'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Passwords must match.')
      return
    }
    setIsSubmitting(true)
    try {
      await register({ ...form, year: form.year ? Number(form.year) : undefined })
      navigate('/login', { state: { registered: true } })
    } catch (requestError) {
      const validationErrors = requestError.response?.data?.errors
      setError(validationErrors?.[0]?.message || requestError.response?.data?.message || 'Unable to create your account.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <div className="auth-aside register-aside">
          <p className="eyebrow">Your first step</p>
          <h1>Make space for what matters.</h1>
          <p>Set up your student profile to submit a concern when you need to be heard.</p>
        </div>
        <div className="auth-form">
          <div className="form-heading">
            <span className="feature-icon"><UserRoundPlus size={20} /></span>
            <p className="eyebrow">Student registration</p>
            <h2>Create your portal account</h2>
            <p>Only student accounts can be created through public registration.</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-two-column">
              <Input id="firstName" name="firstName" label="First name" type="text" value={form.firstName} onChange={updateField} required />
              <Input id="lastName" name="lastName" label="Last name" type="text" value={form.lastName} onChange={updateField} required />
            </div>
            <Input id="studentId" name="studentId" label="Student ID" type="text" value={form.studentId} onChange={updateField} required />
            <Input id="register-email" name="email" label="Institute email" type="email" placeholder="you@vit.edu" value={form.email} onChange={updateField} required />
            <Input
              id="phone"
              name="phone"
              label="Phone"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              minLength={10}
              title="Enter exactly 10 digits."
              value={form.phone}
              onChange={updateField}
              required
            />
            <small className="field-hint">Enter exactly 10 digits.</small>
            <div className="form-two-column">
              <label className="form-field" htmlFor="course">
                <span>Course</span>
                <select id="course" name="course" value={form.course} onChange={updateField}>
                  <option value="">Select course</option>
                  {courseOptions.map((course) => <option key={course} value={course}>{course}</option>)}
                </select>
              </label>
              <label className="form-field" htmlFor="branch">
                <span>Branch</span>
                <select id="branch" name="branch" value={form.branch} onChange={updateField}>
                  <option value="">Select branch</option>
                  {branchOptions.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
                </select>
              </label>
            </div>
            <div className="form-two-column">
              <label className="form-field" htmlFor="year">
                <span>Year</span>
                <select id="year" name="year" value={form.year} onChange={updateField}>
                  <option value="">Select year</option>
                  {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
              <label className="form-field" htmlFor="division">
                <span>Division</span>
                <select id="division" name="division" value={form.division} onChange={updateField}>
                  <option value="">Select division</option>
                  {divisionOptions.map((division) => <option key={division} value={division}>{division}</option>)}
                </select>
              </label>
            </div>
            <Input id="batch" name="batch" label="Batch" type="text" value={form.batch} onChange={updateField} />
            <div className="form-two-column">
              <div>
                <Input
                  id="register-password"
                  name="password"
                  label="Password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  aria-describedby="password-guidance password-strength"
                  value={form.password}
                  onChange={updateField}
                  required
                />
                <small id="password-guidance" className="field-hint">
                  For a stronger password, use 8+ characters with uppercase and lowercase letters, a number, and a symbol.
                </small>
                <small id="password-strength" className="field-hint" aria-live="polite">
                  Password strength: {passwordStrength}
                </small>
              </div>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={form.confirmPassword}
                onChange={updateField}
                required
              />
            </div>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : <>Create account <ArrowRight size={17} /></>}
            </Button>
          </form>
          <p className="form-foot">Already registered? <Link to="/login">Log in</Link></p>
        </div>
      </div>
    </main>
  )
}

export default Register
