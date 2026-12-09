import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')

const app = express()
const PORT = Number(process.env.PORT) || 3000

app.disable('x-powered-by')

// Health contract: `ok` is the conventional boolean probe flag, `status` the
// human-readable state. Shohoj Nihongo has no accounts and no paid tier, so the
// response states that explicitly for anything inspecting the app.
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    status: 'ok',
    app: 'shohoj-nihongo',
    version: '0.1.0',
    accounts: false,
    pricing: 'free',
  })
})

if (existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      index: false,
      maxAge: '1h',
      setHeaders(res, filePath) {
        // The service worker must never be served from a stale cache.
        if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
          res.setHeader('Cache-Control', 'no-cache')
        }
      },
    }),
  )

  // SPA fallback: every non-API route renders the app shell.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    if (req.path.startsWith('/api/')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
} else {
  app.use((_req, res) => {
    res
      .status(503)
      .type('text/plain')
      .send('Build output not found. Run "npm run build" before starting the server.')
  })
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Shohoj Nihongo listening on http://0.0.0.0:${PORT}`)
})
