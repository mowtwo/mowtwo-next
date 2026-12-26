import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import type { AreaRules, Game, Spot } from './game'

/** Round, in the corner, and turned the way you look: where you can walk, what there is, and where you are. A touch on it and you go there. */
const REACH = 13
const SIGN = '#8ff0ff'
const WAY = '#ffd76a'
const STAR = '#ff9df0'
const HOME = '#9dffb8'
type Plan = { pic: HTMLCanvasElement; x: number; z: number; step: number }
/** the ground itself, asked square by square whether you can stand there */
function survey(game: Game): Plan {
  const { half, north, south } = game.area
  const [w, up, down] = [half[0] + 1, (north ?? half[1]) + 1, (south ?? half[1]) + 1]
  const step = Math.max(0.25, Math.sqrt((w * 2 * (up + down)) / 16_000))
  const pic = document.createElement('canvas')
  pic.width = Math.ceil((w * 2) / step); pic.height = Math.ceil((up + down) / step)
  const c = pic.getContext('2d')!
  const img = c.createImageData(pic.width, pic.height)
  for (let j = 0; j < pic.height; j++) for (let i = 0; i < pic.width; i++) if (game.free(-w + (i + 0.5) * step, -up + (j + 0.5) * step, 0.15, false)) img.data.set([176, 226, 244, 105], (j * pic.width + i) * 4)
  c.putImageData(img, 0, 0)
  return { pic, x: -w, z: -up, step }
}
const seen = (game: Game, s: Spot) => !s.quiet && !game.gone.has(s.id) && !(game.area.deep && !!s.y !== game.sea.out)
const toneOf = (s: Spot) => (s.mark ? STAR : s.id === 'home' ? HOME : 'go' in s.act || 'map' in s.act || ('then' in s.act && s.act.then) ? WAY : SIGN)

export function MiniMap({ game, area, name, onMap }: { game: Game; area: AreaRules; name: L; onMap: () => void }) {
  const { t } = useLocale()
  const ref = useRef<HTMLCanvasElement>(null)
  const plan = useRef<Plan | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number; name: L } | null>(null)
  /** which way is up: the way you look */
  const turn = () => (game.view === 'classic' ? Math.PI + game.tip.yaw : game.look.yaw)
  useEffect(() => {
    plan.current = null
    let id = 0
    const draw = () => {
      const el = ref.current
      if (!el || document.hidden || game.area !== area) return
      plan.current ??= survey(game)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const px = Math.round(el.clientWidth * dpr)
      if (!px) return
      if (el.width !== px) el.width = el.height = px
      const c = el.getContext('2d')!
      const [mid, k, a] = [px / 2, px / 2 / REACH, turn()]
      const [sa, ca] = [Math.sin(a), Math.cos(a)]
      const at = (x: number, z: number): [number, number] => { const [dx, dz] = [x - game.x, z - game.z]; return [mid + (sa * dz - ca * dx) * k, mid - (sa * dx + ca * dz) * k] }
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, px, px)
      c.save()
      c.beginPath(); c.arc(mid, mid, mid - dpr, 0, 7); c.clip()
      c.fillStyle = 'rgba(8,16,34,.58)'; c.fillRect(0, 0, px, px)
      const p = plan.current
      const [ox, oy] = at(p.x, p.z)
      c.setTransform(-ca * k * p.step, -sa * k * p.step, sa * k * p.step, -ca * k * p.step, ox, oy)
      c.drawImage(p.pic, 0, 0)
      c.setTransform(1, 0, 0, 1, 0, 0)
      // the way there
      if (game.path.length) {
        c.beginPath(); c.moveTo(mid, mid)
        for (const [x, z] of game.path) c.lineTo(...at(x, z))
        c.strokeStyle = WAY; c.lineWidth = 1.5 * dpr; c.setLineDash([4 * dpr, 4 * dpr]); c.stroke(); c.setLineDash([])
      }
      const r = 3.1 * dpr
      for (const s of area.spots) {
        if (!seen(game, s)) continue
        let [x, y] = at(s.x, s.z)
        const [dx, dy] = [x - mid, y - mid]
        const d = Math.hypot(dx, dy)
        const [edge, tone] = [mid - r * 2.2, toneOf(s)]
        // ways out wait at the rim; the rest simply comes into view
        if (d > edge) { if (!s.mark && (tone === SIGN || d > mid * 3.2)) continue; x = mid + (dx / d) * edge; y = mid + (dy / d) * edge }
        const q = s === game.near || s.mark ? r * 1.7 : r
        c.beginPath(); c.moveTo(x, y - q); c.lineTo(x + q, y); c.lineTo(x, y + q); c.lineTo(x - q, y); c.closePath()
        c.fillStyle = tone; c.fill()
        if (s.mark) {
          // by name, and always inside the glass
          const word = t(s.mark)
          c.font = `500 ${12 * dpr}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
          const [lx, ly] = [x + (mid - x) * 0.12, y + (y > mid ? -1 : 1) * 14 * dpr]
          const room = Math.sqrt(Math.max(0, edge ** 2 - (ly - mid) ** 2)) - c.measureText(word).width / 2
          const px_ = Math.max(mid - room, Math.min(mid + room, lx))
          c.strokeStyle = 'rgba(8,16,34,.9)'; c.lineWidth = 3 * dpr; c.lineJoin = 'round'; c.strokeText(word, px_, ly); c.fillStyle = '#fff'; c.fillText(word, px_, ly)
        }
      }
      // you, and which way you face
      const f = game.yaw - a
      c.translate(mid, mid); c.rotate(-f)
      c.beginPath(); c.moveTo(0, -7 * dpr); c.lineTo(5 * dpr, 5.5 * dpr); c.lineTo(0, 2.5 * dpr); c.lineTo(-5 * dpr, 5.5 * dpr); c.closePath()
      c.fillStyle = '#fff'; c.shadowColor = '#000'; c.shadowBlur = 4 * dpr; c.fill()
      c.restore()
    }
    draw()
    id = window.setInterval(draw, 66)
    return () => window.clearInterval(id)
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [game, area, t])
  const under = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const k = r.width / 2 / REACH
    const [rx, up, a] = [(e.clientX - r.left - r.width / 2) / k, -(e.clientY - r.top - r.height / 2) / k, turn()]
    const [x, z] = [game.x - Math.cos(a) * rx + Math.sin(a) * up, game.z + Math.sin(a) * rx + Math.cos(a) * up]
    let [best, bd]: [Spot | null, number] = [null, 13 / k]
    for (const s of area.spots) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd && seen(game, s)) [best, bd] = [s, d] }
    return { x, z, spot: best, px: e.clientX - r.left, py: e.clientY - r.top }
  }
  return (
    <div className="mini">
      <canvas ref={ref} role="img" aria-label={t({ en: 'Map of this place: click to walk there', zh: '这里的小地图，点哪里走到哪里' })}
        onMouseMove={(e) => { const u = under(e); setTip(u.spot ? { x: u.px, y: u.py, name: u.spot.name } : null) }} onMouseLeave={() => setTip(null)}
        onClick={(e) => { if (game.busy) return; const u = under(e); if (u.spot) game.walkTo(u.spot.x, u.spot.z, u.spot); else game.walkTo(u.x, u.z) }} />
      {tip && <span className="mini-tip" style={{ left: tip.x, top: tip.y }}>{t(tip.name)}</span>}
      <button onClick={(e) => { e.currentTarget.blur(); onMap() }} aria-label={t({ en: `${name.en}. Open the star map`, zh: `${name.zh}，打开星图` })}>
        <b>{t(name)}</b>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3.500 14 10l6.500 2-6.500 2-2 6.500L10 14l-6.500-2L10 10Z" /></svg>
      </button>
    </div>
  )
}
