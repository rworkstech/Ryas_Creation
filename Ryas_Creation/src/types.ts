// Shared by the website, the admin page and the Cloudflare Worker.

export interface ColorOption {
  name: string
  /** Swatch color shown on the color button, e.g. "#ffffff" */
  hex: string
  /** Photo to show when this color is selected (one of the product's images) */
  image?: string
}

export interface Product {
  /** Stable id; never shown to customers */
  id: string
  title: string
  /** Product page address: ryascreations.com/<slug> */
  slug: string
  /** Normal price in dollars */
  price: number
  /** Photo addresses; the first is the main photo */
  images: string[]
  badge?: string
  description?: string
  /** Highlighted note shown above the order button */
  note?: string
  sizes?: string[]
  colors?: ColorOption[]
  /** Prices that differ from `price`, keyed by variantKey(size, color) */
  prices?: Record<string, number>
  /** Custom items are quoted by email instead of added to the bag */
  custom?: boolean
  /** Hidden products are kept but not shown in the shop */
  hidden?: boolean
}

/** Business details and page text the admin can change */
export interface SiteInfo {
  name: string
  tagline: string
  /** One sentence about the business; shown on the About page and in the footer */
  shortAbout: string
  phone: string
  email: string
  city: string
  /** Mailing address lines, used for returns */
  address: string[]
  hours: string
  facebook: string
  tiktok: string
  instagram: string
  heroEyebrow: string
  heroTitle: string
  /** Last words of the headline, shown in the accent color */
  heroAccent: string
  heroText: string
  /** About page paragraphs, separated by blank lines */
  aboutText: string
}

export interface Catalog {
  site: SiteInfo
  products: Product[]
}
