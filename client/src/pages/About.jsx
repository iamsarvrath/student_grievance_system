import { Eye, HeartHandshake, Landmark } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'

function About() {
  return <main><div className="container page-content"><PageHeader eyebrow="The idea behind the portal" title="A clearer way to be heard on campus." description="The Student Grievance Portal is a WT course project for Vishwakarma Institute of Technology, Pune. It lays the foundation for a fair, visible and well-organized grievance process." /><div className="about-grid"><div className="about-statement"><Landmark size={26} /><h2>Designed around trust.</h2><p>This foundation separates the student experience, the API and the data layer so the system can grow responsibly as new capabilities are added.</p></div><div className="about-points"><div><Eye size={20} /><div><h3>Clarity by default</h3><p>Students should understand what happens after they speak up.</p></div></div><div><HeartHandshake size={20} /><div><h3>Respectful by design</h3><p>Every interaction should support a constructive campus culture.</p></div></div></div></div></div></main>
}

export default About
