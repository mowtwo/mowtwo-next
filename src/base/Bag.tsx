import { useState } from 'react'
import { useLocale } from '../i18n/context'
import { BAG, canMake, type ItemId, ITEMS, RECIPES } from './items'
import type { Life } from './life'

/** What is in the hands, always in sight; and the backpack, when it is open. */
export function Pocket({ life, touch, flies, up, mount, shape, onShape, onUse, onFly, onOpen, onPals, onRide }: { /** the partner here can carry you: are you up? */ mount: boolean | null; /** the next shape of this change, if it has one */ shape: string | null; onShape: () => void; onPals: () => void; onRide: () => void; life: Life; touch: boolean; flies: boolean; up: boolean; onUse: (id: ItemId) => void; onFly: () => void; onOpen: () => void }) {
  const { t } = useLocale()
  const tap = (f: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.blur(); f() }
  const key = (k: string) => !touch && <kbd>{k}</kbd>
  return (
    <div className="base-pocket">
      {flies && (
        <button className={up ? 'on' : ''} aria-label={t(up ? { en: 'Come down', zh: '落地' } : { en: 'Fly', zh: '飞起来' })} data-name={t(up ? { en: 'Come down', zh: '落地' } : { en: 'Fly', zh: '飞起来' })} style={{ '--c': '#8fe0ff' } as React.CSSProperties} onClick={tap(onFly)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d={up ? 'M12 4v14M6 12l6 6 6-6M5 21h14' : 'M12 20V6M6 12l6-6 6 6M5 3h14'} /></svg>
          {key('G')}
        </button>
      )}
      {life.hands.filter((i) => i !== 'copter').map((i, k) => (
        <button key={i} aria-label={t(ITEMS[i].use)} data-name={`${t(ITEMS[i].name)} · ${t(ITEMS[i].use)}`} style={{ '--c': ITEMS[i].color } as React.CSSProperties} onClick={tap(() => onUse(i))}>
          <svg viewBox="0 0 24 24" aria-hidden><path d={ITEMS[i].d} /></svg>
          {key(k ? 'T' : 'R')}
        </button>
      ))}
      {shape && (
        <button aria-label={t({ en: `Shift: ${shape}`, zh: `切换成${shape}` })} data-name={t({ en: `Shift: ${shape}`, zh: `切换成${shape}` })} style={{ '--c': '#ffd76a' } as React.CSSProperties} onClick={tap(onShape)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M5 9h12l-3.5-3.5M19 15H7l3.5 3.5" /></svg>
          {key('X')}
        </button>
      )}
      {mount !== null && (
        <button className={mount ? 'on' : ''} aria-label={t(mount ? { en: 'Get off', zh: '下来' } : { en: 'Ride', zh: '骑上去' })} data-name={t(mount ? { en: 'Get off', zh: '下来' } : { en: 'Ride', zh: '骑上去' })} style={{ '--c': '#9dffb8' } as React.CSSProperties} onClick={tap(onRide)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 19v-5l3-3h8l3-5 3 2-1 3-2 1v7M8 19v-4M14 19v-4M9 11c0-3 4-3 4 0" /></svg>
          {key('C')}
        </button>
      )}
      <button aria-label={t({ en: 'Partners', zh: '伙伴' })} data-name={t({ en: 'Partners', zh: '伙伴' })} onClick={tap(onPals)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 12.5c-3 0-5 2.2-5 4.5 0 3 3 2 5 2s5 1 5-2c0-2.3-2-4.5-5-4.5M5 10.5v1.5M9.3 6v2M14.7 6v2M19 10.5v1.5" /></svg>
        {key('N')}
      </button>
      <button aria-label={t({ en: 'Backpack', zh: '背包' })} data-name={t({ en: 'Backpack', zh: '背包' })} onClick={tap(onOpen)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M7 9a5 5 0 0 1 10 0v11H7zM9.5 5V4a2.5 2.5 0 0 1 5 0v1M7 14h10M10.5 14v2.5h3V14" /></svg>
        {key('B')}
      </button>
    </div>
  )
}
export function BagPanel({ life, onMake, onHold, onUse, onClose }: { life: Life; onMake: (id: ItemId) => void; onHold: (id: ItemId) => void; onUse: (id: ItemId) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [at, setAt] = useState<ItemId | null>(life.hands[0] ?? life.bag[0] ?? null)
  const it = at && ITEMS[at]
  const [bench, setBench] = useState(false)
  const held = !!at && life.hands.includes(at)
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-bag">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <h2>{t({ en: 'Backpack', zh: '背包' })} <small>{life.bag.length} / {BAG}</small></h2>
        <div className="bag-tabs" role="tablist">
          {[{ en: 'Things', zh: '东西' }, { en: 'Workbench', zh: '拼拼台' }].map((n, k) => <button key={k} role="tab" aria-selected={bench === !!k} onClick={() => setBench(!!k)}>{t(n)}</button>)}
        </div>
        {bench ? (
          <div className="bag-bench">
            <p>{t({ en: `You have ${life.shells} shells and ${life.ore} ore. Shells come from the island, ore from the little planet.`, zh: `现在有 ${life.shells} 个贝壳、${life.ore} 块矿石。贝壳在小岛上攒，矿石去小小拓荒星挖。` })}</p>
            {RECIPES.map((r) => (
              <div key={r.id} style={{ '--c': ITEMS[r.id].color } as React.CSSProperties}>
                <svg viewBox="0 0 24 24" aria-hidden><path d={ITEMS[r.id].d} /></svg>
                <span><b>{t(ITEMS[r.id].name)}</b><small>{t({ en: `${r.shells} shells`, zh: `贝壳 ${r.shells}` })}{r.ore > 0 && t({ en: ` · ${r.ore} ore`, zh: ` · 矿石 ${r.ore}` })}</small></span>
                <button disabled={!canMake(life, r)} onClick={() => { onMake(r.id); setAt(r.id) }}>{t(life.bag.includes(r.id) ? { en: 'Have it', zh: '已有' } : { en: 'Make', zh: '做一个' })}</button>
              </div>
            ))}
          </div>
        ) : <>
        <div className="bag-grid">
          {Array.from({ length: BAG }, (_, k) => {
            const id = life.bag[k]
            return id ? (
              <button key={k} className={`${id === at ? 'on' : ''} ${life.hands.includes(id) ? 'held' : ''}`} aria-label={t(ITEMS[id].name)} aria-pressed={id === at} style={{ '--c': ITEMS[id].color } as React.CSSProperties} onClick={() => setAt(id)}>
                <svg viewBox="0 0 24 24" aria-hidden><path d={ITEMS[id].d} /></svg>
              </button>
            ) : <i key={k} aria-hidden />
          })}
        </div>
        {it ? (
          <div className="bag-one">
            <b>{t(it.name)}</b>
            <p>{t(it.say)}</p>
            <div>
              <button onClick={() => onHold(at)}>{t(held ? { en: 'Put it away', zh: '放回背包' } : it.big ? { en: 'Lift it up', zh: '举起来' } : { en: 'Hold it', zh: '拿在手上' })}</button>
              {held && <button onClick={() => onUse(at)}>{t(it.use)}</button>}
            </div>
          </div>
        ) : <p className="bag-none">{t({ en: 'Empty. Some people come with something in their pockets: change clothes and see. And the pedlar on the island has plenty of pockets.', zh: '空的。有些人身上本来就带着东西，去更衣室换身衣服试试。小岛上还有个货郎，浑身都是口袋。' })}</p>}
        </>}
        <p className="bag-hands">{t({ en: `Hands: ${life.hands.length} of 2. Big things go over the head and take both.`, zh: `双手 ${life.hands.length} / 2。大件要举过头顶，会占住两只手。` })}</p>
      </article>
    </div>
  )
}
