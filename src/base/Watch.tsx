import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useLocale } from '../i18n/context'
import { l } from './cast'
import { FORMS } from './forms'
import { CHANGES, type FormId } from './game'
import { HEADS, MARK } from './wrist'
import './watch.css'

const M = `M${MARK.map(([x, y]) => `${(x * 17).toFixed(1)} ${(-y * 17).toFixed(1)}`).join('L')}Z`
const N = CHANGES.length
/** Turn it, slap it. That is all it does, apart from going back to being a phone. */
export function Watch({ form, onChange, onPhone, onClose, onTick, onSlap }: { form: FormId | null; onChange: (f: FormId | null) => void; onPhone: () => void; onClose: () => void; onTick: () => void; onSlap: () => void }) {
  const { t } = useLocale()
  const [at, setAt] = useState(() => Math.max(0, CHANGES.findIndex((c) => c === form)))
  const [awake, setAwake] = useState(false)
  const [down, setDown] = useState(false)
  const face = useRef<HTMLDivElement>(null)
  const drag = useRef<{ a: number; at: number; moved: boolean } | null>(null)
  const id = CHANGES[((at % N) + N) % N]
  const now = FORMS[id]
  const turn = useCallback((d: number) => { setAt((v) => v + d); onTick() }, [onTick])
  const slap = useCallback(() => {
    if (down) return
    setDown(true)
    onSlap()
    window.setTimeout(() => onChange(id === form ? null : id), 340)
  }, [down, form, id, onChange, onSlap])
  useEffect(() => { const k = window.setTimeout(() => setAwake(true), 520); return () => window.clearTimeout(k) }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') turn(-1)
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') turn(1)
      else if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && !e.repeat) slap()
      else if (e.code === 'KeyP') onClose()
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [onClose, slap, turn])
  const angle = (e: PointerEvent) => { const r = face.current!.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) }
  const step = (Math.PI * 2) / N
  return (
    <div className="wrist-room" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`wrist ${awake ? 'awake' : ''} ${down ? 'down' : ''}`} style={{ '--form': now.hex } as CSSProperties} role="dialog" aria-label={t(l('变身手表', 'The watch'))}>
        <i className="wrist-band" aria-hidden /><i className="wrist-band low" aria-hidden />
        <div
          ref={face}
          className="wrist-body"
          onWheel={(e) => { if (Math.abs(e.deltaY) > 8 && performance.now() - last.t > 140) { last.t = performance.now(); turn(e.deltaY > 0 ? 1 : -1) } }}
          onPointerDown={(e) => { drag.current = { a: angle(e), at, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            let by = angle(e) - d.a
            by = Math.atan2(Math.sin(by), Math.cos(by))
            const n = Math.round(by / step)
            if (!n) return
            d.a += n * step
            d.moved = true
            turn(n)
          }}
          onPointerUp={() => { const d = drag.current; drag.current = null; if (d && !d.moved) slap() }}
          onPointerCancel={() => (drag.current = null)}
        >
          <svg viewBox="-60 -60 120 120" aria-hidden>
            <g className="wrist-ring" style={{ transform: `rotate(${(at * 360) / N}deg)` }}>
              {CHANGES.map((f, i) => { const a = ((-i * 360) / N - 90) * (Math.PI / 180); return <circle key={f} cx={Math.cos(a) * 51} cy={Math.sin(a) * 51} r={i === ((at % N) + N) % N ? 3.4 : 2} fill={FORMS[f].hex} /> })}
              {Array.from({ length: N * 4 }, (_, i) => <path key={i} d="M0-57.500V-55.500" stroke="#5fe6ff" strokeOpacity=".45" strokeWidth=".7" transform={`rotate(${(i * 360) / N / 4})`} />)}
            </g>
            <path d="M-4-46L0-41L4-46Z" fill="#e9fbff" />
            <circle r="38" className="wrist-glass" />
            <g className="wrist-mark"><path d={M} /></g>
            <g className="wrist-head" key={id}><path d={HEADS[id]} fillRule="evenodd" /></g>
          </svg>
        </div>
        <button className="wrist-turn" onClick={() => turn(-1)} aria-label={t(l('上一个', 'Previous'))}>‹</button>
        <button className="wrist-turn next" onClick={() => turn(1)} aria-label={t(l('下一个', 'Next'))}>›</button>
      </div>
      <p className="wrist-name" aria-live="polite"><b>{t(now.name)}</b><button onClick={slap}>{id === form ? t(l('变回自己', 'Change back')) : t(l('变身', 'Transform'))}</button></p>
      <button className="wrist-phone" onClick={onPhone}>{t(l('切回手机', 'Back to the phone'))}</button>
    </div>
  )
}
const last = { t: 0 }
