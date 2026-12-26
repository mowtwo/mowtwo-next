import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { type HeroId, HEROES } from './game'
import type { Guest, GuestId } from './guests'
import { known } from './known'
import { PEOPLE } from './people'
import './roster.css'

/** Everybody you can be, in one place (a page of the phone): the ones who are always there, and the hidden ones you have already met. */
export function Everybody({ hero, guest, pic, onHero, onGuest, onSay, onSame }: { hero: HeroId; guest: Guest | null; pic: (id: HeroId | GuestId) => string; onHero: (h: HeroId) => void; onGuest: (g: Guest | null) => void; /** to the line where words are said */ onSay: () => void; /** you are that one already */ onSame: () => void }) {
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
    <button key={id} data-id={id} className={on ? 'on' : ''} aria-pressed={on} style={{ '--c': color } as React.CSSProperties} onClick={() => (on ? onSame() : go())}>
      <i>{pics[id] && <img src={pics[id]} alt="" draggable={false} />}</i><b>{name}</b>
    </button>
  )
  return (
    <div className="roster">
      <button className="roster-say" onClick={onSay}>{t({ en: 'Somebody else? Say the word', zh: '还想叫谁？输口令' })}</button>
      {met.length > 0 && <><h3>{t({ en: 'Hidden', zh: '隐藏人物' })}</h3><div className="roster-all">{met.map((g) => one(g.id, t(g.name), '#ffd76a', guest?.id === g.id, () => onGuest(g)))}</div><h3>{t({ en: 'Everybody', zh: '所有人都能换' })}</h3></>}
      <div className="roster-all">{HEROES.map((h) => one(h, t(PEOPLE[h].name), PEOPLE[h].color, !guest && hero === h, () => onHero(h)))}</div>
    </div>
  )
}
