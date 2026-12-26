import { useEffect } from 'react'
import { useLocale } from '../i18n/context'
import { ACT_IDS, type ActId, ACTS } from './acts'
import { STARS } from './areas/rules'
import type { AreaId } from './game'
import './tools.css'

/** eight things to do with your body, in a ring */
export function Moves({ touch, onPick, onClose }: { touch: boolean; onPick: (id: ActId) => void; onClose: () => void }) {
  const { t } = useLocale()
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code)?.[1]; if (n) { e.preventDefault(); onPick(ACT_IDS[Number(n) - 1]) } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onPick])
  return (
    <div className="moves" role="dialog" aria-label={t({ en: 'Moves', zh: '动作' })} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {ACT_IDS.map((id, i) => {
        const a = (i / ACT_IDS.length) * Math.PI * 2 - Math.PI / 2
        return (
          <button key={id} style={{ '--x': Math.cos(a), '--y': Math.sin(a) } as React.CSSProperties} onClick={() => onPick(id)}>
            <svg viewBox="0 0 24 24" aria-hidden><path d={ACTS[id].d} /></svg>
            <span>{t(ACTS[id].name)}{!touch && <kbd>{i + 1}</kbd>}</span>
          </button>
        )
      })}
    </div>
  )
}
/** every place there is, including the ones the star map keeps quiet about */
export function Anywhere({ area, onGo, onClose }: { area: AreaId; onGo: (id: AreaId) => void; onClose: () => void }) {
  const { t } = useLocale()
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-crew anywhere">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t({ en: 'Anywhere at all', zh: '想去哪儿' })}</h2>
        <div className="crew-all">
          {[{ name: { en: 'Quiet worlds', zh: '和平世界' }, has: STARS.filter((s) => !s.door && !s.play) }, { name: { en: 'Worlds to play in', zh: '玩法世界' }, has: STARS.filter((s) => s.play) }, { name: { en: 'Behind a door somewhere', zh: '门后面的地方' }, has: STARS.filter((s) => s.door) }].map((g) => <section key={g.name.en}><h3>{t(g.name)}</h3><div>{g.has.map((s) => s.go && <button key={s.id} disabled={s.go === area} style={{ '--c': s.color } as React.CSSProperties} onClick={() => onGo(s.go!)}>{t(s.name)}{s.id === 'dorm4' && t({ en: ', fourth floor', zh: '四楼' })}</button>)}</div></section>)}
        </div>
      </article>
    </div>
  )
}
