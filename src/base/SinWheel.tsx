import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { SHAPES } from './shapes'
import { HOLD, type Sins, SIGILS } from './sins'

const clock = () => performance.now() / 1000
/** looks at the clock often enough to count in seconds */
export function useClock(on = true) {
  const [now, set] = useState(clock)
  useEffect(() => { if (!on) return; const id = window.setInterval(() => set(clock()), 200); return () => window.clearInterval(id) }, [on])
  return now
}
/** seven round a ring, like the moves; whoever is resting says for how long */
export function SinWheel({ sins, touch, onPick, onClose }: { sins: Sins; touch: boolean; onPick: (i: number) => void; onClose: () => void }) {
  const { t } = useLocale()
  const now = useClock()
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const n = /^(?:Digit|Numpad)([1-7])$/.exec(e.code)?.[1]; if (n && !e.repeat) { e.preventDefault(); e.stopPropagation(); onPick(Number(n) - 1) } }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [onPick])
  return (
    <div className="moves sins" role="dialog" aria-label={t({ en: 'Seven sins', zh: '七宗罪' })} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {SHAPES.sin.map((s, i) => {
        const a = (i / SHAPES.sin.length) * Math.PI * 2 - Math.PI / 2
        const [rest, on] = [Math.ceil(sins.wait(i, now)), sins.on === i]
        return (
          <button key={i} className={on ? 'on' : ''} disabled={rest > 0} style={{ '--x': Math.cos(a), '--y': Math.sin(a), '--c': s.hex } as React.CSSProperties} onClick={() => onPick(i)}>
            {rest > 0 ? <b>{rest}</b> : on ? <b>{Math.ceil(sins.left(now))}</b> : <svg viewBox="0 0 24 24" aria-hidden><path d={SIGILS[i]} /></svg>}
            <span>{t(s.name)}{!touch && <kbd>{i + 1}</kbd>}</span>
          </button>
        )
      })}
    </div>
  )
}
/** how much of it is left, under whoever you are */
export function SinLeft({ sins }: { sins: Sins }) {
  const { t } = useLocale()
  const now = useClock()
  const [left, rest] = [sins.left(now), Math.ceil(sins.free - now)]
  const s = Math.min(HOLD, Math.ceil(left))
  return <small className={`sin-left ${s <= 10 ? 'soon' : ''}`} role="timer" aria-label={t({ en: `${s} seconds left`, zh: `还剩 ${s} 秒` })}><i style={{ '--k': Math.min(1, left / HOLD) } as React.CSSProperties} />{s}{rest > 0 && <em>{t({ en: `next in ${rest}`, zh: `再换 ${rest}` })}</em>}</small>
}
