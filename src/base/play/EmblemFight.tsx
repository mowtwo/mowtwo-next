import { Canvas } from '@react-three/fiber'
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import { type Aim, Field, FOOD, type Level, type Line, type Mate, type News, type Op, type SauceId, SAUCES, SOUPS, type Stats, TILE, type Unit } from '../chess/emblem'
import { aimText } from '../chess/tale'
import { ROLES } from '../chess/troop'
import type { Guest } from '../guests'
import type { Sound } from '../life'
import Talk from './Talk'
import { Board, canStop, Stage, type Tags } from './Board3d'

/** One fight on the chopping board: what you tap, what you are told, and whose turn it is. */
const l = (zh: string, en: string): L => ({ zh, en })
type Phase = 'busy' | 'free' | 'picked' | 'moved' | 'sure' | 'ult'
export const STAT: Record<keyof Stats, L> = { hp: l('体力', 'HP'), atk: l('攻击', 'Atk'), def: l('防御', 'Def'), res: l('抗辣', 'Res'), spd: l('速度', 'Spd'), move: l('移动', 'Move') }
const ARROWS: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
const Sign = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
const PACE = 'm2.emblem.pace'
export type Pic = (u: Pick<Unit, 'id' | 'food' | 'form' | 'big'>) => string

export default function EmblemFight({ level, team, sauces, seed, friends, touch, pic, ding, look, nameOf, log, onTurn, onOver, onLeave }: { look: (by: Line['by']) => string | null; nameOf: (by: NonNullable<Line['by']>) => L; log?: Op[]; onTurn?: (log: Op[], turn: number) => void; level: Level; team: Mate[]; sauces: readonly SauceId[]; seed: number; friends: Guest[]; touch: boolean; pic: Pic; ding: (s: Sound) => void; onOver: (won: boolean, turn: number) => void; onLeave: () => void }) {
  const { t } = useLocale()
  const [stage] = useState(() => { const make = () => new Field(level, team, sauces, seed, friends); const all = make(); if (log) try { all.replay(log) } catch { /* the rules have moved on: from the top */ return new Stage(new Field(level, structuredClone(team), sauces, seed, friends)) } return new Stage(all) })
  const [talk, setTalk] = useState<{ lines: Line[]; done: () => void } | null>(null)
  const [aim, setAim] = useState<Aim>(stage.field.aim)
  const f = stage.field
  const [tags] = useState<Tags>(() => ({ bars: new Map(), air: null }))
  const [phase, setPhase] = useState<Phase>('free')
  const [sel, setSel] = useState<Unit | null>(null)
  const [foe, setFoe] = useState<Unit | null>(null)
  const [info, setInfo] = useState<Unit | null>(null)
  const [at, setAt] = useState<[number, number] | null>(null)
  const [fear, setFear] = useState(false)
  const [quick, setQuick] = useState(() => { try { return Number(localStorage.getItem(PACE)) === 2 ? 2 : 1 } catch { return 1 } })
  const [banner, setBanner] = useState<{ n: number; say: L; side: 0 | 1 } | null>(null)
  const [up, setUp] = useState<{ u: Unit; lv: number; got: Partial<Stats> } | null>(null)
  const [quit, setQuit] = useState(false)
  const [, paint] = useState(0)
  if (import.meta.env.DEV) (window as unknown as { m2emblem: Stage }).m2emblem = stage
  const from = useRef<[number, number]>([0, 0])
  const live = useRef(true)
  const ended = useRef(false)
  useEffect(() => { live.current = true; stage.dead = false; return () => { live.current = false; stage.dead = true } }, [stage])
  useEffect(() => {
    stage.talk = (lines) => new Promise((done) => setTalk({ lines, done: () => { setTalk(null); done() } }))
    stage.gives = (g) => t(g.up ? l(Object.entries(g.up).map(([k, v]) => `${STAT[k as keyof Stats].zh} +${v}`).join('  '), Object.entries(g.up).map(([k, v]) => `${STAT[k as keyof Stats].en} +${v}`).join('  ')) : g.heal ? l('回满了', 'Mended') : g.charge ? l('大招好了', 'Big move ready') : l('', ''))
  }, [stage, t])
  const spoken = useCallback((q: Line) => { if (q.look) stage.look(...q.look) }, [stage])
  useEffect(() => { stage.ding = ding; stage.quick = quick * (f.side ? 1.15 : 1); stage.says = { shield: t(l('冰粉挡住了', 'Jelly!')), miss: t(l('闪开', 'Missed')), help: t(l('顺手夹一筷子', 'While I am here')), again: t(l('叮！再来一份', 'Ding! Again')) } })
  useEffect(() => { try { localStorage.setItem(PACE, String(quick)) } catch { /* only for today */ } }, [quick])

  /** colours on the board for what can be done now */
  useEffect(() => {
    const m: Stage['marks'] = []
    if (phase !== 'busy' && fear) for (const k of f.danger(1)) { const [x, z] = k.split(',').map(Number); if (canStop(f, x, z)) m.push({ x, z, c: 'fear' }) }
    const who = phase === 'picked' ? sel : phase === 'free' ? info : null
    if (who && !(phase === 'free' && who.side === 0)) {
      const go = f.stops(who); const near = new Set(go.map((p) => `${p.x},${p.z}`))
      for (const p of go) m.push({ x: p.x, z: p.z, c: who.side ? 'hit' : 'go' })
      if (!who.side) for (const b of f.alive(1)) if (go.some((p) => f.can(who, b, p)) && !near.has(`${b.x},${b.z}`)) m.push({ x: b.x, z: b.z, c: 'hit' })
    }
    if (sel && (phase === 'moved' || phase === 'sure')) for (const b of f.alive(1)) if (f.can(sel, b)) m.push({ x: b.x, z: b.z, c: 'hit' })
    if (sel && phase === 'ult') {
      for (let z = 0; z < f.h; z++) for (let x = 0; x < f.w; x++) if (Math.abs(x - sel.x) + Math.abs(z - sel.z) <= 4 && !(at && Math.abs(x - at[0]) <= 1 && Math.abs(z - at[1]) <= 1)) m.push({ x, z, c: 'go' })
      if (at) for (let i = 0; i < 9; i++) { const [x, z] = [at[0] - 1 + (i % 3), at[1] - 1 + Math.floor(i / 3)]; if (f.tile(x, z)) m.push({ x, z, c: 'blast' }) }
    }
    stage.mark(m)
  }, [phase, sel, info, fear, at, f, stage])

  const word = useCallback((n: News) => {
    if (n.what === 'turn') setBanner({ n: n.turn * 2 + n.side, side: n.side, say: n.side ? l('食材的回合', 'Their turn') : l(`第 ${n.turn} 回合`, `Turn ${n.turn}`) })
    if (n.what === 'aim') { setAim(n.aim); setBanner({ n: 5000 + f.turn, side: 0, say: aimText(n.aim) }) }
    if (n.what === 'level') { setUp({ u: f.get(n.n), lv: n.lv, got: n.got }) } else setUp(null)
  }, [f])
  const show = useCallback(async () => { setPhase('busy'); await stage.play(f.news.splice(0), word); setUp(null); paint((x) => x + 1) }, [stage, f, word])
  const over = useCallback(async () => {
    if (!f.over || ended.current) return !!f.over
    ended.current = true
    ding(f.over === 'won' ? 'win' : 'doh')
    setBanner({ n: 9999, side: f.over === 'won' ? 0 : 1, say: f.over === 'won' ? l('开锅！', 'Dinner is served!') : l('糊锅了……', 'Burnt it…') })
    await stage.run(1.7 * stage.quick)
    if (live.current) { f.settle(); onOver(f.over === 'won', f.turn) }
    return true
  }, [f, stage, ding, onOver])
  /** theirs, one after another, then back to you */
  const pass = useCallback(async () => {
    setSel(null); setFoe(null); setInfo(null)
    f.end(); await show()
    while (live.current && !f.over && f.think()) await show()
    if (!live.current || await over()) return
    f.end(); await show()
    if (!live.current || await over()) return
    onTurn?.([...f.log], f.turn)
    const me = f.alive(0)[0]
    if (me) { stage.cursor = { x: me.x, z: me.z }; stage.look(me.x, me.z) }
    setPhase('free')
  }, [f, show, stage, over, onTurn])
  /** what you decided has been done: what now? */
  const after = useCallback(async (u: Unit) => {
    await show()
    if (!live.current || await over()) return
    if (!u.done && u.hp > 0) { from.current = [u.x, u.z]; setSel(u); setFoe(null); return setPhase('picked') }
    setSel(null); setFoe(null); setInfo(null); setPhase('free')
    if (f.alive(0).every((q) => q.done)) { await stage.run(0.35); if (live.current) void pass() }
  }, [f, show, over, pass, stage])
  const choose = useCallback((u: Unit) => { from.current = [u.x, u.z]; setSel(u); setFoe(null); setInfo(u); setPhase('picked'); stage.cursor = { x: u.x, z: u.z }; ding('pick') }, [stage, ding])
  const undo = useCallback(() => {
    if (phase === 'sure') { setFoe(null); return setPhase('moved') }
    if (phase === 'ult') { setAt(null); return setPhase('moved') }
    if (sel && phase === 'moved') { f.back(sel, ...from.current); stage.snap(sel); ding('back'); return setPhase('picked') }
    setSel(null); setInfo(null); setPhase('free')
  }, [phase, sel, stage, f, ding])
  const walk = useCallback(async (u: Unit, x: number, z: number, then: Phase, b: Unit | null = null) => { f.walk(u, x, z); await show(); if (!live.current) return; setFoe(b); setPhase(then) }, [f, show])
  const strike = useCallback(() => { if (sel && foe) { f.fight(sel, foe); void after(sel) } }, [sel, foe, f, after])
  const wait = useCallback(() => { if (sel && (phase === 'moved' || phase === 'picked')) { f.wait(sel); void after(sel) } }, [sel, phase, f, after])
  const power = useCallback(() => {
    if (!sel || !f.ready(sel) || (phase !== 'moved' && phase !== 'picked')) return
    if (f.changes(sel)) { f.grow(sel); void show().then(() => { if (live.current) setPhase('moved') }); return }
    const near = f.alive(1).filter((b) => f.blast(sel, b.x, b.z).length).sort((a, b) => f.blast(sel, b.x, b.z).length - f.blast(sel, a.x, a.z).length)[0]
    setAt(near ? [near.x, near.z] : null); setPhase('ult')
  }, [sel, f, phase, show])
  const drop = useCallback(() => { if (sel && at && f.blast(sel, at[0], at[1]).length) { const u = sel; f.ult(u, at[0], at[1]); setAt(null); void after(u) } else ding('miss') }, [sel, at, f, after, ding])
  const tap = useCallback((x: number, z: number) => {
    if (phase === 'busy' || quit || !f.tile(x, z)) return
    stage.cursor = { x, z }
    const u = f.on(x, z)
    if (phase === 'sure') { if (u && u === foe) return strike(); return undo() }
    if (phase === 'ult') { if (at && at[0] === x && at[1] === z) return drop(); if (sel && Math.abs(x - sel.x) + Math.abs(z - sel.z) <= 4) { ding('pick'); return setAt([x, z]) } return undo() }
    if (phase === 'moved' && sel) { if (u && u.side && f.can(sel, u)) { ding('pick'); setFoe(u); return setPhase('sure') } return undo() }
    if (phase === 'picked' && sel) {
      if (u === sel) return void walk(sel, x, z, 'moved')
      if (u && !u.side && !u.done) return choose(u)
      const go = f.stops(sel)
      if (u && u.side) {
        // from the best place that reaches: out of its reach, then something to stand behind
        const best = go.filter((p) => f.can(sel, u, p)).map((p) => ({ p, v: (f.can(u, sel, u) && Math.abs(p.x - u.x) + Math.abs(p.z - u.z) >= u.near && Math.abs(p.x - u.x) + Math.abs(p.z - u.z) <= u.far ? 0 : 6) + TILE[f.tile(p.x, p.z)!].def + TILE[f.tile(p.x, p.z)!].dodge / 12 - p.cost * 0.1 })).sort((a, b) => b.v - a.v)[0]
        if (best) return void walk(sel, best.p.x, best.p.z, 'sure', u)
        return setInfo(u)
      }
      if (go.some((p) => p.x === x && p.z === z)) return void walk(sel, x, z, 'moved')
      return undo()
    }
    if (u && !u.side && !u.done) return choose(u)
    setInfo(u); if (u) ding('pick')
  }, [phase, quit, f, stage, foe, sel, at, strike, undo, drop, walk, choose, ding])
  const survey = useCallback(() => { const near = stage.eye.wantFar > stage.whole * 0.8; const c = stage.cursor ?? f.alive(0)[0] ?? { x: 0, z: 0 }; stage.look(near ? c.x : (f.w - 1) / 2, near ? c.z : f.h / 2, near ? 12 : stage.whole) }, [stage, f])
  const next = useCallback(() => {
    if (phase !== 'free' && phase !== 'picked') return
    const all = f.alive(0).filter((u) => !u.done); if (!all.length) return
    const u = all[(all.findIndex((q) => q === sel) + 1) % all.length]
    choose(u); stage.look(u.x, u.z + 0.6)
  }, [phase, f, sel, choose, stage])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const go = ARROWS[e.code]
      if (go) { e.preventDefault(); const c = stage.cursor ?? { x: f.alive(0)[0]?.x ?? 0, z: f.alive(0)[0]?.z ?? 0 }; stage.cursor = { x: Math.max(0, Math.min(f.w - 1, c.x + go[0])), z: Math.max(0, Math.min(f.h - 1, c.z + go[1])) }; if (phase !== 'busy') stage.look(stage.cursor.x, stage.cursor.z + 0.6); return }
      if (e.repeat) return
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); if (quit) return setQuit(false); if (phase === 'free') return info ? setInfo(null) : setQuit(true); if (phase !== 'busy') undo(); return }
      if (quit) return
      if (e.target instanceof HTMLButtonElement && (e.code === 'Enter' || e.code === 'Space')) return
      if (['Space', 'Enter', 'KeyJ'].includes(e.code)) { e.preventDefault(); if (phase === 'sure') return strike(); if (phase === 'ult') return drop(); if (stage.cursor) tap(stage.cursor.x, stage.cursor.z); return }
      if (e.code === 'Tab') { e.preventDefault(); return next() }
      if (e.code === 'KeyQ') return power()
      if (e.code === 'KeyZ') return wait()
      if (e.code === 'KeyE' && phase === 'free') return void pass()
      if (e.code === 'KeyV') return survey()
      if (e.code === 'KeyR') setFear((w) => !w)
      if (e.code === 'KeyX') setQuick((w) => (w === 1 ? 2 : 1))
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [phase, quit, info, stage, f, undo, strike, drop, tap, next, power, wait, pass, survey])

  const card = phase === 'sure' ? sel : info ?? sel
  const [mine, back] = sel && foe && phase === 'sure' ? [f.odds(sel, foe), f.can(foe, sel) ? f.odds(foe, sel) : null] : [null, null]
  const spot = sel && phase === 'moved' && f.thing(sel.x, sel.z) ? f.tile(sel.x, sel.z) : null
  const knock = spot === 'V' ? l('敲门', 'Knock') : spot === 'C' ? l('打开', 'Open it') : spot === 'L' ? l('拉闸', 'Pull it') : null
  const ground = card ? f.tile(card.x, card.z) : null
  const left = f.alive(0).filter((u) => !u.done).length
  const kbd = (k: string) => (touch ? null : <kbd>{k}</kbd>)
  const list = useMemo(() => f.units.slice(), [f, f.units.length]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="em-fight">
      <Canvas dpr={[1, 1.75]} camera={{ fov: 38, near: 0.1, far: 130 }}><Board stage={stage} tags={tags} onTile={tap} onHover={(x, z) => { if (phase !== 'busy' && f.tile(x, z)) stage.cursor = { x, z } }} /></Canvas>
      <div className="em-tags" ref={(e) => { tags.air = e }} aria-hidden>
        {list.map((u) => <div key={u.n} ref={(e) => { if (e) tags.bars.set(u.n, e); else tags.bars.delete(u.n) }} className={`em-bar ${u.side ? 'foe' : ''}`} style={{ '--soup': SOUPS[u.soup].color } as CSSProperties}><i /><u /></div>)}
      </div>
      <div className="em-top"><b>{t(level.name)}</b><span>{t(aimText(aim))}</span><em>{t(l(`第 ${f.turn} 回合`, `Turn ${f.turn}`))}{'hold' in aim ? ` / ${aim.hold}` : ''}</em>
        {!!sauces.length && <p>{sauces.map((s) => <i key={s} style={{ background: SAUCES[s].color }} title={`${t(SAUCES[s].name)}: ${t(SAUCES[s].does)}`} />)}</p>}
      </div>
      <div className="em-tools">
        <button title={t(l('看全图', 'The whole board'))} onClick={survey}><Sign d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M9 9h6v6H9Z" />{kbd('V')}</button>
        <button className={fear ? 'on' : ''} title={t(l('敌人够得着的地方', 'Where they can reach'))} onClick={() => setFear(!fear)}><Sign d="M12 4 2.500 20h19ZM12 10v5M12 17.500v.1" />{kbd('R')}</button>
        <button className={quick > 1 ? 'on' : ''} title={t(l('快进', 'Faster'))} onClick={() => setQuick(quick > 1 ? 1 : 2)}><Sign d="M4 6l7 6-7 6ZM13 6l7 6-7 6Z" />{kbd('X')}</button>
        <button title={t(l('离开', 'Leave'))} onClick={() => setQuit(true)}><Sign d="M5 5l14 14M19 5L5 19" /></button>
      </div>
      {card && phase !== 'busy' && !mine && (
        <div className={`em-card ${card.side ? 'foe' : ''}`} style={{ '--soup': SOUPS[card.soup].color } as CSSProperties}>
          <img src={pic(card)} alt="" />
          <div><h3>{t(card.name)}<small>Lv {card.lv}</small></h3>
            <p className="em-kind"><span title={t(ROLES[card.role].name)}><Sign d={ROLES[card.role].d} />{t(ROLES[card.role].name)}</span><span className="soup">{t(SOUPS[card.soup].name)}</span></p>
            <p className="em-hp"><i style={{ width: `${(card.hp / card.s.hp) * 100}%` }} /><b>{card.hp} / {card.s.hp}</b></p>
            <ul>{(['atk', 'def', 'res', 'spd', 'move'] as const).map((k) => <li key={k}>{t(STAT[k])}<b>{card.s[k]}</b></li>)}</ul>
            {!card.side && <p className="em-charge" title={t(l('打三次架，大招就好了', 'Three fights and the big move is ready'))}>{[0, 1, 2].map((i) => <i key={i} className={card.charge > i ? 'on' : ''} />)}<span>{card.big ? t(l(`变身中 · ${card.big} 回合`, `Changed · ${card.big}`)) : f.changes(card) ? t(l('变身', 'Change')) : card.troop ? t(card.troop.ult.name ?? l('大招', 'The big one')) : ''}</span></p>}
            {card.food && <p className="em-says">“{t(FOOD[card.food].say)}”</p>}
            {ground && ground !== '.' && <p className="em-says">{t(TILE[ground].name)} · {t(TILE[ground].does)}</p>}
          </div>
        </div>
      )}
      {mine && sel && foe && (
        <div className="em-odds">
          {([[sel, mine, foe], [foe, back, sel]] as const).map(([u, o, v], i) => (
            <section key={i} className={i ? 'foe' : ''} style={{ '--soup': SOUPS[u.soup].color } as CSSProperties}>
              <img src={pic(u)} alt="" /><h3>{t(u.name)}</h3><span className="soup">{t(SOUPS[u.soup].name)}{SOUPS[u.soup].beats === v.soup ? ' ▲' : SOUPS[v.soup].beats === u.soup ? ' ▼' : ''}</span>
              {o ? <dl><dt>{t(l('伤害', 'Damage'))}</dt><dd>{o.dmg}{o.times > 1 ? ' × 2' : ''}</dd><dt>{t(l('命中', 'Hit'))}</dt><dd>{o.hit}%</dd><dt>{t(l('暴击', 'Crit'))}</dt><dd>{o.crit}%</dd></dl> : <p>{t(l('打不到你', 'Cannot answer'))}</p>}
              <p className="em-left">{u.hp} → <b>{Math.max(0, u.hp - (i ? mine.dmg * mine.times : back ? back.dmg * back.times : 0))}</b></p>
            </section>
          ))}
          <div className="em-go"><button className="main" onClick={strike}>{t(l('开打', 'Fight'))}{kbd('J')}</button><button onClick={undo}>{t(l('再想想', 'Not yet'))}{kbd('Esc')}</button></div>
        </div>
      )}
      {phase !== 'busy' && phase !== 'sure' && (
        <div className="em-do">
          {sel && phase !== 'ult' && f.ready(sel) && <button className="big" onClick={power}>{t(f.changes(sel) ? l('变身', 'Change') : sel.troop?.ult.name ?? l('大招', 'The big one'))}{kbd('Q')}</button>}
          {phase === 'ult' && <button className="big" onClick={drop}>{t(l('就这儿', 'Here'))}{kbd('J')}</button>}
          {sel && (phase === 'moved' || phase === 'picked') && <button className={knock ? 'main' : ''} onClick={wait}>{t(knock ?? l('待机', 'Wait'))}{kbd('Z')}</button>}
          {sel && <button onClick={undo}>{t(phase === 'moved' ? l('撤回', 'Take it back') : l('取消', 'Cancel'))}{kbd('Esc')}</button>}
          {!sel && <button onClick={next}>{t(l('下一个人', 'Next'))}{kbd('Tab')}</button>}
          {!sel && <button className="main" onClick={() => void pass()}>{t(l('结束回合', 'End turn'))}{left ? <small>{t(l(`还有 ${left} 人没动`, `${left} still to go`))}</small> : null}{kbd('E')}</button>}
        </div>
      )}
      {phase === 'moved' && sel && <p className="em-hint">{t(f.alive(1).some((b) => f.can(sel, b)) ? l('点红格里的敌人开打', 'Tap somebody on a red square') : l('这里够不着敌人', 'Nobody in reach from here'))}</p>}
      {phase === 'picked' && <p className="em-hint">{t(l('点蓝格走过去，或直接点红格里的敌人', 'Tap a blue square to go there, or an enemy on red'))}</p>}
      {phase === 'free' && f.turn === 1 && !info && <p className="em-hint">{t(l('点一个自己人开始 · 红汤克清汤，清汤克番茄，番茄克红汤', 'Tap one of yours · Spicy beats clear, clear beats tomato, tomato beats spicy'))}</p>}
      {talk && <Talk key={talk.lines[0].say.zh} here lines={talk.lines} look={look} nameOf={nameOf} ding={ding} then={talk.done} onLine={spoken} />}
      {banner && <p key={banner.n} className={`em-banner ${banner.side ? 'foe' : ''}`}>{t(banner.say)}</p>}
      {up && <div className="em-up"><img src={pic(up.u)} alt="" /><h3>{t(up.u.name)} · Lv {up.lv}</h3><p>{Object.keys(up.got).map((k) => <span key={k}>{t(STAT[k as keyof Stats])} +1</span>)}</p></div>}
      {quit && <div className="em-ask"><p>{t(onTurn ? l('先走？进度存到这一回合开头，随时回来接着打。', 'Leave? It is kept from the start of this turn. Carry on whenever you like.') : l('不打了？这一场要从头来，之前的进度都在。', 'Leave? This fight starts over; everything before it is kept.'))}</p><button className="main" onClick={onLeave}>{t(l('离开', 'Leave'))}</button><button onClick={() => setQuit(false)}>{t(l('接着打', 'Stay'))}</button></div>}
    </div>
  )
}
