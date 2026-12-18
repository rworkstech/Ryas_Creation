import React, { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BiCheckCircle } from 'react-icons/bi'
import PageHeader from '../components/PageHeader'
import { useBag } from '../cart/cartContext'
import { PATHS } from '../site'
import { useSite } from '../catalog/catalogContext'
import '../css/Pages.css'

/** Stripe sends customers here after they pay. */
function OrderConfirmed(): React.JSX.Element {
  const site = useSite()
  const [params] = useSearchParams()
  const paid = params.has('session_id')
  const { count, clear } = useBag()

  // The order is paid, so empty the bag (only when Stripe sent them here, not on a random visit)
  useEffect(() => {
    if (paid && count > 0) clear()
  }, [paid, count, clear])

  return (
    <main>
      <PageHeader eyebrow="Order" title="Thank you for your order!" />
      <section className="page-section">
        <div className="container">
          <div className="empty-state">
            <span className="value-icon"><BiCheckCircle size={32} aria-hidden="true" /></span>
            <h2>We’ve got your order</h2>
            <p>
              Your payment went through and a receipt is on its way to your email. We’ll reach out when your order is
              ready for pickup or on its way.
            </p>
            <p>
              Questions? Call us at <a href={`tel:${site.phone}`}>{site.phone}</a> or email{' '}
              <a href={`mailto:${site.email}`}>{site.email}</a>.
            </p>
            <div className="empty-actions">
              <Link to={PATHS.shop} className="btn btn-primary">Keep shopping</Link>
              <Link to={PATHS.home} className="btn btn-outline">Back to home</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default OrderConfirmed
