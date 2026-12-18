import React, { useEffect, useMemo, useState } from 'react'
import { BagContext, itemKey, type BagItem, type BagLine } from './cartContext'
import { findProduct, priceOf } from '../data/products'

const STORAGE_KEY = 'ryas-bag'

function loadBag(): BagItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const items = raw ? (JSON.parse(raw) as BagItem[]) : []
    // Drop anything that no longer exists in the catalog
    return items.filter((i) => findProduct(i.slug) && i.qty > 0)
  } catch {
    return []
  }
}

/** Keeps the shopping bag in state and saves it to the browser so it survives refreshes. */
function BagProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [items, setItems] = useState<BagItem[]>(loadBag)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo(() => {
    const lines: BagLine[] = items.flatMap((item) => {
      const product = findProduct(item.slug)
      if (!product) return []
      const unitPrice = priceOf(product, item.size, item.color)
      const colorImage = product.colors?.find((c) => c.name === item.color)?.image
      return [
        {
          ...item,
          key: itemKey(item),
          product,
          unitPrice,
          lineTotal: unitPrice * item.qty,
          image: colorImage ?? product.images[0],
        },
      ]
    })

    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((sum, l) => sum + l.lineTotal, 0),
      add: (item: BagItem) =>
        setItems((prev) => {
          const key = itemKey(item)
          const existing = prev.find((i) => itemKey(i) === key)
          if (existing) return prev.map((i) => (itemKey(i) === key ? { ...i, qty: i.qty + item.qty } : i))
          return [...prev, item]
        }),
      setQty: (key: string, qty: number) =>
        setItems((prev) => prev.map((i) => (itemKey(i) === key ? { ...i, qty: Math.max(1, qty) } : i))),
      remove: (key: string) => setItems((prev) => prev.filter((i) => itemKey(i) !== key)),
      clear: () => setItems([]),
    }
  }, [items])

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export default BagProvider
