import { useEffect, useState } from 'react'
import { currentEggs, type Egg } from '../eggs'
import { useLocale } from '../i18n/context'
import { SKIN_NAMES, type SkinId } from '../robot/ids'
import { chooseSkin, nextSkin, useSkin } from '../robot/store'

/** touch screens show the egg's name once per visit, not every time the dock comes back */
let greeted = false

/** The blog is its own site and may have nothing in it yet: only link to it once its feed has an article. */
let feed: Promise<boolean> | undefined
const hasNotes = () =>
  (feed ??= fetch('/blog/rss.xml')
    .then(async (r) => r.ok && (await r.text()).includes('<item>'))
    .catch(() => false))

/** the mask in outline, with the top of whichever face comes next */
const TOPS: Record<SkinId, string> = {
  m2: 'M12 6.5V2.5M6.5 7 5 3.5M17.5 7 19 3.5',
  cat: 'M5.5 9 5 2.8 9.5 6.6M18.5 9 19 2.8 14.5 6.6',
  rabbit: 'M8 7 7 1.2Q9.6.2 10.5 6.5M13.5 6.5 14 2.5l5-.3 1 2.3-4.3 0.5-.2 2',
  tiger: 'M5.8 8.5A2.6 2.6 0 1 1 9.3 6.3M18.2 8.5A2.6 2.6 0 1 0 14.7 6.3',
}
function Face({ id }: { id: SkinId }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={TOPS[id]} />
      <path d="M5.5 9 9.5 6.6 12 9l2.5-2.4L18.5 9v6.5L12 21.5 5.5 15.5Z" />
      <path d="m8 12.3 2.4 1.2M16 12.3l-2.4 1.2" />
    </svg>
  )
}

/** Quiet corner entries: other places to go, plus the festival egg while there is one. */
export default function Dock({ onEgg, onBase }: { onEgg: (egg: Egg) => void; onBase: () => void }) {
  const { t, locale } = useLocale()
  const [eggs] = useState(currentEggs)
  const next = nextSkin(useSkin())
  const face = { en: `Turn into ${SKIN_NAMES[next].en}`, zh: `换脸：${SKIN_NAMES[next].zh}` }
  const [hello] = useState(() => !greeted)
  const [notes, setNotes] = useState(false)
  useEffect(() => {
    greeted = true
    let gone = false
    hasNotes().then((yes) => !gone && setNotes(yes))
    return () => {
      gone = true
    }
  }, [])
  return (
    <nav className="dock" aria-label={t({ en: 'More', zh: '更多' })} data-no-drag>
      {notes && (
        <a className="dock-item" href="/blog" aria-label={t({ en: 'Notes', zh: '博客' })}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 3h8.5L19 7.5V21H6ZM14 3v5h5M9 12h7M9 15h7M9 18h4" />
          </svg>
          <span className="dock-name">{t({ en: 'Notes', zh: '博客' })}</span>
        </a>
      )}
      <a
        className="dock-item"
        href={locale === 'zh' ? '/zh/secret-base' : '/secret-base'}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return
          e.preventDefault()
          onBase()
        }}
        aria-label={t({ en: 'Secret base: 3D in-jokes you can play', zh: '秘密基地：3D 玩梗小游戏' })}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 2.5c3 2.2 4.200 5.300 4.200 8.500L15 16.500H9L7.800 11c0-3.200 1.200-6.300 4.200-8.500Z" />
          <path d="M8 12.500 5 15.500v3.500l4-2.500M16 12.500l3 3v3.500l-4-2.500M12 18.500v3" />
          <circle cx="12" cy="9.200" r="1.700" />
        </svg>
        <span className="dock-name">{t({ en: 'Secret base', zh: '秘密基地' })}</span>
      </a>
      <a className="dock-item" href="https://giggle-lab.mowtwo.com" target="_blank" rel="noreferrer" aria-label={t({ en: 'Giggle Lab', zh: 'Giggle Lab 小玩具' })}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 3h6M10 3v6L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 9V3" />
          <path d="M9 15.2v.1M15 15.2v.1M9.5 17.6q2.5 1.8 5 0" />
        </svg>
        <span className="dock-name">{t({ en: 'Giggle Lab', zh: 'Giggle Lab 小玩具' })}</span>
      </a>
      <button className="dock-item" onClick={() => chooseSkin(next)} aria-label={t(face)}>
        <Face id={next} />
        <span className="dock-name">{t(face)}</span>
      </button>
      {eggs.map((egg) => (
        <button key={egg.id} className={`dock-item egg ${hello ? 'hello' : ''}`} onClick={() => onEgg(egg)} aria-label={t(egg.name)}>
          {egg.icon}
          <span className="dock-name">{t(egg.name)}</span>
        </button>
      ))}
    </nav>
  )
}
