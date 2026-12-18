import React from 'react'
import { Link } from 'react-router-dom'
import { BiShoppingBag } from 'react-icons/bi'
import PageHeader from '../components/PageHeader'
import { PATHS, SITE } from '../site'
import '../css/Pages.css'

// Placeholder until online checkout is added. For now orders are sent by email from each product page.
function Cart(): React.JSX.Element {
  return (
    <main>
      <PageHeader eyebrow="Cart" title="Your cart" />
      <section className="page-section">
        <div className="container">
          <div className="empty-state">
            <span className="value-icon"><BiShoppingBag size={32} aria-hidden="true" /></span>
            <h2>Ready to order?</h2>
            <p>Choose a product from our shop, pick your size and color, and send us your order. We’ll reply to confirm it.</p>
            <div className="empty-actions">
              <Link to={PATHS.shop} className="btn btn-primary">Browse the shop</Link>
              <a href={`mailto:${SITE.email}`} className="btn btn-outline">Ask about a custom order</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Cart
