// Self-contained contract check for the HTTP surface of Shohoj Nihongo.
//
// It boots server/index.js on a private port, asserts the same contract the
// hosted HTTP checks assert (/api/health fields, PWA manifest fields, the
// service-worker cache marker) plus the SPA fallback, then shuts the server
// down. Because it talks to 127.0.0.1 it needs no public DNS and no
// pre-running deployment, so the contract stays verifiable in CI.
//
// Usage: npm run build && npm run check:http

import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')
const PORT = Number(process.env.CHECK_PORT) || 3123
const base = `http://127.0.0.1:${PORT}`
const READY_TIMEOUT_MS = 20_000

const results = []
let serverLog = ''

function assert(name, condition, detail) {
  results.push({ name, passed: Boolean(condition), detail })
}

function record(name, error) {
  results.push({ name, passed: false, detail: error instanceof Error ? error.message : String(error) })
}

async function getJson(pathname) {
  const res = await fetch(base + pathname)
  const body = await res.text()
  let json
  try {
    json = JSON.parse(body)
  } catch {
    throw new Error(`${pathname} did not return JSON (status ${res.status})`)
  }
  return { res, json }
}

async function getText(pathname) {
  const res = await fetch(base + pathname)
  return { res, body: await res.text() }
}

async function waitForReady(child) {
  const started = Date.now()
  while (Date.now() - started < READY_TIMEOUT_MS) {
    if (child.exitCode !== null) {
      throw new Error(`server exited early with code ${child.exitCode}\n${serverLog}`)
    }
    try {
      const res = await fetch(base + '/api/health')
      if (res.ok) return
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`server did not become ready within ${READY_TIMEOUT_MS} ms\n${serverLog}`)
}

if (!existsSync(distDir)) {
  console.error('dist/ not found — run "npm run build" before "npm run check:http".')
  process.exit(1)
}

const child = spawn(process.execPath, [path.join(rootDir, 'server/index.js')], {
  cwd: rootDir,
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe'],
})

for (const stream of [child.stdout, child.stderr]) {
  stream.setEncoding('utf8')
  stream.on('data', (chunk) => {
    serverLog += chunk
    if (serverLog.length > 8000) serverLog = serverLog.slice(-8000)
  })
}

try {
  await waitForReady(child)

  // /api/health — the contract the hosted checks assert.
  try {
    const { res, json } = await getJson('/api/health')
    assert('/api/health status is 200', res.status === 200, `status ${res.status}`)
    assert('/api/health ok === true', json.ok === true, `ok ${JSON.stringify(json.ok)}`)
    assert('/api/health status === "ok"', json.status === 'ok', `status ${JSON.stringify(json.status)}`)
    assert('/api/health accounts === false', json.accounts === false, `accounts ${JSON.stringify(json.accounts)}`)
    assert('/api/health pricing === "free"', json.pricing === 'free', `pricing ${JSON.stringify(json.pricing)}`)
  } catch (error) {
    record('/api/health responds with JSON', error)
  }

  // PWA manifest — installability metadata.
  try {
    const { res, json } = await getJson('/manifest.webmanifest')
    assert('/manifest.webmanifest status is 200', res.status === 200, `status ${res.status}`)
    assert(
      'manifest name is "Shohoj Nihongo — সহজ日本語"',
      json.name === 'Shohoj Nihongo — সহজ日本語',
      `name ${JSON.stringify(json.name)}`,
    )
    assert('manifest display is "standalone"', json.display === 'standalone', `display ${JSON.stringify(json.display)}`)
    assert('manifest start_url is "/"', json.start_url === '/', `start_url ${JSON.stringify(json.start_url)}`)
    assert('manifest lang is "bn"', json.lang === 'bn', `lang ${JSON.stringify(json.lang)}`)
  } catch (error) {
    record('/manifest.webmanifest responds with JSON', error)
  }

  // Service worker — must be served and identifiable by its cache name.
  try {
    const { res, body } = await getText('/sw.js')
    assert('/sw.js status is 200', res.status === 200, `status ${res.status}`)
    assert('/sw.js contains cache marker "shohoj-nihongo-v1"', body.includes('shohoj-nihongo-v1'), 'marker missing')
    assert(
      '/sw.js is served without stale caching',
      (res.headers.get('cache-control') || '').includes('no-cache'),
      `cache-control ${res.headers.get('cache-control')}`,
    )
  } catch (error) {
    record('/sw.js responds', error)
  }

  // SPA fallback — deep links must return the app shell, not a 404.
  try {
    const { res, body } = await getText('/progress')
    assert('/progress falls back to the app shell', res.status === 200 && body.includes('<div id="root">'), `status ${res.status}`)
  } catch (error) {
    record('/progress SPA fallback responds', error)
  }
} catch (error) {
  record('server starts and serves requests', error)
} finally {
  child.kill('SIGTERM')
}

const failed = results.filter((result) => !result.passed)
for (const result of results) {
  console.log(`${result.passed ? 'PASS' : 'FAIL'}  ${result.name}${result.passed ? '' : ` — ${result.detail}`}`)
}

console.log(`\n${results.length - failed.length}/${results.length} contract assertions passed`)

if (failed.length > 0) {
  if (serverLog.trim()) console.error(`\n--- server output ---\n${serverLog.trim()}`)
  process.exit(1)
}

process.exit(0)
