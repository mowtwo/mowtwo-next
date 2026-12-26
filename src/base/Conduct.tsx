import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import { BEAT, Choir, LEAD, ROPE, SCORE } from './beat'
import type { Game } from './game'
import type { Sfx } from './sfx'
import './beat.css'

const KEYS: Record<string, number> = { KeyA: 0, ArrowLeft: 0, KeyS: 1, ArrowDown: 1, Space: 1, KeyD: 2, ArrowRight: 2 }
const FALL = 1.5
const [TOP, RING] = [6, 168]
const X = [50, 150, 250]

/** Three rings, one under each third of the choir: wave as a dot drops into it. */
export function Conduct({ game, sfx, touch, onDone }: { game: Game; sfx: Sfx; touch: boolean; onDone: (share: number | null) => void }) {
  const { t } = useLocale()
  const box = useRef<HTMLDivElement>(null)
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const wave = useRef<(lane: number) => void>(() => {})
  const done = useRef(onDone)
  const [run, setRun] = useState(0)
  const [begun, setBegun] = useState(false)
  useEffect(() => void (done.current = onDone), [onDone])
  useEffect(() => {
    const choir = new Choir()
    // oxlint-disable-next-line react/immutability
    game.choir = choir
    let [last, raf, beat, started] = [0, 0, 0, false]
    const flash = (lane: number, how: string) => {
      const b = box.current?.querySelectorAll('button.ring')[lane]
      if (!b) return
      b.classList.remove('good', 'off')
      void (b as HTMLElement).offsetWidth
      b.classList.add(how)
    }
    wave.current = (lane) => {
      if (choir.t < LEAD - 0.4) return
      const n = choir.wave(lane)
      sfx.ha(n ? n.hz : [262, 330, 392][lane], n ? n.long : 0.3, !n)
      flash(lane, n ? 'good' : 'off')
      setRun(choir.run)
    }
    const frame = (ms: number) => {
      if (last && ms - last < 14) return void (raf = requestAnimationFrame(frame))
      const was = choir.run
      const over = choir.step(last ? Math.min(0.1, (ms - last) / 1000) : 0)
      last = ms
      if (was && !choir.run) setRun(0)
      if (!started && choir.t > LEAD - 0.6) { started = true; setBegun(true) }
      // somebody at the back keeps time: four to come in on, then a foot and a tuba
      while (choir.t >= LEAD + (beat - 4) * BEAT && beat < 68) {
        if (beat < 4) sfx.tone(784, 0.1, 0.5)
        else sfx.tone(beat % 2 ? 196 : [131, 131, 98, 131][Math.floor(beat / 4) % 4], 0.3, beat % 2 ? 0.35 : 0.8)
        beat++
      }
      SCORE.forEach((n, i) => {
        const c = dots.current[i]
        if (!c) return
        const u = 1 - (n.t - choir.t) / FALL
        const on = choir.got[i] !== true && u > 0 && u < 1.16
        c.style.display = on ? '' : 'none'
        if (!on) return
        c.setAttribute('cy', String(TOP + (RING - TOP) * u))
        c.style.opacity = String(choir.got[i] === false ? 0.2 : Math.min(1, u * 4))
      })
      if (over) return done.current(choir.share)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Escape') return done.current(null)
      if (!(e.code in KEYS)) return
      e.preventDefault()
      if (!e.repeat) wave.current(KEYS[e.code])
    }
    window.addEventListener('keydown', down)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', down); game.choir = null }
  }, [game, sfx])
  return (
    <div className="choir" ref={box}>
      <button className="choir-off" onClick={() => done.current(null)}>{t({ en: 'Leave', zh: '不指挥了' })}</button>
      {!begun && <p>{touch ? t({ en: 'Tap a ring as the dot drops into it', zh: '圆点落进圈里的时候，点那个圈' }) : t({ en: 'A S D: press as the dot drops into the ring', zh: 'A S D 三个键：圆点落进圈里的时候按' })}</p>}
      {run > 4 && <p className="choir-run"><b>{run}</b></p>}
      <svg viewBox="0 0 300 200" aria-hidden>
        {X.map((x) => <path key={x} d={`M${x} ${TOP}V${RING - 26}`} />)}
        {SCORE.map((n, i) => <circle key={i} ref={(c) => { dots.current[i] = c }} cx={X[n.lane]} cy={TOP} r={n.long > 0.6 ? 10 : 7} style={{ display: 'none' }} />)}
      </svg>
      <div>
        {['A', 'S', 'D'].map((k, i) => <button key={k} className="ring" aria-label={t([{ en: 'Left', zh: '左边' }, { en: 'Middle', zh: '中间' }, { en: 'Right', zh: '右边' }][i])} onPointerDown={(e) => { e.preventDefault(); wave.current(i) }}>{touch ? '' : k}</button>)}
      </div>
    </div>
  )
}

/** in the rope: how many so far, the rhyme, and something to press */
export function RopeHud({ game, touch, onJump }: { game: Game; touch: boolean; onJump: () => void }) {
  const { t } = useLocale()
  const [s, set] = useState({ inside: false, n: 0 })
  useEffect(() => {
    const id = window.setInterval(() => { const { inside, n } = game.rope; set((was) => (was.inside === inside && was.n === n ? was : { inside, n })) }, 50)
    return () => window.clearInterval(id)
  }, [game])
  useEffect(() => {
    // on a tall screen the ends of the rope are out of the picture: stand back and look at all of it
    if (!s.inside || window.innerWidth > window.innerHeight * 0.8 || game.view === 'classic') return
    const from: [number, number, number] = [0.36, 0.3, -0.88]
    // oxlint-disable-next-line react/immutability
    game.close = { look: [ROPE.x, 1.1, ROPE.z], fit: { w: 4.3, h: 3.4, from }, you: true }
    game.look.yaw = Math.atan2(-from[0], -from[2])
    return () => { game.close = null }
  }, [s.inside, game])
  if (!s.inside) return null
  return (
    <>
      <p className="rope-count">{s.n > 0 && <b key={s.n}>{s.n}</b>}<span>{s.n > 0 ? t(game.rope.line) : touch ? t({ en: 'Jump as the rope comes round', zh: '绳子扫到脚边就跳' }) : t({ en: 'Space: jump as the rope comes round', zh: '绳子扫到脚边，按空格跳' })}</span></p>
      <button className="rope-go" onPointerDown={(e) => { e.preventDefault(); onJump() }}>{t({ en: 'Jump', zh: '跳' })}</button>
    </>
  )
}
