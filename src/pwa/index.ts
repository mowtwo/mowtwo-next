import './pwa.css'

/** the page stays the size it is: Safari ignores user-scalable=no, so the gestures are stopped by hand */
function holdStill() {
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false })
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }, { passive: false })
  if (!('ongesturestart' in window)) return
  // two quick taps: the second one keeps its click and loses its zoom
  let from = { x: 0, y: 0, t: 0 }
  let last = { x: 0, y: 0, t: -1e4 }
  document.addEventListener('touchstart', (e) => { const p = e.changedTouches[0]; from = { x: p.clientX, y: p.clientY, t: e.timeStamp } }, { passive: true })
  document.addEventListener('touchend', (e) => {
    const p = e.changedTouches[0]
    const tap = e.timeStamp - from.t < 350 && Math.hypot(p.clientX - from.x, p.clientY - from.y) < 12
    const twice = tap && e.timeStamp - last.t < 420 && Math.hypot(p.clientX - last.x, p.clientY - last.y) < 48
    last = tap ? { x: p.clientX, y: p.clientY, t: e.timeStamp } : { x: 0, y: 0, t: -1e4 }
    if (!twice || !e.cancelable || e.defaultPrevented || !(e.target instanceof Element)) return
    if (e.target.closest('input, textarea, select, .selectable, .contact-value')) return
    e.preventDefault()
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: p.clientX, clientY: p.clientY }))
  }, { passive: false })
}

const ENTRY = /assets\/index-[\w-]+\.js/
const mine = () => document.querySelector<HTMLScriptElement>('script[type=module][src*="assets/index-"]')?.src.match(ENTRY)?.[0]
const LATER = 5 * 60_000

/** a page can stay open for days on a phone: look for a newer release whenever it comes back to the front */
function watchReleases() {
  const build = mine()
  if (!build) return
  let asked = performance.now()
  let told = false
  const look = async () => {
    if (told || document.visibilityState !== 'visible' || performance.now() - asked < LATER) return
    asked = performance.now()
    try {
      const r = await fetch(location.pathname, { cache: 'no-store' })
      const now = r.ok ? (await r.text()).match(/<script[^>]+src="[^"]*(assets\/index-[\w-]+\.js)/)?.[1] : null
      if (!now || now === build) return
      told = true
      void navigator.serviceWorker?.getRegistration().then((q) => q?.update()).catch(() => {})
      offer('有新版 · 更新', 'New version · Update')
    } catch { /* offline: next time */ }
  }
  document.addEventListener('visibilitychange', () => void look())
  window.setInterval(() => void look(), LATER * 2)
}
/** a line at the top with one thing to press */
function offer(zhText: string, enText: string) {
  document.querySelector('.new-build')?.remove()
  const zh = document.documentElement.lang.startsWith('zh')
  const box = document.createElement('div')
  box.className = 'new-build'
  const go = document.createElement('button')
  go.textContent = zh ? zhText : enText
  go.onclick = () => location.reload()
  const no = document.createElement('button')
  no.textContent = '×'
  no.ariaLabel = zh ? '等会儿再说' : 'Later'
  no.onclick = () => box.remove()
  box.append(go, no)
  document.body.append(box)
}

/** a part of an older release that is gone by now: load the page again, once */
function mendOldPages() {
  window.addEventListener('vite:preloadError', (e) => {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem('m2.mended') ?? 0) < 60_000) return
    e.preventDefault()
    sessionStorage.setItem('m2.mended', String(Date.now()))
    location.reload()
  })
}

/** phones take the graphics away from a page in the background. three.js rebuilds by itself once they are given back; if they are not, say so */
function watchPicture() {
  const lost = new Set<EventTarget>()
  const check = () => {
    if (document.visibilityState !== 'visible') return
    window.setTimeout(() => {
      // a canvas that was simply closed also loses its context
      if (document.visibilityState === 'visible' && [...lost].some((c) => c instanceof HTMLCanvasElement && c.isConnected)) offer('画面被系统收走了 · 重新打开', 'The picture was lost · Reload')
    }, 4000)
  }
  document.addEventListener('webglcontextlost', (e) => { if (e.target) lost.add(e.target); check() }, true)
  document.addEventListener('webglcontextrestored', (e) => { if (e.target) lost.delete(e.target) }, true)
  document.addEventListener('visibilitychange', () => { if (lost.size) check() })
}

export function startApp() {
  holdStill()
  watchPicture()
  if (!import.meta.env.PROD) return
  mendOldPages()
  watchReleases()
  const sw = navigator.serviceWorker
  if (!sw) return
  window.addEventListener('load', () => {
    sw.register('/sw.js', { updateViaCache: 'none' }).then(() => sw.ready).then((r) => {
      const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone
      if (!installed) return
      // the save lives in this browser: ask that it is not cleared away when space runs low
      void navigator.storage?.persist?.().catch(() => {})
      window.setTimeout(() => r.active?.postMessage('warm'), 8000)
    }).catch(() => {})
  })
}
