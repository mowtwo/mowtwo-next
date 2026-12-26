import { useState } from 'react'
import { useLocale } from '../i18n/context'
import type { PetId } from './game'
import { type Carrier, PACK, palName, PALS } from './pals'
import './pals.css'

const ICON: Record<Carrier, string> = {
  ball: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M3.5 12H9M15 12h5.5M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  capsule: 'M8 8a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0ZM8 12h8M10.5 8.5v-1',
  card: 'M6.5 3.5h11v17h-11ZM9 6.5h6v7H9ZM9 17h6',
}
const WHERE = { isle: { en: 'the island', zh: '小岛' }, pets: { en: 'partner land', zh: '伙伴大陆' }, cards: { en: 'the card table (turn a monster over)', zh: '牌桌世界（翻开怪兽牌）' } }

/** six places, each with whoever rests there */
export function PalsPanel({ pals, pet, grown, fox, riding, onCall, onRide, onLeave, onClose }: { pals: PetId[]; pet: PetId | null; grown: PetId[]; fox: number; riding: boolean; onCall: (id: PetId | null) => void; onRide: (id: PetId) => void; onLeave: (id: PetId) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [at, setAt] = useState<PetId | null>(pet ?? pals[0] ?? null)
  const it = at && pals.includes(at) ? at : null
  const missing = (['isle', 'pets', 'cards'] as const).filter((w) => (Object.keys(PALS) as PetId[]).some((p) => PALS[p].from === w && !pals.includes(p)))
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-bag base-pals">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t({ en: 'Partners', zh: '伙伴背包' })} <small>{pals.length} / {PACK}</small></h2>
        <div className="pals-grid">
          {Array.from({ length: PACK }, (_, k) => {
            const id = pals[k]
            return id ? (
              <button key={id} className={id === it ? 'on' : ''} aria-pressed={id === it} style={{ '--c': PALS[id].color } as React.CSSProperties} onClick={() => setAt(id)}>
                <svg viewBox="0 0 24 24" aria-hidden><path d={ICON[PALS[id].in]} /></svg>
                <span>{t(palName(id, grown, fox))}</span>
                <small>{id === pet ? t({ en: 'with you', zh: '跟着你' }) : grown.includes(id) ? t({ en: 'grown', zh: '已进化' }) : ''}</small>
              </button>
            ) : <i key={k} aria-hidden />
          })}
        </div>
        {it ? (
          <div className="bag-one">
            <b>{t(palName(it, grown, fox))}</b>
            <p>{t(PALS[it].say)}{PALS[it].ride && !grown.includes(it) && t({ en: ' Once it has evolved, you can ride it.', zh: '进化以后可以骑。' })}{it === 'fox' && !grown.includes(it) && t({ en: ' What it becomes depends on the hour, the place, and who you are just then.', zh: '变成什么样，要看时间、地点，还有你当时是谁。' })}</p>
            <div className="go">
              <button onClick={() => onCall(it === pet ? null : it)}>{t(it === pet ? { en: 'Come back', zh: '收回来' } : PALS[it].in === 'card' ? { en: 'Summon', zh: '召唤' } : { en: 'Come out', zh: '放出来' })}</button>
              {PALS[it].ride && grown.includes(it) && <button onClick={() => onRide(it)}>{t(riding && it === pet ? { en: 'Get off', zh: '下来' } : { en: 'Ride', zh: '骑上去' })}</button>}
              <button onClick={() => onLeave(it)}>{t({ en: 'Send home', zh: '送它回家' })}</button>
            </div>
          </div>
        ) : <p className="bag-none">{t({ en: 'Nobody here yet. Walk up to one and ask it along.', zh: '还没有伙伴。走到它旁边，叫它一起走就行。' })}</p>}
        {missing.length > 0 && <p className="bag-hands">{t({ en: `More are waiting: ${missing.map((w) => WHERE[w].en).join(', ')}.`, zh: `还有伙伴在等你：${missing.map((w) => WHERE[w].zh).join('、')}。` })}</p>}
      </article>
    </div>
  )
}
