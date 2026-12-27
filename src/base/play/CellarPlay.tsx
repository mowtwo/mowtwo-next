import { tally } from '../stats'
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import { better, BOSSES, Cellar, improve, type Item, needFor, priceOf, QUIRKS, RANKS, ROOM, sell, SLOT, SLOTS, type Stat, STAT, statOf, total, UP, upCost, wear, worth } from '../chess/cellar'
import { nearTo, type Skill } from '../chess/melee'
import { cast } from '../chess/troop'
import { loadBag, saveBag } from './bag'
import { type Bit, LOOKS, Scene } from './Melee3d'
import { Frame, firstTime, l, type Panel, plot, pointAt, type Seat, Sign, Skills, Small, Thumb, useBeat, useWalk, useWord } from './Skirmish'

const HELP = [
  l('一层一层往下走，打怪、捡东西、穿上、再往下', 'Go down floor by floor: fight, pick things up, put them on, go deeper'), l('WASD 走路，靠近就自动打；Q、E、R 是技能，往鼠标那边放；F 喝冰可乐回血', 'WASD to walk; you hit whoever is near. Q, E, R are skills, towards the mouse. F drinks a cola'),
  l('颜色越往后越好：灰、绿、蓝、紫、橙。橙色的有特殊本事', 'Grey, green, blue, violet, orange: better and better. Orange ones can do something special'), l('B 打开背包：换装、卖掉、花零钱强化', 'B opens the bag: change, sell, or spend change to improve'), l('每五层有一个大家伙，打赢才能继续下去', 'Every fifth floor somebody large has the key'), l('倒下只丢一成零钱，装备都在，下次从最近的检查层开始', 'Falling costs a tenth of your change. You keep everything else, and start again from the last landing'),
]
const show = (s: Stat, v: number) => (STAT[s].pct ? `${Math.round(v * 1000) / 10}%` : String(Math.round(v)))
const called = (i: Item): L => { const w = SLOT[i.slot].what[i.what]; const r = RANKS[i.rank].name; return l(`${r.zh}${w.zh}${i.up ? ` +${i.up}` : ''}`, `${r.en} ${w.en.toLowerCase()}${i.up ? ` +${i.up}` : ''}`) }
export default function CellarPlay({ self, friends, touch, face, ding, onRoll, onClose, onWin }: Seat) {
  const { t } = useLocale()
  const [bag] = useState(loadBag); const troop = useMemo(() => { const all = cast(friends); return all.find((q) => q.id === self) ?? all[0] }, [friends, self])
  const landing = Math.max(1, Math.floor((bag.deep - 1) / 5) * 5 + 1)
  const start = useCallback((at: number) => new Cellar(Math.floor(Math.random() * 1e9), troop, bag, at), [troop, bag])
  const [g, setG] = useState(() => start(landing)); const [scene, setScene] = useState(() => new Scene())
  const [panel, setPanel] = useState<Panel>(() => firstTime('m2.cellar.seen')); const [open, setOpen] = useState(false); const [pick, setPick] = useState<Item | null>(null); const [found, setFound] = useState<Item | null>(null); const [floor, setFloor] = useState(g.floor); const [, redo] = useState(0)
  const [news, say] = useWord(); const air = useRef<HTMLDivElement>(null); const stop = !!panel || open || g.out; const way = useWalk(!stop)
  useBeat()
  useEffect(() => { onRoll(true); return () => { onRoll(false); saveBag(bag) } }, [onRoll, bag])
  useEffect(() => {
    scene.ding = ding; g.shout = (w, tone) => { say(w, tone); ding(tone === 'bad' ? 'miss' : 'gold') }
    g.got = (i, n) => { if (i) { ding(i.rank > 2 ? 'win' : 'pick'); setFound(i) } else if (n) ding('coin'); else ding('pop') }
  }, [scene, g, ding, say])
  useEffect(() => { if (!found) return; const id = window.setTimeout(() => setFound(null), 3200); return () => window.clearTimeout(id) }, [found])
  if (import.meta.env.DEV) (window as unknown as { m2melee: unknown }).m2melee = { g, scene }
  const kept = useRef(0); const beaten = useRef(0)
  const tick = (dt: number) => {
    scene.me = g.me
    if (!stop) { g.me.by = { x: way.current.x, z: way.current.z }; g.step(dt); if (g.out) { ding('doh'); tally('cellar', false); saveBag(bag); redo((n) => n + 1) } }
    scene.take(g.m.news)
    if ((kept.current += dt) > 6) { kept.current = 0; saveBag(bag) }
    if (g.boss?.dead && beaten.current !== g.floor) { beaten.current = g.floor; tally('cellar', true); onWin() }
    if (floor !== g.floor) setFloor(g.floor)
    scene.eye.want = { x: g.me.x, z: g.me.z, far: 13.5 }
    const lit = (x: number, z: number) => Math.abs(x - g.me.x) < 16 && Math.abs(z - g.me.z) < 12
    scene.bits = [{ x: g.stairs.x, z: g.stairs.z, kind: g.stairs.open ? 'stairs' : 'shut' }, ...g.chests.map((c): Bit => ({ x: c.x, z: c.z, kind: c.open ? 'open' : 'chest' })), ...g.drops.map((d): Bit => ({ x: d.x, z: d.z, kind: d.item ? 'item' : d.cola ? 'cola' : 'coin', c: d.item ? RANKS[d.item.rank].c : undefined }))].filter((b) => lit(b.x, b.z)) as Bit[]
  }
  const doCast = useCallback((k: Skill) => { const q = pointAt(scene, g.me, g.m.units, touch); if (!g.cast(k, q.x, q.z)) ding('miss') }, [scene, g, touch, ding])
  const drink = useCallback(() => { if (g.drink()) ding('pop'); else { ding('miss'); say(bag.cola ? l('血是满的', 'You are fine already') : l('可乐喝完了', 'No cola left'), 'bad') } }, [g, bag, ding, say])
  const near = !g.out && nearTo(g.me, g.stairs) < 1.8
  const down = useCallback(() => { if (g.down()) { ding('launch'); saveBag(bag); scene.eye.jump = true; scene.rings = []; const b = g.boss; say(b && 'food' in b.skin ? l(`第 ${g.floor} 层：${BOSSES[b.skin.food]?.zh ?? '大家伙'}`, `Floor ${g.floor}: ${BOSSES[b.skin.food]?.en ?? 'somebody large'}`) : l(`第 ${g.floor} 层`, `Floor ${g.floor}`)) } else if (!g.stairs.open) { ding('miss'); say(l('先打赢这一层的大家伙', 'Beat whoever is large here first'), 'bad') } }, [g, bag, scene, ding, say])
  const put = useCallback((i: Item) => { wear(bag, i); g.dress(); ding('swing'); setPick(null); setFound(null); saveBag(bag) }, [bag, g, ding])
  const drop = useCallback((i: Item) => { sell(bag, i); ding('coin'); setPick(null) }, [bag, ding])
  const best = () => { let n = 0; for (const i of [...bag.bag]) if (bag.bag.includes(i) && better(bag, i)) { wear(bag, i); n++ } g.dress(); ding(n ? 'gold' : 'miss'); setPick(null); saveBag(bag) }
  const clear = () => { const go = bag.bag.filter((i) => i.rank < 3 && !better(bag, i)); for (const i of go) sell(bag, i); ding(go.length ? 'coin' : 'miss'); setPick(null); saveBag(bag) }
  const more = (i: Item) => { if (improve(bag, i)) { g.dress(); ding('gold'); redo((n) => n + 1) } else { ding('miss'); say(i.up >= UP ? l('已经到顶了', 'It cannot get better') : l('零钱不够', 'Not enough change'), 'bad') } }
  const again = (at: number) => { setScene(new Scene()); setG(start(at)); setOpen(false) }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const mine = () => { e.preventDefault(); e.stopPropagation() }
      if (e.code === 'Escape') { mine(); if (g.out) return onClose(); if (open) return setOpen(false); return setPanel((p) => (p ? null : 'quit')) }
      if (e.repeat || panel || g.out) return
      if (e.code === 'KeyB' || e.code === 'Tab') { mine(); return setOpen((o) => !o) }
      if (open) return
      const k = { KeyQ: 'q', KeyE: 'e', KeyR: 'r' }[e.code] as Skill | undefined
      if (e.code === 'KeyE' && near && g.stairs.open) { mine(); return down() }
      if (k) { mine(); return doCast(k) }
      if (e.code === 'KeyF') { mine(); return drink() }
      if (e.code === 'KeyG' && found && bag.bag.includes(found)) { mine(); put(found) }
    }
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true)
  }, [g, bag, panel, open, near, found, doCast, drink, down, put, onClose])
  const heroes = useMemo(() => [{ key: 'me', t: troop, unit: () => g.me }], [troop, g])
  const card = (i: Item) => { const on = bag.on[i.slot]; const mine = on === i; return (
    <aside className="mm-card" style={{ '--c': RANKS[i.rank].c } as CSSProperties}><b>{t(called(i))}</b><small>{t(l(`${SLOT[i.slot].name.zh} · ${i.lv} 级 · ${worth(i)} 分`, `${SLOT[i.slot].name.en} · level ${i.lv} · ${worth(i)} points`))}{!mine && on && <em className={worth(i) > worth(on) ? 'up' : 'dn'}>{worth(i) > worth(on) ? '▲' : '▼'}{Math.abs(worth(i) - worth(on))}</em>}</small><ul>{i.stats.map(([s]) => <li key={s}>{t(STAT[s].name)}<span>+{show(s, statOf(i, s))}</span></li>)}{i.quirk && <li className="q">{t(QUIRKS[i.quirk].name)}</li>}</ul>
      <div>{!mine && <button className="main" onClick={() => put(i)}>{t(l('穿上', 'Wear'))}</button>}<button onClick={() => more(i)} disabled={i.up >= UP || bag.coins < upCost(i)}>{t(l(`强化 ${upCost(i)}`, `Improve ${upCost(i)}`))}</button>{!mine && <button onClick={() => drop(i)}>{t(l(`卖 +${priceOf(i)}`, `Sell +${priceOf(i)}`))}</button>}</div></aside>
  ) }
  const cell = (i: Item | undefined, s: (typeof SLOTS)[number], key: string) => <button key={key} className={`mm-cell ${i ? 'full' : ''} ${pick === i && i ? 'on' : ''}`} style={{ '--c': i ? RANKS[i.rank].c : '#5a7080' } as CSSProperties} title={t(i ? called(i) : SLOT[s].name)} aria-label={t(i ? called(i) : SLOT[s].name)} onClick={() => { setPick(i ?? null); ding('pick') }}><Sign d={SLOT[s].d} />{i && <small>{worth(i)}</small>}{i && bag.on[s] !== i && better(bag, i) && <em>▲</em>}</button>
  return (
    <Frame name={l('冰柜地窖', 'Under the Freezer')} className="cellar" air={air} news={news} panel={panel} onPanel={setPanel} help={HELP} onClose={onClose} kept={l('先上去？装备和零钱都会留着。', 'Going up? You keep the gear and the change.')}
      arena={{ m: () => g.m, rows: g.rows, look: floor > 10 && Math.floor((floor - 1) / 10) % 2 ? LOOKS.deep : LOOKS.cellar, scene, heroes, tick, air }}
      map={<Small w={g.m.w} h={g.m.h} draw={(c) => { const seen = (x: number, z: number) => g.seen.has(z * g.m.w + x); plot(c, g.rows, g.m.units, scene, '#6a90a8', seen); if (seen(g.stairs.x, g.stairs.z)) { c.fillStyle = '#7affc0'; c.fillRect(g.stairs.x - 0.8, g.stairs.z - 0.8, 2.4, 2.4) } for (const q of g.chests) if (!q.open && seen(Math.round(q.x), Math.round(q.z))) { c.fillStyle = '#ffb03a'; c.fillRect(q.x - 0.4, q.z - 0.4, 1.6, 1.6) } }} />}>
      <header className="mm-score"><b>{t(l(`第 ${g.floor} 层`, `Floor ${g.floor}`))}</b></header>
      {g.boss && !g.boss.dead && nearTo(g.boss, g.me) < 13 && 'food' in g.boss.skin && <div className="mm-boss"><b>{t(BOSSES[g.boss.skin.food] ?? l('大家伙', 'Somebody large'))}</b><i style={{ '--k': g.boss.hp / g.boss.max } as CSSProperties} /></div>}
      {near && !open && <button className="mm-next" onClick={down}>{t(g.stairs.open ? l('往下一层', 'Go down') : l('锁着', 'Locked'))}{!touch && g.stairs.open && <kbd>E</kbd>}</button>}
      {found && !open && bag.bag.includes(found) && <div className="mm-found" style={{ '--c': RANKS[found.rank].c } as CSSProperties}><Sign d={SLOT[found.slot].d} /><span><b>{t(called(found))}</b><small className={better(bag, found) ? 'up' : ''}>{better(bag, found) ? t(l(`比身上的强 ${worth(found) - (bag.on[found.slot] ? worth(bag.on[found.slot]!) : 0)} 分`, `Better by ${worth(found) - (bag.on[found.slot] ? worth(bag.on[found.slot]!) : 0)}`)) : t(l('不如身上的', 'Not as good as yours'))}</small></span>{better(bag, found) && <button className="main" onClick={() => put(found)}>{t(l('穿上', 'Wear'))}{!touch && <kbd>G</kbd>}</button>}</div>}
      <footer className="mm-foot">
        <div className="mm-me"><p>{t(l(`${bag.lv} 级`, `Level ${bag.lv}`))}<b>{Math.ceil(g.me.hp)} / {Math.round(g.me.max)}</b></p><i className="hp" style={{ '--k': g.me.hp / g.me.max } as CSSProperties} /><i className="xp" style={{ '--k': bag.xp / needFor(bag.lv) } as CSSProperties} /></div>
        <button className="mm-gold" onClick={() => setOpen((o) => !o)} aria-expanded={open}><Sign d="M7 8h10l2 12H5ZM9 8a3 3 0 0 1 6 0" />{bag.bag.length}/{ROOM}<small>{t(l('背包', 'Bag'))}</small>{bag.bag.some((i) => better(bag, i)) && <em>▲</em>}{!touch && <kbd>B</kbd>}</button>
        <button className="mm-gold" onClick={drink} aria-label={t(l('喝冰可乐', 'Drink a cola'))}><Sign d="M8 5h8v15H8ZM8 9h8M10 3h4" />{bag.cola}<small>{t(l('冰可乐', 'Cola'))}</small>{!touch && <kbd>F</kbd>}</button>
        <Skills t={troop} u={g.me} touch={touch} onCast={doCast} />
      </footer>
      {open && <section className="mm-bag"><header><h2>{t(l('背包', 'Bag'))}</h2><span><Sign d="M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM9 9h6v6H9Z" />{bag.coins}</span><button aria-label={t(l('关闭', 'Close'))} onClick={() => setOpen(false)}><Sign d="M6 6l12 12M18 6 6 18" /></button></header>
        <div className="mm-worn"><img src={face(self)} alt="" />{SLOTS.map((s) => cell(bag.on[s], s, s))}</div>
        <ul className="mm-stats"><li>{t(STAT.atk.name)}<span>{Math.round(g.me.atk)}</span></li><li>{t(STAT.hp.name)}<span>{Math.round(g.me.max)}</span></li><li>{t(STAT.def.name)}<span>{Math.round(g.me.def)}</span></li>{(['crit', 'quick', 'haste', 'speed', 'drink'] as Stat[]).filter((s) => total(bag, s)).map((s) => <li key={s}>{t(STAT[s].name)}<span>{show(s, total(bag, s))}</span></li>)}</ul>
        <div className="mm-grid">{Array.from({ length: ROOM }, (_, i) => { const q = bag.bag[i]; return q ? cell(q, q.slot, String(q.n)) : <i key={`e${i}`} className="mm-cell" /> })}</div>
        {pick ? card(pick) : <p className="mm-hint">{t(l('点一件看看', 'Tap one to see it'))}</p>}
        <footer><button className="main" onClick={best}>{t(l('穿最好的', 'Wear the best'))}</button><button onClick={clear}>{t(l('卖掉没用的（灰绿蓝）', 'Sell the useless ones'))}</button></footer></section>}
      {touch && !stop && <Thumb way={way} />}
      {g.out && <div className="mm-ask end"><img src={face(self)} alt="" /><h1>{t(l(`倒在第 ${g.floor} 层`, `Down on floor ${g.floor}`))}</h1><p>{t(l(`打倒 ${g.kills} 个。丢了一成零钱，装备都在`, `${g.kills} beaten. A tenth of your change is gone, the gear is not`))}</p><button className="main" onClick={() => again(landing)}>{t(l(`从第 ${landing} 层再来`, `Again from floor ${landing}`))}</button>{landing > 1 && <button onClick={() => again(Math.max(1, landing - 5))}>{t(l(`先去第 ${Math.max(1, landing - 5)} 层练练`, `Practise on floor ${Math.max(1, landing - 5)}`))}</button>}<button onClick={onClose}>{t(l('离开', 'Leave'))}</button></div>}
    </Frame>
  )
}
