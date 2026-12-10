import { FileText } from 'lucide-react'

function AttachmentList({ attachments = [] }) {
  if (!attachments.length) return <p className="muted-copy">No supporting documents attached.</p>
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
  return <div className="attachment-list">{attachments.map((attachment) => <a className="attachment-row" href={`${apiUrl}/attachments/${attachment.id}/download`} key={attachment.id}><FileText size={17} /><span><strong>{attachment.originalFilename}</strong><small>{Math.ceil(attachment.fileSize / 1024)} KB · {attachment.mimeType} · Download</small></span></a>)}</div>
}

export default AttachmentList
