import { ArrowRight, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import Input from '../components/common/Input'
import { useAuth } from '../hooks/useAuth'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      const user = await login(form)
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : user.role === 'OFFICER' ? '/officer/dashboard' : '/dashboard')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to log in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return <main className="auth-page"><div className="auth-shell"><div className="auth-aside"><p className="eyebrow">Welcome back</p><h1>Continue the conversation.</h1><p>Access your grievance workspace and keep track of every update in one place.</p></div><div className="auth-form"><div className="form-heading"><span className="feature-icon"><LockKeyhole size={20} /></span><p className="eyebrow">Student access</p><h2>Log in to your portal</h2><p>Your session is protected by an HTTP-only security cookie.</p></div><form onSubmit={handleSubmit}><Input id="email" name="email" label="Institute email" type="email" placeholder="you@vit.edu" value={form.email} onChange={updateField} required /><Input id="password" name="password" label="Password" type="password" placeholder="Enter your password" value={form.password} onChange={updateField} required />{error && <ErrorMessage>{error}</ErrorMessage>}<Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : <>Continue <ArrowRight size={17} /></>}</Button></form><p className="form-foot">New here? <Link to="/register">Create an account</Link></p></div></div></main>
}

export default Login
