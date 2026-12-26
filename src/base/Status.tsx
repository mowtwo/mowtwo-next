import type { Guest } from './guests'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { holes } from './Faces'
import { FORMS } from './forms'
import { FAMOUS, type FormId, type HeroId } from './game'
import { PEOPLE } from './people'
import { type Modes, nextShape, shapeOf, SHAPES } from './shapes'

/** what you can turn into: the famous ones, whatever you have learnt, and what whoever you are was born with; the last one used comes last */
export const waysOf = (hero: HeroId, forms: FormId[]) => { const own = PEOPLE[hero].form; return [...new Set<FormId>([...FAMOUS.filter((f) => !forms.includes(f)), ...(own && !forms.includes(own) ? [own] : []), ...forms])] }
/** where to learn the others */
export const WHERE: Partial<Record<FormId, L>> = {
  flame: { en: 'Partner land, or the kid with goggles', zh: '伙伴大陆，或者换成护目镜少年' },
  light: { en: 'Partner land', zh: '伙伴大陆' },
  beetle: { en: 'City of heroes, the belt', zh: '英雄之城的腰带' },
  giant: { en: 'City of heroes, the light', zh: '英雄之城的那道光' },
  sun: { en: 'Be the one in the white jacket', zh: '换成白夹克青年' },
  horn: { en: 'Be the patrol cadet', zh: '换成巡逻队员' },
  fairy: { en: 'Castle Slack, the queen', zh: '摸仙堡的女王' },
  armor: { en: 'By phone: dial 2009', zh: '用手机拨 2009' },
  asura: { en: 'By phone: dial 369', zh: '用手机拨 369' },
}

/** Who you are, bottom left, and everything to do with changing: the portrait changes you and changes you back, the chip on its edge is the next shape. */
export function Status({ hero, guest, form, modes, touch, onChange, onShape }: { hero: HeroId; guest: Guest | null; form: FormId | null; modes: Modes; touch: boolean; onChange: () => void; onShape: () => void }) {
  const { t } = useLocale()
  const p = guest ? { ...PEOPLE[hero], name: guest.name } : PEOPLE[hero]
  const tap = (f: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.blur(); f() }
  const all = form ? SHAPES[form] : []
  const does = t(form ? { en: 'Change back', zh: '变回来' } : { en: 'Change', zh: '变身' })
  return (
    <div className="base-me" style={{ '--c': form ? shapeOf(form, modes).hex ?? FORMS[form].hex : p.color } as React.CSSProperties}>
      <button className="face-of" aria-label={does} data-name={does} onClick={tap(onChange)}>
        <i className="face" ref={(e) => { holes.big = e }} aria-hidden>{!touch && <kbd>F</kbd>}</i>
      </button>
      {form && <i className="face small" ref={(e) => { holes.small = e }} aria-hidden />}
      <span>
        <b>{t(form ? FORMS[form].name : p.name)}</b>
        {form && all.length > 1 ? (
          <button className="shape-of" aria-label={t({ en: `Next shape: ${shapeOf(form, nextShape(form, modes)).name.en}`, zh: `换形态：${shapeOf(form, nextShape(form, modes)).name.zh}` })} data-name={t({ en: `Next: ${shapeOf(form, nextShape(form, modes)).name.en}`, zh: `下一个：${shapeOf(form, nextShape(form, modes)).name.zh}` })} onClick={tap(onShape)}>
            {!touch && <kbd>X</kbd>}<em>{t(shapeOf(form, modes).name)}</em><u aria-hidden>{all.map((_, i) => <i key={i} className={i === (modes[form] ?? 0) ? 'on' : ''} />)}</u>
          </button>
        ) : <small>{form ? t(p.name) : ''}</small>}
      </span>
    </div>
  )
}
