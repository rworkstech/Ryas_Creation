import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Serves /api/checkout during `npm run dev`, using the same code Netlify runs in production.
 * The Stripe key comes from .env.local (see .env.example) and never reaches the browser.
 */
function checkoutApi(env: Record<string, string>): Plugin {
  return {
    name: 'checkout-api',
    configureServer(server) {
      server.middlewares.use('/api/checkout', async (req, res) => {
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const request = new Request(`http://${req.headers.host}/api/checkout`, {
            method: req.method,
            headers: { 'Content-Type': 'application/json' },
            body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
          })
          const { handleCheckout } = await server.ssrLoadModule('/server/checkout.ts')
          const response: Response = await handleCheckout(request, env)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(await response.text())
        } catch (err) {
          server.config.logger.error(String(err))
          res.statusCode = 500
          res.end(JSON.stringify({ error: 'Checkout failed to load.' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), checkoutApi(loadEnv(mode, process.cwd(), 'STRIPE_'))],
}))
