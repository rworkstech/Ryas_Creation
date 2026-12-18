# Ryas Creation website

The website for Ryas Creation (ryascreations.com): shop, shopping bag, Stripe checkout, and an admin page for
changing products and business info. It runs on Cloudflare Workers.

- **Website:** React + Vite (`src/`)
- **Server:** a Cloudflare Worker (`worker/`) for the product catalog, checkout, admin sign-in and photo uploads
- **Database:** Cloudflare D1 holds products and business info; Cloudflare R2 holds uploaded photos
- **Payments:** Stripe Checkout

## Admin page

Go to **/admin** (for example `https://ryascreations.com/admin`) and sign in with the admin password. From there you can:

- add, edit, copy, hide, reorder and delete products (photos, sizes, colors, different prices per size or color)
- change business details (phone, email, hours, address, social links) and the text on the home and About pages

Changes appear on the website as soon as you save. The first time the site runs, the database is filled with the
starting products and text from `src/data/defaults.ts`.

## Run it on your computer

1. `pnpm install`
2. Copy `.dev.vars.example` to `.dev.vars` and fill in `ADMIN_PASSWORD` (and a Stripe **test** key to try checkout).
3. `pnpm dev`, then open the address it prints. Local changes use a local test database in `.wrangler/` and never
   touch the real site.

`.dev.vars` holds secrets and is never committed.

## Put it online (Cloudflare)

One-time setup:

1. In the Cloudflare dashboard, turn on **R2** (photo storage, free up to 10 GB).
2. `npx wrangler login`
3. `pnpm run deploy`. The first deploy creates the database and photo storage automatically.
4. Set the secrets (each command asks for the value):
   - `npx wrangler secret put ADMIN_PASSWORD`: the admin page password. Use a long one.
   - `npx wrangler secret put STRIPE_SECRET_KEY`: from the Stripe dashboard (start with the `sk_test_` key, switch to `sk_live_` when ready).
   - optional `npx wrangler secret put STRIPE_SHIPPING_RATE`: a Stripe Shipping Rate id (`shr_…`) to charge for shipping.
5. In Cloudflare: **Workers & Pages → ryas-creation → Settings → Domains & Routes → Add → Custom domain** and add
   `ryascreations.com` (and `www.ryascreations.com`).

After that, run `pnpm run deploy` to publish changes. To deploy automatically on every push to GitHub, connect the
repository under **Workers & Pages → ryas-creation → Settings → Builds**, with root directory `Ryas_Creation` and
deploy command `npx wrangler deploy` (build command `pnpm run build`).

## Stripe

- Turn on **successful payment receipts** (Settings → Emails) so customers get a receipt.
- Turn on email notifications for successful payments so you hear about each order. Orders show the items, sizes,
  colors, phone number, and pickup or shipping address.
- Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Scripts

- `pnpm dev`: run locally
- `pnpm build`: type-check and build
- `pnpm lint`: check the code
- `pnpm run deploy`: build and publish to Cloudflare
- `pnpm cf-typegen`: regenerate `worker-configuration.d.ts` after changing `wrangler.jsonc`
