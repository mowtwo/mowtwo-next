import { useState } from 'react'
import { useLocale } from '../i18n/context'
import { DISHES, type DishId, type Food, FOOD_IDS, FOODS, POT } from './fishing'
import type { Life } from './life'
import './kitchen.css'

/** The pot on the fire: four things in, one dish out, and no recipe to go by. */
export function Kitchen({ life, onCook, onClose }: { life: Life; onCook: (pot: Food[]) => DishId; onClose: () => void }) {
  const { t } = useLocale()
  const [pot, setPot] = useState<Food[]>([])
  const [made, setMade] = useState<DishId | null>(null)
  const left = (f: Food) => (life.larder[f] ?? 0) - pot.filter((x) => x === f).length
  const have = FOOD_IDS.filter((f) => (life.larder[f] ?? 0) > 0)
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about pot">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t({ en: 'The pot', zh: '乱炖锅' })}</h2>
        <p aria-live="polite">{made ? <><b>{t(DISHES[made].name)}</b>{t(DISHES[made].say)}</> : t({ en: 'Any four things. Nobody wrote the recipes down.', zh: '随便放四样进去。菜谱？没人写过。' })}</p>
        <div className="pot-in">
          {Array.from({ length: POT }, (_, i) => pot[i]
            ? <button key={i} style={{ '--c': FOODS[pot[i]].color } as React.CSSProperties} aria-label={t({ en: `Take out: ${FOODS[pot[i]].name.en}`, zh: `拿出来：${FOODS[pot[i]].name.zh}` })} onClick={() => setPot(pot.filter((_, k) => k !== i))}>{t(FOODS[pot[i]].name)}</button>
            : <i key={i} aria-hidden />)}
        </div>
        <button className="pot-go" disabled={pot.length < POT} onClick={() => { setMade(onCook(pot)); setPot([]) }}>{t({ en: 'Cook it', zh: '开煮' })}</button>
        {have.length ? (
          <div className="pot-have">
            {have.map((f) => <button key={f} disabled={left(f) < 1 || pot.length >= POT} style={{ '--c': FOODS[f].color } as React.CSSProperties} onClick={() => { setMade(null); setPot([...pot, f]) }}>{t(FOODS[f].name)}<small>{left(f)}</small></button>)}
          </div>
        ) : <p>{t({ en: 'The larder is empty. Fish, bring in a crop, or shake the big tree.', zh: '什么食材都没有。去钓鱼、收菜，或者摇一摇大树。' })}</p>}
      </article>
    </div>
  )
}
