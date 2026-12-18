import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BiArrowBack, BiChevronLeft, BiChevronRight, BiImageAdd, BiPlus, BiTrash, BiX } from 'react-icons/bi'
import { api, prepareImage, useAdmin } from './api'
import { variantKey } from '../data/pricing'
import { ValidationError, cleanProduct } from '../data/validate'
import { slugify } from '../site'
import type { ColorOption, Product } from '../types'

interface Draft {
  title: string
  slug: string
  price: string
  badge: string
  description: string
  note: string
  custom: boolean
  hidden: boolean
  images: string[]
  sizes: string[]
  colors: ColorOption[]
  /** Show the price grid */
  optionPrices: boolean
  prices: Record<string, string>
}

const EMPTY: Draft = {
  title: '',
  slug: '',
  price: '',
  badge: '',
  description: '',
  note: '',
  custom: false,
  hidden: false,
  images: [],
  sizes: [],
  colors: [],
  optionPrices: false,
  prices: {},
}

const SIZE_PRESETS: { label: string; sizes: string[] }[] = [
  { label: 'S – 2XL', sizes: ['S', 'M', 'L', 'XL', '2XL'] },
  { label: 'S – 3XL', sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'] },
  { label: 'Youth XS – XL', sizes: ['Youth XS', 'Youth S', 'Youth M', 'Youth L', 'Youth XL'] },
]

function toDraft(p: Product): Draft {
  const prices = Object.fromEntries(Object.entries(p.prices ?? {}).map(([k, v]) => [k, String(v)]))
  return {
    title: p.title,
    slug: p.slug,
    price: p.custom ? '' : String(p.price),
    badge: p.badge ?? '',
    description: p.description ?? '',
    note: p.note ?? '',
    custom: !!p.custom,
    hidden: !!p.hidden,
    images: [...p.images],
    sizes: [...(p.sizes ?? [])],
    colors: (p.colors ?? []).map((c) => ({ ...c })),
    optionPrices: Object.keys(prices).length > 0,
    prices,
  }
}

function toPayload(d: Draft): Omit<Product, 'id'> {
  return {
    title: d.title,
    slug: d.slug,
    price: d.custom ? 0 : (d.price.trim() === '' ? NaN : Number(d.price)),
    badge: d.badge,
    description: d.description,
    note: d.note,
    custom: d.custom,
    hidden: d.hidden,
    images: d.images,
    sizes: d.sizes,
    colors: d.colors,
    prices: d.optionPrices ? (d.prices as unknown as Record<string, number>) : {},
  }
}

/** A fresh form for each product (or copy), so switching products never mixes their changes */
function ProductEditor(): React.JSX.Element {
  const { id } = useParams()
  const location = useLocation()
  return <ProductForm key={id ?? location.key} id={id} />
}

function ProductForm({ id }: { id?: string }): React.JSX.Element {
  const location = useLocation()
  const navigate = useNavigate()
  const { catalog, refresh, notify, fail } = useAdmin()
  const isNew = !id
  const existing = id ? catalog.products.find((p) => p.id === id) : undefined
  const copyOf = (location.state as { copyOf?: string } | null)?.copyOf
  const source = existing ?? (copyOf ? catalog.products.find((p) => p.id === copyOf) : undefined)

  const initial = useMemo<Draft>(() => {
    if (!source) return EMPTY
    const d = toDraft(source)
    return existing ? d : { ...d, title: `${d.title} (copy)`, slug: '', hidden: true }
  }, [source, existing])

  const [draft, setDraft] = useState<Draft>(initial)
  const [slugEdited, setSlugEdited] = useState(!isNew)
  const [sizeInput, setSizeInput] = useState('')
  const [uploading, setUploading] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const errorRef = useRef<HTMLParagraphElement>(null)

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [error])

  if (id && !existing) {
    return (
      <div className="admin-page">
        <p className="admin-error">That product doesn’t exist anymore.</p>
        <Link to="/admin">Back to products</Link>
      </div>
    )
  }

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))

  const setTitle = (title: string) => set(slugEdited ? { title } : { title, slug: slugify(title) })

  // ----- Photos -----
  async function addPhotos(files: FileList | null) {
    if (!files?.length) return
    setError('')
    const list = Array.from(files).slice(0, 12 - draft.images.length)
    setUploading(list.length)
    for (const file of list) {
      try {
        const { url } = await api<{ url: string }>('images', { method: 'POST', file: await prepareImage(file) })
        setDraft((d) => ({ ...d, images: [...d.images, url] }))
      } catch (err) {
        setError(`${file.name}: ${fail(err)}`)
      }
      setUploading((n) => n - 1)
    }
    if (fileInput.current) fileInput.current.value = ''
  }

  const movePhoto = (index: number, by: number) =>
    setDraft((d) => {
      const images = [...d.images]
      const [img] = images.splice(index, 1)
      images.splice(index + by, 0, img)
      return { ...d, images }
    })

  const removePhoto = (src: string) =>
    setDraft((d) => ({
      ...d,
      images: d.images.filter((s) => s !== src),
      colors: d.colors.map((c) => (c.image === src ? { name: c.name, hex: c.hex } : c)),
    }))

  // ----- Sizes -----
  const addSizes = (sizes: string[]) =>
    setDraft((d) => {
      const have = new Set(d.sizes.map((s) => s.toLowerCase()))
      return { ...d, sizes: [...d.sizes, ...sizes.map((s) => s.trim()).filter((s) => s && !have.has(s.toLowerCase()))] }
    })

  const submitSize = () => {
    addSizes(sizeInput.split(','))
    setSizeInput('')
  }

  // ----- Colors -----
  const updateColor = (index: number, patch: Partial<ColorOption>) =>
    setDraft((d) => {
      const colors = d.colors.map((c, i) => (i === index ? { ...c, ...patch } : c))
      let prices = d.prices
      // Keep any special prices when a color is renamed
      if (patch.name !== undefined && patch.name !== d.colors[index].name) {
        const oldSuffix = `|${d.colors[index].name}`
        prices = Object.fromEntries(
          Object.entries(d.prices).map(([k, v]) => (k.endsWith(oldSuffix) ? [k.slice(0, -oldSuffix.length) + `|${patch.name}`, v] : [k, v])),
        )
      }
      return { ...d, colors, prices }
    })

  const addColor = () => set({ colors: [...draft.colors, { name: '', hex: '#ffffff' }] })

  // ----- Save / delete -----
  async function save() {
    setError('')
    const payload = toPayload(draft)
    try {
      cleanProduct(payload, id ?? 'new') // same checks the server runs, for a quicker answer
    } catch (err) {
      if (err instanceof ValidationError) return setError(err.message)
      throw err
    }
    setSaving(true)
    try {
      if (isNew) await api('products', { method: 'POST', body: payload })
      else await api(`products/${id}`, { method: 'PUT', body: payload })
      await refresh()
      notify(`“${draft.title.trim()}” saved`)
      navigate('/admin')
    } catch (err) {
      setError(fail(err))
      setSaving(false)
    }
  }

  async function remove() {
    if (!existing || !window.confirm(`Delete “${existing.title}”? This can’t be undone.`)) return
    setSaving(true)
    try {
      await api(`products/${existing.id}`, { method: 'DELETE' })
      await refresh()
      notify(`“${existing.title}” was deleted`)
      navigate('/admin')
    } catch (err) {
      setError(fail(err))
      setSaving(false)
    }
  }

  const cancel = () => {
    if (!dirty || window.confirm('Leave without saving your changes?')) navigate('/admin')
  }

  const sizeRows = draft.sizes.length ? draft.sizes : [undefined]
  const colorCols = draft.colors.filter((c) => c.name.trim()).map((c) => c.name.trim())
  const priceCols = colorCols.length ? colorCols : [undefined]
  const hasOptions = draft.sizes.length > 0 || colorCols.length > 0

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <button type="button" className="back-link" onClick={cancel}>
            <BiArrowBack aria-hidden="true" /> Products
          </button>
          <h1>{isNew ? 'Add product' : `Edit “${existing?.title}”`}</h1>
        </div>
        {!isNew && !existing?.hidden && (
          <a href={`/${existing?.slug}`} target="_blank" rel="noopener" className="btn btn-outline">
            View in shop
          </a>
        )}
      </div>

      <form
        className="admin-form"
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
      >
        <section className="admin-card">
          <h2>Basics</h2>
          <label className="field">
            <span>Name</span>
            <input value={draft.title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
          </label>
          <label className="field">
            <span>Page address</span>
            <span className="input-prefix">
              <span>ryascreations.com/</span>
              <input
                value={draft.slug}
                onChange={(e) => {
                  setSlugEdited(true)
                  set({ slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })
                }}
                maxLength={80}
                required
              />
            </span>
            {!isNew && draft.slug !== initial.slug && (
              <small className="field-warn">Changing the address breaks links people saved or shared to the old one.</small>
            )}
          </label>
          <div className="field-row">
            <label className="field">
              <span>Badge (optional)</span>
              <input value={draft.badge} onChange={(e) => set({ badge: e.target.value })} maxLength={30} placeholder="e.g. BEST SELLER, NEW" />
            </label>
            <label className="check">
              <input type="checkbox" checked={!draft.hidden} onChange={(e) => set({ hidden: !e.target.checked })} />
              <span>
                <strong>Show in shop</strong>
                <small>Untick to hide it without deleting it.</small>
              </span>
            </label>
          </div>
        </section>

        <section className="admin-card">
          <h2>Photos</h2>
          <p className="hint">The first photo is the main one. Use the arrows to change the order.</p>
          <div className="photo-grid">
            {draft.images.map((src, i) => (
              <figure key={src} className="photo">
                <img src={src} alt={`Photo ${i + 1}`} />
                {i === 0 && <span className="photo-main">Main</span>}
                <div className="photo-actions">
                  <button type="button" onClick={() => movePhoto(i, -1)} disabled={i === 0} aria-label="Move earlier">
                    <BiChevronLeft />
                  </button>
                  <button type="button" onClick={() => movePhoto(i, 1)} disabled={i === draft.images.length - 1} aria-label="Move later">
                    <BiChevronRight />
                  </button>
                  <button type="button" onClick={() => removePhoto(src)} aria-label="Remove photo" className="danger">
                    <BiX />
                  </button>
                </div>
              </figure>
            ))}
            {draft.images.length < 12 && (
              <label className={`photo-add${uploading ? ' is-busy' : ''}`}>
                <input ref={fileInput} type="file" accept="image/*" multiple onChange={(e) => addPhotos(e.target.files)} disabled={uploading > 0} />
                <BiImageAdd size={28} aria-hidden="true" />
                <span>{uploading ? `Uploading ${uploading}…` : 'Add photos'}</span>
              </label>
            )}
          </div>
        </section>

        <section className="admin-card">
          <h2>Price</h2>
          <label className="check">
            <input type="checkbox" checked={draft.custom} onChange={(e) => set({ custom: e.target.checked })} />
            <span>
              <strong>Custom order (priced by design)</strong>
              <small>Customers email you their idea instead of adding it to the bag.</small>
            </span>
          </label>
          {!draft.custom && (
            <label className="field field-price">
              <span>Price</span>
              <span className="input-prefix">
                <span>$</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={draft.price} onChange={(e) => set({ price: e.target.value })} required />
              </span>
            </label>
          )}
        </section>

        <section className="admin-card">
          <h2>Sizes</h2>
          <p className="hint">Leave empty if the product has no sizes.</p>
          {draft.sizes.length > 0 && (
            <ul className="chips">
              {draft.sizes.map((s) => (
                <li key={s}>
                  {s}
                  <button type="button" onClick={() => set({ sizes: draft.sizes.filter((x) => x !== s) })} aria-label={`Remove size ${s}`}>
                    <BiX />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="inline-add">
            <input
              value={sizeInput}
              onChange={(e) => setSizeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  submitSize()
                }
              }}
              placeholder="Type a size, e.g. XL or 20oz"
              aria-label="New size"
              maxLength={20}
            />
            <button type="button" className="btn btn-outline" onClick={submitSize} disabled={!sizeInput.trim()}>
              <BiPlus aria-hidden="true" /> Add size
            </button>
          </div>
          <div className="presets">
            <span>Quick add:</span>
            {SIZE_PRESETS.map((p) => (
              <button type="button" key={p.label} className="link-btn" onClick={() => addSizes(p.sizes)}>
                {p.label}
              </button>
            ))}
          </div>
        </section>

        <section className="admin-card">
          <h2>Colors</h2>
          <p className="hint">Leave empty if the product comes in one color. Pick a photo to show when the color is chosen.</p>
          {draft.colors.length > 0 && (
            <ul className="color-rows">
              {draft.colors.map((c, i) => (
                <li key={i}>
                  <input type="color" value={c.hex} onChange={(e) => updateColor(i, { hex: e.target.value })} aria-label="Swatch color" />
                  <input value={c.name} onChange={(e) => updateColor(i, { name: e.target.value })} placeholder="Color name" aria-label="Color name" maxLength={40} required />
                  <select value={c.image ?? ''} onChange={(e) => updateColor(i, { image: e.target.value || undefined })} aria-label={`Photo for ${c.name || 'this color'}`}>
                    <option value="">No photo</option>
                    {draft.images.map((src, n) => (
                      <option key={src} value={src}>
                        Photo {n + 1}
                      </option>
                    ))}
                  </select>
                  {c.image ? <img src={c.image} alt="" className="color-photo" /> : <span className="color-photo" />}
                  <button type="button" className="icon-btn danger" onClick={() => set({ colors: draft.colors.filter((_, n) => n !== i) })} aria-label={`Remove ${c.name || 'color'}`}>
                    <BiTrash aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="btn btn-outline" onClick={addColor}>
            <BiPlus aria-hidden="true" /> Add color
          </button>
        </section>

        {!draft.custom && hasOptions && (
          <section className="admin-card">
            <h2>Different prices</h2>
            <label className="check">
              <input type="checkbox" checked={draft.optionPrices} onChange={(e) => set({ optionPrices: e.target.checked })} />
              <span>
                <strong>Some sizes or colors cost more (or less)</strong>
                <small>Empty boxes use the normal price{draft.price ? ` ($${draft.price})` : ''}.</small>
              </span>
            </label>
            {draft.optionPrices && (
              <div className="price-grid-wrap">
                <table className="price-grid">
                  <thead>
                    <tr>
                      <th scope="col">{draft.sizes.length ? 'Size' : ''}</th>
                      {priceCols.map((c) => (
                        <th scope="col" key={c ?? 'price'}>
                          {c ?? 'Price'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sizeRows.map((s) => (
                      <tr key={s ?? 'one'}>
                        <th scope="row">{s ?? ''}</th>
                        {priceCols.map((c) => {
                          const key = variantKey(s, c)
                          return (
                            <td key={key}>
                              <input
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="0.01"
                                value={draft.prices[key] ?? ''}
                                placeholder={draft.price}
                                aria-label={`Price for ${[s, c].filter(Boolean).join(' ')}`}
                                onChange={(e) => set({ prices: { ...draft.prices, [key]: e.target.value } })}
                              />
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        <section className="admin-card">
          <h2>Description</h2>
          <label className="field">
            <span>Description</span>
            <textarea rows={5} value={draft.description} onChange={(e) => set({ description: e.target.value })} maxLength={5000} />
          </label>
          <label className="field">
            <span>Highlighted note (optional)</span>
            <textarea rows={2} value={draft.note} onChange={(e) => set({ note: e.target.value })} maxLength={1000} placeholder="Shown in a box above the order button" />
          </label>
        </section>

        {error && (
          <p className="admin-error" role="alert" ref={errorRef}>
            {error}
          </p>
        )}

        <div className="save-bar">
          {!isNew && (
            <button type="button" className="btn danger-btn" onClick={remove} disabled={saving}>
              <BiTrash aria-hidden="true" /> Delete
            </button>
          )}
          <span className="save-bar-gap" />
          <button type="button" className="btn btn-outline" onClick={cancel} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || uploading > 0}>
            {saving ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProductEditor
