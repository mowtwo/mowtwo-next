/** Things thrown across a table: an egg, a cabbage, a shoe, flowers. Drawn as plain elements, gone when they are done. */
export const THROWN = ['egg', 'leaf', 'shoe', 'rose'] as const
export type Thrown = (typeof THROWN)[number]
const svg = (s: string) => `<svg viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`
export const PICTURE: Record<Thrown, string> = {
  egg: svg('<path d="M20 4 29 15 31 25 26 34 14 34 9 25 11 15Z" fill="#fff6e4"/><path d="M20 4 29 15 31 25 26 34 22 34 24 18Z" fill="#e8d4b4"/>'),
  leaf: svg('<path d="M20 5 31 11 35 22 28 33 12 33 5 22 9 11Z" fill="#6ac85a"/><path d="M20 5 24 18 20 34 16 18Z" fill="#dff6b8"/><path d="M9 11 16 18 5 22ZM31 11 24 18 35 22Z" fill="#3f9a48"/>'),
  shoe: svg('<path d="M6 10 18 10 20 20 34 25 36 32 6 32Z" fill="#8a5a3a"/><path d="M5 32 37 32 37 36 5 36Z" fill="#2c2028"/><path d="M12 14 19 14M13 19 20 19" stroke="#f4e8d0" stroke-width="1.6"/>'),
  rose: svg('<path d="M20 20 16 38M20 24 28 30" stroke="#4aa858" stroke-width="2.4" fill="none"/><path d="M20 3 30 9 29 19 20 24 11 19 10 9Z" fill="#ff5a88"/><path d="M20 8 26 12 24 18 16 18 14 12Z" fill="#ffb0c8"/>'),
}
const MESS: Record<Thrown, string> = {
  egg: svg('<path d="M4 18 11 7 19 12 28 4 32 14 39 20 31 26 30 37 20 31 11 36 10 26Z" fill="#fffdf4" opacity=".94"/><path d="M20 13 27 18 25 26 16 27 13 19Z" fill="#ffb81a"/><path d="M12 31 12 39M27 30 27 38" stroke="#ffcf4a" stroke-width="2.4"/>'),
  leaf: svg('<path d="M6 8 16 14 10 20ZM30 5 27 16 20 11ZM34 26 23 24 28 33ZM8 32 17 25 18 34Z" fill="#6ac85a"/><path d="M18 17 25 19 21 24Z" fill="#dff6b8"/>'),
  shoe: svg('<path d="M20 1 24 13 37 9 28 19 38 29 25 26 20 39 15 26 2 29 12 19 3 9 16 13Z" fill="none" stroke="#ffe066" stroke-width="2.4"/><path d="M15 15 25 25M25 15 15 25" stroke="#fff" stroke-width="2.4"/>'),
  rose: svg('<path d="M20 34 6 20 9 10 20 14 31 10 34 20Z" fill="#ff7aa8"/><path d="M9 34 5 30M32 35 36 31M20 3 20 8" stroke="#ffd0e0" stroke-width="2"/>'),
}
/** from the middle of one thing to somewhere on another */
export function hurl(air: HTMLElement, from: Element, to: Element, what: Thrown, onHit?: () => void) {
  if (air.childElementCount > 60) return
  const [o, a, b] = [air, from, to].map((e) => e.getBoundingClientRect())
  const [x, y] = [a.left + a.width / 2 - o.left, a.top + a.height / 2 - o.top]
  const [u, v] = [b.left + b.width * (0.25 + Math.random() * 0.5) - o.left, b.top + b.height * (0.2 + Math.random() * 0.5) - o.top]
  const it = document.createElement('i')
  it.innerHTML = PICTURE[what]
  air.append(it)
  const d = Math.hypot(u - x, v - y)
  const up = Math.min(150, 40 + d * 0.22)
  const spin = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 420)
  const at = (k: number) => `translate(${x + (u - x) * k}px, ${y + (v - y) * k - Math.sin(k * Math.PI) * up}px) rotate(${spin * k}deg) scale(${1 + Math.sin(k * Math.PI) * 0.7})`
  it.animate([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => ({ transform: at(k) })), { duration: 300 + d * 0.5, easing: 'linear' }).onfinish = () => {
    onHit?.()
    it.className = 'mess'
    it.innerHTML = MESS[what]
    const r = Math.random() * 60 - 30
    it.animate([{ transform: `translate(${u}px, ${v}px) rotate(${r}deg) scale(.4)`, opacity: 1 }, { transform: `translate(${u}px, ${v}px) rotate(${r}deg) scale(1.5)`, opacity: 1, offset: 0.08 }, { transform: `translate(${u}px, ${v + 6}px) rotate(${r}deg) scale(1.35)`, opacity: 1, offset: 0.7 }, { transform: `translate(${u}px, ${v + 26}px) rotate(${r}deg) scale(1.3)`, opacity: 0 }], { duration: what === 'egg' ? 1700 : 1000 }).onfinish = () => it.remove()
  }
}
