import { tally } from '../stats'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import { lend } from '../chess/cellar'
import type { Skill } from '../chess/melee'
import { GOODS, needXp, Rift, VALLEY } from '../chess/rift'
import { cast } from '../chess/troop'
import type { HeroId } from '../game'
import { LOOKS, Scene } from './Melee3d'
import { Frame, firstTime, l, type Panel, plot, pointAt, type Seat, Sign, Skills, Small, Thumb, useBeat, useWalk, useWord } from './Skirmish'
import { loadBag } from './bag'

const HELP = [
  l('跟着小兵往右推，推倒塔，再掀掉对面的大锅', 'Go right with the little ones, pull down the towers, then tip over their big pot'), l('WASD 走路，靠近就自动打；Q、E、R 是技能，往鼠标那边放。手机用左边摇杆和右边按钮', 'WASD to walk; you hit whoever is near. Q, E, R are your skills, towards the mouse. On a phone: the thumb pad and the buttons'),
  l('没有小兵挡着，别站在塔底下', 'Do not stand under a tower with nobody in front of you'), l('最后一下是你打的，零钱最多；1 到 6 买东西，哪里都能买', 'The last blow earns the most. 1 to 6 buy things, wherever you are'),
  l('回到自己锅边会快速回血；上路中间会刷大鱼头，吃到全队变强', 'You mend fast by your own pot. The big fish at the top makes the whole team stronger'), l('地窖里捡的装备会带一点点过来', 'What you wear in the cellar helps here, a little'),
]
export default function RiftPlay({ self, friends, touch, face, ding, onRoll, onClose, onWin }: Seat) {
  const { t } = useLocale()
  const fresh = useCallback(() => { const all = cast(friends); const g = lend(loadBag()); return new Rift(Math.floor(Math.random() * 1e9), all.find((q) => q.id === self) ?? all[0], all, { boost: (u) => { u.atk += g.atk; u.max += g.hp; u.hp += g.hp; u.def += g.def } }) }, [friends, self])
  const [g, setG] = useState(fresh); const [scene, setScene] = useState(() => new Scene()); const [panel, setPanel] = useState<Panel>(() => firstTime('m2.rift')); const [shop, setShop] = useState(false)
  const [news, say] = useWord(); const air = useRef<HTMLDivElement>(null); const way = useWalk(!panel && g.over === null); const stop = !!panel
  useBeat()
  useEffect(() => { onRoll(true); return () => onRoll(false) }, [onRoll])
  const me = g.me
  useEffect(() => { scene.ding = ding; scene.me = me.u; me.u.by = { x: 0, z: 0 }; g.shout = (w, tone) => { say(w, tone); ding(tone === 'bad' ? 'doh' : tone === 'good' ? 'gold' : 'horn') } }, [scene, g, me, ding, say])
  if (import.meta.env.DEV) (window as unknown as { m2melee: unknown }).m2melee = { g, scene }
  const done = useRef<Rift | null>(null)
  const tick = (dt: number) => {
    if (!stop) {
      const u = me.u; u.by = { x: way.current.x, z: way.current.z }
      g.step(dt)
      if (g.over !== null && done.current !== g) { done.current = g; ding(g.over ? 'doh' : 'win'); tally('rift', !g.over); if (!g.over) onWin() }
    }
    scene.take(g.m.news)
    const u = me.u; scene.eye.want = { x: Math.max(8, Math.min(VALLEY[0].length - 9, u.dead ? 5 : u.x + 1.5)), z: Math.max(5, Math.min(13, u.z)), far: 16.5 }
  }
  const doCast = useCallback((k: Skill) => { const q = pointAt(scene, me.u, g.m.units, touch); if (!g.cast(k, q.x, q.z)) { if (!me.u.dead) ding('miss') } }, [scene, g, me, touch, ding])
  const buy = useCallback((id: string) => { const q = GOODS.find((o) => o.id === id)!; if (me.had.includes(id)) return; if (g.buy(me, id)) { ding('coin'); say(l(`买了${q.name.zh}`, `Bought: ${q.name.en}`), 'good') } else { ding('miss'); say(l(`零钱不够，还差 ${Math.ceil(q.cost - me.gold)}`, `${Math.ceil(q.cost - me.gold)} short`), 'bad') } }, [g, me, ding, say])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const mine = () => { e.preventDefault(); e.stopPropagation() }
      if (e.code === 'Escape') { mine(); if (g.over !== null) return onClose(); if (shop) return setShop(false); return setPanel((p) => (p ? null : 'quit')) }
      if (e.repeat || panel || g.over !== null) return
      const k = { KeyQ: 'q', KeyE: 'e', KeyR: 'r' }[e.code] as Skill | undefined
      if (k) { mine(); return doCast(k) }
      if (/^Digit[1-6]$/.test(e.code)) { mine(); return buy(GOODS[Number(e.code[5]) - 1].id) }
      if (e.code === 'KeyB') { mine(); setShop((s) => !s) }
    }
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true)
  }, [g, panel, shop, doCast, buy, onClose])
  const heroes = useMemo(() => g.seats.map((s, i) => ({ key: `${i}${s.t.id}`, t: s.t, unit: () => s.u })), [g])
  const clock = `${Math.floor(g.t / 60)}:${String(Math.floor(g.t % 60)).padStart(2, '0')}`
  const again = () => { setScene(new Scene()); setG(fresh()) }
  return (
    <Frame name={l('峡谷摸鱼', 'Slacking in the Valley')} className="rift" air={air} news={news} panel={panel} onPanel={setPanel} help={HELP} onClose={onClose} kept={l('不玩了？这一局不会保存。', 'Leaving? This game will not be kept.')}
      arena={{ m: () => g.m, rows: VALLEY, look: LOOKS.valley, scene, heroes, tick, air }} map={<Small w={VALLEY[0].length} h={VALLEY.length} draw={(c) => plot(c, VALLEY, g.m.units, scene, '#4a7a4e')} />}>
      <header className="mm-score"><b className="us">{g.score[0]}</b><span>{clock}</span><b className="them">{g.score[1]}</b></header>
      <ul className="mm-team">{g.seats.map((s, i) => <li key={i} className={`${s.side ? 'them' : 'us'} ${s.u.dead ? 'out' : ''}`} title={`${t(s.t.name)}  ${s.kills}/${s.downs}/${s.helps}`}><img src={face(s.t.id as HeroId)} alt="" /><small>{s.u.dead ? Math.ceil(s.back) : s.u.lv}</small><i style={{ transform: `scaleX(${s.u.hp / s.u.max})` }} /></li>)}</ul>
      {me.u.dead > 0 && g.over === null && <p className="mm-down">{t(l(`${Math.ceil(me.back)} 秒后回来`, `Back in ${Math.ceil(me.back)}`))}</p>}
      <footer className="mm-foot">
        <div className="mm-me"><p>{t(l(`${me.u.lv} 级`, `Level ${me.u.lv}`))}<b>{Math.ceil(me.u.hp)} / {Math.round(me.u.max)}</b></p><i className="hp" style={{ '--k': me.u.hp / me.u.max } as React.CSSProperties} /><i className="xp" style={{ '--k': me.u.lv >= 12 ? 1 : me.xp / needXp(me.u.lv) } as React.CSSProperties} /></div>
        <button className="mm-gold" onClick={() => setShop((s) => !s)} aria-expanded={shop}><Sign d="M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM9 9h6v6H9Z" />{Math.floor(me.gold)}<small>{t(l('小卖部', 'Shop'))}</small>{!touch && <kbd>B</kbd>}</button>
        <Skills t={me.t} u={me.u} touch={touch} onCast={doCast} />
      </footer>
      {shop && <ul className="mm-shop">{GOODS.map((q, i) => <li key={q.id}><button className={me.had.includes(q.id) ? 'had' : me.gold < q.cost ? 'dear' : ''} onClick={() => buy(q.id)}><Sign d={q.d} /><b>{t(q.name)}</b><small>{t(q.does)}</small><em>{me.had.includes(q.id) ? '✓' : q.cost}</em>{!touch && <kbd>{i + 1}</kbd>}</button></li>)}</ul>}
      {touch && !panel && g.over === null && <Thumb way={way} />}
      {g.over !== null && <div className="mm-ask end"><img src={face(self)} alt="" /><h1>{t(g.over ? l('锅被端了', 'They took the pot') : l('推平了！', 'Flattened!'))}</h1><p>{t(l(`${clock} · 打倒 ${me.kills}，倒下 ${me.downs}，帮忙 ${me.helps}`, `${clock} · ${me.kills} downs, ${me.downs} falls, ${me.helps} assists`))}{!g.over && t(l('　+8 M2 Coin', '  +8 M2 Coin'))}</p><button className="main" onClick={again}>{t(l('再来一局', 'Again'))}</button><button onClick={onClose}>{t(l('离开', 'Leave'))}</button></div>}
    </Frame>
  )
}
