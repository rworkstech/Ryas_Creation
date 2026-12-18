import type { Product, SiteInfo } from '../types'
import { variantKey } from './pricing'

const IMG = '/assets/products'

// Starting content, used until the admin saves changes (and to fill the database the first time).
// Product details, options and prices were copied from the old Hostinger store.

/** Builds a price table: price(size, color) for every size and color */
function priceTable(sizes: string[], colors: string[], price: (size: string, color: string) => number): Record<string, number> {
  const table: Record<string, number> = {}
  for (const size of sizes) for (const color of colors) table[variantKey(size, color)] = price(size, color)
  return table
}

const TEE_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL']
const TEE_COLORS = ['Brick Red', 'Carbon Grey', 'Agave', 'Vintage Gold', 'White']
const HOODIE_COLORS = ['White', 'Asphalt', 'Vintage Brown', 'Dust', 'Athletic Heather']

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Salt of the Earth Unisex classic tee',
    price: 25.0,
    slug: 'salt-of-the-earth-unisex-classic-tee',
    images: [`${IMG}/salt-of-the-earth-tee.jpg`],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    colors: [
      { name: 'Sport Grey', hex: '#b4b5b7' },
      { name: 'White', hex: '#ffffff' },
    ],
  },
  {
    id: 'p2',
    title: 'Salt of the Earth Unisex Hoodie',
    price: 50.0,
    slug: 'salt-of-the-earth-unisex-hoodie',
    images: [`${IMG}/salt-of-the-earth-hoodie.jpg`],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    colors: [{ name: 'White', hex: '#ffffff' }],
  },
  {
    id: 'p3',
    title: 'Men’s premium heavyweight tee',
    price: 22.5,
    slug: 'mens-premium-heavyweight-tee',
    images: [
      `${IMG}/mens-heavyweight-tee.jpg`,
      `${IMG}/mens-heavyweight-tee-2.jpg`,
      `${IMG}/mens-heavyweight-tee-3.jpg`,
      `${IMG}/mens-heavyweight-tee-4.jpg`,
      `${IMG}/mens-heavyweight-tee-5.jpg`,
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'],
    colors: [
      { name: 'Brick Red', hex: '#8f2b2e', image: `${IMG}/mens-heavyweight-tee.jpg` },
      { name: 'Carbon Grey', hex: '#8c8c8e', image: `${IMG}/mens-heavyweight-tee-2.jpg` },
      { name: 'Agave', hex: '#a8cbc2', image: `${IMG}/mens-heavyweight-tee-3.jpg` },
      { name: 'Vintage Gold', hex: '#e9c46f', image: `${IMG}/mens-heavyweight-tee-4.jpg` },
      { name: 'White', hex: '#ffffff', image: `${IMG}/mens-heavyweight-tee-5.jpg` },
    ],
    prices: priceTable(TEE_SIZES, TEE_COLORS, (size) => (size === '3XL' ? 25.0 : size === '2XL' ? 24.0 : 22.5)),
  },
  {
    id: 'p4',
    title: 'Tapered stainless steel tumbler',
    price: 30.0,
    slug: 'tapered-stainless-steel-tumbler',
    images: [`${IMG}/stainless-tumbler.jpg`],
    sizes: ['20oz'],
    colors: [{ name: 'White', hex: '#ffffff' }],
  },
  {
    id: 'p5',
    title: 'Heavyweight hoodie',
    price: 40.5,
    slug: 'oversized-heavyweight-hoodie',
    images: [
      `${IMG}/heavyweight-hoodie.jpg`,
      `${IMG}/heavyweight-hoodie-2.jpg`,
      `${IMG}/heavyweight-hoodie-3.jpg`,
      `${IMG}/heavyweight-hoodie-4.jpg`,
      `${IMG}/heavyweight-hoodie-5.jpg`,
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'],
    colors: [
      { name: 'White', hex: '#ffffff', image: `${IMG}/heavyweight-hoodie.jpg` },
      { name: 'Asphalt', hex: '#56595b', image: `${IMG}/heavyweight-hoodie-2.jpg` },
      { name: 'Vintage Brown', hex: '#8a6a45', image: `${IMG}/heavyweight-hoodie-3.jpg` },
      { name: 'Dust', hex: '#ddd3bd', image: `${IMG}/heavyweight-hoodie-4.jpg` },
      { name: 'Athletic Heather', hex: '#c2c5c8', image: `${IMG}/heavyweight-hoodie-5.jpg` },
    ],
    // White costs more; 2XL and 3XL cost extra
    prices: priceTable(TEE_SIZES, HOODIE_COLORS, (size, color) => {
      const white = color === 'White'
      if (size === '3XL') return white ? 64.0 : 45.0
      if (size === '2XL') return white ? 61.5 : 42.5
      return white ? 58.5 : 40.5
    }),
  },
  {
    id: 'p6',
    title: 'Add your own design',
    price: 0,
    slug: 'custom-t-shirts-2',
    images: [`${IMG}/custom-design.jpg`, `${IMG}/custom-design-2.jpg`, `${IMG}/custom-design-3.jpg`],
    badge: 'BEST SELLER',
    custom: true,
    note: 'For this kind of item you have to email us with your idea and we can work your design out and price it.',
    description:
      'Discover our graphic t-shirts collection, featuring bold, vibrant prints and eye-catching designs that let your personality shine. From playful cartoon characters to clever phrases, each tee offers a fun and unique look for both men, women and kids. Available in a variety of sizes and colors, these comfortable t-shirts are perfect for adding a pop of style to your everyday wardrobe. Choose your favorite design and wear what makes you stand out.',
  },
]

export const DEFAULT_SITE: SiteInfo = {
  name: 'Ryas Creation',
  tagline: 'The place where you bring your ideas into reality.',
  shortAbout: 'A family-owned business creating unforgettable printed moments.',
  phone: '+1-801-427-6793',
  email: 'creandomagia24@gmail.com',
  city: 'Mount Pleasant, UT',
  address: ['Ryas Creation', '388 E 100 N', 'Mt. Pleasant, UT 84647'],
  hours: '9 AM – 5 PM',
  facebook: 'https://www.facebook.com/profile.php?id=100088714841367',
  tiktok: 'https://www.tiktok.com/@ryascreation',
  instagram: '',
  heroEyebrow: 'Prints & Uniforms · Personalized gifts',
  heroTitle: 'Bring your ideas',
  heroAccent: 'into reality.',
  heroText:
    'We create unforgettable printed moments: custom tees, hoodies, tumblers, uniforms and personalized gifts for your family, your events and your business.',
  aboutText: [
    'Ryas Creation is the place where you bring your ideas into reality. From matching shirts for a family trip to uniforms for your business, we print custom tees, hoodies, tumblers and personalized gifts designed around you.',
    'Have an idea? Tell us about it and we’ll help you create it.',
  ].join('\n\n'),
}
