import { useMemo } from 'react'
import { useLocale } from '../i18n/context'
import { STARS } from './areas/rules'
import type { AreaId } from './game'
import { frame, spread } from './stars'

const SHOWN = STARS.filter((s) => !s.door)
export function StarMap({ area, room, onGo, onClose }: { area: AreaId; /** the window */ room: [number, number]; onGo: (id: AreaId) => void; onClose: () => void }) {
  const { t } = useLocale()
  const { at, size } = useMemo(() => {
    const f = frame(...room)
    return { size: f, at: spread(SHOWN, f.w, f.h, f.box, f.edge).map((p) => ({ x: p.x, y: p.y - ((f.box.h / 2 - f.dot / 2) / f.h) * 100 })) }
  }, [room])
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`base-sky ${size.brief ? 'brief' : ''}`} style={{ width: size.w, height: size.h }}>
        <h2>{t({ en: 'Star map', zh: '星图' })}</h2>
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {SHOWN.map((s, i) => i > 0 && <line key={s.id} x1={at[0].x} y1={at[0].y} x2={at[i].x} y2={at[i].y} className={s.go ? 'open' : ''} vectorEffect="non-scaling-stroke" />)}
        </svg>
        {SHOWN.map((s, i) => (
          <button key={s.id} className={`base-star ${s.go === area ? 'here' : ''}`} disabled={!s.go} style={{ left: `${at[i].x}%`, top: `${at[i].y}%`, width: size.box.w - 6, margin: `${-size.dot / 2}px 0 0 ${3 - size.box.w / 2}px`, '--c': s.color, '--dot': `${size.dot}px` } as React.CSSProperties} onClick={() => s.go && onGo(s.go)}>
            <i />
            <b>{t(s.name)}</b>
            <small>{s.go === area ? t({ en: 'You are here', zh: '你在这里' }) : t(s.note)}</small>
          </button>
        ))}
      </div>
    </div>
  )
}
