import { Canvas } from '@react-three/fiber'
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import { l } from '../cast'
import type { Sound } from '../life'
import { edge, ELS, formOf, type Grew, LINES, type LineId, type Move, nameOf, RACES, stageOf, TRAITS, type Trait } from '../mon'
import { type Entry, type Fighter, LONGEST, MonWar } from '../monwar'
import { Pic, type PicKey } from '../pics'
import { monPics } from './monpics'
import { Field, type Ground, type MonTags, Stage } from './Mon3d'
import './mon.css'

/** Six against six. It is your turn when one of yours is: a move, then whom it is meant for. */
monPics()
export type Report = { exp: number; coins: number; lessons: { k: number; was: { line: LineId; lv: number }; now: { line: LineId; lv: number }; grew: Grew[] }[]; got?: { line: LineId; lv: number; traits: Trait[] } | null; /** caught, but there was no room for it */ full?: boolean }
const Sign = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
const AIL: Record<string, L> = { burn: l('灼烧', 'Burning'), stun: l('麻痹', 'Stunned'), slow: l('减速', 'Slowed'), weak: l('虚弱', 'Weakened') }
const UP: Record<string, L> = { atk: l('攻击上升', 'Attack up'), def: l('防御上升', 'Defence up'), spd: l('速度上升', 'Pace up'), rage: l('怒气上涨', 'Rage up') }
const AIMS: Record<Move['aim'], L> = { near: l('打最前面的一个', 'the first in a lane'), far: l('打最后排的一个', 'somebody at the very back'), lane: l('打一整列', 'a whole lane'), rank: l('打一整排', 'a whole row'), all: l('打全体', 'everybody'), us: l('给全队', 'your whole side') }
export const pic = (m: { line: LineId; lv: number }) => `mon:${formOf(m)}` as PicKey
const FAST = 'm2.monwar'
const kept = () => { try { return JSON.parse(localStorage.getItem(FAST) ?? '{}') as { auto?: boolean; fast?: boolean } } catch { return {} } }

export default function MonFight({ gift, us, them, wild, title, before, after, ground, touch, ding, onOver, onClose }: { /** what your people are good at */ gift?: { rage: number; luck: number }; us: Entry[]; them: Entry[]; /** can be caught */ wild: boolean; title: L; before?: L; after?: { won: L; lost: L }; ground: Ground; touch: boolean; ding: (s: Sound) => void; /** the moment it is decided: what came of it */ onOver: (w: MonWar) => Report; onClose: () => void }) {
  const { t } = useLocale()
  const [w] = useState(() => new MonWar(us, them, Math.random, gift))
  const [field] = useState(() => new Field(w, { ail: (a) => t(AIL[a]), up: (a) => t(UP[a]), rise: t(l('还没倒！', 'Not yet!')), slip: t(l('挣脱了', 'Broke free')), skip: t(l('动不了', 'Cannot move')) }))
  const [tags] = useState<MonTags>(() => ({ bars: new Map(), air: null }))
  const [, tick] = useState(0)
  const [phase, setPhase] = useState<'hello' | 'busy' | 'mine' | 'done'>('hello')
  const [move, setMove] = useState<'hit' | 'ult' | 'ball'>('hit')
  const [on, setOn] = useState(-1)
  const [{ auto, fast }, setHow] = useState(() => ({ auto: !!kept().auto, fast: !!kept().fast }))
  const [round, setRound] = useState(1)
  const [big, setBig] = useState<Fighter | null>(null)
  const [report, setReport] = useState<Report | null>(null)
  const [quit, setQuit] = useState(false)
  const fn = useRef({ ding, onOver })
  useEffect(() => { fn.current = { ding, onOver }; field.speed = fast ? 2 : 1; try { localStorage.setItem(FAST, JSON.stringify({ auto, fast })) } catch { /* only for now, then */ } })
  const now = w.now
  /** who that could be meant for, given the move */
  const aimsOf = useCallback((m: 'hit' | 'ult' | 'ball'): Fighter[] => (!w.now ? [] : m === 'ball' ? w.alive(1) : w.aims(w.now, w.moveOf(w.now, m === 'ult').aim)), [w])
  const choose = useCallback((m: 'hit' | 'ult' | 'ball') => {
    if (!w.now || (m === 'ult' && !w.ready(w.now))) return
    const list = aimsOf(m)
    const best = m === 'ball' ? list.reduce((a, b) => (w.odds(b) > w.odds(a) ? b : a)) : list.reduce((a, b) => (w.guess(w.now!, b, m === 'ult') / b.hp > w.guess(w.now!, a, m === 'ult') / a.hp ? b : a))
    setMove(m); setOn(best.n)
  }, [w, aimsOf])
  const go = useCallback(() => { setPhase('busy'); field.push(w.take()); tick((n) => n + 1) }, [w, field])
  const strike = useCallback((m: 'hit' | 'ult' | 'ball', n: number) => {
    const f = w.all[n]
    if (!w.now || w.now.side || !f) return
    if (m === 'ball') w.toss(f); else w.act(m === 'ult', f)
    go()
  }, [w, go])
  // whoever is next, once the picture has caught up
  const next = useCallback(() => {
    if (w.notes.length) return go()
    if (w.over) {
      const r = fn.current.onOver(w)
      setReport(r)
      setPhase('done')
      fn.current.ding(w.over === 'won' ? 'win' : 'back')
      for (const q of r.lessons) { const f = w.all.find((u) => u.side === 0 && u.k === q.k); if (f && (q.now.line !== q.was.line || stageOf(q.now.lv) !== stageOf(q.was.lv))) { field.forms.set(f.n, { line: q.now.line, stage: stageOf(q.now.lv) }); const a = field.acts.get(f.n)!; a.gone = 0; window.setTimeout(() => fn.current.ding('morph'), 200) } }
      return
    }
    const u = w.now!
    if (u.side || auto) { const q = w.think(u); w.act(q.big, q.on); return go() }
    choose(w.ready(u) ? 'ult' : 'hit')
    setPhase('mine')
  }, [w, go, field, auto, choose])
  const step = useRef(next)
  useEffect(() => { step.current = next })
  useEffect(() => {
    field.ding = (s) => fn.current.ding(s)
    field.onRound = setRound
    field.onBig = (f) => { setBig(f); window.setTimeout(() => setBig((b) => (b === f ? null : b)), 1100) }
    field.idle = () => step.current()
    const id = window.setTimeout(() => step.current(), before ? 2100 : 1300)
    return () => { window.clearTimeout(id); field.idle = () => {} }
  }, [field, before])
  // turned on while it is your turn: it takes this one, too
  useEffect(() => { if (auto && phase === 'mine') step.current() }, [auto, phase])
  const aims = phase === 'mine' ? aimsOf(move) : []
  const wide = phase === 'mine' && now && move !== 'ball' ? w.hits(now, w.moveOf(now, move === 'ult').aim, w.all[on] ?? aims[0]) : []
  useEffect(() => { field.turn = phase === 'mine' && now ? now.n : -1; field.on = on; field.aims = phase === 'mine' ? aims.map((f) => f.n) : [] })
  const tap = (n: number) => {
    if (phase !== 'mine' || !now) return
    if (move !== 'ball' && w.moveOf(now, move === 'ult').aim === 'us') return strike(move, now.n)
    if (!aims.some((f) => f.n === n)) return
    // by touch the first tap shows what it would do, the second does it
    if (touch && on !== n) return setOn(n)
    strike(move, n)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.code
      const hit = (f: () => void) => { e.preventDefault(); e.stopPropagation(); if (!e.repeat) f() }
      if (k === 'Escape') return hit(() => (report ? onClose() : setQuit((q) => !q)))
      if (report) { if (k === 'Space' || k === 'Enter' || k === 'KeyE') hit(onClose); return }
      if (quit) return
      if (k === 'KeyR') return hit(() => setHow((h) => ({ ...h, auto: !h.auto })))
      if (k === 'KeyX') return hit(() => setHow((h) => ({ ...h, fast: !h.fast })))
      if (phase !== 'mine') return
      if (k === 'KeyJ' || k === 'Digit1') return hit(() => choose('hit'))
      if (k === 'KeyQ' || k === 'Digit2') return hit(() => choose('ult'))
      if ((k === 'KeyF' || k === 'Digit3') && wild) return hit(() => choose('ball'))
      const way = ['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(k) ? -1 : ['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS', 'Tab'].includes(k) ? 1 : 0
      if (way && aims.length) return hit(() => { const i = aims.findIndex((f) => f.n === on); setOn(aims[(i + way + aims.length) % aims.length].n) })
      if (k === 'Space' || k === 'Enter' || k === 'KeyE') hit(() => strike(move, aims.some((f) => f.n === on) ? on : aims[0].n))
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  })
  const kbd = (k: string) => !touch && <kbd>{k}</kbd>
  const facing = phase === 'mine' && now ? w.all[on] : null
  const m = now && move !== 'ball' ? w.moveOf(now, move === 'ult') : null
  const why = now && facing && m && m.aim !== 'us' && facing.side ? edge(LINES[now.line], LINES[facing.line]) : 1
  const show = facing && facing.side ? facing : null
  const line = (id: LineId) => LINES[id]
  return (
    <div className="mon" role="dialog" aria-label={t(title)}>
      <div className="mon-3d"><Canvas shadows dpr={[1, 1.6]} camera={{ fov: 36, near: 0.1, far: 90, position: [0, 6, 11] }}><Stage field={field} ground={ground} tags={tags} onTap={tap} onHover={(n) => { if (phase === 'mine' && aims.some((f) => f.n === n)) setOn(n) }} n={report ? 1 : 0} /></Canvas></div>
      <div className="mon-tags" ref={(e) => { tags.air = e }} aria-hidden>
        {w.all.map((u) => <div key={u.n} ref={(e) => { if (e) tags.bars.set(u.n, e); else tags.bars.delete(u.n) }} className={`mon-bar${u.side ? ' foe' : ''}${wide.includes(u) ? ' meant' : ''}`} style={{ '--el': ELS[line(u.line).el].color } as CSSProperties}><small>{u.lv}</small><i /><s /><u /></div>)}
      </div>
      <div className="mon-top"><b>{t(title)}</b><em>{t(l(`第 ${Math.min(round, LONGEST)} / ${LONGEST} 回合`, `Round ${Math.min(round, LONGEST)} of ${LONGEST}`))}</em>
        {gift && (wild ? gift.luck > 0 : gift.rage > 0) && <em className="mon-gift">{t(wild ? l(`抓捕机会 +${Math.round(gift.luck * 100)}%`, `Catching +${Math.round(gift.luck * 100)}%`) : l(`开场怒气 +${gift.rage}`, `Rage +${gift.rage} at the start`))}</em>}
        <div className="mon-order" aria-hidden>{w.order().slice(0, touch ? 5 : 8).map((u) => <span key={u.n} className={u.side ? 'foe' : ''}><Pic of={pic(u)} /></span>)}</div>
      </div>
      {!report && <div className="mon-tools">
        <button className={auto ? 'on' : ''} aria-pressed={auto} title={t(l('自动战斗', 'Fight by itself'))} aria-label={t(l('自动战斗', 'Fight by itself'))} onClick={() => setHow((h) => ({ ...h, auto: !h.auto }))}><Sign d="M4 12a8 8 0 0 1 14-5.300M20 12a8 8 0 0 1-14 5.300M18 3v4h-4M6 21v-4h4" />{kbd('R')}</button>
        <button className={fast ? 'on' : ''} aria-pressed={fast} title={t(l('两倍速', 'Twice as fast'))} aria-label={t(l('两倍速', 'Twice as fast'))} onClick={() => setHow((h) => ({ ...h, fast: !h.fast }))}><Sign d="M4 6l8 6-8 6ZM12 6l8 6-8 6Z" />{kbd('X')}</button>
        <button title={t(l('离开', 'Leave'))} aria-label={t(l('离开', 'Leave'))} onClick={() => setQuit(true)}><Sign d="M6 6l12 12M18 6 6 18" />{kbd('Esc')}</button>
      </div>}
      {before && phase === 'hello' && <p className="mon-says">{t(before)}</p>}
      {!before && phase === 'hello' && <p className="mon-says">{t(l(`野生的${nameOf(them[0].mon).zh}跳了出来！`, `A wild ${nameOf(them[0].mon).en}!`))}</p>}
      {big && <div key={`${big.n}-${round}`} className={`mon-big${big.side ? ' foe' : ''}`} style={{ '--el': ELS[line(big.line).el].color } as CSSProperties}><Pic of={pic(big)} /><div><small>{t(nameOf(big))}</small><b>{t(line(big.line).ult.name)}</b></div></div>}
      {phase === 'mine' && now && !quit && <>
        {show && <div className="mon-foe" style={{ '--el': ELS[line(show.line).el].color } as CSSProperties}>
          <Pic of={pic(show)} />
          <div><b>{t(nameOf(show))} <small>Lv {show.lv}</small></b><p><i>{t(ELS[line(show.line).el].name)}</i><i>{t(RACES[line(show.line).race].name)}</i><span>{show.hp} / {show.s.hp}</span></p>
            {move === 'ball' ? <p className="why">{t(l(`抓住的机会约 ${Math.round(w.odds(show) * 100)}%`, `About ${Math.round(w.odds(show) * 100)}% to catch`))}</p>
              : <p className={`why ${why > 1.05 ? 'good' : why < 0.95 ? 'bad' : ''}`}>{t(why > 1.05 ? l('克制', 'Strong') : why < 0.95 ? l('被克', 'Resisted') : l('普通', 'Even'))} ×{why.toFixed(2).replace(/0$/, '')} · {t(l('约', 'about'))} {w.guess(now, show, move === 'ult')}</p>}
          </div>
        </div>}
        <div className="mon-do" style={{ '--el': ELS[line(now.line).el].color } as CSSProperties}>
          <div className="mon-me"><Pic of={pic(now)} /><b>{t(nameOf(now))}<small>Lv {now.lv}</small></b></div>
          <button className={move === 'hit' ? 'on' : ''} onClick={() => (move === 'hit' ? strike('hit', on) : choose('hit'))}><b>{t(line(now.line).hit.name)}</b><small>{t(AIMS[line(now.line).hit.aim])}</small>{kbd('J')}</button>
          <button className={`ult${move === 'ult' ? ' on' : ''}`} disabled={!w.ready(now)} onClick={() => (move === 'ult' ? strike('ult', on) : choose('ult'))} style={{ '--m': now.rage / 100 } as CSSProperties}><b>{t(line(now.line).ult.name)}</b><small>{w.ready(now) ? t(AIMS[line(now.line).ult.aim]) : `${t(l('怒气', 'Rage'))} ${Math.floor(now.rage)} / 100`}</small>{kbd('Q')}</button>
          {wild && <button className={`ball${move === 'ball' ? ' on' : ''}`} onClick={() => (move === 'ball' ? strike('ball', on) : choose('ball'))}><b>{t(l('抓捕', 'Catch'))}</b><small>{t(l('打虚弱了更好抓', 'Weaker is easier'))}</small>{kbd('F')}</button>}
        </div>
        <p className="mon-hint">{t(touch ? l('选招式，点对手选目标，再点一次出手', 'Pick a move, tap a target, tap again') : l('点对手出手 · 方向键换目标 · 空格确定', 'Click a target · arrows change it · space to go'))}</p>
      </>}
      {quit && !report && <div className="mon-ask"><p>{t(wild ? l('现在走，这只就跑掉了。', 'Leave now and it is gone.') : l('认输离开？没有惩罚，也没有经验。', 'Give up? No penalty, and nothing learnt.'))}</p><button className="main" onClick={onClose}>{t(l('离开', 'Leave'))}</button><button onClick={() => setQuit(false)}>{t(l('接着打', 'Stay'))}</button></div>}
      {report && <div className="mon-end">
        <h2 className={w.over === 'won' ? 'won' : ''}>{t(report.got ? l(`抓到了${nameOf(report.got).zh}！`, `Caught: ${nameOf(report.got).en}!`) : w.over === 'won' ? l('赢了', 'Won') : l('输了', 'Lost'))}</h2>
        {after && <p>{t(w.over === 'won' ? after.lost : after.won)}</p>}
        {report.got && <div className="mon-got" style={{ '--el': ELS[line(report.got.line).el].color } as CSSProperties}><Pic of={pic(report.got)} /><p>{t(line(report.got.line).say)}<br /><small>{t(ELS[line(report.got.line).el].name)} · {t(RACES[line(report.got.line).race].name)} · {report.got.traits.map((q) => t(TRAITS[q].name)).join(' ')}</small>{report.full && <em>{t(l('盒子满了，它先回野外了', 'No room left, so it went back'))}</em>}</p></div>}
        <ul>{report.lessons.map((q) => (
          <li key={q.k}><Pic of={pic(q.now)} /><b>{t(nameOf(q.now))}</b><small>Lv {q.was.lv}{q.now.lv > q.was.lv ? ` → ${q.now.lv}` : ''}</small>{q.grew.map((e) => <em key={e.now}>{t(l(`进化！获得「${TRAITS[e.trait].name.zh}」`, `Evolved! ${TRAITS[e.trait].name.en}`))}</em>)}</li>
        ))}</ul>
        <p className="mon-pay">{t(l(`每只 +${report.exp} 经验`, `+${report.exp} experience each`))}{report.coins > 0 && ` · +${report.coins} M2 Coin`}</p>
        <button className="main" autoFocus={!touch} onClick={onClose}>{t(l('好', 'Done'))}{kbd('Space')}</button>
      </div>}
    </div>
  )
}
