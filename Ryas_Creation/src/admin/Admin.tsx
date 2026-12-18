import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { BiCheckCircle, BiExit, BiLinkExternal, BiPackage, BiStore } from 'react-icons/bi'
import { AdminContext, SignedOutError, api, type AdminValue } from './api'
import { useCatalog } from '../catalog/catalogContext'
import type { Catalog } from '../types'
import Login from './Login'
import ProductList from './ProductList'
import ProductEditor from './ProductEditor'
import SiteEditor from './SiteEditor'
import '../css/Admin.css'

type State = 'checking' | 'signed-out' | 'signed-in'

/** The admin area at /admin: sign in, then edit products and business info. */
function Admin(): React.JSX.Element {
  const [state, setState] = useState<State>('checking')
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null)
  const [loadError, setLoadError] = useState('')
  const publicCatalog = useCatalog()

  useEffect(() => {
    document.title = 'Admin | Ryas Creation'
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.appendChild(robots)
    return () => robots.remove()
  }, [])

  const loadCatalog = useCallback(async () => {
    try {
      setCatalog(await api<Catalog>('catalog'))
      setLoadError('')
    } catch (err) {
      if (err instanceof SignedOutError) setState('signed-out')
      else setLoadError(err instanceof Error ? err.message : String(err))
    }
  }, [])

  useEffect(() => {
    let active = true
    api<{ signedIn: boolean }>('session')
      .then(async ({ signedIn }) => {
        if (!active) return
        setState(signedIn ? 'signed-in' : 'signed-out')
        if (signedIn) await loadCatalog()
      })
      .catch(() => active && setState('signed-out'))
    return () => {
      active = false
    }
  }, [loadCatalog])

  const notify = useCallback((text: string) => setMessage({ text, id: Date.now() }), [])

  // Hide the message after a few seconds
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(null), 3500)
    return () => window.clearTimeout(timer)
  }, [message])

  const { reload } = publicCatalog
  const value = useMemo<AdminValue | null>(
    () =>
      catalog && {
        catalog,
        refresh: async () => {
          await Promise.all([loadCatalog(), reload()])
        },
        notify,
        fail: (err) => {
          if (err instanceof SignedOutError) setState('signed-out')
          return err instanceof Error ? err.message : String(err)
        },
      },
    [catalog, loadCatalog, reload, notify],
  )

  const signOut = async () => {
    await api('logout', { method: 'POST' }).catch(() => undefined)
    setCatalog(null)
    setState('signed-out')
  }

  if (state === 'checking') {
    return (
      <div className="site-loading" aria-busy="true" aria-label="Loading">
        <span className="spinner" />
      </div>
    )
  }

  if (state === 'signed-out') {
    return (
      <Login
        onSignedIn={async () => {
          setState('signed-in')
          await loadCatalog()
        }}
      />
    )
  }

  return (
    <div className="admin">
      <header className="admin-bar">
        <div className="admin-bar-inner">
          <Link to="/admin" className="admin-brand">
            <img src="/assets/site/logo-trim.png" alt="" />
            <span>
              {publicCatalog.site.name} <small>Admin</small>
            </span>
          </Link>
          <nav className="admin-nav" aria-label="Admin">
            <NavLink to="/admin" end>
              <BiPackage aria-hidden="true" /> Products
            </NavLink>
            <NavLink to="/admin/site">
              <BiStore aria-hidden="true" /> Business info
            </NavLink>
            <a href="/" target="_blank" rel="noopener">
              <BiLinkExternal aria-hidden="true" /> View site
            </a>
            <button type="button" onClick={signOut}>
              <BiExit aria-hidden="true" /> Sign out
            </button>
          </nav>
        </div>
      </header>

      {message && (
        <div className="admin-toast" role="status">
          <BiCheckCircle aria-hidden="true" /> {message.text}
        </div>
      )}

      <main className="admin-main">
        {value ? (
          <AdminContext.Provider value={value}>
            <Routes>
              <Route index element={<ProductList />} />
              <Route path="products/new" element={<ProductEditor />} />
              <Route path="products/:id" element={<ProductEditor />} />
              <Route path="site" element={<SiteEditor />} />
              <Route path="*" element={<ProductList />} />
            </Routes>
          </AdminContext.Provider>
        ) : loadError ? (
          <div className="admin-error" role="alert">
            {loadError}{' '}
            <button type="button" className="link-btn" onClick={loadCatalog}>
              Try again
            </button>
          </div>
        ) : (
          <div className="site-loading" aria-busy="true" aria-label="Loading">
            <span className="spinner" />
          </div>
        )}
      </main>
    </div>
  )
}

export default Admin
