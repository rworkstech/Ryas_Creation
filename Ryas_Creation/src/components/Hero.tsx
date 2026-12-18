import React from 'react'
import { Link } from 'react-router-dom'
import { BiRightArrowAlt } from 'react-icons/bi'
import '../css/Hero.css'
import { PATHS } from '../site'

function Hero(): React.JSX.Element {
  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">Prints &amp; Uniforms · Personalized gifts</p>
          <h1 className="hero-title">
            Bring your ideas <span className="accent">into reality.</span>
          </h1>
          <p className="hero-text">
            We create unforgettable printed moments: custom tees, hoodies, tumblers, uniforms and personalized gifts
            for your family, your events and your business.
          </p>
          <div className="hero-actions">
            <Link to={PATHS.shop} className="btn btn-primary">
              Shop now <BiRightArrowAlt size={20} aria-hidden="true" />
            </Link>
            <Link to={PATHS.contact} className="btn btn-outline">
              Request a custom design
            </Link>
          </div>
          <dl className="hero-stats">
            <div>
              <dt>Family</dt>
              <dd>Owned &amp; operated</dd>
            </div>
            <div>
              <dt>Custom</dt>
              <dd>Designs made for you</dd>
            </div>
            <div>
              <dt>Quality</dt>
              <dd>Prints that last</dd>
            </div>
          </dl>
        </div>

        <div className="hero-media">
          <div className="hero-blob" aria-hidden="true" />
          <img
            className="hero-img-main"
            src="/assets/site/cutout-2.png"
            alt="Personalized holiday sweatshirts with custom names"
          />
          <img
            className="hero-img-card"
            src="/assets/site/gallery-3.jpg"
            alt="Custom 50th birthday shirt with gold lettering"
          />
        </div>
      </div>
    </section>
  )
}

export default Hero
