import React from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { formatPrice, priceRange } from '../data/pricing'

function ProductCard({ product }: { product: Product }): React.JSX.Element {
  const { min, max } = priceRange(product)
  return (
    <article className="product-card">
      <Link to={`/${product.slug}`} className="product-link">
        <div className="product-media">
          {product.badge && <div className="badge">{product.badge}</div>}
          <img src={product.images[0]} alt={product.title} loading="lazy" />
        </div>
        <div className="product-body">
          <h3 className="product-title">{product.title}</h3>
          <p className="product-price">
            {product.custom ? (
              'Priced by design'
            ) : (
              <>
                {min !== max && <span className="from">From </span>}
                {formatPrice(min)}
              </>
            )}
          </p>
        </div>
      </Link>
    </article>
  )
}

export default ProductCard
