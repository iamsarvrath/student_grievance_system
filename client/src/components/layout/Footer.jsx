import { Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-brand">Student Grievance Portal</p>
          <p className="footer-copy">A clear, accountable channel for making student concerns heard at VIT Pune.</p>
        </div>
        <div>
          <p className="footer-title">Explore</p>
          <Link to="/about">About the system</Link>
          <Link to="/contact">Help & contact</Link>
          <Link to="/login">Student login</Link>
        </div>
        <div>
          <p className="footer-title">Get in touch</p>
          <span><MapPin size={15} /> VIT Pune, Maharashtra</span>
          <span><Mail size={15} /> grievance@vit.edu</span>
          <span><Phone size={15} /> +91 20 2420 2100</span>
        </div>
      </div>
      <div className="container footer-bottom"><span>WT Course Project · Vishwakarma Institute of Technology</span><span>© 2026 Student Grievance Portal</span></div>
    </footer>
  )
}

export default Footer
