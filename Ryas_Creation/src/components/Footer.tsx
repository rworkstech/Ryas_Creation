import React from "react"
import { Link } from 'react-router-dom'
import { FaFacebookF, FaInstagram, FaTiktok } from 'react-icons/fa'
import { BiPhone, BiEnvelope } from 'react-icons/bi'
import '../css/Footer.css'
import { PATHS } from '../site'
import { useSite } from '../catalog/catalogContext'

function Footer(): React.JSX.Element {
  const site = useSite()
  const socials = [
    { label: 'Facebook', href: site.facebook, Icon: FaFacebookF },
    { label: 'Instagram', href: site.instagram, Icon: FaInstagram },
    { label: 'TikTok', href: site.tiktok, Icon: FaTiktok },
  ].filter((s) => s.href)
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <p className="footer-name">{site.name}</p>
          <p className="footer-tagline">{[site.tagline, site.shortAbout].filter(Boolean).join(' ')}</p>
          {socials.length > 0 && (
            <div className="socials">
              {socials.map(({ label, href, Icon }) => (
                <a key={label} className="social" href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="footer-col">
          <h4>Contact us</h4>
          <a className="footer-link" href={`tel:${site.phone.replace(/-/g, '')}`}>
            <BiPhone aria-hidden="true" /> {site.phone}
          </a>
          <a className="footer-link" href={`mailto:${site.email}`}>
            <BiEnvelope aria-hidden="true" /> {site.email}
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
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
