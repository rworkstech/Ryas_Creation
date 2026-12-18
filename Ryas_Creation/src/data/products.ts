import type { Product } from '../types'

const IMG = '/assets/products'

export const products: Product[] = [
  { id: 1, title: 'Salt of the Earth Unisex classic tee', price: 25.0, slug: 'salt-of-the-earth-unisex-classic-tee', image: `${IMG}/salt-of-the-earth-tee.jpg` },
  { id: 2, title: 'Salt of the Earth Unisex Hoodie', price: 50.0, slug: 'salt-of-the-earth-unisex-hoodie', image: `${IMG}/salt-of-the-earth-hoodie.jpg` },
  { id: 3, title: 'Men’s premium heavyweight tee', price: 22.5, slug: 'mens-premium-heavyweight-tee', image: `${IMG}/mens-heavyweight-tee.jpg` },
  { id: 4, title: 'Tapered stainless steel tumbler', price: 30.0, slug: 'tapered-stainless-steel-tumbler', image: `${IMG}/stainless-tumbler.jpg` },
  { id: 5, title: 'Heavyweight hoodie', price: 40.5, slug: 'oversized-heavyweight-hoodie', image: `${IMG}/heavyweight-hoodie.jpg` },
  { id: 6, title: 'Add your own design', price: 1.0, slug: 'custom-t-shirts-2', image: `${IMG}/custom-design.jpg`, badge: 'BEST SELLER' },
]
