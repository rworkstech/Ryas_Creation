// Admin sign-in. The password is the ADMIN_PASSWORD secret; nothing about it is stored in the code or database.
// A signed cookie keeps the admin signed in for 7 days. Changing the password signs everyone out.

const COOKIE = 'ryas_admin'
const SESSION_SECONDS = 7 * 24 * 60 * 60
const encoder = new TextEncoder()

function base64url(bytes: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

async function sha256(value: string): Promise<ArrayBuffer> {
  return crypto.subtle.digest('SHA-256', encoder.encode(value))
}

async function sign(password: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', await sha256(`ryas-session:${password}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return base64url(await crypto.subtle.sign('HMAC', key, encoder.encode(message)))
}

/** Compares without leaking how many characters matched */
async function sameText(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([sha256(a), sha256(b)])
  return crypto.subtle.timingSafeEqual(x, y)
}

export function passwordMatches(password: string, attempt: string): Promise<boolean> {
  return sameText(password, attempt)
}

export async function sessionCookie(password: string, request: Request): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS
  const token = `${expires}.${await sign(password, `admin:${expires}`)}`
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`
}

export function clearCookie(): string {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`
}

export async function isSignedIn(request: Request, password: string | undefined): Promise<boolean> {
  if (!password) return false
  const cookies = request.headers.get('Cookie') ?? ''
  const token = cookies
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
  if (!token) return false
  const [expires, signature] = token.split('.')
  if (!expires || !signature || !/^\d+$/.test(expires) || Number(expires) < Date.now() / 1000) return false
  return sameText(signature, await sign(password, `admin:${expires}`))
}
