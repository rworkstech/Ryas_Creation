import React from "react"
import { Link } from 'react-router-dom'
import { FaFacebookF, FaTiktok } from 'react-icons/fa'
import { BiPhone, BiEnvelope } from 'react-icons/bi'
import '../css/About.css'

const PHONE = '+1-801-427-6793'
const EMAIL = 'creandomagia24@gmail.com'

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
              href="https://www.facebook.com/profile.php?id=100088714841367"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FaFacebookF />
            </a>
            <a
              className="social"
              href="https://www.tiktok.com/@ryascreation"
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
          <a className="footer-link" href={`tel:${PHONE.replace(/-/g, '')}`}>
            <BiPhone aria-hidden="true" /> {PHONE}
          </a>
          <a className="footer-link" href={`mailto:${EMAIL}`}>
            <BiEnvelope aria-hidden="true" /> {EMAIL}
          </a>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <Link className="footer-link" to="/shop">Shop</Link>
          <Link className="footer-link" to="/aboutpersonalized-items">About</Link>
          <Link className="footer-link" to="/refund-policy">Refund policy</Link>
          <Link className="footer-link" to="/privacy-policy">Privacy policy</Link>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Ryas Creation. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
