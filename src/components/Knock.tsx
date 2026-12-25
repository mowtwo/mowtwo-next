import { useEffect, useRef } from 'react'
import { useLocale } from '../i18n/context'
import { KNOCKS, type Brow } from '../robot/brow'

/**
 * Lets you feel where the robot's forehead is. Sparks fly when the pointer is over it, each knock
 * that lands lights one of three lamps, and now and then it glints by itself.
 */
type Bit = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number }
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Knock({ sound }: { sound: boolean }) {
  const { t } = useLocale()
  const ref = useRef<HTMLCanvasElement>(null)
  const said = useRef<HTMLParagraphElement>(null)
  const loud = useRef(sound)
  useEffect(() => void (loud.current = sound), [sound])
  useEffect(() => {
    const c = ref.current
    const x = c?.getContext('2d')
    if (!c || !x) return
    let bits: Bit[] = []
    let id = 0
    let brow: Brow | null = null
    let lamps = { n: 0, at: -1e9 }
    let glint = -1e9
    let last = 0
    let audio: AudioContext | null = null
    const throwBits = (px: number, py: number, n: number, force: number) => {
      const now = performance.now()
      for (let i = 0; i < n; i++) { const a = Math.random() * 7; const v = force * (0.35 + Math.random()); bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - force * 0.5, born: now, life: 260 + Math.random() * 380, size: 1 + Math.random() * 1.6 }) }
      wake()
    }
    const diamond = (px: number, py: number, r: number) => { x.beginPath(); x.moveTo(px, py - r * 1.35); x.lineTo(px + r, py); x.lineTo(px, py + r * 1.35); x.lineTo(px - r, py); x.closePath() }
    const draw = (now: number) => {
      id = 0
      const k = Math.min(2, window.devicePixelRatio)
      const [w, h] = [window.innerWidth, window.innerHeight]
      if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) [c.width, c.height] = [Math.round(w * k), Math.round(h * k)]
      x.setTransform(k, 0, 0, k, 0, 0)
      x.clearRect(0, 0, w, h)
      const dt = Math.min(40, now - (last || now)) / 1000
      last = now
      x.globalCompositeOperation = 'lighter'
      x.lineCap = 'round'
      bits = bits.filter((b) => now - b.born < b.life)
      for (const b of bits) {
        const u = 1 - (now - b.born) / b.life
        const [px, py] = [b.x, b.y]
        b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt
        x.strokeStyle = `rgba(255,${Math.round(150 + 90 * u)},${Math.round(60 + 130 * u)},${u})`
        x.lineWidth = b.size * u + 0.3
        x.beginPath(); x.moveTo(px - b.vx * 0.018, py - b.vy * 0.018); x.lineTo(b.x, b.y); x.stroke()
      }
      const since = now - lamps.at
      if (brow && since < 2700) {
        const fade = Math.min(1, (2700 - since) / 500)
        for (let i = 0; i < KNOCKS; i++) {
          const px = brow.x + (i - (KNOCKS - 1) / 2) * 24
          const py = brow.y - brow.r * 0.85
          const lit = i < lamps.n
          diamond(px, py, lit ? 5.5 + (i === lamps.n - 1 ? Math.max(0, 1 - since / 240) * 6 : 0) : 5)
          x.shadowColor = '#ff8a2a'; x.shadowBlur = lit ? 16 : 0
          if (lit) { x.fillStyle = `rgba(255,214,150,${fade})`; x.fill() }
          else { x.lineWidth = 1; x.strokeStyle = `rgba(255,190,130,${fade * 0.7})`; x.stroke() }
          x.shadowBlur = 0
        }
      }
      const g = (now - glint) / 900
      if (brow && g < 1) {
        const s = Math.sin(g * Math.PI)
        x.strokeStyle = `rgba(255,226,180,${s})`; x.lineWidth = 1.4
        for (const [dx, dy] of [[1, 0], [0, 1]]) { const l = brow.r * 0.34 * s; x.beginPath(); x.moveTo(brow.x - dx * l, brow.y - dy * l); x.lineTo(brow.x + dx * l, brow.y + dy * l); x.stroke() }
      }
      if (bits.length || since < 2700 || g < 1) wake()
      else last = 0
    }
    const wake = () => void (id ||= requestAnimationFrame(draw))
    const tick = (n: number) => {
      if (!loud.current) return
      audio ??= new AudioContext()
      const [o, g] = [audio.createOscillator(), audio.createGain()]
      o.type = 'triangle'; o.frequency.value = [520, 660, 880][n - 1] ?? 880
      g.gain.setValueAtTime(0.09, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.0008, audio.currentTime + 0.22)
      o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.24)
    }
    let spark = 0
    const onBrow = (e: Event) => {
      const d = (e as CustomEvent<Brow>).detail
      brow = d
      if (d.kind === 'glint') { glint = performance.now(); return wake() }
      if (d.kind === 'knock') {
        lamps = { n: d.n, at: performance.now() }
        throwBits(d.px, d.py, still() ? 4 : 26, 230)
        tick(d.n)
        navigator.vibrate?.(12)
        if (said.current) said.current.textContent = `${d.n} / ${KNOCKS}`
        return
      }
      // over it: a small shower that follows the pointer
      const now = performance.now()
      if (now - spark > 45) { spark = now; throwBits(d.px, d.py, still() ? 1 : 5, 130) }
    }
    window.addEventListener('m2:brow', onBrow)
    return () => {
      window.removeEventListener('m2:brow', onBrow)
      cancelAnimationFrame(id)
      void audio?.close()
    }
  }, [])
  return (
    <>
      <canvas ref={ref} aria-hidden style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 40 }} />
      <p ref={said} aria-live="polite" aria-label={t({ en: 'Knocks', zh: '敲击' })} style={{ position: 'fixed', width: 1, height: 1, margin: 0, overflow: 'hidden', clipPath: 'inset(50%)' }} />
    </>
  )
}
