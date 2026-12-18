import React, { useEffect, useState } from 'react'
import { api, useAdmin } from './api'
import { ValidationError, cleanSite } from '../data/validate'
import type { SiteInfo } from '../types'

type Form = Omit<SiteInfo, 'address'> & { address: string }

function toForm(site: SiteInfo): Form {
  return { ...site, address: site.address.join('\n') }
}

function toSite(form: Form): SiteInfo {
  return { ...form, address: form.address.split('\n').map((l) => l.trim()).filter(Boolean) }
}

interface FieldProps {
  name: keyof Form
  label: string
  hint?: string
  rows?: number
  type?: string
  max: number
  placeholder?: string
}

/** Business details and the text on the home and About pages. */
function SiteEditor(): React.JSX.Element {
  const { catalog, refresh, notify, fail } = useAdmin()
  const [initial, setInitial] = useState(() => toForm(catalog.site))
  const [form, setForm] = useState<Form>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const field = ({ name, label, hint, rows, type = 'text', max, placeholder }: FieldProps) => (
    <label className="field" key={name}>
      <span>{label}</span>
      {rows ? (
        <textarea rows={rows} value={form[name]} maxLength={max} placeholder={placeholder} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      ) : (
        <input type={type} value={form[name]} maxLength={max} placeholder={placeholder} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  )

  async function save(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const site = toSite(form)
    try {
      cleanSite(site)
    } catch (err) {
      if (err instanceof ValidationError) return setError(err.message)
      throw err
    }
    setSaving(true)
    try {
      const saved = toForm(await api<SiteInfo>('site', { method: 'PUT', body: site }))
      setInitial(saved)
      setForm(saved)
      await refresh()
      notify('Business info saved')
    } catch (err) {
      setError(fail(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Business info</h1>
          <p>Contact details and the text shown around the website. Changes show up as soon as you save.</p>
        </div>
      </div>

      <form className="admin-form" onSubmit={save}>
        <section className="admin-card">
          <h2>Business</h2>
          {field({ name: 'name', label: 'Business name', max: 80 })}
          {field({ name: 'tagline', label: 'Tagline', max: 160, hint: 'Shown in the footer.' })}
          {field({ name: 'shortAbout', label: 'Short description', max: 200, hint: 'One sentence, shown on the About page and in the footer.' })}
        </section>

        <section className="admin-card">
          <h2>Contact</h2>
          <div className="field-row">
            {field({ name: 'phone', label: 'Phone', type: 'tel', max: 40 })}
            {field({ name: 'email', label: 'Email', type: 'email', max: 120, hint: 'Orders and messages go here.' })}
          </div>
          <div className="field-row">
            {field({ name: 'city', label: 'City', max: 80, hint: 'Shown on the Contact page map and for pickup.' })}
            {field({ name: 'hours', label: 'Hours', max: 80, placeholder: '9 AM – 5 PM' })}
          </div>
          {field({ name: 'address', label: 'Mailing address', rows: 3, max: 400, hint: 'One line per row. Used for returns on the refund policy page.' })}
        </section>

        <section className="admin-card">
          <h2>Social media</h2>
          <p className="hint">Paste the full link to each page. Leave a box empty to hide that icon.</p>
          {field({ name: 'facebook', label: 'Facebook', type: 'url', max: 300, placeholder: 'https://www.facebook.com/…' })}
          {field({ name: 'instagram', label: 'Instagram', type: 'url', max: 300, placeholder: 'https://www.instagram.com/…' })}
          {field({ name: 'tiktok', label: 'TikTok', type: 'url', max: 300, placeholder: 'https://www.tiktok.com/@…' })}
        </section>

        <section className="admin-card">
          <h2>Home page</h2>
          {field({ name: 'heroEyebrow', label: 'Small heading', max: 80, hint: 'The short line above the headline.' })}
          <div className="field-row">
            {field({ name: 'heroTitle', label: 'Headline', max: 80 })}
            {field({ name: 'heroAccent', label: 'Headline ending (in green)', max: 60 })}
          </div>
          <p className="hero-preview" aria-label="Headline preview">
            {form.heroTitle} <span>{form.heroAccent}</span>
          </p>
          {field({ name: 'heroText', label: 'Intro text', rows: 3, max: 500 })}
        </section>

        <section className="admin-card">
          <h2>About page</h2>
          {field({ name: 'aboutText', label: 'About text', rows: 7, max: 5000, hint: 'Leave an empty line between paragraphs.' })}
        </section>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        <div className="save-bar">
          <span className="save-bar-gap">{dirty ? 'You have unsaved changes.' : ''}</span>
          <button type="button" className="btn btn-outline" onClick={() => setForm(initial)} disabled={!dirty || saving}>
            Undo changes
          </button>
          <button type="submit" className="btn btn-primary" disabled={!dirty || saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default SiteEditor
