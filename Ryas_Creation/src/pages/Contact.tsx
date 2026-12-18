import React, { useState } from 'react'
import { BiEnvelope, BiPhone, BiMap, BiTime } from 'react-icons/bi'
import PageHeader from '../components/PageHeader'
import { SITE } from '../site'
import '../css/Pages.css'

function Contact(): React.JSX.Element {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  // No backend yet: open the visitor's email app with the message filled in.
  const submit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    const subject = `Website message from ${name || email}`
    const body = `${message}\n\n— ${name || 'No name given'}\n${email}`
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <main>
      <PageHeader
        eyebrow="Contact"
        title="Let’s create something together"
        subtitle="Get in touch for custom prints and uniforms."
      />

      <section className="page-section">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info">
              <a className="info-card" href={`mailto:${SITE.email}`}>
                <span className="value-icon"><BiEnvelope size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Email</h3>
                  <p>{SITE.email}</p>
                </div>
              </a>
              <a className="info-card" href={`tel:${SITE.phone.replace(/-/g, '')}`}>
                <span className="value-icon"><BiPhone size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Phone</h3>
                  <p>{SITE.phone}</p>
                </div>
              </a>
              <div className="info-card">
                <span className="value-icon"><BiMap size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Location</h3>
                  <p>{SITE.city}</p>
                </div>
              </div>
              <div className="info-card">
                <span className="value-icon"><BiTime size={22} aria-hidden="true" /></span>
                <div>
                  <h3>Hours</h3>
                  <p>{SITE.hours}</p>
                </div>
              </div>
            </div>

            <form className="contact-form" onSubmit={submit}>
              <h2>Send us a message</h2>
              <p>Tell us about your idea, event or business and we’ll get back to you.</p>

              <div className="field">
                <label htmlFor="c-name">Your name</label>
                <input id="c-name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="c-email">Email address *</label>
                <input
                  id="c-email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="c-message">Message *</label>
                <textarea
                  id="c-message"
                  required
                  placeholder="Your message here"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Send message
              </button>
              <p className="form-note">This opens your email app with your message ready to send.</p>
            </form>
          </div>

          <div className="map">
            <iframe
              title={`Map of ${SITE.city}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent('Mount Pleasant, Utah')}&z=13&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </main>
  )
}

export default Contact
