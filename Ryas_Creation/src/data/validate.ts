// Checks and tidies what the admin saves. The Worker runs these before writing to the database,
// so a bad request can never put broken data on the site.

import type { ColorOption, Product, SiteInfo } from '../types'
import { RESERVED_SLUGS, SLUG_PATTERN } from '../site'
import { variantKey } from './pricing'

export class ValidationError extends Error {}

/** Stripe can't charge less than 50 cents */
export const MIN_PRICE = 0.5
const MAX_PRICE = 100_000
/** Photos must be the site's own: bundled (/assets/…) or uploaded (/images/…) */
const IMAGE_PATH = /^\/(assets|images)\/[A-Za-z0-9/_.-]+$/
const HEX = /^#[0-9a-fA-F]{6}$/

type Raw = Record<string, unknown>

function obj(value: unknown): Raw {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Raw) : {}
}

function text(value: unknown, label: string, max: number, required = false): string {
  const s = typeof value === 'string' ? value.trim() : ''
  if (required && !s) throw new ValidationError(`${label} is required.`)
  if (s.length > max) throw new ValidationError(`${label} is too long (${max} characters at most).`)
  return s
}

function money(value: unknown, label: string): number {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > MAX_PRICE) {
    throw new ValidationError(`${label} must be a price between $0 and $${MAX_PRICE.toLocaleString('en-US')}.`)
  }
  return Math.round(n * 100) / 100
}

function list(value: unknown, label: string, maxItems: number, maxLength: number): string[] {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) throw new ValidationError(`${label} must be a list.`)
  const items = value.map((v) => text(v, label, maxLength)).filter(Boolean)
  if (items.length > maxItems) throw new ValidationError(`${label}: ${maxItems} at most.`)
  const seen = new Set<string>()
  for (const item of items) {
    const k = item.toLowerCase()
    if (seen.has(k)) throw new ValidationError(`${label}: “${item}” is listed twice.`)
    seen.add(k)
  }
  return items
}

function link(value: unknown, label: string): string {
  const s = text(value, label, 300)
  if (s && !/^https:\/\/[^\s]+$/.test(s)) throw new ValidationError(`${label} must be a full link starting with https://`)
  return s
}

export function cleanSlug(value: unknown): string {
  const slug = text(value, 'Page address', 80, true).toLowerCase()
  if (!SLUG_PATTERN.test(slug)) {
    throw new ValidationError('Page address can only use lowercase letters, numbers and single dashes, like “blue-hoodie”.')
  }
  if (RESERVED_SLUGS.includes(slug)) throw new ValidationError(`“${slug}” is already used by a page on the site. Pick another address.`)
  return slug
}

export function cleanProduct(input: unknown, id: string): Product {
  const raw = obj(input)
  const title = text(raw.title, 'Name', 120, true)
  const slug = cleanSlug(raw.slug)
  const custom = raw.custom === true
  const hidden = raw.hidden === true
  const price = custom ? 0 : money(raw.price, 'Price')

  const images = list(raw.images, 'Photos', 12, 300)
  if (images.length === 0) throw new ValidationError('Add at least one photo.')
  for (const src of images) if (!IMAGE_PATH.test(src)) throw new ValidationError('One of the photos has an invalid address.')

  const sizes = list(raw.sizes, 'Sizes', 20, 20)

  const rawColors = raw.colors ?? []
  if (!Array.isArray(rawColors)) throw new ValidationError('Colors must be a list.')
  if (rawColors.length > 30) throw new ValidationError('Colors: 30 at most.')
  const colors: ColorOption[] = rawColors.map((c) => {
    const color = obj(c)
    const name = text(color.name, 'Color name', 40, true)
    const hex = text(color.hex, 'Color swatch', 7, true)
    if (!HEX.test(hex)) throw new ValidationError(`Color “${name}” needs a swatch color like #1a2b3c.`)
    const image = text(color.image, 'Color photo', 300)
    if (image && !images.includes(image)) throw new ValidationError(`The photo picked for “${name}” is not one of this product’s photos.`)
    return { name, hex: hex.toLowerCase(), ...(image ? { image } : {}) }
  })
  const colorNames = new Set<string>()
  for (const c of colors) {
    if (colorNames.has(c.name.toLowerCase())) throw new ValidationError(`Colors: “${c.name}” is listed twice.`)
    colorNames.add(c.name.toLowerCase())
  }

  // Keep only prices for choices that exist and differ from the normal price
  const prices: Record<string, number> = {}
  if (!custom) {
    const rawPrices = obj(raw.prices)
    const validKeys = new Set(
      (sizes.length ? sizes : [undefined]).flatMap((s) => (colors.length ? colors.map((c) => c.name) : [undefined]).map((c) => variantKey(s, c))),
    )
    for (const [key, value] of Object.entries(rawPrices)) {
      if (!validKeys.has(key) || value === '' || value === null || value === undefined) continue
      const [s, c] = key.split('|')
      const p = money(value, `Price for ${[s, c].filter(Boolean).join(' ')}`)
      if (p < MIN_PRICE) throw new ValidationError(`Price for ${[s, c].filter(Boolean).join(' ')} must be at least $${MIN_PRICE.toFixed(2)}.`)
      if (p !== price) prices[key] = p
    }
    if (price < MIN_PRICE && validKeys.size > Object.keys(prices).length) {
      throw new ValidationError(`Price must be at least $${MIN_PRICE.toFixed(2)} (the smallest amount cards can be charged).`)
    }
  }

  const badge = text(raw.badge, 'Badge', 30)
  const description = text(raw.description, 'Description', 5000)
  const note = text(raw.note, 'Note', 1000)

  return {
    id,
    title,
    slug,
    price,
    images,
    ...(badge ? { badge } : {}),
    ...(description ? { description } : {}),
    ...(note ? { note } : {}),
    ...(sizes.length ? { sizes } : {}),
    ...(colors.length ? { colors } : {}),
    ...(Object.keys(prices).length ? { prices } : {}),
    ...(custom ? { custom } : {}),
    ...(hidden ? { hidden } : {}),
  }
}

export function cleanSite(input: unknown): SiteInfo {
  const raw = obj(input)
  const email = text(raw.email, 'Email', 120, true)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ValidationError('Email doesn’t look like an email address.')
  const phone = text(raw.phone, 'Phone', 40, true)
  if (!/^[+\d\s().-]{7,}$/.test(phone)) throw new ValidationError('Phone can only use numbers, spaces, +, -, ( and ).')

  return {
    name: text(raw.name, 'Business name', 80, true),
    tagline: text(raw.tagline, 'Tagline', 160),
    shortAbout: text(raw.shortAbout, 'Short description', 200),
    phone,
    email,
    city: text(raw.city, 'City', 80, true),
    address: list(raw.address, 'Address lines', 5, 100),
    hours: text(raw.hours, 'Hours', 80),
    facebook: link(raw.facebook, 'Facebook link'),
    tiktok: link(raw.tiktok, 'TikTok link'),
    instagram: link(raw.instagram, 'Instagram link'),
    heroEyebrow: text(raw.heroEyebrow, 'Small heading', 80),
    heroTitle: text(raw.heroTitle, 'Headline', 80, true),
    heroAccent: text(raw.heroAccent, 'Headline accent', 60),
    heroText: text(raw.heroText, 'Intro text', 500),
    aboutText: text(raw.aboutText, 'About text', 5000),
  }
}
