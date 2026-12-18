export interface ColorOption {
  name: string
  /** Swatch color shown on the color button */
  hex: string
  /** Photo to show when this color is selected */
  image?: string
}

export interface Product {
  id: number
  title: string
  /** Lowest price; shown as "From $x" when variants cost more */
  price: number
  /** Product page path, same as on the old store (e.g. "salt-of-the-earth-unisex-hoodie") */
  slug: string
  /** First image is the main photo */
  images: string[]
  badge?: string
  description?: string
  /** Highlighted note shown above the order button */
  note?: string
  sizes?: string[]
  colors?: ColorOption[]
  /** Price for a specific size/color; defaults to `price` */
  variantPrice?: (size: string | undefined, color: string | undefined) => number
  /** Custom items are quoted by email instead of ordered directly */
  custom?: boolean
}

export type Products = Product[]
