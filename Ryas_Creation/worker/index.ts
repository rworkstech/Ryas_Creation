// The Cloudflare Worker behind ryascreations.com. Website files are served by Cloudflare directly;
// only /api/* and /images/* come here (see wrangler.jsonc).
//
//   GET  /api/catalog                 products and business info for the website
//   POST /api/checkout                start a Stripe payment for the bag
//   POST /api/admin/login | logout    admin sign-in (password: ADMIN_PASSWORD secret)
//   GET  /api/admin/session           is the admin signed in?
//   GET  /api/admin/catalog           everything, including hidden products
//   PUT  /api/admin/site              save business info and page text
//   POST /api/admin/products          add a product
//   PUT  /api/admin/products/:id      save a product
//   DELETE /api/admin/products/:id    remove a product
//   PUT  /api/admin/products-order    save the shop order
//   POST /api/admin/images            upload a photo (body: the image file)
//   GET  /images/<key>                uploaded photos

import { handleCheckout } from './checkout.ts'
import { clearCookie, isSignedIn, passwordMatches, sessionCookie } from './auth.ts'
import {
  SlugTakenError,
  clearFailures,
  deleteProduct,
  ensureReady,
  getCatalog,
  insertProduct,
  loginBlocked,
  recordFailure,
  reorderProducts,
  saveSite,
  updateProduct,
} from './store.ts'
import { ValidationError, cleanProduct, cleanSite } from '../src/data/validate.ts'

type AppEnv = Env & {
  ADMIN_PASSWORD?: string
  STRIPE_SECRET_KEY?: string
  STRIPE_SHIPPING_RATE?: string
}

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}
const MAX_IMAGE_BYTES = 10 * 1024 * 1024

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  })
}

const error = (status: number, message: string) => json(status, { error: message })

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    throw new ValidationError('The request could not be read.')
  }
}

async function serveImage(key: string, env: AppEnv): Promise<Response> {
  const object = await env.IMAGES.get(key)
  if (!object) return new Response('Not found', { status: 404 })
  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('ETag', object.httpEtag)
  // Every upload gets a new name, so a photo never changes and can be cached for a year
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  headers.set('X-Content-Type-Options', 'nosniff')
  return new Response(object.body, { headers })
}

async function uploadImage(request: Request, env: AppEnv): Promise<Response> {
  const type = (request.headers.get('Content-Type') ?? '').split(';')[0].trim().toLowerCase()
  const ext = IMAGE_TYPES[type]
  if (!ext) return error(415, 'Please upload a JPG, PNG, WebP, GIF or AVIF photo.')
  const length = Number(request.headers.get('Content-Length') ?? 0)
  if (length > MAX_IMAGE_BYTES) return error(413, 'That photo is too large (10 MB at most).')
  const body = await request.arrayBuffer()
  if (body.byteLength === 0) return error(400, 'The photo is empty.')
  if (body.byteLength > MAX_IMAGE_BYTES) return error(413, 'That photo is too large (10 MB at most).')
  const key = `products/${crypto.randomUUID()}.${ext}`
  await env.IMAGES.put(key, body, { httpMetadata: { contentType: type } })
  return json(201, { url: `/images/${key}` })
}

async function admin(request: Request, env: AppEnv, path: string): Promise<Response> {
  const db = env.DB
  const method = request.method

  // Changes must come from this site's own pages (stops other sites from acting as a signed-in admin)
  if (method !== 'GET') {
    const origin = request.headers.get('Origin')
    if (origin !== new URL(request.url).origin) return error(403, 'Request blocked.')
  }

  if (path === 'login' && method === 'POST') {
    if (!env.ADMIN_PASSWORD) return error(503, 'The admin password hasn’t been set up yet (ADMIN_PASSWORD).')
    const ip = request.headers.get('CF-Connecting-IP') ?? 'local'
    if (await loginBlocked(db, ip)) return error(429, 'Too many wrong passwords. Try again in 15 minutes.')
    const body = (await readJson(request)) as { password?: unknown }
    const attempt = typeof body?.password === 'string' ? body.password : ''
    if (!(await passwordMatches(env.ADMIN_PASSWORD, attempt))) {
      await recordFailure(db, ip)
      return error(401, 'Wrong password.')
    }
    await clearFailures(db, ip)
    return json(200, { ok: true }, { 'Set-Cookie': await sessionCookie(env.ADMIN_PASSWORD, request) })
  }

  if (path === 'logout' && method === 'POST') return json(200, { ok: true }, { 'Set-Cookie': clearCookie() })

  const signedIn = await isSignedIn(request, env.ADMIN_PASSWORD)
  if (path === 'session' && method === 'GET') return json(200, { signedIn })
  if (!signedIn) return error(401, 'Please sign in again.')

  if (path === 'catalog' && method === 'GET') return json(200, await getCatalog(db, true))

  if (path === 'site' && method === 'PUT') {
    const site = cleanSite(await readJson(request))
    await saveSite(db, site)
    return json(200, site)
  }

  if (path === 'images' && method === 'POST') return uploadImage(request, env)

  if (path === 'products' && method === 'POST') {
    const product = cleanProduct(await readJson(request), crypto.randomUUID())
    await insertProduct(db, product)
    return json(201, product)
  }

  if (path === 'products-order' && method === 'PUT') {
    const body = (await readJson(request)) as { ids?: unknown }
    const ids = Array.isArray(body?.ids) ? body.ids.filter((id): id is string => typeof id === 'string') : []
    if (ids.length === 0 || ids.length > 500) throw new ValidationError('The product order could not be read.')
    await reorderProducts(db, ids)
    return json(200, { ok: true })
  }

  const match = /^products\/([A-Za-z0-9-]{1,64})$/.exec(path)
  if (match) {
    const id = match[1]
    if (method === 'PUT') {
      const product = cleanProduct(await readJson(request), id)
      if (!(await updateProduct(db, product))) return error(404, 'That product no longer exists.')
      return json(200, product)
    }
    if (method === 'DELETE') {
      if (!(await deleteProduct(db, id))) return error(404, 'That product no longer exists.')
      return json(200, { ok: true })
    }
  }

  return error(404, 'Not found.')
}

export default {
  async fetch(request: Request, env: AppEnv): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname

    if (path.startsWith('/images/')) {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 })
      return serveImage(decodeURIComponent(path.slice('/images/'.length)), env)
    }

    try {
      await ensureReady(env.DB)

      if (path === '/api/catalog' && request.method === 'GET') return json(200, await getCatalog(env.DB, false))
      if (path === '/api/checkout') return handleCheckout(request, env, () => getCatalog(env.DB, false))
      if (path.startsWith('/api/admin/')) return await admin(request, env, path.slice('/api/admin/'.length))

      return error(404, 'Not found.')
    } catch (err) {
      if (err instanceof ValidationError) return error(400, err.message)
      if (err instanceof SlugTakenError) return error(409, `Another product already uses the address “${err.message}”. Pick another.`)
      console.error(err)
      return error(500, 'Something went wrong. Please try again.')
    }
  },
} satisfies ExportedHandler<AppEnv>
