import { useEffect, useState } from 'react'
import { currentEggs, type Egg } from '../eggs'
import { useLocale } from '../i18n/context'

/** touch screens show the egg's name once per visit, not every time the dock comes back */
let greeted = false

/** Quiet corner entries: other places to go, plus the festival egg while there is one. */
export default function Dock({ onEgg }: { onEgg: (egg: Egg) => void }) {
  const { t } = useLocale()
  const [eggs] = useState(currentEggs)
  const [hello] = useState(() => !greeted)
  useEffect(() => {
    greeted = true
  }, [])
  return (
    <nav className="dock" aria-label={t({ en: 'More', zh: '更多' })} data-no-drag>
      <a className="dock-item" href="https://giggle-lab.mowtwo.com" target="_blank" rel="noreferrer" aria-label={t({ en: 'Giggle Lab', zh: 'Giggle Lab 小玩具' })}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 3h6M10 3v6L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 9V3" />
          <path d="M9 15.2v.1M15 15.2v.1M9.5 17.6q2.5 1.8 5 0" />
        </svg>
        <span className="dock-name">{t({ en: 'Giggle Lab', zh: 'Giggle Lab 小玩具' })}</span>
      </a>
      {eggs.map((egg) => (
        <button key={egg.id} className={`dock-item egg ${hello ? 'hello' : ''}`} onClick={() => onEgg(egg)} aria-label={t(egg.name)}>
          {egg.icon}
          <span className="dock-name">{t(egg.name)}</span>
        </button>
      ))}
    </nav>
  )
}
