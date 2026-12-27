import { tally } from '../stats'
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import { lend } from '../chess/cellar'
import { FLOOR, Kitchen, type Make, MAKES, type Plan, PLANS } from '../chess/kitchen'
import { nearTo, type Skill, type Unit } from '../chess/melee'
import { cast } from '../chess/troop'
import type { HeroId } from '../game'
import { loadBag } from './bag'
import { LOOKS, Scene, type Touch } from './Melee3d'
import { Frame, firstTime, l, type Panel, plot, pointAt, type Seat, Sign, Skills, Small, useBeat, useWalk, useWord } from './Skirmish'

const HELP = [
  l('丸子工会自己去端高汤。有了高汤就盖灶台、出兵，去掀对面的大锅', 'The porters fetch broth by themselves. Spend it on stoves and soldiers, and tip over their big pot'), l('豆腐克肥牛，肥牛克弓手，弓手克豆腐；蒜头炮拆房子', 'Tofu beats beef, beef beats bows, bows beat tofu. Garlic is for buildings'),
  l('电脑：左键点选或框选，右键去哪儿、打谁；F 选中全部士兵；WASD 移动画面，滚轮远近', 'Mouse: left to choose or drag a box, right to send them. F takes every soldier. WASD moves the view, the wheel zooms'), l('手机：拖动移动画面，点“全军”再点地方', 'Phone: drag to look around; tap All, then tap where'),
  l('1 到 6 出兵，Z X C 盖房子，空格回家', '1 to 6 to train, Z X C to build, space for home'), l('“自己上”会把你本人叫来，用 Q E R', 'Go yourself: you come in person, with Q, E and R'),
]
const ICON: Record<Plan, string> = { stove: 'M4 10h16v10H4ZM8 10V7h3v3M14 10V6h3v4M8 15h8', fridge: 'M7 3h10v18H7ZM7 10h10M14 6v2M14 13v3', tower: 'M9 21V9h6v12M7 9h10l-1-4H8ZM12 5V2' }
const MADE: Record<Make, string> = { porter: 'M12 6a6 6 0 1 0 0 12a6 6 0 0 0 0-12ZM10 11h.1M14 11h.1', tofu: 'M6 7h9v11H6ZM17 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6Z', noodle: 'M7 4c9 3 9 13 0 16M7 4v16M4 12h15l-3-2M19 12l-3 2', beef: 'M4 10l4-3h7l4 4v4H6ZM8 15v4M16 15v4M17 8l3-3', garlic: 'M12 4c-1 4-6 5-6 10a6 6 0 0 0 12 0c0-5-5-6-6-10ZM12 10v9', hero: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM5 21c0-9 14-9 14 0' }
const MAKE = Object.keys(MAKES) as Make[]
const PLAN = Object.keys(PLANS) as Plan[]
const LEVELS = [{ k: 0.6, name: l('手下留情', 'Be gentle') }, { k: 1, name: l('正常营业', 'Usual service') }, { k: 1.5, name: l('年夜饭当晚', 'New Year’s Eve') }]
const [W, H] = [FLOOR[0].length, FLOOR.length]
export default function KitchenPlay({ self, friends, touch, face, ding, onRoll, onClose, onWin }: Seat) {
  const { t } = useLocale()
  const all = useMemo(() => cast(friends), [friends]); const me = useMemo(() => all.find((q) => q.id === self) ?? all[0], [all, self])
  const begin = useCallback((hard: number) => { const rest = all.filter((q) => q.id !== me.id); return new Kitchen(Math.floor(Math.random() * 1e9), me, rest[Math.floor(Math.random() * rest.length)], hard) }, [all, me])
  const [g, setG] = useState(() => begin(1)); const [on, setOn] = useState(false); const [scene, setScene] = useState(() => new Scene()); const [panel, setPanel] = useState<Panel>(() => firstTime('m2.kitchen'))
  const [plan, setPlan] = useState<Plan | null>(null); const [box, setBox] = useState<[number, number, number, number] | null>(null); const [news, say] = useWord(); const air = useRef<HTMLDivElement>(null); const stop = !!panel || !on; const way = useWalk(!stop && g.over === null); const drag = useRef<Touch | null>(null); const last = useRef<Touch | null>(null)
  const [count, setCount] = useState(0); const alarm = useRef<{ x: number; z: number } | null>(null)
  useBeat()
  useEffect(() => { onRoll(true); return () => onRoll(false) }, [onRoll])
  useEffect(() => { scene.ding = ding; scene.eye.want = { x: 9, z: 8, far: 19 }; g.shout = (w, tone) => { say(w, tone); ding(tone === 'bad' ? 'horn' : tone === 'good' ? 'gold' : 'pick'); if (tone === 'bad') alarm.current = { x: g.core[0].x, z: g.core[0].z } } }, [scene, g, ding, say])
  if (import.meta.env.DEV) (window as unknown as { m2melee: unknown }).m2melee = { g, scene }
  const done = useRef<Kitchen | null>(null); const dressed = useRef<Unit | null>(null)
  const look = useCallback((x: number, z: number) => { scene.eye.want.x = Math.max(6, Math.min(W - 7, x)); scene.eye.want.z = Math.max(4, Math.min(H - 5, z)) }, [scene])
  const tick = (dt: number) => {
    if (!stop) {
      g.step(dt); const e = scene.eye.want; if (way.current.x || way.current.z) look(e.x + way.current.x * dt * 19, e.z + way.current.z * dt * 19)
      if (g.over !== null && done.current !== g) { done.current = g; ding(g.over ? 'doh' : 'win'); tally('kitchen', !g.over); if (!g.over) onWin() }
      // whoever comes in person comes dressed
      const h = g.hero[0]; if (h && h !== dressed.current) { dressed.current = h; const q = lend(loadBag()); h.atk += q.atk; h.max += q.hp; h.hp += q.hp; h.def += q.def }
    }
    scene.me = null; scene.take(g.m.news)
    for (const u of scene.picked) if (u.dead) scene.picked.delete(u)
    scene.ghost = plan ? { x: Math.round(scene.aim.x), z: Math.round(scene.aim.z), r: PLANS[plan].s.r! + 0.3, ok: g.fits(plan, Math.round(scene.aim.x), Math.round(scene.aim.z), 0) } : null
  }
  const choose = useCallback((us: Unit[], add = false) => { if (!add) scene.picked.clear(); for (const u of us) scene.picked.add(u); setCount(scene.picked.size); if (us.length) ding('pick') }, [scene, ding])
  const army = useCallback(() => { const a = g.army(0); if (!a.length) { ding('miss'); say(l('还没有士兵：先盖灶台', 'No soldiers yet: build a stove'), 'bad') } setPlan(null); choose(a) }, [g, choose, ding, say])
  const train = useCallback((k: Make) => { const no = g.train(0, k); if (no) { ding('miss'); say(no, 'bad') } else ding('coin') }, [g, ding, say])
  const lay = useCallback((p: Plan) => { if (g.own[0].soup < PLANS[p].cost) { ding('miss'); return say(l('高汤不够', 'Not enough broth'), 'bad') } setPlan((q) => (q === p ? null : p)); ding('pick') }, [g, ding, say])
  const doCast = useCallback((k: Skill) => { const h = g.hero[0]; if (!h || h.dead) return; const q = pointAt(scene, h, g.m.units, touch); if (!g.cast(k, q.x, q.z)) ding('miss') }, [g, scene, touch, ding])
  const home = useCallback(() => { const a = alarm.current; alarm.current = null; look(a?.x ?? g.core[0].x, a?.z ?? g.core[0].z) }, [g, look])
  const under = (q: { x: number; z: number }, want: (u: Unit) => boolean) => g.m.units.filter((u) => !u.dead && want(u) && nearTo(u, q) < u.r + (touch ? 0.9 : 0.5)).sort((a, b) => nearTo(a, q) - nearTo(b, q))[0]
  const send = (q: { x: number; z: number }) => { const us = [...scene.picked]; if (!us.length) return; const at = under(q, (u) => u.side === 1 || u.kind === 'pond') ?? null; g.order(us, q.x, q.z, at); scene.mark = { x: q.x, z: q.z, t: 0, c: at?.side === 1 ? '#ff6a4a' : '#8affb0' }; ding('swing') }
  const put = (q: { x: number; z: number }) => { const no = g.build(0, plan!, q.x, q.z, [...scene.picked].find((u) => u.kind === 'porter')); if (no) { ding('miss'); say(no, 'bad') } else { ding('standby'); setPlan(null) } }
  const onDown = (q: Touch) => { drag.current = q; last.current = q }
  const onMove = (q: Touch, down: boolean) => {
    if (!down || !drag.current) return
    if (q.type !== 'mouse' || drag.current.button === 1) { const p = last.current!; if (q.far) { const k = scene.eye.far / 560; look(scene.eye.want.x - (q.sx - p.sx) * k, scene.eye.want.z - (q.sy - p.sy) * k * 1.2) } last.current = q } else if (q.far && drag.current.button === 0 && !plan) setBox([drag.current.sx, drag.current.sy, q.sx, q.sy])
  }
  const onUp = (q: Touch) => {
    const d = drag.current; drag.current = null; setBox(null)
    if (!d || !on || g.over !== null) return
    if (q.type !== 'mouse') { if (q.far) return; if (plan) return put(q); const own = under(q, (u) => u.side === 0 && !u.fixed); if (own) return choose([own]); return send(q) }
    if (d.button === 2) { if (plan) return setPlan(null); return send(q) }
    if (d.button !== 0) return
    if (plan) return put(q)
    if (q.far) { const [x1, x2, z1, z2] = [Math.min(d.x, q.x), Math.max(d.x, q.x), Math.min(d.z, q.z), Math.max(d.z, q.z)]; const us = g.m.units.filter((u) => u.side === 0 && !u.dead && !u.fixed && u.x > x1 - 0.4 && u.x < x2 + 0.4 && u.z > z1 - 0.4 && u.z < z2 + 0.4); const men = us.filter((u) => u.kind !== 'porter'); return choose(men.length ? men : us, q.shift) }
    const own = under(q, (u) => u.side === 0 && !u.fixed); choose(own ? [own] : [], q.shift)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const mine = () => { e.preventDefault(); e.stopPropagation() }
      if (e.code === 'Escape') { mine(); if (g.over !== null || !on) return panel ? setPanel(null) : onClose(); if (plan) return setPlan(null); return setPanel((p) => (p ? null : 'quit')) }
      if (e.repeat || panel || !on || g.over !== null) return
      if (/^Digit[1-6]$/.test(e.code)) { mine(); return train(MAKE[Number(e.code[5]) - 1]) }
      const p = { KeyZ: 0, KeyX: 1, KeyC: 2 }[e.code]; if (p !== undefined) { mine(); return lay(PLAN[p]) }
      const k = { KeyQ: 'q', KeyE: 'e', KeyR: 'r' }[e.code] as Skill | undefined; if (k) { mine(); return doCast(k) }
      if (e.code === 'KeyF') { mine(); army() } else if (e.code === 'Space') { mine(); home() }
    }
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true)
  }, [g, on, panel, plan, train, lay, doCast, army, home, onClose])
  const heroes = useMemo(() => [{ key: `a${g.self.id}`, t: g.self, unit: () => g.hero[0] }, { key: `b${g.rival.id}`, t: g.rival, unit: () => g.hero[1] }], [g])
  const start = (k: number) => { const q = begin(k); setScene(new Scene()); setG(q); setCount(0); setPlan(null); setOn(true); ding('horn') }
  const cooking = g.cooking(0); const own = g.own[0]; const clock = `${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`; const hero = g.hero[0]; const stoves = g.m.units.some((u) => u.side === 0 && u.kind === 'stove' && !u.dead && !u.tag.todo)
  const idle = !stoves && on && g.t < 60 && !g.m.units.some((u) => u.side === 0 && u.kind === 'stove')
  return (
    <Frame name={l('后厨战争', 'Kitchen Wars')} className={`kitchen ${plan ? 'laying' : ''}`} air={air} news={news} panel={panel} onPanel={setPanel} help={HELP} onClose={onClose} kept={l('不玩了？这一局不会保存。', 'Leaving? This game will not be kept.')}
      arena={{ m: () => g.m, rows: FLOOR, look: LOOKS.kitchen, scene, heroes, tick, air, onDown, onMove, onUp, onWheel: (d) => { scene.eye.want.far = Math.max(12, Math.min(27, scene.eye.want.far + d * 0.012)) } }}
      map={<Small w={W} h={H} onGo={look} draw={(c) => { plot(c, FLOOR, g.m.units, scene, '#a89a88'); const e = scene.eye; c.strokeStyle = '#fff'; c.lineWidth = 0.3; const k = touch ? 0.28 : 0.55; c.strokeRect(e.x - e.far * k, e.z - e.far * 0.38, e.far * k * 2, e.far * 0.72) }} />}>
      <header className="mm-score"><span className="soup"><Sign d="M4 11h16c0 5-3 8-8 8s-8-3-8-8ZM9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4" />{Math.floor(own.soup)}</span><span className={g.used(0) >= g.room(0) - 1 ? 'full' : ''}><Sign d="M12 5a3 3 0 1 0 0 6a3 3 0 0 0 0-6ZM6 20c0-7 12-7 12 0" />{g.used(0)}/{g.room(0)}</span><span>{clock}</span></header>
      {idle && !plan && <p className="mm-tip">{t(l('先盖一个灶台，才能出兵', 'Build a stove first, then soldiers'))}</p>}
      {plan && <p className="mm-tip">{t(touch ? l('点一下要盖的地方', 'Tap where it goes') : l('左键放下，右键取消', 'Left to put it down, right to forget it'))}</p>}
      {box && <i className="mm-box" style={{ left: Math.min(box[0], box[2]), top: Math.min(box[1], box[3]), width: Math.abs(box[2] - box[0]), height: Math.abs(box[3] - box[1]) }} />}
      {on && <footer className="mm-order">
        <div className="mm-group"><button className={count ? 'on' : ''} onClick={army}><Sign d="M8 6a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5ZM16 6a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5ZM3 19c0-6 10-6 10 0M12 15c3-3 9-1 9 4" /><b>{t(count ? l(`选中 ${scene.picked.size}`, `${scene.picked.size} chosen`) : l('全军', 'All'))}</b>{!touch && <kbd>F</kbd>}</button><button onClick={home}><Sign d="M4 11l8-7 8 7v9H4ZM10 20v-5h4v5" /><b>{t(l('回家', 'Home'))}</b>{!touch && <kbd>␣</kbd>}</button></div>
        <div className="mm-group make">{MAKE.map((k, i) => { const q = MAKES[k]; const n = cooking.filter((c) => c.kind === k); return <button key={k} className={own.soup < q.cost || (q.at === 'stove' && !stoves) ? 'dear' : ''} title={`${t(q.name)}：${t(q.does)}`} onClick={() => train(k)}>{k === 'hero' ? <img src={face(self)} alt="" /> : <Sign d={MADE[k]} />}<b>{t(q.name)}</b><small>{q.cost}</small>{!!n.length && <em>{n.length}</em>}{!!n.length && <i style={{ '--k': Math.max(...n.map((c) => c.k)) } as CSSProperties} />}{!touch && <kbd>{i + 1}</kbd>}</button> })}</div>
        <div className="mm-group">{PLAN.map((p, i) => <button key={p} className={`${plan === p ? 'on' : ''} ${own.soup < PLANS[p].cost ? 'dear' : ''}`} title={`${t(PLANS[p].name)}：${t(PLANS[p].does)}`} onClick={() => lay(p)}><Sign d={ICON[p]} /><b>{t(PLANS[p].name)}</b><small>{PLANS[p].cost}</small>{!touch && <kbd>{'ZXC'[i]}</kbd>}</button>)}</div>
      </footer>}
      {hero && !hero.dead && <Skills t={g.self} u={hero} touch={touch} onCast={doCast} />}
      {!on && !panel && <div className="mm-ask"><h2>{t(l('后厨战争', 'Kitchen Wars'))}</h2><p>{t(l('对面的后厨也想要这锅汤。', 'The kitchen across the way wants the same broth.'))}</p>{LEVELS.map((q) => <button key={q.k} className={q.k === 1 ? 'main' : ''} onClick={() => start(q.k)}>{t(q.name)}</button>)}</div>}
      {g.over !== null && <div className="mm-ask end"><img src={face((g.over ? g.rival.id : self) as HeroId)} alt="" /><h1>{t(g.over ? l('大锅被掀了', 'They tipped your pot') : l('全场你最能吃！', 'The kitchen is yours!'))}</h1><p>{t(l(`${clock} · 打倒 ${own.downs}，损失 ${own.lost}`, `${clock} · ${own.downs} beaten, ${own.lost} lost`))}{!g.over && t(l('　+8 M2 Coin', '  +8 M2 Coin'))}</p><button className="main" onClick={() => start(g.hard)}>{t(l('再来一局', 'Again'))}</button><button onClick={() => { setG(begin(1)); setOn(false) }}>{t(l('换个难度', 'Another difficulty'))}</button><button onClick={onClose}>{t(l('离开', 'Leave'))}</button></div>}
    </Frame>
  )
}
