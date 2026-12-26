import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { type HeroId, HEROES } from './game'
import type { Guest, GuestId } from './guests'
import { known } from './known'
import { PEOPLE } from './people'
import { Words } from './Words'
import './roster.css'

/** Everybody you can be, in one place: the ones who are always there, and the hidden ones you have already met. */
export function Roster({ hero, guest, touch, pic, onHero, onGuest, onClose }: { hero: HeroId; guest: Guest | null; touch: boolean; pic: (id: HeroId | GuestId) => string; onHero: (h: HeroId) => void; onGuest: (g: Guest | null) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [met] = useState(() => known().map((k) => k.guest))
  const [pics, setPics] = useState<Record<string, string>>({})
  // two portraits at a time, so that opening this never stutters
  useEffect(() => {
    const todo = [...met.map((g) => g.id), ...HEROES]
    let id = 0
    const more = () => {
      const some = todo.splice(0, 2)
      if (!some.length) return
      setPics((p) => ({ ...p, ...Object.fromEntries(some.map((s) => [s, pic(s)])) }))
      id = window.setTimeout(more, 16)
    }
    id = window.setTimeout(more, 0)
    return () => window.clearTimeout(id)
  }, [met, pic])
  const one = (id: HeroId | GuestId, name: string, color: string, on: boolean, go: () => void) => (
    <button key={id} className={on ? 'on' : ''} aria-pressed={on} style={{ '--c': color } as React.CSSProperties} onClick={() => (on ? onClose() : go())}>
      <i>{pics[id] && <img src={pics[id]} alt="" draggable={false} />}</i><b>{name}</b>
    </button>
  )
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about roster">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t({ en: 'Hidden', zh: '隐藏人物' })}</h2>
        {met.length > 0 && <div className="roster-all">{met.map((g) => one(g.id, t(g.name), '#ffd76a', guest?.id === g.id, () => onGuest(g)))}</div>}
        <Words onGuest={onGuest} />
        <h2>{t({ en: 'Everybody', zh: '所有人都能换' })}</h2>
        <div className="roster-all">{HEROES.map((h) => one(h, t(PEOPLE[h].name), PEOPLE[h].color, !guest && hero === h, () => onHero(h)))}</div>
        {!touch && <p className="roster-keys"><kbd>J</kbd>{t({ en: 'this page', zh: '打开这里' })}<kbd>K</kbd>{t({ en: 'straight to a word', zh: '直接输口令' })}</p>}
      </article>
    </div>
  )
}
/** only the line to type it on */
export function Say({ onGuest, onClose }: { onGuest: (g: Guest) => void; onClose: () => void }) {
  return <div className="say-it" onClick={(e) => e.target === e.currentTarget && onClose()}><Words now onGuest={onGuest} /></div>
}
