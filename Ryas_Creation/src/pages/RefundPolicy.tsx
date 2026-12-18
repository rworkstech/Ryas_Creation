import React from 'react'
import PageHeader from '../components/PageHeader'
import { useSite } from '../catalog/catalogContext'
import '../css/Pages.css'

function RefundPolicy(): React.JSX.Element {
  const site = useSite()
  return (
    <main>
      <PageHeader eyebrow="Policies" title="Returns & Refunds policy" />

      <section className="page-section">
        <div className="container">
          <article className="prose">
            <h2>Conditions for returns</h2>
            <p>In order for the goods to be eligible for a return, please make sure that:</p>
            <ul>
              <li>The goods were purchased in the last 30 days</li>
              <li>The goods are in the original packaging</li>
            </ul>

            <h2>The following goods cannot be returned</h2>
            <ul>
              <li>The supply of goods made to your specifications or clearly personalized.</li>
              <li>
                The supply of goods which are not suitable for return due to health protection or hygiene reasons and
                were unsealed after delivery.
              </li>
              <li>
                The supply of goods which are, after delivery, according to their nature, inseparably mixed with other
                items.
              </li>
            </ul>
            <p>
              We reserve the right to refuse returns of any merchandise that does not meet the above return conditions
              at our sole discretion.
            </p>

            <h2>Returning goods</h2>
            <p>
              You are responsible for the cost and risk of returning the goods to us. You should send the goods to the
              following address:
            </p>
            <address>
              {site.address.map((line) => (
                <React.Fragment key={line}>
                  {line}
                  <br />
                </React.Fragment>
              ))}
            </address>
            <p>
              We cannot be held responsible for goods damaged or lost in return shipment. Therefore, we recommend an
              insured and trackable mail service. We are unable to issue a refund without actual receipt of the goods or
              proof of received return delivery.
            </p>

            <div className="callout">
              <h2>Contact us</h2>
              <p>
                If you have any questions about our Returns and Refunds Policy, please contact us by e-mail at{' '}
                <a href={`mailto:${site.email}`}>{site.email}</a>.
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  )
}

export default RefundPolicy
