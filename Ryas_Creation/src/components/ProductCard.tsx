import React from 'react'
import type { Product } from '../types'
import sampleImg from '../assets/sampleimg.jpg'

function formatPrice(price: number) {
  return `$${Number(price).toFixed(2)}`
}

  function ProductCard({ product }: { product: Product }): React.JSX.Element {
  return (
    <article className="product-card">
      <a href={product.url} className="product-link">
        <div className="product-media">
          {product.badge && <div className="badge">{product.badge}</div>}
          <img src={sampleImg} alt={product.title} />
        </div>
        <div className="product-body">
          <h6 className="product-title">{product.title}</h6>
          <p className="product-price">{formatPrice(product.price)}</p>
        </div>
      </a>
    </article>
  )
}

export default ProductCard