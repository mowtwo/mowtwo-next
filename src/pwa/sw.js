/*
 * Pages always come from the network, so a new release shows at the next load and an old page can
 * never ask for files that are gone (that is how a home-screen app ends up white). What is kept is
 * what cannot change: files with a hash in their name. A small spare copy of the last pages is only
 * for being offline. __FILES__ and __BUILD__ are filled in by vite.config.ts.
 */
const BUILD = '__BUILD__'
const FILES = __FILES__
const KEEP = 'm2-files'
const SPARE = 'm2-spare'
const LISTS = 'm2-lists'
const HASHED = /^\/assets\/[^/]+-[\w-]{8}\.\w+$/
const PAGE = /^\/(zh\/?)?(secret-base\/?)?$/
const LOOSE = /^\/(models|draco|brand|app|shots)\/|^\/(favicon|icons)\.svg$/
const good = (r) => r.ok && r.type === 'basic' && !r.redirected

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(tidy().then(() => self.clients.claim())))

/** keep this release and the one before it (a page may still be open on that one); drop the rest */
async function tidy() {
  for (const k of await caches.keys()) if (k.startsWith('m2-') && ![KEEP, SPARE, LISTS].includes(k)) await caches.delete(k)
  const lists = await caches.open(LISTS)
  const kept = (await (await lists.match('/lists'))?.json().catch(() => null)) ?? []
  const now = [{ build: BUILD, files: FILES }, ...kept.filter((l) => l.build !== BUILD)].slice(0, 2)
  await lists.put('/lists', new Response(JSON.stringify(now)))
  const wanted = new Set(now.flatMap((l) => l.files))
  const files = await caches.open(KEEP)
  await Promise.all((await files.keys()).map((q) => !wanted.has(new URL(q.url).pathname) && files.delete(q)))
}

self.addEventListener('fetch', (e) => {
  const q = e.request
  const url = new URL(q.url)
  if (q.method !== 'GET' || url.origin !== location.origin || q.headers.has('range')) return
  if (HASHED.test(url.pathname)) return e.respondWith(once(q, url.pathname))
  // the blog and the sign-in are other programs: never touched
  if (q.mode === 'navigate' ? PAGE.test(url.pathname) : LOOSE.test(url.pathname)) return e.respondWith(fresh(e, q, url.pathname.replace(/(.)\/$/, '$1')))
})
async function once(q, path) {
  const files = await caches.open(KEEP)
  const had = await files.match(path)
  if (had) return had
  const r = await fetch(q)
  if (good(r)) files.put(path, r.clone()).catch(() => {})
  return r
}
async function fresh(e, q, path) {
  try {
    const r = await fetch(q)
    if (good(r)) { const copy = r.clone(); e.waitUntil(caches.open(SPARE).then((c) => c.put(path, copy)).catch(() => {})) }
    return r
  } catch (err) {
    const had = await (await caches.open(SPARE)).match(path)
    if (had) return had
    throw err
  }
}

/** on the home screen everything is fetched ahead, one file at a time, so that it opens at once and works offline */
let warming = null
self.addEventListener('message', (e) => {
  if (e.data !== 'warm') return
  warming ??= warm().finally(() => (warming = null))
  e.waitUntil(warming)
})
async function warm() {
  const files = await caches.open(KEEP)
  for (const f of FILES) {
    if (await files.match(f)) continue
    try { const r = await fetch(f); if (good(r)) await files.put(f, r) } catch { return }
  }
}
