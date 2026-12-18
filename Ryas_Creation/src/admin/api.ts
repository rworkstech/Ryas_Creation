// Small helpers for talking to the Worker's admin API.

import { createContext, useContext } from 'react'
import type { Catalog } from '../types'

/** The admin's session ended (or they never signed in) */
export class SignedOutError extends Error {}

export async function api<T>(path: string, options: { method?: string; body?: unknown; file?: Blob } = {}): Promise<T> {
  const { method = 'GET', body, file } = options
  const res = await fetch(`/api/admin/${path}`, {
    method,
    headers: file ? { 'Content-Type': file.type } : body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: file ?? (body !== undefined ? JSON.stringify(body) : undefined),
    credentials: 'same-origin',
  })
  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (res.status === 401 && path !== 'login') throw new SignedOutError(data.error ?? 'Please sign in again.')
  if (!res.ok) throw new Error(data.error ?? `Something went wrong (${res.status}).`)
  return data
}

export interface AdminValue {
  catalog: Catalog
  /** Fetch everything again (admin list and the public site) */
  refresh: () => Promise<void>
  /** Show a short message at the top of the page */
  notify: (message: string) => void
  /** Handles errors from api(): sends the admin back to sign-in if their session ended */
  fail: (err: unknown) => string
}

export const AdminContext = createContext<AdminValue | null>(null)

export function useAdmin(): AdminValue {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used inside the admin page')
  return ctx
}

/** Shrinks big photos before uploading (max 1600px, WebP or JPEG), so pages stay fast */
export async function prepareImage(file: File): Promise<Blob> {
  if (file.type === 'image/gif') return file // keep animations
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size < 1_500_000 && /^image\/(jpeg|png|webp)$/.test(file.type)) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const toBlob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85))
    const webp = await toBlob('image/webp')
    if (webp && webp.type === 'image/webp') return webp
    return (await toBlob('image/jpeg')) ?? file
  } catch {
    return file
  }
}
