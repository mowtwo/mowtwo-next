import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import type { AreaRules, Game, Spot } from './game'
import { loopsOf, smooth, thin } from './outline'

/**
 * Turned the way you look: where you can walk, what there is, and where you are. Three ways to have it:
 * round in the corner, the same but larger, or laid thinly over everything, with you in the middle.
 */
export const SIZES = ['small', 'big', 'over'] as const
export type Size = (typeof SIZES)[number]
/** how many metres there are from the middle to the nearest edge */
const REACH: Record<Size, number> = { small: 13, big: 19, over: 19 }
const KEY = 'm2.base.mini'
export const sizeWas = (): Size => { try { return SIZES.find((s) => s === localStorage.getItem(KEY)) ?? 'small' } catch { return 'small' } }
export const keepSize = (s: Size) => { try { localStorage.setItem(KEY, s) } catch { /* private window */ } }
const CALLED: Record<Size, L> = { small: { en: 'Small', zh: '小地图' }, big: { en: 'Large', zh: '大一点' }, over: { en: 'Before your eyes', zh: '铺在眼前' } }
const SIGN = '#8ff0ff'
const WAY = '#ffd76a'
const STAR = '#ff9df0'
const HOME = '#9dffb8'
type Plan = { ground: Path2D; x: number; z: number; step: number }
/** the ground itself, asked square by square whether you can stand there */
function survey(game: Game): Plan {
  const { half, north, south } = game.area
  const [w, up, down] = [half[0] + 1, (north ?? half[1]) + 1, (south ?? half[1]) + 1]
  const step = Math.max(0.25, Math.sqrt((w * 2 * (up + down)) / 40_000))
  const [wide, high] = [Math.ceil((w * 2) / step), Math.ceil((up + down) / step)]
  const on = new Uint8Array(wide * high)
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) if (game.free(-w + (i + 0.5) * step, -up + (j + 0.5) * step, 0.15, false)) on[j * wide + i] = 1
  const ground = new Path2D()
  for (const loop of loopsOf((i, j) => i >= 0 && j >= 0 && i < wide && j < high && on[j * wide + i] > 0, wide, high)) {
    thin(smooth(loop)).forEach(([x, y], i) => (i ? ground.lineTo(x, y) : ground.moveTo(x, y)))
    ground.closePath()
  }
  return { ground, x: -w, z: -up, step }
}
const seen = (game: Game, s: Spot) => !s.quiet && !game.gone.has(s.id) && !(game.area.deep && !!s.y !== game.sea.out)
const toneOf = (s: Spot) => (s.mark ? STAR : s.id === 'home' ? HOME : 'go' in s.act || 'map' in s.act || ('then' in s.act && s.act.then) ? WAY : SIGN)

export function MiniMap({ game, area, name, size, touch, onSize, onMap }: { game: Game; area: AreaRules; name: L; size: Size; touch: boolean; onSize: () => void; onMap: () => void }) {
  const { t } = useLocale()
  const ref = useRef<HTMLCanvasElement>(null)
  const plan = useRef<Plan | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number; name: L } | null>(null)
  /** which way is up: the way you look */
  const turn = () => (game.view === 'classic' ? Math.PI + game.tip.yaw : game.look.yaw)
  useEffect(() => {
    plan.current = null
    let id = 0
    let last = ''
    const draw = () => {
      const el = ref.current
      if (!el || document.hidden || game.area !== area) return
      plan.current ??= survey(game)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const [w, h] = [Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr)]
      if (!w || !h) return
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h }
      // nothing has moved: what is there will do
      const now = [w, h, game.x, game.z, game.yaw, turn(), game.near?.id, game.gone.size, game.path.length, game.sea?.out, game.aim?.x, game.aim?.z].join()
      if (now === last && plan.current) return
      last = now
      const c = el.getContext('2d')!
      const over = size === 'over'
      const [mx, my, rad] = [w / 2, h / 2, Math.min(w, h) / 2]
      const [k, a] = [rad / REACH[size], turn()]
      const [sa, ca] = [Math.sin(a), Math.cos(a)]
      const at = (x: number, z: number): [number, number] => { const [dx, dz] = [x - game.x, z - game.z]; return [mx + (sa * dz - ca * dx) * k, my - (sa * dx + ca * dz) * k] }
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, w, h)
      c.save()
      if (!over) { c.beginPath(); c.arc(mx, my, rad - dpr, 0, 7); c.clip(); c.fillStyle = 'rgba(8,16,34,.58)'; c.fillRect(0, 0, w, h) }
      const p = plan.current
      const [ox, oy] = at(p.x, p.z)
      c.setTransform(-ca * k * p.step, -sa * k * p.step, sa * k * p.step, -ca * k * p.step, ox, oy)
      // lines, not a picture blown up: as sharp on the whole screen as in the corner
      const thick = dpr / (k * p.step)
      c.lineJoin = 'round'
      c.fillStyle = over ? 'rgba(150,210,240,.1)' : 'rgba(176,226,244,.41)'
      c.fill(p.ground, 'evenodd')
      if (over) { c.strokeStyle = 'rgba(120,200,240,.16)'; c.lineWidth = 7 * thick; c.stroke(p.ground) }
      c.strokeStyle = over ? 'rgba(205,244,255,.95)' : 'rgba(200,240,255,.5)'; c.lineWidth = (over ? 1.6 : 0.8) * thick; c.stroke(p.ground)
      c.setTransform(1, 0, 0, 1, 0, 0)
      // the way there
      if (game.path.length) {
        c.beginPath(); c.moveTo(mx, my)
        for (const [x, z] of game.path) c.lineTo(...at(x, z))
        c.strokeStyle = WAY; c.lineWidth = 1.5 * dpr; c.setLineDash([4 * dpr, 4 * dpr]); c.stroke(); c.setLineDash([])
      }
      const r = (size === 'small' ? 3.1 : 4) * dpr
      const words: [number, number, number, number][] = []
      for (const s of [...area.spots].sort((a, b) => Math.hypot(a.x - game.x, a.z - game.z) - Math.hypot(b.x - game.x, b.z - game.z))) {
        if (!seen(game, s)) continue
        let [x, y] = at(s.x, s.z)
        const [dx, dy] = [x - mx, y - my]
        const d = Math.hypot(dx, dy)
        const tone = toneOf(s)
        // ways out wait at the rim; the rest simply comes into view
        const edge = over ? Math.min(d ? (Math.abs(dx) > 1 ? ((mx - 40 * dpr) / Math.abs(dx)) * d : 1e9) : 1e9, d ? (Math.abs(dy) > 1 ? ((my - 40 * dpr) / Math.abs(dy)) * d : 1e9) : 1e9) : rad - r * 2.2
        if (d > edge) { if (!s.mark && (tone === SIGN || d > rad * 3.2)) continue; x = mx + (dx / d) * edge; y = my + (dy / d) * edge }
        const q = s === game.near || s.mark ? r * 1.7 : r
        c.beginPath(); c.moveTo(x, y - q); c.lineTo(x + q, y); c.lineTo(x, y + q); c.lineTo(x - q, y); c.closePath()
        c.fillStyle = tone; c.fill()
        // by name: the ones worth finding always, ways out on the larger one, and everything there is room for on the largest
        if (!s.mark && !(size === 'big' && tone !== SIGN) && !over) continue
        const word = t(s.mark ?? s.name)
        c.font = `500 ${(size === 'small' ? 12 : 13) * dpr}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
        const half = c.measureText(word).width / 2
        const ly = y + (y > my || over ? -1 : 1) * 15 * dpr
        const room = over ? mx - half - 8 * dpr : Math.sqrt(Math.max(0, (rad - r * 2) ** 2 - (ly - my) ** 2)) - half
        if (room < 0) continue
        const lx = Math.max(mx - room, Math.min(mx + room, x))
        const box: [number, number, number, number] = [lx - half - 4 * dpr, ly - 9 * dpr, lx + half + 4 * dpr, ly + 9 * dpr]
        if (words.some((b) => box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3])) continue
        words.push(box)
        c.strokeStyle = 'rgba(8,16,34,.9)'; c.lineWidth = 3 * dpr; c.lineJoin = 'round'; c.strokeText(word, lx, ly); c.fillStyle = tone === SIGN ? '#e4f8ff' : '#fff'; c.fillText(word, lx, ly)
      }
      // the next step of the story: a small flame-coloured ring, at the rim while it is further off
      if (game.aim) {
        let [x, y] = at(game.aim.x, game.aim.z)
        const d = Math.hypot(x - mx, y - my)
        const edge = rad - 9 * dpr
        if (d > edge) { x = mx + ((x - mx) / d) * edge; y = my + ((y - my) / d) * edge }
        c.beginPath(); c.arc(x, y, 6 * dpr, 0, 7); c.strokeStyle = '#ffb84a'; c.lineWidth = 2 * dpr; c.stroke()
        c.beginPath(); c.arc(x, y, 2.2 * dpr, 0, 7); c.fillStyle = '#ffb84a'; c.fill()
      }
      // you, and which way you face
      const f = game.yaw - a
      c.translate(mx, my); c.rotate(-f)
      c.beginPath(); c.moveTo(0, -7 * dpr); c.lineTo(5 * dpr, 5.5 * dpr); c.lineTo(0, 2.5 * dpr); c.lineTo(-5 * dpr, 5.5 * dpr); c.closePath()
      c.fillStyle = '#fff'; c.shadowColor = '#000'; c.shadowBlur = 4 * dpr; c.fill()
      c.restore()
    }
    draw()
    id = window.setInterval(draw, 66)
    return () => window.clearInterval(id)
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [game, area, size, t])
  const under = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const k = r.width / 2 / REACH[size]
    const [rx, up, a] = [(e.clientX - r.left - r.width / 2) / k, -(e.clientY - r.top - r.height / 2) / k, turn()]
    const [x, z] = [game.x - Math.cos(a) * rx + Math.sin(a) * up, game.z + Math.sin(a) * rx + Math.cos(a) * up]
    let [best, bd]: [Spot | null, number] = [null, 13 / k]
    for (const s of area.spots) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd && seen(game, s)) [best, bd] = [s, d] }
    return { x, z, spot: best, px: e.clientX - r.left, py: e.clientY - r.top }
  }
  return (
    <div className={`mini ${size}`}>
      <canvas ref={ref} role="img" aria-label={t({ en: 'Map of this place: click to walk there', zh: '这里的小地图，点哪里走到哪里' })}
        onMouseMove={(e) => { const u = under(e); setTip(u.spot ? { x: u.px, y: u.py, name: u.spot.name } : null) }} onMouseLeave={() => setTip(null)}
        onClick={(e) => { if (game.busy || size === 'over') return; const u = under(e); if (u.spot) game.walkTo(u.spot.x, u.spot.z, u.spot); else game.walkTo(u.x, u.z) }} />
      {tip && <span className="mini-tip" style={{ left: tip.x, top: tip.y }}>{t(tip.name)}</span>}
      <div className="mini-foot">
        <button onClick={(e) => { e.currentTarget.blur(); onMap() }} aria-label={t({ en: `${name.en}. Open the star map`, zh: `${name.zh}，打开星图` })}>
          <b>{t(name)}</b>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3.500 14 10l6.500 2-6.500 2-2 6.500L10 14l-6.500-2L10 10Z" /></svg>
        </button>
        <button className="mini-size" onClick={(e) => { e.currentTarget.blur(); onSize() }} aria-label={t({ en: `Map: ${CALLED[size].en}. Change`, zh: `地图：${CALLED[size].zh}，点一下切换` })} data-name={t(CALLED[SIZES[(SIZES.indexOf(size) + 1) % 3]])}>
          <svg viewBox="0 0 24 24" aria-hidden><path d={size === 'small' ? 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7' : size === 'big' ? 'M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M8 9h8v6H8Z' : 'M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6'} /></svg>
          {!touch && <kbd>Tab</kbd>}
        </button>
      </div>
    </div>
  )
}
