import { useEffect, useRef, useState, type PointerEvent as Touch } from 'react'
import { useLocale } from '../../i18n/context'
import Box from './Box'
import { CASINGS } from './casing'
import type { Machine } from './machine'
import { LEVELS, type Phase } from './run'

/** the first level has had this drawer since before there were others */
const keyOf = (level: number) => 'm2.base.arcade' + (level ? `.${level + 1}` : '')
const readBest = (level: number) => {
  try {
    const n = Number(localStorage.getItem(keyOf(level)))
    return n > 0 ? n : 0
  } catch {
    return 0
  }
}
const clock = (frames: number) => (frames / 60).toFixed(1)
const KEYS: Record<string, 'left' | 'right' | 'jump'> = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump', KeyE: 'jump', KeyJ: 'jump', Enter: 'jump' }

/** Keys, thumbs and words for the game; the picture itself is on the screen in the room. */
const PLACES = [{ en: 'Rooftops at dusk', zh: '黄昏屋顶' }, { en: 'The frozen lake: mind the ice', zh: '冰湖：地滑，提前松手' }, { en: 'The moon: some plates let go', zh: '月球：跳得高，有的板会掉' }]
export default function Arcade({ machine, touch, aboard, casing, onCasing, onQuit }: { machine: Machine; touch: boolean; /** at the big screen in the ship */ aboard: boolean; casing: number | null; onCasing: (n: number) => void; onQuit: () => void }) {
  const { t } = useLocale()
  const line = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>(machine.state.phase)
  const [level, setLevel] = useState(machine.state.level)
  const [best, setBest] = useState(() => readBest(machine.state.level))
  const [score, setScore] = useState({ frames: 0, gears: 0 })
  const [side, setSide] = useState<-1 | 0 | 1>(0)
  const [hop, setHop] = useState(false)

  useEffect(() => {
    let was: Phase = machine.state.phase
    let on = machine.state.level
    const id = window.setInterval(() => {
      const s = machine.state
      if (line.current) line.current.textContent = `${s.gears} / ${LEVELS[s.level].gears}　${clock(s.frames)} s`
      if (s.level !== on) { on = s.level; setLevel(on); setBest(readBest(on)) }
      if (s.phase === was) return
      was = s.phase
      setPhase(was)
      if (was !== 'won') return
      setScore({ frames: s.frames, gears: s.gears })
      setBest((b) => {
        const now = b && b < s.frames ? b : s.frames
        try {
          localStorage.setItem(keyOf(on), String(now))
        } catch {
          /* private window: no record */
        }
        return now
      })
    }, 80)
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Escape' && e.type === 'keydown') return onQuit()
      const k = KEYS[e.code]
      if (!k) return
      e.preventDefault()
      // a button that was clicked must not answer the space bar as well
      if (document.activeElement instanceof HTMLElement && e.code !== 'Enter') document.activeElement.blur()
      machine.input[k] = e.type === 'keydown'
    }
    const blur = () => Object.assign(machine.input, { left: false, right: false, jump: false })
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', blur)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', blur)
    }
  }, [machine, onQuit])

  const steer = (e: Touch<HTMLDivElement>, on: boolean) => {
    const r = e.currentTarget.getBoundingClientRect()
    const d = !on ? 0 : e.clientX < r.left + r.width / 2 ? -1 : 1
    Object.assign(machine.input, { left: d < 0, right: d > 0 })
    setSide(d)
  }
  const jump = (on: boolean) => {
    Object.assign(machine.input, { jump: on })
    setHop(on)
  }
  const arrow = (d: string, on: boolean) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={on ? 'on' : ''} aria-hidden>
      <path d={d} />
    </svg>
  )
  const GEARS = LEVELS[level].gears
  const last = level === LEVELS.length - 1
  const begin = (n: number) => { machine.start(n); setLevel(n); setBest(readBest(n)); setPhase('run') }
  return (
    <div className={`base-play ${casing === null ? '' : `boxed ${CASINGS[casing].id}`}`}>
      {casing !== null && <Box machine={machine} casing={casing} own={!aboard} />}
      <nav aria-label={t({ en: 'Levels', zh: '选关' })}>
        {LEVELS.map((_, i) => <button key={i} className={i === level ? 'on' : ''} aria-label={t({ en: `Level ${i + 1}`, zh: `第 ${i + 1} 关` })} aria-pressed={i === level} onClick={() => begin(i)}>{i + 1}</button>)}
        {casing !== null && <button onClick={() => onCasing((casing + 1) % CASINGS.length)}>{t({ en: 'Console', zh: '换机型' })}</button>}
      </nav>
      <p>
        <span ref={line} />
      </p>
      <button className="base-x" aria-label={t({ en: 'Put it down', zh: '不玩了' })} onClick={onQuit}>
        {arrow('M6 6l12 12M18 6 6 18', true)}
      </button>
      {phase === 'won' ? (
        <div className="base-won" role="status">
          <b>{last ? t({ en: 'All cleared', zh: '全部通关' }) : t({ en: `Level ${level + 1} cleared`, zh: `第 ${level + 1} 关通过` })}</b>
          <span>{t({ en: `You caught the rocket in ${clock(score.frames)} s. Best ${clock(best)} s.`, zh: `赶上火箭了，用时 ${clock(score.frames)} 秒，最快 ${clock(best)} 秒` })}</span>
          <span>{score.gears === GEARS ? t({ en: `All ${GEARS} gears. Nothing left behind!`, zh: `${GEARS} 个齿轮全部集齐！` }) : t({ en: `${score.gears} of ${GEARS} gears. ${GEARS - score.gears} still out there.`, zh: `齿轮 ${score.gears} / ${GEARS}，还有 ${GEARS - score.gears} 个藏在路上` })}</span>
          <div>
            {!last && <button onClick={() => begin(level + 1)}>{t({ en: 'Next level', zh: '下一关' })}</button>}
            <button onClick={() => begin(level)}>{t({ en: 'Play again', zh: '再来一局' })}</button>
            <button onClick={onQuit}>{aboard ? t({ en: 'Back to the ship', zh: '回飞船' }) : t({ en: 'Put it away', zh: '收起来' })}</button>
          </div>
        </div>
      ) : (
        !touch && <small>{t({ en: `${PLACES[level].en} · A D to run · Space to jump, hold for higher · Esc to stop`, zh: `${PLACES[level].zh} · 一直往右，赶上火箭 · A D 跑 · 空格跳，按久一点跳得更高 · Esc 不玩了` })}</small>
      )}
      {touch && phase !== 'won' && (
        <>
          <div className={`pad ${side ? 'on' : ''}`} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); steer(e, true) }} onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && steer(e, true)} onPointerUp={(e) => steer(e, false)} onPointerCancel={(e) => steer(e, false)}>
            {arrow('M14.5 6 8.500 12l6 6', side < 0)}
            {arrow('M9.500 6l6 6-6 6', side > 0)}
          </div>
          <div className={`jump ${hop ? 'on' : ''}`} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); jump(true) }} onPointerUp={() => jump(false)} onPointerCancel={() => jump(false)}>
            {arrow('M6 14.500 12 8.500l6 6', true)}
          </div>
        </>
      )}
    </div>
  )
}
