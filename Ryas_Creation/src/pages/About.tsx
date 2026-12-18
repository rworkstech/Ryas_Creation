import React from 'react'
import { Link } from 'react-router-dom'
import { BiHomeHeart, BiPalette, BiBriefcase } from 'react-icons/bi'
import PageHeader from '../components/PageHeader'
import Gallery from '../components/Gallery'
import { PATHS } from '../site'
import '../css/Pages.css'

function About(): React.JSX.Element {
  return (
    <main>
      <PageHeader eyebrow="About us" title="About Ryas Creation" />

      <section className="page-section">
        <div className="container">
          <div className="about-intro">
            <div className="about-text">
              <p className="about-lead">Family-owned business creating unforgettable printed moments.</p>
              <p>
                Ryas Creation is the place where you bring your ideas into reality. From matching shirts for a family
                trip to uniforms for your business, we print custom tees, hoodies, tumblers and personalized gifts
                designed around you.
              </p>
              <p>Have an idea? Tell us about it and we’ll help you create it.</p>
              <Link to={PATHS.contact} className="btn btn-primary">
                Get in touch
              </Link>
            </div>
            <div className="about-logo">
              <img src="/assets/site/logo-trim.png" alt="Ryas Creation Gift Shop logo" />
            </div>
          </div>

          <div className="values">
            <div className="value-card">
              <span className="value-icon"><BiHomeHeart size={24} aria-hidden="true" /></span>
              <h3>Family-owned</h3>
              <p>A small family business that puts care into every order.</p>
            </div>
            <div className="value-card">
              <span className="value-icon"><BiPalette size={24} aria-hidden="true" /></span>
              <h3>Creative designs</h3>
              <p>Creative and unique designs for birthdays, trips, holidays and every occasion.</p>
            </div>
            <div className="value-card">
              <span className="value-icon"><BiBriefcase size={24} aria-hidden="true" /></span>
              <h3>Uniforms</h3>
              <p>Professional uniforms tailored for your business needs.</p>
            </div>
          </div>
        </div>
      </section>

      <Gallery variant="full" />
    </main>
  )
}

export default About
