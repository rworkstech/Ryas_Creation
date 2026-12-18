// Creates a Stripe Checkout page for the shopping bag.
//
// Prices are always looked up here, from the product database, never taken from the browser,
// so nobody can change what they pay by editing the page.

import Stripe from 'stripe'
import { priceOf } from '../src/data/pricing.ts'
import type { Catalog } from '../src/types.ts'

export interface CheckoutEnv {
  /** Secret key from the Stripe dashboard (sk_test_… or sk_live_…). Never put this in the website code. */
  STRIPE_SECRET_KEY?: string
  /** Optional: id of a Shipping Rate made in the Stripe dashboard (shr_…), charged when the customer picks shipping. */
  STRIPE_SHIPPING_RATE?: string
}

type Delivery = 'pickup' | 'ship'

const MAX_LINES = 50
const MAX_QTY = 99

class CheckoutError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}

function lineItems(rawItems: unknown, origin: string, catalog: Catalog): Stripe.Checkout.SessionCreateParams.LineItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) throw new CheckoutError(400, 'Your bag is empty.')
  if (rawItems.length > MAX_LINES) throw new CheckoutError(400, 'Too many different items in one order.')

  return rawItems.map((raw: unknown) => {
    const item = (raw ?? {}) as Record<string, unknown>
    const product = typeof item.slug === 'string' ? catalog.products.find((p) => p.slug === item.slug) : undefined
    if (!product || product.custom || product.hidden) throw new CheckoutError(400, 'An item in your bag is no longer available.')

    const size = typeof item.size === 'string' ? item.size : undefined
    const color = typeof item.color === 'string' ? item.color : undefined
    if (product.sizes?.length && (!size || !product.sizes.includes(size))) {
      throw new CheckoutError(400, `Please choose a size for ${product.title}.`)
    }
    if (product.colors?.length && (!color || !product.colors.some((c) => c.name === color))) {
      throw new CheckoutError(400, `Please choose a color for ${product.title}.`)
    }

    const qty = item.qty
    if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      throw new CheckoutError(400, `Quantity for ${product.title} must be between 1 and ${MAX_QTY}.`)
    }

    const image = product.colors?.find((c) => c.name === color)?.image ?? product.images[0]
    const options = [size, color].filter(Boolean).join(' / ')

    return {
      quantity: qty,
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(priceOf(product, size, color) * 100),
        product_data: {
          name: product.title,
          ...(options ? { description: options } : {}),
          // Stripe can only show pictures from a public https address, so skip them when testing locally
          ...(origin.startsWith('https://') ? { images: [new URL(image, origin).href] } : {}),
          metadata: { slug: product.slug, size: size ?? '', color: color ?? '' },
        },
      },
    }
  })
}

/** Handles POST { items: [{ slug, size, color, qty }], delivery: 'pickup' | 'ship' } and returns { url }. */
export async function handleCheckout(request: Request, env: CheckoutEnv, loadCatalog: () => Promise<Catalog>): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed.' })

  const secretKey = env.STRIPE_SECRET_KEY?.trim()
  if (!secretKey) {
    return json(503, { error: 'Online payment isn’t set up yet. Please send your order by email instead.' })
  }

  try {
    let body: Record<string, unknown>
    try {
      body = (await request.json()) as Record<string, unknown>
    } catch {
      throw new CheckoutError(400, 'Something went wrong reading your bag. Please try again.')
    }

    const origin = new URL(request.url).origin
    const catalog = await loadCatalog()
    const { site } = catalog
    const delivery: Delivery = body.delivery === 'ship' ? 'ship' : 'pickup'
    const shippingRate = env.STRIPE_SHIPPING_RATE?.trim()

    const stripe = new Stripe(secretKey)
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems(body.items, origin, catalog),
      success_url: `${origin}/order-confirmed?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
      phone_number_collection: { enabled: true },
      metadata: { delivery },
      payment_intent_data: {
        description: `${site.name} website order (${delivery === 'ship' ? 'ship' : 'pickup'})`,
        metadata: { delivery },
      },
      ...(delivery === 'ship'
        ? {
            shipping_address_collection: { allowed_countries: ['US'] },
            ...(shippingRate ? { shipping_options: [{ shipping_rate: shippingRate }] } : {}),
          }
        : {}),
      custom_text: {
        submit: {
          message:
            delivery === 'ship'
              ? 'We’ll email you when your order ships.'
              : `Pickup in ${site.city}. We’ll contact you when your order is ready.`,
        },
      },
    })

    if (!session.url) throw new Error('Stripe did not return a checkout link')
    return json(200, { url: session.url })
  } catch (err) {
    if (err instanceof CheckoutError) return json(err.status, { error: err.message })
    console.error('Stripe checkout failed:', err)
    return json(502, { error: 'We couldn’t start checkout right now. Please try again, or send your order by email.' })
  }
}
