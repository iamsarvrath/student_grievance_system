import { Bell, Check } from 'lucide-react'
import { startTransition, useEffect, useState } from 'react'
import EmptyState from '../components/common/EmptyState'
import ErrorMessage from '../components/common/ErrorMessage'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { notificationAPI } from '../services/api'

function StudentNotifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = () => { startTransition(() => setLoading(true)); notificationAPI.list().then((response) => startTransition(() => setNotifications(response.data.data.notifications))).catch(() => startTransition(() => setError('Unable to load notifications.'))).finally(() => startTransition(() => setLoading(false))) }
  useEffect(() => { load() }, [])
  const markRead = async (notification) => { if (notification.isRead) return; await notificationAPI.markRead(notification.id); setNotifications(notifications.map((item) => item.id === notification.id ? { ...item, isRead: true } : item)) }
  const markAllRead = async () => { await notificationAPI.markAllRead(); setNotifications(notifications.map((item) => ({ ...item, isRead: true }))) }
  return <main className="student-page"><div className="student-container narrow-container"><header className="student-page-heading"><div><p className="eyebrow"><Bell size={14} /> Updates</p><h1>Notifications</h1><p>Important changes and messages related to your grievances.</p></div><button className="button button-outline" type="button" onClick={markAllRead}>Mark all as read</button></header>{loading ? <div className="student-loading"><LoadingSpinner /></div> : error ? <ErrorMessage>{error}</ErrorMessage> : <section className="student-panel notification-panel">{notifications.length ? notifications.map((notification) => <button className={`notification-row ${notification.isRead ? 'is-read' : ''}`} key={notification.id} type="button" onClick={() => markRead(notification)}><span className="notification-mark">{notification.isRead ? <Check size={15} /> : <Bell size={15} />}</span><span><strong>{notification.title}</strong><small>{notification.message}</small><time>{new Date(notification.createdAt).toLocaleString()}</time></span></button>) : <EmptyState title="You are all caught up" description="New grievance updates and messages will appear here." />}</section>}</div></main>
}

export default StudentNotifications
