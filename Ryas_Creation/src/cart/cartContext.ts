import { createContext, useContext } from 'react'
import type { Product } from '../types'

export interface BagItem {
  slug: string
  size?: string
  color?: string
  qty: number
}

/** A bag item joined with its product data and current price */
export interface BagLine extends BagItem {
  key: string
  product: Product
  unitPrice: number
  lineTotal: number
  image: string
}

export interface BagContextValue {
  lines: BagLine[]
  count: number
  subtotal: number
  add: (item: BagItem) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
}

export const BagContext = createContext<BagContextValue | null>(null)

export function itemKey(item: Pick<BagItem, 'slug' | 'size' | 'color'>): string {
  return [item.slug, item.size ?? '', item.color ?? ''].join('|')
}

export function useBag(): BagContextValue {
  const ctx = useContext(BagContext)
  if (!ctx) throw new Error('useBag must be used inside <BagProvider>')
  return ctx
}
