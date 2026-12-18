import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { CatalogContext, type CatalogValue } from './catalogContext'
import type { Catalog } from '../types'
import '../css/Loading.css'

async function fetchCatalog(): Promise<Catalog> {
  const res = await fetch('/api/catalog')
  if (!res.ok) throw new Error(`Catalog request failed (${res.status})`)
  return (await res.json()) as Catalog
}

// Started as soon as this file loads (index.html also preloads it), so the shop appears quickly
let firstLoad: Promise<Catalog> | null = fetchCatalog()

/** Loads products and business info from the server and shares them with every page. */
function CatalogProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    const request = firstLoad ?? fetchCatalog()
    firstLoad = null
    try {
      setCatalog(await request)
      setFailed(false)
    } catch (err) {
      console.error(err)
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    let active = true
    const request = firstLoad ?? fetchCatalog()
    firstLoad = null
    request.then(
      (c) => active && setCatalog(c),
      (err) => {
        console.error(err)
        if (active) setFailed(true)
      },
    )
    return () => {
      active = false
    }
  }, [])

  const value = useMemo<CatalogValue | null>(
    () =>
      catalog && {
        site: catalog.site,
        products: catalog.products,
        findProduct: (slug) => catalog.products.find((p) => p.slug === slug),
        reload: load,
      },
    [catalog, load],
  )

  if (!value) {
    return failed ? (
      <div className="site-loading" role="alert">
        <p>We couldn’t load the shop. Please check your connection.</p>
        <button type="button" className="btn btn-primary" onClick={() => { setFailed(false); void load() }}>
          Try again
        </button>
      </div>
    ) : (
      <div className="site-loading" aria-busy="true" aria-label="Loading">
        <span className="spinner" />
      </div>
    )
  }

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export default CatalogProvider
