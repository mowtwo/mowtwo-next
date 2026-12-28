import { useEffect, useState } from 'react'
import { CLAN_IDS, CLANS, clanOf } from './clans'
import { useLocale } from '../i18n/context'
import { FORMS } from './forms'
import { CHANGES, type FormId, type HeroId, HEROES } from './game'
import type { Guest, GuestId } from './guests'
import { known } from './known'
import { PEOPLE } from './people'
import { SHAPES } from './shapes'
import { WHERE } from './Status'
import './roster.css'

/** Everybody you can be, in one place (a page of the phone), and never mixed up: the four peoples, with the hidden ones you have already met among their own, and then what you can change into. */
type Id = HeroId | GuestId | FormId
export function Everybody({ hero, guest, form, ways, pic, onHero, onGuest, onForm, onSay, onSame }: { hero: HeroId; form: FormId | null; /** the changes you know; none where nobody can change */ ways: FormId[]; onForm: (f: FormId) => void; guest: Guest | null; pic: (id: Id) => string; onHero: (h: HeroId) => void; onGuest: (g: Guest | null) => void; /** to the line where words are said */ onSay: () => void; /** you are that one already */ onSame: () => void }) {
  const { t } = useLocale()
  const [met] = useState(() => known().map((k) => k.guest))
  const [pics, setPics] = useState<Record<string, string>>({})
  // two portraits at a time, so that opening this never stutters
  useEffect(() => {
    const todo = [...HEROES, ...CHANGES.filter((f) => ways.includes(f)), ...met.map((g) => g.id)]
    let id = 0
    const more = () => {
      const some = todo.splice(0, 2)
      if (!some.length) return
      setPics((p) => ({ ...p, ...Object.fromEntries(some.map((s) => [s, pic(s)])) }))
      id = window.setTimeout(more, 16)
    }
    id = window.setTimeout(more, 0)
    return () => window.clearTimeout(id)
  }, [met, pic, ways])
  const one = (id: Id, name: string, color: string, on: boolean, go: () => void, more = 0, egg = false) => (
    <button key={id} data-id={id} className={on ? 'on' : ''} aria-pressed={on} style={{ '--c': color } as React.CSSProperties} onClick={() => (on ? onSame() : go())}>
      <i>{pics[id] && <img src={pics[id]} alt="" draggable={false} />}</i><b>{name}</b>{more > 1 && <small>{t({ en: `${more} shapes`, zh: `${more} 种形态` })}</small>}{egg && <small>{t({ en: 'Hidden', zh: '彩蛋' })}</small>}
    </button>
  )
  return (
    <div className="roster">
      <button className="roster-say" onClick={onSay}>{t({ en: 'Somebody else? Say the word', zh: '还想叫谁？输口令' })}</button>
      {CLAN_IDS.map((c) => (
        <section key={c} style={{ '--c': CLANS[c].color } as React.CSSProperties}>
          <h3>{t(CLANS[c].name)}<small>{t(CLANS[c].gift)}</small></h3><p>{t(CLANS[c].what)}</p>
          <div className="roster-all">
            {HEROES.filter((h) => clanOf(h) === c).map((h) => one(h, t(PEOPLE[h].name), PEOPLE[h].color, !guest && !form && hero === h, () => onHero(h)))}
            {met.filter((g) => clanOf(g.id) === c).map((g) => one(g.id, t(g.name), '#ffd76a', !form && guest?.id === g.id, () => onGuest(g), 0, true))}
          </div>
        </section>
      ))}
      {ways.length > 0 && <>
        <h3>{t({ en: 'Changes', zh: '变身' })}</h3>
        <div className="roster-all">
          {CHANGES.filter((f) => ways.includes(f)).map((f) => one(f, t(FORMS[f].name), FORMS[f].hex, form === f, () => onForm(f), SHAPES[f].length))}
          {CHANGES.filter((f) => !ways.includes(f)).map((f) => <button key={f} className="shut" disabled><i aria-hidden>?</i><b>{t(FORMS[f].name)}</b>{WHERE[f] && <small>{t(WHERE[f]!)}</small>}</button>)}
        </div>
      </>}
    </div>
  )
}
