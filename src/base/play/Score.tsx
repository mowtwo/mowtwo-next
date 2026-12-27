import { tally } from '../stats'
import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import type { Run } from './run'
import type { Sport } from './sports'
import './score.css'

/** Over the match: the figures, a word now and then, and somewhere to put your thumbs. */
export const SPORT: Record<Sport, { name: L; how: L; touch: L; act: L }> = {
  badminton: { name: { zh: '羽毛球', en: 'Badminton' }, how: { zh: 'WASD 跑动 · 鼠标瞄准落点 · 球到身边时点一下，球还很高就是扣杀', en: 'WASD to run · point where it should land · click as it reaches you; while it is high, that is a smash' }, touch: { zh: '左边跑动 · 右边按住瞄准落点并挥拍', en: 'Left: run · right: hold to aim and swing' }, act: { zh: '挥拍', en: 'Swing' } },
  pong: { name: { zh: '乒乓球', en: 'Table tennis' }, how: { zh: '鼠标就是球拍：对准来球就能接，往上一挑就是重球 · 点一下发球', en: 'The mouse is the bat: meet the ball with it, flick upwards to hit hard · click to serve' }, touch: { zh: '拖动球拍接球，往上一挑是重球 · 点一下发球', en: 'Drag the bat to meet the ball, flick up to hit hard · tap to serve' }, act: { zh: '发球', en: 'Serve' } },
  hoops: { name: { zh: '篮球', en: 'Basketball' }, how: { zh: 'WASD 跑动，Shift 冲刺 · 按住蓄力，在亮格里松手投篮 · 防守时点一下抢断', en: 'WASD to run, Shift to sprint · hold, and let go in the bright part to shoot · tap to steal when defending' }, touch: { zh: '左边跑动 · 右边按住蓄力，在亮格里松手 · 防守时点一下抢断', en: 'Left: run · right: hold, let go in the bright part · tap to steal' }, act: { zh: '投篮 / 抢断', en: 'Shoot / steal' } },
  kick: { name: { zh: '足球', en: 'Football' }, how: { zh: 'WASD 跑动，Shift 冲刺 · 有球：按住蓄力、松手射门，往哪边推就射哪个角 · 没球：点一下铲球', en: 'WASD to run, Shift to sprint · with the ball: hold, let go to shoot, lean to pick a corner · without it: click to slide in' }, touch: { zh: '左边跑动，推到底是冲刺 · 右边：有球按住蓄力射门，没球点一下铲球', en: 'Left: run, all the way to sprint · right: hold to shoot, or tap to slide in' }, act: { zh: '射门 / 铲球', en: 'Shoot / slide' } },
}
const KEYS: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
export default function Score({ run, touch, onClose, onWin }: { run: Run; touch: boolean; onClose: () => void; onWin: () => void }) {
  const { t } = useLocale()
  const [, paint] = useState(0)
  const [help, setHelp] = useState(true)
  const pad = useRef<HTMLDivElement>(null)
  const stick = useRef<HTMLElement>(null)
  const paid = useRef<unknown>(null)
  const m = run.match
  useEffect(() => { run.onNews = () => paint((n) => n + 1); return () => { run.onNews = () => {} } }, [run])
  useEffect(() => { const id = window.setTimeout(() => setHelp(false), 9000); return () => clearTimeout(id) }, [])
  useEffect(() => { if ((m.winner === 0 || m.winner === 1) && paid.current !== m) { paid.current = m; tally(run.sport, m.winner === 0); if (m.winner === 0) onWin() } })
  useEffect(() => {
    run.touch = touch
    const held = new Set<string>()
    const lean = () => { let [x, z] = [0, 0]; for (const k of held) { x += KEYS[k][0]; z += KEYS[k][1] } run.pad.x = x; run.pad.z = z }
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Escape') { e.preventDefault(); return onClose() }
      if (e.code in KEYS) { e.preventDefault(); held.add(e.code); lean() }
      if (e.key === 'Shift') run.pad.run = true
      if ((e.code === 'Space' || e.code === 'KeyJ') && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); run.pad.hold = true }
    }
    const up = (e: KeyboardEvent) => { if (held.delete(e.code)) lean(); if (e.key === 'Shift') run.pad.run = false; if (e.code === 'Space' || e.code === 'KeyJ') run.pad.hold = false }
    const blur = () => { held.clear(); lean(); run.pad.hold = run.pad.run = false }
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur) }
  }, [run, touch, onClose])
  useEffect(() => {
    const el = pad.current
    if (!el) return
    const fingers = new Map<number, { side: 'move' | 'act'; x: number; y: number }>()
    const spot = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height } }
    const point = (e: PointerEvent) => { const { x, y, w, h } = spot(e); run.mouse = { x: (x / w) * 2 - 1, y: 1 - (y / h) * 2 } }
    /** the right half is a small picture of the other side of the court */
    const mark = (e: PointerEvent) => { const { x, y, w, h } = spot(e); run.pad.px = Math.max(-1, Math.min(1, ((x / w - 0.75) * 2) / 0.36)) * 2.2; run.pad.py = -1 - Math.max(0, Math.min(1, (0.92 - y / h) / 0.42)) * 3.6 }
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId)
      if (e.pointerType === 'mouse') { run.touch = false; point(e); run.pad.hold = true; return }
      run.touch = true
      const { x, y, w } = spot(e)
      const side = run.sport !== 'pong' && x < w * 0.5 ? 'move' : 'act'
      fingers.set(e.pointerId, { side, x, y })
      if (side === 'move') { const s = stick.current; if (s) { s.style.left = x + 'px'; s.style.top = y + 'px'; s.classList.add('on') } } else { run.mouse ??= { x: 0, y: 0 }; if (run.sport === 'badminton') mark(e); run.pad.hold = true }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return point(e)
      const f = fingers.get(e.pointerId)
      if (!f) return
      const { x, y, w } = spot(e)
      if (f.side === 'move') { const [dx, dy] = [(x - f.x) / 46, (y - f.y) / 46]; const d = Math.max(1, Math.hypot(dx, dy)); run.pad.run = Math.hypot(dx, dy) > 1.45; const [a, b] = [dx / d, dy / d]; const dead = Math.hypot(a, b) < 0.18; run.pad.x = dead ? 0 : a; run.pad.z = dead ? 0 : b; (stick.current?.firstElementChild as HTMLElement | null)?.style.setProperty('translate', `${a * 40}px ${b * 40}px`) }
      else if (run.sport === 'pong') { const k = 2.5 / Math.min(w, 520); run.pad.px = Math.max(-1.25, Math.min(1.25, run.pad.px + (x - f.x) * k)); run.pad.py = Math.max(0.8, Math.min(1.6, run.pad.py - (y - f.y) * k)); f.x = x; f.y = y }
      else if (run.sport === 'badminton') mark(e)
    }
    const up = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') { run.pad.hold = false; return }
      const f = fingers.get(e.pointerId)
      fingers.delete(e.pointerId)
      if (f?.side === 'move') { run.pad.x = run.pad.z = 0; run.pad.run = false; stick.current?.classList.remove('on') } else run.pad.hold = false
    }
    const all = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up } as const
    for (const [k, f] of Object.entries(all)) el.addEventListener(k, f as EventListener)
    return () => { for (const [k, f] of Object.entries(all)) el.removeEventListener(k, f as EventListener); run.pad.x = run.pad.z = 0; run.pad.hold = false }
  }, [run])
  const s = SPORT[run.sport]
  const mine = m.phase === 'serve' && m.turn === 0
  return (
    <div className={`match ${run.sport}`}>
      <div ref={pad} className="match-pad" />
      <div className="match-top"><span>{t({ zh: '你', en: 'You' })}</span><b>{m.score[0]}</b><i>{t(s.name)}<small>{t({ zh: `先到 ${m.to}`, en: `first to ${m.to}` })}</small></i><b>{m.score[1]}</b><span>{t({ zh: '对手', en: 'Them' })}</span></div>
      {m.word && m.phase !== 'over' && <p key={m.word.n} className="match-word">{t(m.word)}</p>}
      {mine && <p className="match-serve">{t(touch ? { zh: '你发球 · 点一下', en: 'Your serve · tap' } : { zh: '你发球 · 点一下或按空格', en: 'Your serve · click, or space' })}</p>}
      {help && !m.score[0] && !m.score[1] && <p className="match-help">{t(touch ? s.touch : s.how)}</p>}
      {(run.sport === 'hoops' || run.sport === 'kick') && <div ref={(e) => { run.bar = e }} className={`match-bar ${run.sport}`}><i /><u /></div>}
      {(run.sport === 'hoops' || run.sport === 'kick') && <div ref={(e) => { run.breath = e }} className="match-breath"><i /></div>}
      {touch && run.sport !== 'pong' && <><em ref={stick} className="match-stick"><i /></em><em className="match-act">{t(s.act)}</em></>}
      {m.phase === 'over' && (
        <div className="match-end">
          <h2>{t(m.winner === 0 ? { zh: '你赢了！', en: 'You win!' } : { zh: '这局输了', en: 'Not this time' })}</h2>
          <p>{m.score[0]} : {m.score[1]}</p>
          <div><button autoFocus onClick={() => run.again()}>{t({ zh: '再来一局', en: 'Again' })}</button><button onClick={onClose}>{t({ zh: '不打了', en: 'That will do' })}</button></div>
        </div>
      )}
      <button className="base-x" aria-label={t({ zh: '离开球场', en: 'Leave the court' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg></button>
    </div>
  )
}
