// Products and business info, stored in the Cloudflare D1 database.
// Tables are created, and filled with the starting content from src/data/defaults.ts, the first time they're needed.

import type { Catalog, Product, SiteInfo } from '../src/types.ts'
import { DEFAULT_PRODUCTS, DEFAULT_SITE } from '../src/data/defaults.ts'
import { cleanProduct } from '../src/data/validate.ts'

let ready: Promise<void> | null = null

async function setup(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)'),
    db.prepare(
      'CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, position INTEGER NOT NULL, data TEXT NOT NULL, updated_at TEXT NOT NULL)',
    ),
    db.prepare('CREATE TABLE IF NOT EXISTS login_attempts (ip TEXT PRIMARY KEY, failures INTEGER NOT NULL, first_at INTEGER NOT NULL)'),
  ])

  // Fill in the starting products once. After that the admin is in charge, even if they delete everything.
  const seeded = await db.prepare("SELECT 1 FROM settings WHERE key = 'seeded'").first()
  if (!seeded) {
    const now = new Date().toISOString()
    await db.batch([
      ...DEFAULT_PRODUCTS.map((p, i) => {
        const product = cleanProduct(p, p.id)
        return db
          .prepare('INSERT OR IGNORE INTO products (id, slug, position, data, updated_at) VALUES (?, ?, ?, ?, ?)')
          .bind(product.id, product.slug, i, JSON.stringify(product), now)
      }),
      db.prepare("INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('seeded', 'true', ?)").bind(now),
    ])
  }
}

/** Makes sure the tables exist (once per Worker instance) */
export function ensureReady(db: D1Database): Promise<void> {
  ready ??= setup(db).catch((err) => {
    ready = null
    throw err
  })
  return ready
}

export async function getSite(db: D1Database): Promise<SiteInfo> {
  const row = await db.prepare("SELECT value FROM settings WHERE key = 'site'").first<{ value: string }>()
  // Saved values on top of the defaults, so fields added later still have a value
  return { ...DEFAULT_SITE, ...(row ? (JSON.parse(row.value) as Partial<SiteInfo>) : {}) }
}

export async function saveSite(db: D1Database, site: SiteInfo): Promise<void> {
  await db
    .prepare("INSERT INTO settings (key, value, updated_at) VALUES ('site', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at")
    .bind(JSON.stringify(site), new Date().toISOString())
    .run()
}

export async function getProducts(db: D1Database): Promise<Product[]> {
  const { results } = await db.prepare('SELECT data FROM products ORDER BY position, rowid').all<{ data: string }>()
  return results.map((r) => JSON.parse(r.data) as Product)
}

export async function getCatalog(db: D1Database, includeHidden: boolean): Promise<Catalog> {
  const [site, products] = await Promise.all([getSite(db), getProducts(db)])
  return { site, products: includeHidden ? products : products.filter((p) => !p.hidden) }
}

export class SlugTakenError extends Error {}

function isUniqueError(err: unknown): boolean {
  return String(err).includes('UNIQUE constraint failed')
}

export async function insertProduct(db: D1Database, product: Product): Promise<void> {
  try {
    await db
      .prepare(
        'INSERT INTO products (id, slug, position, data, updated_at) VALUES (?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM products), ?, ?)',
      )
      .bind(product.id, product.slug, JSON.stringify(product), new Date().toISOString())
      .run()
  } catch (err) {
    if (isUniqueError(err)) throw new SlugTakenError(product.slug)
    throw err
  }
}

/** Returns false when there is no product with that id */
export async function updateProduct(db: D1Database, product: Product): Promise<boolean> {
  try {
    const result = await db
      .prepare('UPDATE products SET slug = ?, data = ?, updated_at = ? WHERE id = ?')
      .bind(product.slug, JSON.stringify(product), new Date().toISOString(), product.id)
      .run()
    return result.meta.changes > 0
  } catch (err) {
    if (isUniqueError(err)) throw new SlugTakenError(product.slug)
    throw err
  }
}

export async function deleteProduct(db: D1Database, id: string): Promise<boolean> {
  const result = await db.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
  return result.meta.changes > 0
}

/** Saves the shop order: ids listed first come first */
export async function reorderProducts(db: D1Database, ids: string[]): Promise<void> {
  const now = new Date().toISOString()
  await db.batch(ids.map((id, i) => db.prepare('UPDATE products SET position = ?, updated_at = ? WHERE id = ?').bind(i, now, id)))
}

// ---------- Login attempt limits ----------

const WINDOW_MS = 15 * 60 * 1000
export const MAX_FAILURES = 8

export async function loginBlocked(db: D1Database, ip: string): Promise<boolean> {
  const row = await db.prepare('SELECT failures, first_at FROM login_attempts WHERE ip = ?').bind(ip).first<{ failures: number; first_at: number }>()
  return !!row && Date.now() - row.first_at < WINDOW_MS && row.failures >= MAX_FAILURES
}

export async function recordFailure(db: D1Database, ip: string): Promise<void> {
  const now = Date.now()
  await db
    .prepare(
      `INSERT INTO login_attempts (ip, failures, first_at) VALUES (?1, 1, ?2)
       ON CONFLICT(ip) DO UPDATE SET
         failures = CASE WHEN ?2 - first_at >= ?3 THEN 1 ELSE failures + 1 END,
         first_at = CASE WHEN ?2 - first_at >= ?3 THEN ?2 ELSE first_at END`,
    )
    .bind(ip, now, WINDOW_MS)
    .run()
}

export async function clearFailures(db: D1Database, ip: string): Promise<void> {
  await db.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run()
}
