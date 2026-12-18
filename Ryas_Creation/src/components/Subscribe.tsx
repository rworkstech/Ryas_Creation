import React, { useState } from 'react'
import '../css/Subscribe.css'

function Subscribe(): React.JSX.Element {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')

  const submit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('Thanks! You are subscribed.')
    setEmail('')
  }
  // todo event to send email for subscribe

  return (
    <section className="subscribe">
      <div className="container">
        <div className="subscribe-card">
          <div className="subscribe-copy">
            <p className="eyebrow">Newsletter</p>
            <h2>Subscribe now</h2>
            <p>Stay updated with our latest creations.</p>
          </div>
          <div className="subscribe-side">
            <form onSubmit={submit} className="subscribe-form">
              <label htmlFor="subscribe-email" className="visually-hidden">
                Email address
              </label>
              <input
                id="subscribe-email"
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Subscribe
              </button>
            </form>
            {status && (
              <p className="subscribe-status" role="status">
                {status}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Subscribe
