import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { BiMinus, BiPlus, BiShoppingBag, BiTrash, BiLockAlt, BiStore, BiPackage } from 'react-icons/bi'
import PageHeader from '../components/PageHeader'
import { useBag, type BagLine } from '../cart/cartContext'
import { formatPrice } from '../data/pricing'
import { PATHS } from '../site'
import { useCatalog } from '../catalog/catalogContext'
import '../css/Pages.css'
import '../css/Product.css'
import '../css/Cart.css'

type Delivery = 'pickup' | 'ship'

// Backup for when card checkout is unavailable: sends the whole bag to the shop by email.
function orderEmail(lines: BagLine[], subtotal: number, email: string): string {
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
  return `mailto:${email}?subject=${encodeURIComponent('New order from the website')}&body=${encodeURIComponent(body)}`
}

function Cart(): React.JSX.Element {
  const { lines, count, subtotal, setQty, remove, clear } = useBag()
  const { site, products } = useCatalog()
  const customProduct = products.find((p) => p.custom)
  const [delivery, setDelivery] = useState<Delivery>('pickup')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Ask our server for a Stripe Checkout page (it works out the prices itself), then go there.
  async function checkout(): Promise<void> {
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          delivery,
          items: lines.map(({ slug, size, color, qty }) => ({ slug, size, color, qty })),
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!res.ok || !data.url) throw new Error(data.error || 'We couldn’t start checkout right now. Please try again.')
      window.location.assign(data.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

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
                {customProduct && (
                  <Link to={`/${customProduct.slug}`} className="btn btn-outline">Add your own design</Link>
                )}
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

            <fieldset className="delivery">
              <legend>How would you like to get it?</legend>
              <label className={delivery === 'pickup' ? 'is-active' : ''}>
                <input type="radio" name="delivery" value="pickup" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} />
                <BiStore size={20} aria-hidden="true" />
                <span>
                  <strong>Pick up</strong>
                  <small>In {site.city}. We’ll let you know when it’s ready.</small>
                </span>
              </label>
              <label className={delivery === 'ship' ? 'is-active' : ''}>
                <input type="radio" name="delivery" value="ship" checked={delivery === 'ship'} onChange={() => setDelivery('ship')} />
                <BiPackage size={20} aria-hidden="true" />
                <span>
                  <strong>Ship to me</strong>
                  <small>Enter your address at checkout (US only).</small>
                </span>
              </label>
            </fieldset>

            <button type="button" className="btn btn-primary btn-lg summary-btn" onClick={checkout} disabled={busy}>
              <BiLockAlt size={20} aria-hidden="true" /> {busy ? 'Opening checkout…' : 'Checkout'}
            </button>
            {error && (
              <p className="checkout-error" role="alert">
                {error}
              </p>
            )}
            <p className="order-help">
              Pay securely by card on the next page, powered by Stripe. Prefer not to pay online?{' '}
              <a href={orderEmail(lines, subtotal, site.email)}>Send your order by email</a>.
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
