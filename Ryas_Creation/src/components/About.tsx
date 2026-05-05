import React from "react"
import { FaFacebook, FaTiktok } from 'react-icons/fa'
import '../css/About.css'

// todo, link for tiktok, link on gmail to auto open email service to send email

function Footer(): React.JSX.Element {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-left">
          <h3>Contact Us</h3>
          <p className="sub">Get in touch</p>

          <div className="socials">
            <a className="social" href="https://www.facebook.com/profile.php?id=100088714841367" aria-label="Facebook">
              <FaFacebook />
            </a>
            <a className="social" href="/" aria-label="Tiktok">
              <FaTiktok />
            </a>
          </div>

          <p className="copyright">© 2025. All rights reserved.</p>
        </div>

        <div className="footer-right">
          <h4>FOLLOW</h4>
          <p className="follow-item">+1-801-427-6793</p>
          <p className="follow-item">creandomagia24@gmail.com</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer