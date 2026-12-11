/**
 * Minimal production server for the built Club Desk SPA.
 *
 * Run `npm run build` once, then `npm start`. The server intentionally has no
 * dependencies so judges can preview the real production bundle with one
 * command. Unknown paths fall back to index.html for client-side routing.
 */
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('./dist/', import.meta.url)))
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '127.0.0.1'

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
}

if (!existsSync(root)) {
  console.error('No production build found. Run `npm run build` before `npm start`.')
  process.exit(1)
}

createServer((request, response) => {
  const urlPath = decodeURIComponent((request.url || '/').split('?')[0])
  const requested = normalize(join(root, urlPath))

  // Prevent path traversal outside the dist directory.
  if (!requested.startsWith(root)) {
    response.writeHead(403)
    response.end('Forbidden')
    return
  }

  let filePath = requested
  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    filePath = join(root, 'index.html')
  }

  response.writeHead(200, {
    'Content-Type': contentTypes[extname(filePath)] || 'application/octet-stream',
    'Cache-Control': extname(filePath) === '.html' ? 'no-store' : 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  })
  createReadStream(filePath).pipe(response)
}).listen(port, host, () => {
  console.log(`Club Desk running at http://${host}:${port}`)
})
