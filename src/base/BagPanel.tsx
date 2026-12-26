import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import { Bench } from './Bench'
import { type MatId, MATS } from './craft'
import { type Item, RANKS, SLOT, SLOTS, STAT, statOf, wear, worth } from './chess/cellar'
import { BOONS, SEED, type SeedId } from './farm'
import { FOOD_IDS, FOODS } from './fishing'
import type { AreaId } from './game'
import { BAG, type ItemId, ITEMS } from './items'
import type { Life } from './life'
import type { L } from '../i18n/types'
import { Pic, type PicKey } from './pics'
import { gearPic } from './play/gear'
import { loadBag, saveBag } from './play/bag'
import { type ToyId, TOYS } from './war/toys'
import './war/toypics'

type Fetch = { /** the two hands */ onHold: (id: ItemId) => void; onUse: (id: ItemId) => void; onEat: (id: SeedId) => void; onMake: (laid: MatId[]) => void; /** the barn, where crops are sold */ onBasket: () => void }
/** One panel for everything you own. Things that go anywhere, with the workbench beside them; and what only means something in one place, that place first. */
export default function BagPanel({ area, toy, cash = 0, life, open = false, onHold, onUse, onEat, onMake, onBasket, onClose }: Fetch & { area: AreaId; /** off the rack in the hall */ toy: ToyId | null; /** money, for as long as it lasts */ cash?: number; life: Life; /** you came for the workbench */ open?: boolean; onClose: () => void }) {
  const { t } = useLocale()
  const [local, setLocal] = useState(false)
  const [at, setAt] = useState<ItemId | null>(life.hands[0] ?? life.bag[0] ?? null)
  const it = at && life.bag.includes(at) ? ITEMS[at] : null
  const held = !!at && life.hands.includes(at)
  const bench = useRef<HTMLElement>(null)
  // on a phone the workbench is further down
  useEffect(() => { if (open) bench.current?.scrollIntoView({ block: 'nearest' }) }, [open])
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-bag">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <div className="bag-tabs" role="tablist">
          <button role="tab" aria-selected={!local} onClick={() => setLocal(false)}>{t({ en: 'Goes anywhere', zh: '通用背包' })} <small>{life.bag.length}/{life.sack ? '∞' : BAG}</small></button>
          <button role="tab" aria-selected={local} onClick={() => setLocal(true)}>{t({ en: 'For one place', zh: '场景专属' })}</button>
          <span className="bag-money"><Pic of="mat:shell" d={MATS.shell.d} />{life.shells.toLocaleString('en')}{cash > 0 && <b>$ {cash.toLocaleString('en')}</b>}</span>
        </div>
        {local ? <Places {...{ area, toy, life, onEat, onBasket }} /> : (
          <div className="bag-two">
            <section>
              <div className="bag-grid">
                {Array.from({ length: life.sack ? Math.max(BAG, life.bag.length + 5) : BAG }, (_, k) => {
                  const id = life.bag[k]
                  return id ? (
                    <button key={k} className={`${id === at ? 'on' : ''} ${life.hands.includes(id) ? 'held' : ''}`} aria-label={t(ITEMS[id].name)} aria-pressed={id === at} title={t(ITEMS[id].name)} style={{ '--c': ITEMS[id].color } as React.CSSProperties} onClick={() => setAt(id)} onDoubleClick={() => onHold(id)}>
                      <Pic of={`item:${id}`} d={ITEMS[id].d} />
                    </button>
                  ) : <i key={k} aria-hidden />
                })}
              </div>
              {it && at ? (
                <div className="bag-one" style={{ '--c': it.color } as React.CSSProperties}>
                  <Pic of={`item:${at}`} d={it.d} />
                  <div>
                    <b>{t(it.name)}</b>
                    <p>{t(it.say)}</p>
                    <div className="go">
                      <button onClick={() => onHold(at)}>{t(held ? { en: 'Put it away', zh: '放回背包' } : it.big ? { en: 'Lift it up', zh: '举起来' } : { en: 'Hold it', zh: '拿在手上' })}</button>
                      {held && <button onClick={() => onUse(at)}>{t(it.use)}</button>}
                    </div>
                  </div>
                </div>
              ) : <p className="bag-none">{t({ en: 'Empty. Some people come with something in their pockets: change clothes and see. Or make something at the bench.', zh: '空的。换身衣服，有些人身上自带东西；也可以用旁边的合成台自己做。' })}</p>}
              <p className="bag-hands">{t({ en: `Hands: ${life.hands.length} of 2. Big things take both.`, zh: `双手 ${life.hands.length} / 2，大件会占住两只手` })}</p>
            </section>
            <section ref={bench} className="bag-bench"><h3>{t({ en: 'Workbench', zh: '合成台' })}</h3><Bench life={life} onBuild={onMake} /></section>
          </div>
        )}
      </article>
    </div>
  )
}
type Room = { id: string; name: L; note: L; here: AreaId[]; cells: { id: string; pic?: PicKey; d?: string; c?: string; n?: number; name: L; say: L; go?: { name: L; f: () => void }[] }[]; none: L }
function Places({ area, toy, life, onEat, onBasket }: Pick<Fetch, 'onEat' | 'onBasket'> & { area: AreaId; toy: ToyId | null; life: Life }) {
  const { t } = useLocale()
  const [at, setAt] = useState<string | null>(null)
  const [gear, setGear] = useState(loadBag)
  const put = (i: Item) => { const b = structuredClone(gear); const same = b.bag.find((q) => q.n === i.n); if (same) { wear(b, same); saveBag(b); setGear(b) } }
  const what = (i: Item): Room['cells'][number] => {
    const on = gear.on[i.slot]?.n === i.n
    const [w, r] = [SLOT[i.slot].what[i.what], RANKS[i.rank]]
    const all = (k: 'zh' | 'en') => i.stats.map(([s]) => { const v = statOf(i, s); return `${STAT[s].name[k]} +${STAT[s].pct ? `${(v * 100).toFixed(1)}%` : Math.round(v)}` }).join(' · ')
    return { id: `gear-${i.n}`, pic: gearPic(i), d: SLOT[i.slot].d, c: r.c, name: { zh: `${r.name.zh}${w.zh}${i.up ? ` +${i.up}` : ''}${on ? '（穿着）' : ''}`, en: `${r.name.en} ${w.en.toLowerCase()}${i.up ? ` +${i.up}` : ''}${on ? ' (on)' : ''}` }, say: { zh: all('zh'), en: all('en') }, go: on ? [] : [{ name: { en: 'Put it on', zh: '穿上' }, f: () => put(i) }] }
  }
  const bins = Object.entries(life.farm.bins) as [SeedId, number][]
  const rooms: Room[] = [
    { id: 'farm', here: ['farm'], name: { en: 'Farm basket', zh: '农场果篮' }, note: { en: 'What you grew. Good to eat anywhere', zh: '自己种的，在哪儿都能吃' }, none: { en: 'Sow something on the island farm.', zh: '去小岛的农场种点东西，收了就在这里。' },
      cells: bins.filter(([, n]) => n > 0).map(([id, n]) => ({ id: `crop-${id}`, pic: `crop:${id}`, n, name: SEED[id].name, say: BOONS[SEED[id].boon].say, go: [{ name: { en: 'Eat one', zh: '吃一个' }, f: () => onEat(id) }, { name: { en: 'Sell at the barn', zh: '去仓库卖掉' }, f: onBasket }] })) },
    { id: 'pot', here: ['isle', 'quay', 'pets'], name: { en: 'For the pot', zh: '下锅的食材' }, note: { en: 'Camp fire on the sandbank, cauldron in partner land', zh: '小岛沙洲的营火、伙伴大陆的魔药锅可以煮' }, none: { en: 'Fish, bring in a crop, or shake the big tree.', zh: '去钓鱼、收菜，或者摇一摇大树。' },
      cells: FOOD_IDS.filter((f) => life.larder[f]).map((f) => ({ id: `food-${f}`, pic: `food:${f}`, n: life.larder[f], name: FOODS[f].name, say: { en: 'Four things to a pot. Any four.', zh: '四样一锅，随便哪四样。' } })) },
    { id: 'cellar', here: ['arena'], name: { en: 'Cellar gear', zh: '冰柜地窖的装备' }, note: { en: `Level ${gear.lv}, ${gear.coins} small change`, zh: `${gear.lv} 级，零钱 ${gear.coins}，去地窖里能强化` }, none: { en: 'The freezer in the great hall leads down. Bring back whatever drops.', zh: '竞技大厅的冰柜能下去，打到的装备都在这里。' },
      cells: [...SLOTS.flatMap((s) => (gear.on[s] ? [gear.on[s]!] : [])), ...[...gear.bag].sort((a, b) => worth(b) - worth(a))].map(what) },
    { id: 'hall', here: ['arena'], name: { en: 'Off the rack', zh: '大厅里捡的武器' }, note: { en: 'Stays in the great hall', zh: '只在竞技大厅里有效，带不走' }, none: { en: 'Two racks of them in the great hall. Take one, ring the bell.', zh: '去竞技大厅的架子上随便拿，敲钟就开打。' },
      cells: toy ? [{ id: 'toy', pic: `toy:${toy}`, d: 'M3 9h15l3-1.500V12h-8l-1.500 3H9l-1 4H4.500l1.500-7H3Z', c: TOYS[toy].color, name: TOYS[toy].name, say: TOYS[toy].say }] : [] },
  ].sort((a, b) => Number(b.here.includes(area as never)) - Number(a.here.includes(area as never))) as Room[]
  const all = rooms.flatMap((r) => r.cells)
  const one = all.find((c) => c.id === at) ?? all[0]
  return (
    <div className="bag-two places">
      <section>
        {rooms.map((r) => (
          <div key={r.id} className="bag-place">
            <h3>{t(r.name)}{r.here.includes(area) && <em>{t({ en: 'here', zh: '就在这里用' })}</em>}<small>{t(r.note)}</small></h3>
            {r.cells.length ? <div className="bag-grid">{r.cells.map((c) => <button key={c.id} className={c === one ? 'on' : ''} aria-label={t(c.name)} title={t(c.name)} style={{ '--c': c.c ?? '#cfe8f4' } as React.CSSProperties} onClick={() => setAt(c.id)}>{c.pic ? <Pic of={c.pic} d={c.d} /> : <svg viewBox="0 0 24 24" aria-hidden><path d={c.d} /></svg>}{c.n !== undefined && <b>{c.n}</b>}</button>)}</div> : <p className="bag-none">{t(r.none)}</p>}
          </div>
        ))}
      </section>
      {one && <section className="bag-side"><div className="bag-one" style={{ '--c': one.c ?? '#cfe8f4' } as React.CSSProperties}>
        {one.pic ? <Pic of={one.pic} d={one.d} /> : <svg className="pic" viewBox="0 0 24 24" aria-hidden><path d={one.d} /></svg>}
        <div><b>{t(one.name)}{one.n !== undefined && ` × ${one.n}`}</b><p>{t(one.say)}</p><div className="go">{one.go?.map((g) => <button key={g.name.en} onClick={g.f}>{t(g.name)}</button>)}</div></div>
      </div></section>}
    </div>
  )
}
