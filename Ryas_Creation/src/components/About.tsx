import React from "react"
import '../css/About.css'

function Footer(): React.JSX.Element {
  return (
    <section className="background">
    <footer className="site-footer container">
      <div className="footer-contact">
        <h5>Contact Us</h5>
        <div className="socials">
          <a href="https://www.facebook.com/profile.php?id=100088714841367">Facebook</a>
          <br></br>
          <a href="https://tiktok.com/ryascreation">Tiktok</a>
        </div>
        <p><strong>Follow</strong></p>
        <p>creandomagia24@gmail.com</p>
        <p>+1-801-427-6793</p>
        <p>© 2025. All rights reserved.</p>
      </div>
    </footer>
    </section>
  )
}

export default Footer