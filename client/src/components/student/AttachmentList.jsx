import { FileText } from 'lucide-react'
import { apiBaseUrl } from '../../services/api'

function AttachmentList({ attachments = [] }) {
  if (!attachments.length) return <p className="muted-copy">No supporting documents attached.</p>
  return <div className="attachment-list">{attachments.map((attachment) => <a className="attachment-row" href={`${apiBaseUrl}/attachments/${attachment.id}/download`} key={attachment.id}><FileText size={17} /><span><strong>{attachment.originalFilename}</strong><small>{Math.ceil(attachment.fileSize / 1024)} KB · {attachment.mimeType} · Download</small></span></a>)}</div>
}

export default AttachmentList
