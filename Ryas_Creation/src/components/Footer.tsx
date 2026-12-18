import React from "react"
import { Link } from 'react-router-dom'
import { FaFacebookF, FaTiktok } from 'react-icons/fa'
import { BiPhone, BiEnvelope } from 'react-icons/bi'
import '../css/Footer.css'
import { PATHS, SITE } from '../site'

function Footer(): React.JSX.Element {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <p className="footer-name">Ryas Creation</p>
          <p className="footer-tagline">
            The place where you bring your ideas into reality. A family-owned business creating unforgettable
            printed moments.
          </p>
          <div className="socials">
            <a
              className="social"
              href={SITE.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FaFacebookF />
            </a>
            <a
              className="social"
              href={SITE.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
            >
              <FaTiktok />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Contact us</h4>
          <a className="footer-link" href={`tel:${SITE.phone.replace(/-/g, '')}`}>
            <BiPhone aria-hidden="true" /> {SITE.phone}
          </a>
          <a className="footer-link" href={`mailto:${SITE.email}`}>
            <BiEnvelope aria-hidden="true" /> {SITE.email}
          </a>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <Link className="footer-link" to={PATHS.shop}>Shop</Link>
          <Link className="footer-link" to={PATHS.about}>About</Link>
          <Link className="footer-link" to={PATHS.contact}>Contact</Link>
          <Link className="footer-link" to={PATHS.refund}>Refund policy</Link>
          <Link className="footer-link" to={PATHS.privacy}>Privacy policy</Link>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Ryas Creation. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
