// Netlify runs this on its servers at /.netlify/functions/checkout.
// netlify.toml also makes it reachable at /api/checkout, which is what the site calls.
// Set STRIPE_SECRET_KEY (and optionally STRIPE_SHIPPING_RATE) under Site configuration → Environment variables.

import { handleCheckout } from '../../server/checkout.ts'

export default async (request: Request): Promise<Response> =>
  handleCheckout(request, {
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_SHIPPING_RATE: process.env.STRIPE_SHIPPING_RATE,
  })
