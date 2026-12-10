import { ArrowRight, Clock3, FileText, LockKeyhole, Search } from 'lucide-react'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import { useAuth } from '../hooks/useAuth'

const features = [
  { icon: FileText, title: 'Make a clear submission', text: 'Choose a department, explain the issue, and attach documents if they help.' },
  { icon: Search, title: 'See what is happening', text: 'Check status changes and responses from your account.' },
  { icon: Clock3, title: 'Keep a record', text: 'Your grievance stays in one place, ready to return to when you need it.' },
  { icon: LockKeyhole, title: 'Your concerns stay yours', text: 'Your account only shows the grievances you have submitted.' },
]

function Home() {
  const { user, isAuthenticated, loading } = useAuth()
  const submitPath = loading
    ? '/student/grievances/new'
    : isAuthenticated
      ? user.role === 'STUDENT' ? '/student/grievances/new' : '/unauthorized'
      : '/register'

  return (
    <>
      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">VIT Pune <span aria-hidden="true">/</span> Student support</p>
              <h1>A concern worth raising deserves a <em>fair hearing.</em></h1>
              <p className="hero-description">Raise an academic, hostel, or campus concern. Follow its progress and keep every update in one place.</p>
              <div className="hero-actions"><Button to={submitPath}>Submit a concern <ArrowRight size={17} /></Button><Button to="/dashboard" variant="text">Track a submission <ArrowRight size={17} /></Button></div>
              <p className="trust-line">Private to your account. Updates stay with your submission.</p>
            </div>
            <div className="hero-panel" aria-label="Grievance process preview">
              <div className="hero-panel-top"><span>WHAT HAPPENS NEXT</span><span className="status-dot">A clear record at each step</span></div>
              <div className="process-line" />
              {[['01', 'Send it', 'Your submission gets a reference number.'], ['02', 'It is reviewed', 'The selected team records its progress.'], ['03', 'Follow the response', 'Updates and remarks stay on your account.']].map(([number, title, text]) => <div className="process-step" key={number}><span className="step-number">{number}</span><div><strong>{title}</strong><p>{text}</p></div></div>)}
              <div className="panel-note">Come back any time to see where things stand.</div>
            </div>
          </div>
        </section>

        <section className="section-light">
          <div className="container"><div className="section-intro"><p className="eyebrow">A useful place to start</p><h2>Explain it once. Keep the whole story together.</h2><p>Submit a concern, see who is reviewing it, and return to the same record for updates.</p></div><div className="feature-grid">{features.map(({ icon: Icon, title, text }) => <Card key={title}><div className="feature-icon"><Icon size={21} /></div><h3>{title}</h3><p>{text}</p></Card>)}</div></div>
        </section>

        <section className="steps-section"><div className="container steps-layout"><div><p className="eyebrow">After you submit</p><h2>Know what happens next.</h2><p className="steps-intro">Each update is added to your grievance, so you have one place to check its progress.</p></div><div className="steps-list">{[['Send it', 'Add the details, choose a department, and include a file if it helps.'], ['It gets reviewed', 'The selected team reviews the concern and records progress.'], ['Follow the response', 'Check status changes, remarks, and updates from your dashboard.']].map(([step, text], index) => <div className="big-step" key={step}><span>0{index + 1}</span><strong>{step}</strong><p>{text}</p></div>)}</div></div></section>
      </main>
    </>
  )
}

export default Home
