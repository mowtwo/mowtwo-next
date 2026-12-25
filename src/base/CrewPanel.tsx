import { useState } from 'react'
import { useLocale } from '../i18n/context'
import { type HeroId, HEROES } from './game'
import { PEOPLE } from './people'

/** Who stands in the four pods: pick a pod, then a person. Somebody already in another pod changes places. */
export function CrewPanel({ crew, onCrew, onClose }: { crew: HeroId[]; onCrew: (c: HeroId[]) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [at, setAt] = useState(0)
  const put = (h: HeroId) => {
    const next = [...crew]
    const was = next.indexOf(h)
    if (was >= 0) next[was] = next[at]
    next[at] = h
    onCrew(next)
    setAt((at + 1) % 4)
  }
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-crew">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <h2>{t({ en: 'Who waits by the door', zh: '门口的四个人' })}</h2>
        <div className="crew-pods">
          {crew.map((h, i) => (
            <button key={i} className={i === at ? 'on' : ''} aria-pressed={i === at} style={{ '--c': PEOPLE[h].color } as React.CSSProperties} onClick={() => setAt(i)}>
              <small>{i + 1}</small>
              <b>{t(PEOPLE[h].name)}</b>
            </button>
          ))}
        </div>
        <p>{t({ en: 'Pick a pod above, then somebody below.', zh: '先点上面的位置，再点下面的人。' })}</p>
        <div className="crew-all">
          {HEROES.map((h) => (
            <button key={h} className={crew.includes(h) ? 'on' : ''} disabled={crew[at] === h} style={{ '--c': PEOPLE[h].color } as React.CSSProperties} onClick={() => put(h)}>
              {t(PEOPLE[h].name)}
            </button>
          ))}
        </div>
      </article>
    </div>
  )
}
