import { Link } from 'react-router-dom'

function NotFound() {
  return <main className="dashboard-page"><div className="container placeholder-wrap"><p className="eyebrow">404 · Page not found</p><h1>This page could not be found.</h1><p>The link may be outdated or the page may have moved.</p><Link className="button button-primary" to="/">Go home</Link></div></main>
}

export default NotFound
