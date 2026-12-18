import React from 'react'
import { Link } from 'react-router-dom'
import { BiRightArrowAlt } from 'react-icons/bi'
import ProductCard from './ProductCard'
import { useCatalog } from '../catalog/catalogContext'
import { PATHS } from '../site'
import '../css/ProductsGrid.css'

function FeaturedProducts(): React.JSX.Element | null {
  const { products } = useCatalog()
  // Best sellers first, then the rest in catalog order
  const featured = [...products].sort((a, b) => Number(!!b.badge) - Number(!!a.badge)).slice(0, 4)

  if (featured.length === 0) return null

  return (
    <section className="products featured">
      <div className="container">
        <div className="products-header">
          <div>
            <p className="eyebrow">Shop</p>
            <h2 className="page-title">Featured products</h2>
            <p className="page-subtitle">Ready to personalize, or add your own design.</p>
          </div>
          <Link to={PATHS.shop} className="btn btn-outline">
            View all products <BiRightArrowAlt size={20} aria-hidden="true" />
          </Link>
        </div>
        <div className="products-grid">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturedProducts
