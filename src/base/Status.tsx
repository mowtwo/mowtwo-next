import type { Guest } from './guests'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { holes } from './Faces'
import { FORMS } from './forms'
import { CHANGES, type FormId, type HeroId } from './game'
import { PEOPLE } from './people'
import { type Modes, shapeOf, SHAPES } from './shapes'

/** what you can turn into: what you have learnt, and what whoever you are was born with */
export const waysOf = (hero: HeroId, forms: FormId[]) => CHANGES.filter((f) => forms.includes(f) || PEOPLE[hero].form === f)
/** where to learn the others */
export const WHERE: Record<FormId, L> = {
  flame: { en: 'Partner land, or the kid with goggles', zh: '伙伴大陆，或者换成护目镜少年' },
  light: { en: 'Partner land', zh: '伙伴大陆' },
  beetle: { en: 'City of heroes, the belt', zh: '英雄之城的腰带' },
  giant: { en: 'City of heroes, the light', zh: '英雄之城的那道光' },
  sun: { en: 'Be the one in the white jacket', zh: '换成白夹克青年' },
  horn: { en: 'Be the patrol cadet', zh: '换成巡逻队员' },
  fairy: { en: 'Castle Slack, the queen', zh: '摸仙堡的女王' },
  gold: { en: 'Be the martial artist', zh: '换成武道家' },
  armor: { en: 'By phone: dial 2009', zh: '用手机拨 2009' },
  asura: { en: 'By phone: dial 369', zh: '用手机拨 369' },
  mask: { en: 'Be the one with orange hair, or dial 2001', zh: '换成橘子头死神，或用手机拨 2001' },
}

export function Status({ hero, guest, form, modes, touch, onOpen }: { hero: HeroId; guest: Guest | null; form: FormId | null; modes: Modes; touch: boolean; onOpen: () => void }) {
  const { t } = useLocale()
  const p = guest ? { ...PEOPLE[hero], name: guest.name } : PEOPLE[hero]
  return (
    <button className="base-me" aria-label={t({ en: 'Who you are. Be somebody else', zh: '选人' })} style={{ '--c': form ? FORMS[form].hex : p.color } as React.CSSProperties} onClick={(e) => { e.currentTarget.blur(); onOpen() }}>
      <i className="face" ref={(e) => { holes.big = e }} aria-hidden>{!touch && <kbd>F</kbd>}</i>
      {form && <i className="face small" ref={(e) => { holes.small = e }} aria-hidden />}
      <span>
        <b>{t(form ? FORMS[form].name : p.name)}</b>
        <small>{form ? `${SHAPES[form].length > 1 ? `${t(shapeOf(form, modes).name)} · ` : ''}${t(p.name)}` : ''}</small>
      </span>
    </button>
  )
}
