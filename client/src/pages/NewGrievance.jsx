import { ArrowLeft, FileUp, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import Input from '../components/common/Input'
import { categoryAPI, departmentAPI, grievanceAPI } from '../services/api'

function NewGrievance() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', categoryId: '', departmentId: '', priority: 'MEDIUM' })
  const [catalogs, setCatalogs] = useState({ categories: [], departments: [] })
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { departmentAPI.list().then((departments) => setCatalogs((current) => ({ ...current, departments: departments.data.data.departments }))).catch(() => setError('Unable to load departments.')).finally(() => setLoading(false)) }, [])
  useEffect(() => { categoryAPI.list(form.departmentId).then((categories) => setCatalogs((current) => ({ ...current, categories: categories.data.data.categories }))).catch(() => setError('Unable to load categories.')) }, [form.departmentId])
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value, ...(event.target.name === 'departmentId' ? { categoryId: '' } : {}) })
  const submit = async (event) => { event.preventDefault(); setError(''); setSubmitting(true); try { const body = new FormData(); Object.entries(form).forEach(([key, value]) => body.append(key, value)); if (file) body.append('attachment', file); const response = await grievanceAPI.create(body); navigate(`/student/grievances/${response.data.data.grievance.id}`) } catch (requestError) { setError(requestError.response?.data?.errors?.[0]?.message || requestError.response?.data?.message || 'Unable to submit grievance.') } finally { setSubmitting(false) } }

  return <main className="student-page"><div className="student-container narrow-container"><Link className="back-link" to="/student/grievances"><ArrowLeft size={16} /> Back to grievances</Link><header className="student-page-heading compact-heading"><div><p className="eyebrow">New submission</p><h1>Tell us what happened.</h1><p>Your concern will be assigned a trackable reference number.</p></div></header><form className="student-panel grievance-form" onSubmit={submit}><div className="form-section"><p className="eyebrow">01 · Grievance information</p><Input id="title" name="title" label="Title" minLength="10" maxLength="200" value={form.title} onChange={update} placeholder="Summarize the issue clearly" required /><div className="form-two-column"><label className="form-field"><span>Department</span><select name="departmentId" value={form.departmentId} onChange={update} required><option value="">Select department</option>{catalogs.departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label><label className="form-field"><span>Category</span><select name="categoryId" value={form.categoryId} onChange={update} required><option value="">Select category</option>{catalogs.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label></div><label className="form-field"><span>Priority</span><select name="priority" value={form.priority} onChange={update}>{['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((priority) => <option key={priority}>{priority}</option>)}</select></label></div><div className="form-section"><p className="eyebrow">02 · Description</p><label className="form-field"><span>Detailed description</span><textarea name="description" minLength="20" maxLength="10000" value={form.description} onChange={update} placeholder="Include the context, location and impact of the issue." rows="8" required /></label><small className="field-hint">Please provide at least 20 characters so the reviewing team has enough context.</small></div><div className="form-section"><p className="eyebrow">03 · Supporting evidence</p><label className="file-picker"><FileUp size={20} /><span><strong>{file ? file.name : 'Attach a document or image'}</strong><small>PDF, JPG, PNG, DOC or DOCX · maximum 5 MB</small></span><input type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(event) => setFile(event.target.files[0] || null)} /></label></div>{error && <ErrorMessage>{error}</ErrorMessage>}<div className="form-actions"><Link className="button button-outline" to="/student/grievances">Cancel</Link><Button type="submit" disabled={submitting || loading}>{submitting ? 'Submitting...' : <>Submit grievance <Send size={16} /></>}</Button></div></form></div></main>
}

export default NewGrievance
