import React, { useState, useMemo } from 'react'
import type { Product } from '../types'
import ProductCard from './ProductCard'
import '../css/ProductsGrid.css'

function ProductsGrid({ products }: { products: Product[] }): React.JSX.Element {
  const [sort, setSort] = useState<'default' | 'price-asc' | 'price-desc' | 'recent'>('default')

  const sorted = useMemo(() => {
    if (sort === 'price-asc') return [...products].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...products].sort((a, b) => b.price - a.price)
    return products
  }, [products, sort])

  return (
    <section className="products">
      <div className="container">
        <div className="products-header">
          <div className="sort">
            <label>Sort by: </label>
            <select
              value={sort}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setSort(e.target.value as 'default' | 'price-asc' | 'price-desc' | 'recent')
              }
            >
              <option value="default">Default</option>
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