import { useEffect, useRef, useState, type PointerEvent as Touch } from 'react'
import { useLocale } from '../../i18n/context'
import type { Machine } from './machine'
import { GEARS, type Phase } from './run'

const KEY = 'm2.base.arcade'
const readBest = () => {
  try {
    const n = Number(localStorage.getItem(KEY))
    return n > 0 ? n : 0
  } catch {
    return 0
  }
}
const clock = (frames: number) => (frames / 60).toFixed(1)
const KEYS: Record<string, 'left' | 'right' | 'jump'> = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'jump', ArrowUp: 'jump', Space: 'jump', KeyE: 'jump', KeyJ: 'jump', Enter: 'jump' }

/** Keys, thumbs and words for the game; the picture itself is on the screen in the room. */
export default function Arcade({ machine, touch, onQuit }: { machine: Machine; touch: boolean; onQuit: () => void }) {
  const { t } = useLocale()
  const line = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>(machine.state.phase)
  const [best, setBest] = useState(readBest)
  const [score, setScore] = useState({ frames: 0, gears: 0 })
  const [side, setSide] = useState<-1 | 0 | 1>(0)
  const [hop, setHop] = useState(false)

  useEffect(() => {
    let was: Phase = machine.state.phase
    const id = window.setInterval(() => {
      const s = machine.state
      if (line.current) line.current.textContent = `${s.gears} / ${GEARS}　${clock(s.frames)} s`
      if (s.phase === was) return
      was = s.phase
      setPhase(was)
      if (was !== 'won') return
      setScore({ frames: s.frames, gears: s.gears })
      setBest((b) => {
        const now = b && b < s.frames ? b : s.frames
        try {
          localStorage.setItem(KEY, String(now))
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
  return (
    <div className="base-play">
      <p>
        <span ref={line} />
      </p>
      <button className="base-x" aria-label={t({ en: 'Put it down', zh: '不玩了' })} onClick={onQuit}>
        {arrow('M6 6l12 12M18 6 6 18', true)}
      </button>
      {phase === 'won' ? (
        <div className="base-won" role="status">
          <b>{t({ en: 'Level cleared', zh: '通关' })}</b>
          <span>{t({ en: `You caught the rocket in ${clock(score.frames)} s. Best ${clock(best)} s.`, zh: `赶上火箭了，用时 ${clock(score.frames)} 秒，最快 ${clock(best)} 秒` })}</span>
          <span>{score.gears === GEARS ? t({ en: `All ${GEARS} gears. Nothing left behind!`, zh: `${GEARS} 个齿轮全部集齐！` }) : t({ en: `${score.gears} of ${GEARS} gears. ${GEARS - score.gears} still out there.`, zh: `齿轮 ${score.gears} / ${GEARS}，还有 ${GEARS - score.gears} 个藏在路上` })}</span>
          <div>
            <button onClick={() => machine.start()}>{t({ en: 'Play again', zh: '再来一局' })}</button>
            <button onClick={onQuit}>{t({ en: 'Back to the ship', zh: '回飞船' })}</button>
          </div>
        </div>
      ) : (
        !touch && <small>{t({ en: 'Run right and catch the rocket. A D to run · Space to jump, hold for higher · Esc to stop', zh: '一直往右，赶上火箭就通关 · A D 跑 · 空格跳，按久一点跳得更高 · Esc 不玩了' })}</small>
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
