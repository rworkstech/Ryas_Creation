import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BiChevronDown, BiChevronUp, BiCopy, BiEditAlt, BiHide, BiPlus, BiShow, BiTrash } from 'react-icons/bi'
import { api, useAdmin } from './api'
import { formatPrice, priceRange } from '../data/pricing'
import type { Product } from '../types'

function priceText(p: Product): string {
  if (p.custom) return 'Priced by design'
  const { min, max } = priceRange(p)
  return min === max ? formatPrice(min) : `${formatPrice(min)} – ${formatPrice(max)}`
}

function ProductList(): React.JSX.Element {
  const { catalog, refresh, notify, fail } = useAdmin()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const products = catalog.products

  async function run(id: string, action: () => Promise<unknown>, done: string) {
    setBusy(id)
    setError('')
    try {
      await action()
      await refresh()
      notify(done)
    } catch (err) {
      setError(fail(err))
    } finally {
      setBusy(null)
    }
  }

  const move = (index: number, by: number) => {
    const ids = products.map((p) => p.id)
    const [id] = ids.splice(index, 1)
    ids.splice(index + by, 0, id)
    void run(id, () => api('products-order', { method: 'PUT', body: { ids } }), 'Shop order saved')
  }

  const toggleHidden = (p: Product) =>
    run(
      p.id,
      () => api(`products/${p.id}`, { method: 'PUT', body: { ...p, hidden: !p.hidden } }),
      p.hidden ? `“${p.title}” is now shown in the shop` : `“${p.title}” is now hidden from the shop`,
    )

  const remove = (p: Product) => {
    if (!window.confirm(`Delete “${p.title}”? This can’t be undone.\n\nTip: use Hide instead to take it out of the shop but keep it.`)) return
    void run(p.id, () => api(`products/${p.id}`, { method: 'DELETE' }), `“${p.title}” was deleted`)
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Products</h1>
          <p>
            {products.length} product{products.length === 1 ? '' : 's'}. This is the order they appear in the shop.
          </p>
        </div>
        <Link to="/admin/products/new" className="btn btn-primary">
          <BiPlus aria-hidden="true" /> Add product
        </Link>
      </div>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {products.length === 0 ? (
        <div className="admin-empty">
          <p>No products yet.</p>
          <Link to="/admin/products/new" className="btn btn-primary">
            <BiPlus aria-hidden="true" /> Add your first product
          </Link>
        </div>
      ) : (
        <ul className="admin-products">
          {products.map((p, i) => (
            <li key={p.id} className={`admin-product${p.hidden ? ' is-hidden' : ''}${busy === p.id ? ' is-busy' : ''}`}>
              <div className="admin-order">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || !!busy} aria-label={`Move ${p.title} up`}>
                  <BiChevronUp />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === products.length - 1 || !!busy}
                  aria-label={`Move ${p.title} down`}
                >
                  <BiChevronDown />
                </button>
              </div>
              <Link to={`/admin/products/${p.id}`} className="admin-product-main">
                <img src={p.images[0]} alt="" />
                <span className="admin-product-text">
                  <strong>{p.title}</strong>
                  <span>{priceText(p)}</span>
                  <span className="admin-tags">
                    {p.hidden && <span className="tag tag-muted">Hidden</span>}
                    {p.badge && <span className="tag">{p.badge}</span>}
                    {p.custom && <span className="tag tag-outline">Custom order</span>}
                  </span>
                </span>
              </Link>
              <div className="admin-product-actions">
                <Link to={`/admin/products/${p.id}`} className="icon-btn" title="Edit">
                  <BiEditAlt aria-hidden="true" />
                  <span>Edit</span>
                </Link>
                <button type="button" className="icon-btn" onClick={() => toggleHidden(p)} disabled={!!busy} title={p.hidden ? 'Show in shop' : 'Hide from shop'}>
                  {p.hidden ? <BiShow aria-hidden="true" /> : <BiHide aria-hidden="true" />}
                  <span>{p.hidden ? 'Show' : 'Hide'}</span>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => navigate('/admin/products/new', { state: { copyOf: p.id } })}
                  title="Make a copy to start a similar product"
                >
                  <BiCopy aria-hidden="true" />
                  <span>Copy</span>
                </button>
                <button type="button" className="icon-btn danger" onClick={() => remove(p)} disabled={!!busy} title="Delete">
                  <BiTrash aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ProductList
