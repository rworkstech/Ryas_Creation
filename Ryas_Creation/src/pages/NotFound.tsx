import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BiSearchAlt } from 'react-icons/bi'
import { PATHS } from '../site'
import '../css/Pages.css'

function NotFound(): React.JSX.Element {
  useEffect(() => {
    document.title = 'Page not found | Ryas Creation'
  }, [])

  return (
    <main>
      <section className="page-section">
        <div className="container">
          <div className="empty-state">
            <span className="value-icon"><BiSearchAlt size={32} aria-hidden="true" /></span>
            <h1 className="page-title">Page not found</h1>
            <p>We couldn’t find the page you were looking for.</p>
            <div className="empty-actions">
              <Link to={PATHS.home} className="btn btn-primary">Back to home</Link>
              <Link to={PATHS.shop} className="btn btn-outline">Visit the shop</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default NotFound
