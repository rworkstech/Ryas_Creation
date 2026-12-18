import React, { useState, useMemo } from 'react'
import type { Product } from '../types'
import ProductCard from './ProductCard'
import { priceRange } from '../data/pricing'
import '../css/ProductsGrid.css'

type SortKey = 'default' | 'price-asc' | 'price-desc' | 'recent'

function ProductsGrid({ products }: { products: Product[] }): React.JSX.Element {
  const [sort, setSort] = useState<SortKey>('default')

  const sorted = useMemo(() => {
    if (sort === 'price-asc') return [...products].sort((a, b) => priceRange(a).min - priceRange(b).min)
    if (sort === 'price-desc') return [...products].sort((a, b) => priceRange(b).min - priceRange(a).min)
    // Newest additions are at the end of the shop order
    if (sort === 'recent') return [...products].reverse()
    return products
  }, [products, sort])

  return (
    <section className="products">
      <div className="container">
        <div className="products-header">
          <div>
            <p className="eyebrow">Shop</p>
            <h1 className="page-title">Unique custom gifts</h1>
            <p className="page-subtitle">{products.length} product{products.length === 1 ? '' : 's'} · personalize any of them with your own design</p>
          </div>
          <div className="sort">
            <label htmlFor="sort-select">Sort by</label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSort(e.target.value as SortKey)}
            >
              <option value="default">Featured</option>
              <option value="price-asc">Price (low to high)</option>
              <option value="price-desc">Price (high to low)</option>
              <option value="recent">Most recent</option>
            </select>
          </div>
        </div>

        <div className="products-grid">
          {sorted.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProductsGrid
