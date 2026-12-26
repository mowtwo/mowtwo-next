import { useEffect, useMemo, useState } from 'react'
import { useLocale } from '../i18n/context'
import { SKIN_IDS, SKIN_NAMES, type SkinId } from '../robot/ids'
import { chooseSkin, useSkin } from '../robot/store'
import { BODIES, BODY_NAMES, type BodyId, COAT, type CoatId, COATS, type Mate } from './mate'
import './roster.css'

/** The page of the phone where you look after your helper: its face, its body, its paint. */
export type MatePic = (face: SkinId, body: BodyId, coat: CoatId) => string
export function MatePage({ mate, now, tied, pic, onMate }: { mate: Mate; /** what it wears at the moment */ now: { body: BodyId; coat: CoatId }; tied: boolean; pic: MatePic; onMate: (m: Mate) => void }) {
  const { t } = useLocale()
  const face = useSkin()
  const { body, coat } = now
  const list = useMemo(() => [
    ...SKIN_IDS.map((f) => ({ key: `f-${f}`, of: [f, body, coat] as const })),
    ...(tied ? [] : [...BODIES.map((b) => ({ key: `b-${b}`, of: [face, b, coat] as const })), ...COATS.map((c) => ({ key: `c-${c}`, of: [face, body, c] as const }))]),
  ], [face, body, coat, tied])
  const [pics, setPics] = useState<Record<string, string>>({})
  useEffect(() => {
    const todo = [...list]
    let id = 0
    const more = () => { const x = todo.shift(); if (!x) return; setPics((p) => ({ ...p, [x.key]: pic(...x.of) })); id = window.setTimeout(more, 16) }
    id = window.setTimeout(more, 0)
    return () => window.clearTimeout(id)
  }, [list, pic])
  const one = (key: string, name: string, color: string, on: boolean, go: () => void) => (
    <button key={key} data-mate={key} className={on ? 'on' : ''} aria-pressed={on} style={{ '--c': color } as React.CSSProperties} onClick={go}>
      <i>{pics[key] && <img src={pics[key]} alt="" draggable={false} />}</i><b>{name}</b>
    </button>
  )
  return (
    <div className="roster">
      <h3>{t({ en: 'Face (the same all over the site)', zh: '模样（整个网站一起换）' })}</h3>
      <div className="roster-all">{SKIN_IDS.map((f) => one(`f-${f}`, f === 'm2' ? 'M2' : t(SKIN_NAMES[f]), '#7fd0ff', face === f, () => chooseSkin(f)))}</div>
      {tied ? <p className="phone-none">{t({ en: 'This one came with its own helper, body and paint. Be somebody else to change those.', zh: '这个人物的助手是配好的，身体和皮肤不能换。换成别的人物就能自己搭配。' })}</p> : <>
        <h3>{t({ en: 'Body', zh: '身体' })}</h3>
        <div className="roster-all">{BODIES.map((b) => one(`b-${b}`, t(BODY_NAMES[b]), '#ffd76a', body === b, () => onMate({ ...mate, body: b })))}</div>
        <h3>{t({ en: 'Paint', zh: '皮肤' })}</h3>
        <div className="roster-all">{COATS.map((c) => one(`c-${c}`, t(COAT[c].name), COAT[c].paint?.accent ?? '#9fb4cc', coat === c, () => onMate({ ...mate, coat: c })))}</div>
      </>}
    </div>
  )
}
