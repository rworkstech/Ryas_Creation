import { createContext, useContext } from 'react'
import type { Product, SiteInfo } from '../types'

export interface CatalogValue {
  site: SiteInfo
  /** Products shown in the shop, in shop order */
  products: Product[]
  findProduct: (slug: string | undefined) => Product | undefined
  /** Fetch again, e.g. after the admin saves changes */
  reload: () => Promise<void>
}

export const CatalogContext = createContext<CatalogValue | null>(null)

export function useCatalog(): CatalogValue {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used inside <CatalogProvider>')
  return ctx
}

/** Business details and page text */
export function useSite(): SiteInfo {
  return useCatalog().site
}
