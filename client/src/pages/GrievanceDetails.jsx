import { ArrowLeft, MessageCircle, RefreshCw, Send } from 'lucide-react'
import { startTransition, useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import ErrorMessage from '../components/common/ErrorMessage'
import LoadingSpinner from '../components/common/LoadingSpinner'
import PriorityBadge from '../components/common/PriorityBadge'
import StatusBadge from '../components/common/StatusBadge'
import AttachmentList from '../components/student/AttachmentList'
import CommentList from '../components/student/CommentList'
import GrievanceTimeline from '../components/student/GrievanceTimeline'
import { grievanceAPI } from '../services/api'

function GrievanceDetails() {
  const { id } = useParams()
  const [grievance, setGrievance] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [reopenReason, setReopenReason] = useState('')
  const [closeRemark, setCloseRemark] = useState('')
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => { startTransition(() => setLoading(true)); try { const response = await grievanceAPI.details(id); startTransition(() => { setError(''); setGrievance(response.data.data.grievance) }) } catch (requestError) { startTransition(() => setError(requestError.response?.data?.message || 'Unable to load this grievance.')) } finally { startTransition(() => setLoading(false)) } }, [id])
  useEffect(() => { load() }, [load])
  const act = async (operation) => { setSaving(true); setError(''); try { await operation(); await load() } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to complete that action.') } finally { setSaving(false) } }
  const submitComment = (event) => { event.preventDefault(); act(async () => { await grievanceAPI.addComment(id, commentText); setCommentText('') }) }
  const reopen = (event) => { event.preventDefault(); act(async () => { await grievanceAPI.reopen(id, reopenReason); setReopenReason('') }) }
  const close = (event) => { event.preventDefault(); act(async () => { await grievanceAPI.close(id, closeRemark); setCloseRemark('') }) }
  const submitFeedback = (event) => { event.preventDefault(); act(async () => { await grievanceAPI.submitFeedback(id, feedback) }) }

  if (loading) return <main className="student-page"><div className="student-loading"><LoadingSpinner /></div></main>
  if (!grievance) return <main className="student-page"><div className="student-container"><ErrorMessage>{error || 'Grievance not found.'}</ErrorMessage><Button to="/student/grievances">Back to grievances</Button></div></main>
  return <main className="student-page"><div className="student-container narrow-container"><Link className="back-link" to="/student/grievances"><ArrowLeft size={16} /> Back to grievances</Link><header className="detail-heading"><div><p className="eyebrow">{grievance.grievanceNumber}</p><h1>{grievance.title}</h1><div className="detail-badges"><StatusBadge status={grievance.status} /><PriorityBadge priority={grievance.priority} /></div></div><span className="detail-date">Submitted {new Date(grievance.submittedAt).toLocaleDateString()}</span></header>{error && <ErrorMessage>{error}</ErrorMessage>}<div className="detail-grid"><div className="detail-main"><section className="student-panel detail-section"><div className="panel-heading"><div><p className="eyebrow">Description</p><h2>What you reported</h2></div></div><p className="detail-description">{grievance.description}</p><div className="meta-grid"><span><small>Category</small><strong>{grievance.category}</strong></span><span><small>Department</small><strong>{grievance.department}</strong></span><span><small>Last updated</small><strong>{new Date(grievance.updatedAt).toLocaleString()}</strong></span><span><small>Due date</small><strong className={grievance.isOverdue ? 'overdue-text' : ''}>{new Date(grievance.dueAt).toLocaleDateString()}{grievance.isOverdue ? ' · Overdue' : ''}</strong></span></div>{grievance.resolutionRemark && <div className="resolution-box"><small>Resolution</small><p>{grievance.resolutionRemark}</p></div>}</section><section className="student-panel detail-section"><div className="panel-heading"><div><p className="eyebrow">Progress</p><h2>Status timeline</h2></div></div><GrievanceTimeline updates={grievance.updates} /></section><section className="student-panel detail-section"><div className="panel-heading"><div><p className="eyebrow"><MessageCircle size={14} /> Conversation</p><h2>Comments</h2></div></div><CommentList comments={grievance.comments} /><form className="comment-form" onSubmit={submitComment}><textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Write a reply..." minLength="2" maxLength="2000" rows="3" required /><Button type="submit" disabled={saving}><Send size={15} /> Send</Button></form></section></div><aside className="detail-aside"><section className="student-panel detail-section"><p className="eyebrow">Supporting documents</p><AttachmentList attachments={grievance.attachments} /></section>{grievance.status === 'RESOLVED' && !grievance.feedback && <><section className="student-panel detail-section action-section"><p className="eyebrow">Resolution decision</p><h3>Accept or reopen</h3><form onSubmit={close}><textarea value={closeRemark} onChange={(event) => setCloseRemark(event.target.value)} placeholder="Confirm why you accept this resolution." minLength="10" maxLength="2000" rows="3" required /><Button type="submit" disabled={saving}>Accept & close</Button></form><form onSubmit={reopen}><textarea value={reopenReason} onChange={(event) => setReopenReason(event.target.value)} placeholder="Explain why the issue remains unresolved." minLength="10" maxLength="2000" rows="3" required /><Button type="submit" variant="outline" disabled={saving}><RefreshCw size={15} /> Reopen</Button></form></section></>}{['RESOLVED', 'CLOSED'].includes(grievance.status) && !grievance.feedback && <section className="student-panel detail-section action-section"><p className="eyebrow">Resolution feedback</p><h3>How was the resolution?</h3><form onSubmit={submitFeedback}><div className="rating-row">{[1, 2, 3, 4, 5].map((rating) => <button type="button" className={feedback.rating >= rating ? 'rating active' : 'rating'} key={rating} onClick={() => setFeedback({ ...feedback, rating })}>{rating}</button>)}</div><textarea value={feedback.comment} onChange={(event) => setFeedback({ ...feedback, comment: event.target.value })} placeholder="Optional comments" maxLength="1000" rows="3" /><Button type="submit" disabled={saving}>Submit feedback</Button></form></section>}{grievance.feedback && <section className="student-panel detail-section"><p className="eyebrow">Your feedback</p><h3>{grievance.feedback.rating}/5</h3><p className="muted-copy">{grievance.feedback.comment || 'Thank you for sharing your experience.'}</p></section>}</aside></div></div></main>
}

export default GrievanceDetails
