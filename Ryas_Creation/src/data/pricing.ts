// Price helpers shared by the website, the admin page and the Cloudflare Worker (which charges these prices).

import type { Product } from '../types'

/** Key for one size/color combination in Product.prices */
export function variantKey(size?: string, color?: string): string {
  return `${size ?? ''}|${color ?? ''}`
}

/** Price of one size/color choice */
export function priceOf(product: Product, size?: string, color?: string): number {
  return product.prices?.[variantKey(size, color)] ?? product.price
}

/** Every size/color combination a customer can pick */
export function variantChoices(product: Product): { size?: string; color?: string }[] {
  const sizes = product.sizes?.length ? product.sizes : [undefined]
  const colors = product.colors?.length ? product.colors.map((c) => c.name) : [undefined]
  return sizes.flatMap((size) => colors.map((color) => ({ size, color })))
}

/** Lowest and highest price across all choices */
export function priceRange(product: Product): { min: number; max: number } {
  const all = variantChoices(product).map(({ size, color }) => priceOf(product, size, color))
  return { min: Math.min(...all), max: Math.max(...all) }
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`
}
