import { Clock3, Mail, MapPin, Phone } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'

function Contact() {
  return <main><div className="container page-content"><PageHeader eyebrow="Need a hand?" title="Help is close by." description="For questions about the portal or the grievance process, reach out through the channels below." /><div className="contact-grid"><div className="contact-card"><Mail size={21} /><h3>Email support</h3><p>grievance@vit.edu</p><small>For portal and process questions</small></div><div className="contact-card"><Phone size={21} /><h3>Student support desk</h3><p>+91 20 2420 2100</p><small>Monday to Friday, 9:30 AM to 5:30 PM</small></div><div className="contact-card"><MapPin size={21} /><h3>Visit the institute</h3><p>VIT Pune, Bibwewadi</p><small>Pune, Maharashtra 411037</small></div></div><div className="hours-row"><Clock3 size={19} /><span><strong>Support hours</strong> We aim to respond during institute working hours.</span></div></div></main>
}

export default Contact
