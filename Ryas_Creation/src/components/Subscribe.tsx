import React, { useState } from 'react'
import '../css/subscribe.css'

function Subscribe(): React.JSX.Element {
  const [name, setName] = useState('')
  const [status, setStatus] = useState('')

  const submit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus('Thanks! You are subscribed.')
    setName('')
  }
  // todo event to send email for subscribe

  return (
    <section className="subscribe">
      <div className="container">
        <div className="subscribe-inner">
          <h4>Subscribe Now</h4>
          <p>Stay updated with our latest creations</p>
          <form onSubmit={submit} className="subscribe-form">
            <label>
              <input placeholder="Enter your email" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <button type="submit">Submit</button>
          </form>
          {status && <p className="subscribe-status">{status}</p>}
        </div>
      </div>
    </section>
  )
}

export default Subscribe