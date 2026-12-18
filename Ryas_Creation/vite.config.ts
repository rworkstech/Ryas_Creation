import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'

// The Cloudflare plugin runs the Worker (worker/index.ts: checkout, admin and photo API) inside
// `npm run dev`, with a local database and photo storage, exactly as it runs on Cloudflare.
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cloudflare()],
})
