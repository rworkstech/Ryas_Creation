import React from 'react'
import type { Product } from '../types'
import { SITE } from '../site'

function formatPrice(price: number) {
  return `$${Number(price).toFixed(2)}`
}

function ProductCard({ product }: { product: Product }): React.JSX.Element {
  // Until checkout lives on this site, product pages (and buying) are on the Hostinger store.
  const href = `${SITE.storeUrl}/${product.slug}`

  return (
    <article className="product-card">
      <a href={href} className="product-link">
        <div className="product-media">
          {product.badge && <div className="badge">{product.badge}</div>}
          <img src={product.image} alt={product.title} loading="lazy" />
        </div>
        <div className="product-body">
          <h3 className="product-title">{product.title}</h3>
          <p className="product-price">{formatPrice(product.price)}</p>
        </div>
      </a>
    </article>
  )
}

export default ProductCard
