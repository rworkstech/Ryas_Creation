export interface Product {
  id: number
  title: string
  price: number
  /** Product page slug, same as on the live store (e.g. "salt-of-the-earth-unisex-hoodie") */
  slug: string
  image: string
  badge?: string
}

export type Products = Product[]
