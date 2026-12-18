import React from 'react'
import { Link } from 'react-router-dom'
import { BiMinus, BiPlus, BiShoppingBag, BiTrash, BiEnvelope } from 'react-icons/bi'
import PageHeader from '../components/PageHeader'
import { useBag, type BagLine } from '../cart/cartContext'
import { formatPrice } from '../data/products'
import { PATHS, SITE } from '../site'
import '../css/Pages.css'
import '../css/Product.css'
import '../css/Cart.css'

// Until online payment is added, checkout sends the whole bag to the shop by email.
function orderEmail(lines: BagLine[], subtotal: number): string {
  const body = [
    "Hi! I'd like to place this order:",
    '',
    ...lines.map((l) => {
      const options = [l.size, l.color].filter(Boolean).join(', ')
      return `- ${l.qty} × ${l.product.title}${options ? ` (${options})` : ''}: ${formatPrice(l.lineTotal)}`
    }),
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    '',
    'Name:',
    'Phone:',
    'Pickup or shipping address:',
  ].join('\n')
  return `mailto:${SITE.email}?subject=${encodeURIComponent('New order from the website')}&body=${encodeURIComponent(body)}`
}

function Cart(): React.JSX.Element {
  const { lines, count, subtotal, setQty, remove, clear } = useBag()

  if (lines.length === 0) {
    return (
      <main>
        <PageHeader eyebrow="Bag" title="Your bag" />
        <section className="page-section">
          <div className="container">
            <div className="empty-state">
              <span className="value-icon"><BiShoppingBag size={32} aria-hidden="true" /></span>
              <h2>Your bag is empty</h2>
              <p>Find something you love in our shop, or send us your own design idea.</p>
              <div className="empty-actions">
                <Link to={PATHS.shop} className="btn btn-primary">Browse the shop</Link>
                <Link to="/custom-t-shirts-2" className="btn btn-outline">Add your own design</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main>
      <PageHeader eyebrow="Bag" title="Your bag" subtitle={`${count} item${count === 1 ? '' : 's'}`} />
      <section className="page-section">
        <div className="container bag-layout">
          <ul className="bag-list">
            {lines.map((l) => (
              <li className="bag-item" key={l.key}>
                <Link to={`/${l.slug}`} className="bag-thumb">
                  <img src={l.image} alt={l.product.title} />
                </Link>
                <div className="bag-details">
                  <Link to={`/${l.slug}`} className="bag-title">{l.product.title}</Link>
                  <p className="bag-options">
                    {[l.size && `Size: ${l.size}`, l.color && `Color: ${l.color}`].filter(Boolean).join(' · ')}
                  </p>
                  <p className="bag-unit">{formatPrice(l.unitPrice)} each</p>
                  <div className="bag-controls">
                    <div className="qty qty-sm" role="group" aria-label={`Quantity of ${l.product.title}`}>
                      <button type="button" onClick={() => setQty(l.key, l.qty - 1)} disabled={l.qty <= 1} aria-label="Decrease quantity">
                        <BiMinus />
                      </button>
                      <span>{l.qty}</span>
                      <button type="button" onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase quantity">
                        <BiPlus />
                      </button>
                    </div>
                    <button type="button" className="bag-remove" onClick={() => remove(l.key)}>
                      <BiTrash aria-hidden="true" /> Remove
                    </button>
                  </div>
                </div>
                <p className="bag-line-total">{formatPrice(l.lineTotal)}</p>
              </li>
            ))}
          </ul>

          <aside className="bag-summary">
            <h2>Order summary</h2>
            <div className="summary-row">
              <span>Subtotal ({count} item{count === 1 ? '' : 's'})</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <p className="summary-note">Shipping or pickup is arranged when we confirm your order.</p>
            <a className="btn btn-primary btn-lg summary-btn" href={orderEmail(lines, subtotal)}>
              <BiEnvelope size={20} aria-hidden="true" /> Send order
            </a>
            <p className="order-help">
              This opens your email with your order filled in. We’ll reply to confirm your order and payment.
            </p>
            <div className="summary-links">
              <Link to={PATHS.shop}>Continue shopping</Link>
              <button type="button" onClick={clear}>Empty bag</button>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

export default Cart
