import { type CSSProperties, useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { AGE, ageOf, along, type Boon, BOONS, cropOf, DOG, FEEDS, levelOf, MATES, nextDoor, nextPlot, ripeAt, SEED, type SeedId, SEEDS, type Shape, span, spent, worth, woesOf } from './farm'
import type { Life } from './life'
import './farm.css'

/** Seeds, barn, neighbours; and one bed looked at closely. */
const LEAF: Record<Shape, string> = {
  root: 'M12 11C9 9 7 6 7 3c3 1 5 4 5 8ZM12 11c3-2 5-5 5-8-3 1-5 4-5 8Z', leafy: 'M5 19c-3-5-1-11 3-13M19 19c3-5 1-11-3-13', blade: 'M12 15V2M12 15C9 11 8 7 7 3M12 15c3-4 4-8 5-12', grain: 'M12 22V9M12 18l-4-3M12 18l4-3', stalk: 'M8 21C5 17 4 12 5 8M16 21c3-4 4-9 3-13',
  bush: 'M12 8V4M12 6 8 4M12 6l4-2', melon: 'M12 8V5c0-2 2-3 4-2', climb: 'M12 6V3c2-2 5-1 6 1', flower: 'M12 22v-9M12 19c-3 0-5-2-5-4M12 19c3 0 5-2 5-4', shroom: 'M10 21v-8M14 21v-8M10 21h4', spear: 'M6 21h12', spiky: 'M12 9 8 3M12 9V2M12 9l4-6', tree: 'M12 8c0-3 1-4 3-5M12 6c2-1 5-1 6 1', palm: 'M12 7V3M10 4h4', cactus: 'M9 7 7 3M12 6V2M15 7l2-4',
}
const FRUIT: Record<Shape, string> = {
  root: 'M12 22c-5-3-6-7-4-10 2-2 6-2 8 0 2 3 1 7-4 10Z', leafy: 'M12 21c-5 0-7-4-7-8s3-8 7-8 7 4 7 8-2 8-7 8Z', blade: 'M12 22c-3 0-4-2-4-4s2-4 4-4 4 2 4 4-1 4-4 4Z', grain: 'M12 14c-3-2-3-8 0-12 3 4 3 10 0 12Z', stalk: 'M12 21c-4-3-4-13 0-18 4 5 4 15 0 18Z',
  bush: 'M12 21c-6 0-8-5-7-9 1-3 4-4 7-4s6 1 7 4c1 4-1 9-7 9Z', melon: 'M12 21c-6 0-9-3-9-7s3-6 9-6 9 2 9 6-3 7-9 7Z', climb: 'M8 8c3-3 7-2 9 1 2 4-1 12-5 12S5 13 8 8Z', flower: 'M12 3c2 0 2 2 2 3 2-1 4 0 4 2s-2 2-3 2c1 2 0 4-3 4s-4-2-3-4c-1 0-3 0-3-2s2-3 4-2c0-1 0-3 2-3Z', shroom: 'M3 13c0-6 4-9 9-9s9 3 9 9Z',
  spear: 'M12 2c4 5 6 12 5 18H7C6 14 8 7 12 2Z', spiky: 'M12 22c-4 0-6-3-6-7s2-6 6-6 6 2 6 6-2 7-6 7Z', tree: 'M12 21c-5 0-8-3-8-7s3-6 8-6 8 2 8 6-3 7-8 7Z', palm: 'M5 8c1 7 6 11 14 11 1-1 1-2 0-3-6-1-9-4-10-9-1-1-3-1-4 1Z', cactus: 'M12 22c-5 0-7-4-7-8s3-7 7-7 7 3 7 7-2 8-7 8Z',
}
export const Glyph = ({ id }: { id: SeedId }) => { const s = SEED[id]; return <svg viewBox="0 0 24 24" aria-hidden><path d={FRUIT[s.shape]} fill={s.fruit} fillOpacity=".85" stroke={s.fruit} /><path d={LEAF[s.shape]} fill="none" stroke={s.leaf} strokeWidth="1.8" /></svg> }
const BOON: Record<Boon, string> = { fast: '#ffd76a', leap: '#8fe0ff', big: '#ff9a7a', small: '#c79bff', luck: '#9dffb8' }
export type FarmTab = 'seeds' | 'bins' | 'mates'
export type FarmDo = { sow: (id: SeedId, all: boolean) => void; feed: (kind: 0 | 1) => void; tend: () => void; sell: (id: SeedId | null) => void; eat: (id: SeedId) => void; open: () => void; dog: () => void; visit: (m: number, i: number) => void; pick: (id: SeedId) => void }
export function FarmPanel({ life, first, plot, seed, lucky, here, act, onClose }: { life: Life; first: FarmTab; /** the bed this was opened from */ plot: number | null; seed: SeedId | null; lucky: boolean; /** not on the farm there is only the basket */ here: boolean; act: FarmDo; onClose: () => void }) {
  const { t } = useLocale()
  const [tab, setTab] = useState<FarmTab>(first)
  const [now, setNow] = useState(() => Date.now())
  const [mate, setMate] = useState(0)
  const [bin, setBin] = useState<SeedId | null>(null)
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id) }, [])
  const f = life.farm
  const level = levelOf(f.exp)
  const p = plot === null ? null : f.plots[plot]
  const at = SEED[seed ?? 'radish']
  const next = nextPlot(f.open)
  const free = f.plots.filter((q, i) => i < f.open && !q).length
  const bins = SEEDS.filter((s) => (f.bins[s.id] ?? 0) > 0)
  const total = bins.reduce((n, s) => n + worth(s.id, f.bins[s.id]!, lucky), 0)
  const held = bin && (f.bins[bin] ?? 0) > 0 ? SEED[bin] : bins[0]
  const color = (c: string) => ({ '--c': c }) as CSSProperties
  const boon = (b: Boon) => <span className="farm-boon" style={color(BOON[b])}>{t(BOONS[b].name)}</span>
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about farm">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t(here ? { en: 'The farm', zh: '全岛农场' } : { en: 'Basket', zh: '果篮' })} <small>{t({ en: `level ${level} · ${life.shells} M2 Coin`, zh: `${level} 级 · ${life.shells} M2 Coin` })}</small></h2>
        <i className="farm-exp" style={{ '--k': along(f.exp) } as CSSProperties} aria-hidden />
        {p ? (() => {
          const s = SEED[p.id]
          const dead = spent(p)
          const woes = woesOf(p, now)
          const ripe = now >= ripeAt(p)
          return (
            <section className="farm-one">
              <Glyph id={p.id} />
              <div>
                <b>{t(s.name)}</b>
                <p>{dead ? t({ en: 'Withered. Dig it out', zh: '已经枯了，铲掉再种新的' }) : <>{t(AGE[ageOf(p, now)])} · {t({ en: `round ${p.round} of ${s.seasons}`, zh: `第 ${p.round} / ${s.seasons} 季` })}<br />{ripe ? t({ en: `Ripe: ${cropOf(p, now, f.dog)}`, zh: `可以收 ${cropOf(p, now, f.dog)} 个` }) : t({ en: `Ripe in ${span(ripeAt(p) - now).en}`, zh: `还要 ${span(ripeAt(p) - now).zh}` })}{woes.length > 0 && t({ en: ` · ${woes.length} thing(s) wrong, less to pick`, zh: ` · 有 ${woes.length} 处没照料，会减产` })}</>}</p>
              </div>
              <div className="farm-go">
                {!dead && !ripe && FEEDS.map((x, k) => <button key={k} disabled={life.shells < x.price} onClick={() => act.feed(k as 0 | 1)}><b>{t(x.name)}</b><small>{t(x.say)} · {x.price}</small></button>)}
                {(dead || ripe || woes.length > 0) && <button onClick={act.tend}><b>{t(dead ? { en: 'Dig out', zh: '铲掉' } : ripe ? { en: 'Pick', zh: '收获' } : { en: 'See to it', zh: '照料' })}</b></button>}
              </div>
            </section>
          )
        })() : <>
          {here && <div className="bag-tabs" role="tablist">{([['seeds', { en: 'Seeds', zh: '种子' }], ['bins', { en: 'Barn', zh: '仓库' }], ['mates', { en: 'Neighbours', zh: '邻居' }]] as const).map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t(n)}</button>)}</div>}
          {tab === 'seeds' && here && <>
            <section className="farm-one">
              <Glyph id={at.id} />
              <div>
                <b>{t(at.name)}</b>
                <p>{t({ en: `${span(at.mins * 60_000).en} · ${at.seasons} round(s) · about ${at.yield} each · ${at.pays} apiece`, zh: `${span(at.mins * 60_000).zh}成熟 · 收 ${at.seasons} 季 · 每季约 ${at.yield} 个 · 单价 ${at.pays}` })}<br />{t({ en: 'Eaten: ', zh: '吃了：' })}{boon(at.boon)}{at.id === 'dragon' && boon('leap')}{(f.got[at.id] ?? 0) > 0 && t({ en: ` · picked ${f.got[at.id]}`, zh: ` · 收过 ${f.got[at.id]} 个` })}</p>
              </div>
              <div className="farm-go">
                <button disabled={level < at.level || life.shells < at.price || !free} onClick={() => act.sow(at.id, false)}><b>{t(plot === null ? { en: 'Sow one', zh: '种一块' } : { en: 'Sow here', zh: '种在这里' })}</b><small>{t({ en: `${at.price} M2 Coin`, zh: `${at.price} M2 Coin` })}</small></button>
                <button disabled={level < at.level || life.shells < at.price || !free} onClick={() => act.sow(at.id, true)}><b>{t({ en: 'Fill every bed', zh: '种满空地' })}</b><small>{t({ en: `${free} free`, zh: `空 ${free} 块` })}</small></button>
              </div>
            </section>
            <div className="farm-grid">
              {[...SEEDS].sort((a, b) => a.level - b.level).map((s) => <button key={s.id} className={`${s.id === at.id ? 'on' : ''} ${s.level > level ? 'no' : ''}`} style={color(BOON[s.boon])} onClick={() => act.pick(s.id)}><Glyph id={s.id} /><b>{t(s.name)}</b><small>{s.level > level ? t({ en: `level ${s.level}`, zh: `${s.level} 级` }) : t({ en: `${s.price} M2 Coin`, zh: `${s.price} M2 Coin` })}</small></button>)}
            </div>
          </>}
          {tab === 'bins' && <>
            {held ? (
              <section className="farm-one">
                <Glyph id={held.id} />
                <div><b>{t(held.name)} × {f.bins[held.id]}</b><p>{boon(held.boon)}{held.id === 'dragon' && boon('leap')} {t(BOONS[held.boon].say)}</p></div>
                <div className="farm-go">
                  <button onClick={() => act.eat(held.id)}><b>{t({ en: 'Eat one', zh: '吃一个' })}</b><small>{BOONS[held.boon].sec} {t({ en: 's', zh: '秒' })}</small></button>
                  <button onClick={() => act.sell(held.id)}><b>{t({ en: 'Sell these', zh: '全卖掉' })}</b><small>+{worth(held.id, f.bins[held.id]!, lucky)}</small></button>
                </div>
              </section>
            ) : <p>{t({ en: 'Nothing in here yet. Sow something on the island farm.', zh: '还是空的。去小岛的农场种点东西吧。' })}</p>}
            <div className="farm-grid">{bins.map((s) => <button key={s.id} className={s.id === held?.id ? 'on' : ''} style={color(BOON[s.boon])} onClick={() => setBin(s.id)}><Glyph id={s.id} /><b>{t(s.name)}</b><small>× {f.bins[s.id]}</small></button>)}</div>
            {bins.length > 1 && <button className="farm-wide" onClick={() => act.sell(null)}>{t({ en: `Sell the lot: +${total} M2 Coin`, zh: `整仓卖掉：+${total} M2 Coin` })}</button>}
            {here && next && <button className="farm-wide" disabled={level < next.level || life.shells < next.price} onClick={act.open}>{t({ en: `Clear a new bed (${f.open}/18): ${next.price} M2 Coin, level ${next.level}`, zh: `开一块新地（${f.open}/18）：${next.price} M2 Coin，要 ${next.level} 级` })}</button>}
            {here && <button className="farm-wide" disabled={f.dog > now || life.shells < DOG.price} onClick={act.dog}>{f.dog > now ? t({ en: `The dog is on duty: ${span(f.dog - now).en}`, zh: `看门狗值班中，还有 ${span(f.dog - now).zh}` }) : t({ en: `${DOG.name.en}: ${DOG.price} M2 Coin. Nobody steals`, zh: `${DOG.name.zh}：${DOG.price} M2 Coin，没人敢来偷菜` })}</button>}
          </>}
          {tab === 'mates' && here && <>
            <div className="farm-mates">{MATES.map((m, k) => <button key={m.id} className={k === mate ? 'on' : ''} onClick={() => setMate(k)}>{t(m.name)}</button>)}</div>
            <p>{t({ en: `“${MATES[mate].say.en}”`, zh: `「${MATES[mate].say.zh}」` })}</p>
            <div className="farm-grid">
              {nextDoor(f, mate, now).map((b, i) => <button key={i} disabled={b.done} style={color(b.ripe ? '#ffd76a' : '#9dffb8')} onClick={() => act.visit(mate, i)}><Glyph id={b.id} /><b>{t(SEED[b.id].name)}</b><small>{b.done ? t({ en: 'done', zh: '来过了' }) : b.ripe ? t({ en: 'ripe: take some', zh: '熟了，偷一点' }) : t(b.woe === 'weed' ? { en: 'weed it', zh: '帮忙除草' } : b.woe === 'bug' ? { en: 'bugs: help', zh: '帮忙捉虫' } : { en: 'water it', zh: '帮忙浇水' })}</small></button>)}
            </div>
            <p className="farm-note">{t({ en: 'New things grow here every half hour. They come over to yours too, unless there is a dog.', zh: '每半小时换一批菜。你的菜熟了放太久，他们也会来偷，养狗就没事。' })}</p>
          </>}
        </>}
      </article>
    </div>
  )
}
