// Page paths. Business details and page text live in the database and are edited on the admin page
// (starting values: src/data/defaults.ts).

// Paths match the old site so existing links and search results keep working.
export const PATHS = {
  home: '/',
  shop: '/shop-custom-gifts',
  about: '/aboutpersonalized-items',
  contact: '/contact',
  refund: '/refund-policy',
  privacy: '/privacy-policy',
  cart: '/cart',
  orderConfirmed: '/order-confirmed',
  admin: '/admin',
}

/** Product page addresses that would clash with the site's own pages */
export const RESERVED_SLUGS = [
  ...Object.values(PATHS).map((p) => p.slice(1)),
  'shop',
  'about',
  'api',
  'images',
  'assets',
  'robots.txt',
  'favicon.ico',
].filter(Boolean)

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Turns a product title into a page address, e.g. "Men’s Tee!" → "mens-tee" */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '')
}
