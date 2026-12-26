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
const WHERE: Record<FormId, L> = {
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
    <button className="base-me" aria-label={t({ en: 'Who you are, and what you can turn into', zh: '角色和变身' })} style={{ '--c': form ? FORMS[form].hex : p.color } as React.CSSProperties} onClick={(e) => { e.currentTarget.blur(); onOpen() }}>
      <i className="face" ref={(e) => { holes.big = e }} aria-hidden>{!touch && <kbd>F</kbd>}</i>
      {form && <i className="face small" ref={(e) => { holes.small = e }} aria-hidden />}
      <span>
        <b>{t(form ? FORMS[form].name : p.name)}</b>
        <small>{form ? `${SHAPES[form].length > 1 ? `${t(shapeOf(form, modes).name)} · ` : ''}${t(p.name)}` : ''}</small>
      </span>
    </button>
  )
}

export function StatePanel({ hero, guest, form, forms, modes, onShape, onChange, onSwap, onClose }: { hero: HeroId; guest: Guest | null; form: FormId | null; forms: FormId[]; modes: Modes; onShape: (i: number) => void; onChange: (f: FormId | null) => void; onSwap: () => void; onClose: () => void }) {
  const { t } = useLocale()
  const mine = waysOf(hero, forms)
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-crew">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <h2>{t({ en: 'Right now', zh: '现在的状态' })}</h2>
        <div className="state-now"><span>{t({ en: 'Dressed as', zh: '衣服' })}</span><b>{t(guest ? guest.name : PEOPLE[hero].name)} <button className="state-swap" onClick={onSwap}>{t({ en: 'Be somebody else', zh: '换人' })}</button></b></div>
        <div className="state-now"><span>{t({ en: 'Change', zh: '变身' })}</span><b>{form ? t(FORMS[form].name) : t({ en: 'None', zh: '没有' })}</b></div>
        {form && SHAPES[form].length > 1 && (
          <>
            <h2>{t({ en: 'Shape (X)', zh: '形态（按 X 切换）' })}</h2>
            <div className="crew-all">{SHAPES[form].map((s, i) => { const on = i === (modes[form] ?? 0); return <button key={i} className={on ? 'on' : ''} disabled={on} style={{ '--c': s.hex ?? FORMS[form].hex } as React.CSSProperties} onClick={() => onShape(i)}>{t(s.name)}</button> })}</div>
          </>
        )}
        <h2>{t({ en: 'Changes', zh: '变身' })}</h2>
        <div className="crew-all">
          {form && <button style={{ '--c': '#ffffff' } as React.CSSProperties} onClick={() => onChange(null)}>{t({ en: 'Change back', zh: '解除变身' })}</button>}
          {mine.map((f) => (
            <button key={f} className={f === form ? 'on' : ''} disabled={f === form} style={{ '--c': FORMS[f].hex } as React.CSSProperties} onClick={() => onChange(f)}>{t(FORMS[f].name)}</button>
          ))}
        </div>
        {mine.length < CHANGES.length && (
          <>
            <h2>{t({ en: 'Still to find', zh: '还没学会' })}</h2>
            <ul>{CHANGES.filter((f) => !mine.includes(f)).map((f) => <li key={f}>{t(WHERE[f])}</li>)}</ul>
          </>
        )}
      </article>
    </div>
  )
}
