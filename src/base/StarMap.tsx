import { useMemo } from 'react'
import { useLocale } from '../i18n/context'
import { STARS } from './areas/rules'
import type { AreaId } from './game'
import { chart, frame } from './stars'

const SHOWN = STARS.filter((s) => !s.door)
const WORLDS = [
  { name: { en: 'Quiet worlds', zh: '和平世界' }, note: { en: 'Live there, look about, catch things', zh: '住下来，到处逛，抓虫挖宝' } },
  { name: { en: 'Worlds to play in', zh: '玩法世界' }, note: { en: 'Go in and there is a game on', zh: '进去就有得玩' } },
]
export function StarMap({ area, room, onGo, onClose }: { area: AreaId; /** the window */ room: [number, number]; onGo: (id: AreaId) => void; onClose: () => void }) {
  const { t } = useLocale()
  const { at, size } = useMemo(() => {
    const f = frame(...room)
    return { size: f, at: chart(SHOWN, f).map((p) => ({ x: (p.x / f.w) * 100, y: ((p.y - f.box.h / 2 + f.dot / 2) / f.h) * 100 })) }
  }, [room])
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`base-sky ${size.brief ? 'brief' : ''}`} style={{ width: size.w, height: size.h }}>
        <h2>{t({ en: 'Star map', zh: '星图' })}</h2>
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {SHOWN.map((s, i) => i > 0 && !s.play && <line key={s.id} x1={at[0].x} y1={at[0].y} x2={at[i].x} y2={at[i].y} className={s.go ? 'open' : ''} vectorEffect="non-scaling-stroke" />)}
        </svg>
        {size.halves.map((r, k) => <h3 key={k} className={k ? 'play' : ''} style={{ left: r.x, top: r.y - size.head, width: r.w }}>{t(WORLDS[k].name)}{!size.brief && <small>{t(WORLDS[k].note)}</small>}</h3>)}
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
