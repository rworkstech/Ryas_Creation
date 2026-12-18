import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BiCheckCircle, BiChevronRight, BiEnvelope, BiMinus, BiPlus, BiShoppingBag } from 'react-icons/bi'
import ProductCard from '../components/ProductCard'
import NotFound from './NotFound'
import { formatPrice, priceOf } from '../data/pricing'
import type { Product } from '../types'
import { PATHS } from '../site'
import { useCatalog } from '../catalog/catalogContext'
import { useBag } from '../cart/cartContext'
import '../css/ProductsGrid.css'
import '../css/Product.css'

function ProductPage(): React.JSX.Element {
  const { slug } = useParams()
  const { findProduct } = useCatalog()
  const product = findProduct(slug)
  if (!product) return <NotFound />
  // key resets the selections when moving between products
  return <ProductDetail key={product.slug} product={product} />
}

function ProductDetail({ product }: { product: Product }): React.JSX.Element {
  const [imageIndex, setImageIndex] = useState(0)
  const [size, setSize] = useState(product.sizes?.[0])
  const [color, setColor] = useState(product.colors?.[0]?.name)
  const [qty, setQty] = useState(1)
  // What was last added, so the confirmation can say exactly that
  const [added, setAdded] = useState<string | null>(null)
  const bag = useBag()
  const { site, products } = useCatalog()

  useEffect(() => {
    document.title = `${product.title} | ${site.name}`
  }, [product.title, site.name])

  const unitPrice = priceOf(product, size, color)

  const chooseColor = (name: string) => {
    setColor(name)
    const image = product.colors?.find((c) => c.name === name)?.image
    const index = image ? product.images.indexOf(image) : -1
    if (index >= 0) setImageIndex(index)
  }

  const addToBag = () => {
    bag.add({ slug: product.slug, size, color, qty })
    setAdded([qty > 1 ? `${qty} ×` : '', size, color].filter(Boolean).join(' '))
    setQty(1)
  }

  const customMailto = `mailto:${site.email}?subject=${encodeURIComponent('Custom design request')}&body=${encodeURIComponent(
    `Hi! I'd like a custom design.\n\nWhat I'd like printed:\nItem (t-shirt, hoodie, tumbler...):\nSizes and quantities:\nWhen I need it by:\n`,
  )}`

  const related = products.filter((p) => p.id !== product.id).slice(0, 4)
  const customProduct = products.find((p) => p.custom)

  return (
    <main>
      <section className="product-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to={PATHS.home}>Home</Link>
            <BiChevronRight aria-hidden="true" />
            <Link to={PATHS.shop}>Shop</Link>
            <BiChevronRight aria-hidden="true" />
            <span aria-current="page">{product.title}</span>
          </nav>

          <div className="product-layout">
            <div className="product-gallery">
              <div className="product-main-image">
                {product.badge && <div className="badge">{product.badge}</div>}
                <img src={product.images[imageIndex]} alt={product.title} />
              </div>
              {product.images.length > 1 && (
                <div className="product-thumbs">
                  {product.images.map((src, i) => (
                    <button
                      key={src}
                      className={`thumb${i === imageIndex ? ' active' : ''}`}
                      onClick={() => setImageIndex(i)}
                      aria-label={`Show photo ${i + 1}`}
                    >
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="product-info">
              <h1 className="product-name">{product.title}</h1>
              <p className="product-page-price">
                {product.custom ? 'Priced by design' : formatPrice(unitPrice)}
              </p>

              {product.sizes && product.sizes.length > 0 && (
                <fieldset className="option-group">
                  <legend>
                    Size <span>{size}</span>
                  </legend>
                  <div className="option-list">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`size-option${s === size ? ' selected' : ''}`}
                        aria-pressed={s === size}
                        onClick={() => setSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {product.colors && product.colors.length > 0 && (
                <fieldset className="option-group">
                  <legend>
                    Color <span>{color}</span>
                  </legend>
                  <div className="option-list">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        className={`color-option${c.name === color ? ' selected' : ''}`}
                        aria-pressed={c.name === color}
                        aria-label={c.name}
                        title={c.name}
                        onClick={() => chooseColor(c.name)}
                      >
                        <span style={{ background: c.hex }} />
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {product.note && <p className="product-note">{product.note}</p>}

              {product.custom ? (
                <div className="order-actions">
                  <a className="btn btn-primary btn-lg" href={customMailto}>
                    <BiEnvelope size={20} aria-hidden="true" /> Email us your idea
                  </a>
                  <Link className="btn btn-outline btn-lg" to={PATHS.contact}>
                    Contact us
                  </Link>
                </div>
              ) : (
                <>
                  <div className="order-actions">
                    <div className="qty" role="group" aria-label="Quantity">
                      <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                        <BiMinus />
                      </button>
                      <span aria-live="polite">{qty}</span>
                      <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
                        <BiPlus />
                      </button>
                    </div>
                    <button type="button" className="btn btn-primary btn-lg order-btn" onClick={addToBag}>
                      <BiShoppingBag size={20} aria-hidden="true" /> Add to bag · {formatPrice(unitPrice * qty)}
                    </button>
                  </div>
                  {added !== null && (
                    <div className="added-note" role="status">
                      <BiCheckCircle size={20} aria-hidden="true" />
                      <span>
                        Added {added ? <strong>{added}</strong> : 'it'} to your bag.
                      </span>
                      <Link to={PATHS.cart}>View bag ({bag.count})</Link>
                    </div>
                  )}
                </>
              )}

              {product.description && (
                <div className="product-description">
                  <h2>Description</h2>
                  <p>{product.description}</p>
                </div>
              )}

              <ul className="product-perks">
                <li>Printed by a family-owned business in {site.city}</li>
                {!product.custom && customProduct && (
                  <li>
                    Want something different? <Link to={`/${customProduct.slug}`}>Add your own design</Link>
                  </li>
                )}
                <li>
                  Questions? Read our <Link to={PATHS.refund}>refund policy</Link> or{' '}
                  <Link to={PATHS.contact}>contact us</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
      <section className="products related">
        <div className="container">
          <h2 className="section-title">You may also like</h2>
          <div className="products-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
      )}
    </main>
  )
}

export default ProductPage
