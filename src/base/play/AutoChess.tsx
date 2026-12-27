import { tally } from '../stats'
import { Canvas } from '@react-three/fiber'
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import { BONDS, bondsOf, Lobby, NEED, oddsAt, type Piece, SIZE } from '../chess/auto'
import { cast, KIN, type Kin, type Role, ROLES, type Troop } from '../chess/troop'
import type { FormId, HeroId } from '../game'
import type { Guest, GuestId } from '../guests'
import type { Sound } from '../life'
import { type Doll, Raft, Show, SIDE, type Tags, type Touch } from './Auto3d'
import './autochess.css'

/** 《摸鱼之弈》: six at a pond. You choose who comes; what they do there is their business. */
const l = (zh: string, en: string): L => ({ zh, en })
const PRICE = ['', '#b8c4cc', '#6ad48a', '#5aa8ff', '#c88aff', '#ffc84a']
const MARK = { ...KIN, ...ROLES }
const KEY = 'm2.autochess'
const best = () => { try { return Number(localStorage.getItem(KEY)) || 0 } catch { return 0 } }
const Sign = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
const COIN = 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM9 9h6v6H9Z'

export default function AutoChess({ self, friends, touch, face, ding, onRoll, onClose, onWin }: { self: HeroId | GuestId; friends: Guest[]; touch: boolean; face: (id: HeroId | GuestId | FormId) => string; ding: (s: Sound) => void; onRoll: (on: boolean) => void; onClose: () => void; onWin: () => void }) {
  const { t } = useLocale()
  const fresh = useCallback(() => new Lobby(Math.floor(Math.random() * 1e9), cast(friends)), [friends])
  const [g, setG] = useState(fresh)
  const [, tick] = useState(0)
  const again = useCallback(() => tick((n) => n + 1), [])
  const [show] = useState(() => new Show())
  const tags = useRef<Tags>({ heads: new Map(), air: null })
  const [picked, setPicked] = useState<number | null>(null)
  const [quick, setQuick] = useState(1)
  const [news, setNews] = useState<{ word: L; tone: string } | null>(null)
  const [about, setAbout] = useState<Kin | Role | null>(null)
  const [help, setHelp] = useState(() => !best())
  const [quit, setQuit] = useState(false)
  const [record, setRecord] = useState(best)
  if (import.meta.env.DEV) (window as unknown as { m2auto: unknown }).m2auto = { g, show }
  useEffect(() => { onRoll(true); return () => onRoll(false) }, [onRoll])
  useEffect(() => { show.ding = ding; show.speed = quick; show.miss = t(l('闪', 'miss')); show.word = (q) => t(q.ult.name ?? q.name) }, [show, ding, quick, t])
  const me = g.me
  const [phase, foe] = [g.phase, g.seats[g.foe]]
  const at = (p: Piece, i: number): [number, number] => p.at ?? [i, SIDE]
  const bench = g.onBench(me)
  // who stands where: before the doors shut, and after
  const dolls: Doll[] = g.fight
    ? [...g.fight.mobs.map((m): Doll => ({ key: `m${m.n}`, t: m.t, star: m.star, side: m.side, mob: m, x: m.x, z: m.z })), ...bench.map((p, i): Doll => ({ key: `p${p.n}`, t: g.of(p.id), star: p.star, side: 0, piece: p, x: i, z: SIDE }))]
    : me.own.map((p): Doll => { const [x, z] = at(p, bench.indexOf(p)); return { key: `p${p.n}`, t: g.of(p.id), star: p.star, side: 0, piece: p, x, z } })
  const bonds = bondsOf(g.onBoard(me).map((p) => p.id), g.of)
  const chosen = me.own.find((p) => p.n === picked) ?? null
  useEffect(() => { show.picked = chosen ? `p${chosen.n}` : null }, [show, chosen])
  const no = useCallback((word: L) => { ding('miss'); setNews({ word, tone: 'no' }) }, [ding])
  useEffect(() => { if (!news) return; const id = window.setTimeout(() => setNews(null), news.tone === 'no' ? 1300 : 1700); return () => window.clearTimeout(id) }, [news])

  const buy = useCallback((i: number) => {
    const id = me.shop[i]
    if (!id) return
    const r = g.buy(me, i)
    if (r === 'no') return no(g.of(id).cost > me.gold ? l('钱不够', 'Not enough gold') : l('备战席满了，先上场或者卖掉几个', 'The rail is full. Field or sell somebody'))
    ding(r === 'star' ? 'gold' : 'coin')
    if (r === 'star') setNews({ word: l(`${g.of(id).name.zh} 升星！`, `${g.of(id).name.en}: a star up!`), tone: 'good' })
    again()
  }, [g, me, no, ding, again])
  const roll = useCallback(() => { if (!g.roll(me)) return no(l('刷新要 2 金', 'A new row costs 2')); ding('pick'); again() }, [g, me, no, ding, again])
  const learn = useCallback(() => { if (!g.learn(me)) return no(me.level >= 9 ? l('已经满级', 'As high as it goes') : l('升级要 4 金', 'Learning costs 4')); ding('standby'); again() }, [g, me, no, ding, again])
  const arrange = useCallback(() => { if (g.phase !== 'shop') return; g.arrange(me); ding('swing'); setPicked(null); again() }, [g, me, ding, again])
  const sell = useCallback(() => { if (chosen && g.sell(me, chosen.n)) { ding('coin'); setPicked(null); again() } }, [g, me, chosen, ding, again])
  const keep = useCallback(() => { me.keep = !me.keep; ding('pick'); again() }, [me, ding, again])
  const begin = useCallback(() => {
    if (g.phase !== 'shop') return
    if (!g.onBoard(me).length) return no(l('先放一个人上场', 'Put somebody on the raft first'))
    const f = g.begin()
    if (!f) return
    setPicked(null); show.acts.clear(); show.start(f); ding('horn'); again()
  }, [g, me, show, no, ding, again])
  const wait = useRef(0)
  useEffect(() => {
    show.over = () => {
      const won = show.fight?.over
      ding(won === 0 ? 'win' : won === 1 ? 'doh' : 'back')
      setNews({ word: won === 0 ? l('赢了！', 'Won!') : won === 1 ? l('输了', 'Lost') : l('平局，两边都扣血', 'A draw. It costs both'), tone: won === 0 ? 'good' : 'bad' })
      wait.current = window.setTimeout(() => {
        g.end(); show.stop(); show.acts.clear(); again()
        if (g.phase === 'over') { const place = g.me.place; tally('auto', place === 1); if (place === 1) onWin(); const was = best(); if (!was || place < was) { try { localStorage.setItem(KEY, String(place)) } catch { /* only for today */ } setRecord(place) } ding(place < 4 ? 'win' : 'back') }
      }, 1500)
    }
    return () => window.clearTimeout(wait.current)
  }, [show, g, ding, again, onWin])
  const restart = useCallback(() => { window.clearTimeout(wait.current); show.stop(); show.acts.clear(); setPicked(null); setG(fresh()) }, [show, fresh])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const stop = () => { e.preventDefault(); e.stopPropagation() }
      if (e.code === 'Escape') { stop(); if (help) return setHelp(false); if (picked !== null) return setPicked(null); if (g.phase === 'over') return onClose(); return setQuit((q) => !q) }
      if (e.repeat || quit || help || g.phase === 'over') return
      if (/^Digit[1-5]$/.test(e.code)) { stop(); return buy(Number(e.code[5]) - 1) }
      const does = { KeyR: roll, KeyF: learn, KeyQ: arrange, KeyE: sell, KeyL: keep, Space: begin, KeyX: () => setQuick((q) => (q === 1 ? 2.5 : 1)) }[e.code]
      if (does) { stop(); does() }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [help, quit, picked, g, buy, roll, learn, arrange, sell, keep, begin, onClose])

  const under = (q: Touch) => (q.rail ? bench[q.x] ?? null : g.phase === 'shop' ? me.own.find((p) => p.at && p.at[0] === q.x && p.at[1] === q.z) ?? null : null)
  const lifted = useRef<Piece | null>(null)
  const settle = (p: Piece, q: Touch) => {
    if (g.phase !== 'shop') return
    if (q.rail) { if (p.at && !g.place(me, p.n, null)) no(l('备战席满了', 'The rail is full')); else ding('pick') } else if (q.z < SIZE / 2) { if (q.z > -2) no(l('那边是对面的地盘', 'That half is theirs')) } else if (g.place(me, p.n, [q.x, q.z])) ding('pop')
    else if (!p.at && g.onBoard(me).length >= me.level) no(l(`${me.level} 级只能上 ${me.level} 个，先升级`, `Level ${me.level} fields ${me.level}. Learn first`))
    setPicked(null); again()
  }
  const kbd = (k: string) => (touch ? null : <kbd>{k}</kbd>)
  const chip = (k: Kin | Role) => <i key={k} title={t(MARK[k].name)}><Sign d={MARK[k].d} /></i>
  const card = (q: Troop, star: number) => { const ps = [...q.kin, q.role]; return <><img src={face(q.id as HeroId)} alt="" /><div><b>{t(q.name)} {'★'.repeat(star)}</b><p className="ac-chips">{ps.map((k) => <span key={k}><Sign d={MARK[k].d} />{t(MARK[k].name)}</span>)}</p><p>{t(l(`大招：${q.ult.name?.zh ?? ''}`, `Big move: ${q.ult.name?.en ?? ''}`))}</p></div></> }
  const ranks = useMemo(() => [...g.seats].sort((a, b) => b.hp - a.hp || a.place - b.place), [g, g.round, g.phase]) // oxlint-disable-line react-hooks/exhaustive-deps
  const kinds = (Object.keys(bonds.n) as (Kin | Role)[]).sort((a, b) => (bonds.tier[b] ?? 0) - (bonds.tier[a] ?? 0) || bonds.n[b]! - bonds.n[a]!)
  const odds = oddsAt(me.level)
  return (
    <div className="autochess" role="dialog" aria-label={t(l('摸鱼之弈', 'Pond Tactics'))} onContextMenu={(e) => e.preventDefault()}>
      <Canvas dpr={[1, 1.75]} camera={{ fov: 38, near: 0.1, far: 80 }}>
        <Raft show={show} dolls={dolls} tags={tags.current} open={!!chosen && phase === 'shop'}
          onDown={(q) => { lifted.current = under(q); return !!lifted.current }}
          onMove={(q) => { const p = lifted.current; if (p && g.phase === 'shop') show.hold = { key: `p${p.n}`, x: q.fx, z: q.fz } }}
          onUp={(q, moved) => {
            const p = lifted.current
            lifted.current = null; show.hold = null
            if (moved) { if (p) settle(p, q); return }
            // a tap picks somebody up, the next says where
            if (chosen && under(q) !== chosen && g.phase === 'shop' && (!p || !chosen.at === !p.at || !q.rail)) return settle(chosen, q)
            setPicked(p && p !== chosen ? p.n : null); if (p) ding('pick')
          }} />
      </Canvas>
      <div className="ac-tags" ref={(e) => { tags.current.air = e }} aria-hidden>
        {dolls.map((d) => <div key={d.key} ref={(e) => { if (e) tags.current.heads.set(d.key, e); else tags.current.heads.delete(d.key) }} className={`ac-head ${d.side ? 'foe' : ''} s${d.star}`}><em>{'★'.repeat(d.star)}</em>{d.mob && <span><i /><u /><s /></span>}</div>)}
      </div>
      <header className="ac-top"><b>{t(l(`第 ${g.round} 回合`, `Round ${g.round}`))}</b><span>{t(phase === 'fight' ? l(`对战：${foe.name.zh}`, `Against: ${foe.name.en}`) : l(`下一个对手：${foe.name.zh}`, `Next: ${foe.name.en}`))}</span></header>
      <ul className="ac-kin">{kinds.map((k) => { const [n, tier, need] = [bonds.n[k]!, bonds.tier[k] ?? 0, BONDS[k].at]; return <li key={k} className={`t${tier}`}><button onClick={() => setAbout(about === k ? null : k)} aria-expanded={about === k}><Sign d={MARK[k].d} /><b>{t(MARK[k].name)}</b><small>{n}/{need[Math.min(tier, need.length - 1)]}</small></button>{about === k && <p>{need.map((q, i) => <span key={q} className={tier > i ? 'on' : ''}>{q}：{t(BONDS[k].does[i])}</span>)}</p>}</li> })}</ul>
      <ol className="ac-seats">{ranks.map((s) => <li key={s.n} className={`${s.n ? '' : 'me'} ${s.hp <= 0 ? 'out' : ''} ${s.n === g.foe && phase !== 'over' ? 'foe' : ''}`}><span>{t(s.name)}</span><b>{s.hp}</b><i style={{ '--k': s.hp / 60 } as CSSProperties} /></li>)}</ol>
      <div className="ac-tools"><button aria-label={t(l('怎么玩', 'How to play'))} title={t(l('怎么玩', 'How to play'))} onClick={() => setHelp(true)}><Sign d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17.500v.1" /></button><button className={quick > 1 ? 'on' : ''} aria-label={t(l('打快点', 'Faster'))} title={t(l('打快点', 'Faster'))} onClick={() => setQuick(quick === 1 ? 2.5 : 1)}><Sign d="M4 6l7 6-7 6ZM12 6l7 6-7 6Z" />{kbd('X')}</button><button aria-label={t(l('离开', 'Leave'))} onClick={() => (phase === 'over' ? onClose() : setQuit(true))}><Sign d="M6 6l12 12M18 6 6 18" /></button></div>
      {phase !== 'over' && (
        <footer className="ac-shop">
          <div className="ac-me">
            <p className="ac-gold"><Sign d={COIN} />{me.gold}<small>{t(l(`下回合 +${g.income(me)}`, `+${g.income(me)} next`))}</small></p>
            <p title={odds.map((o, i) => `${i + 1}: ${o}%`).join('  ')}>{t(l(`${me.level} 级 · 上场 ${g.onBoard(me).length}/${me.level}`, `Level ${me.level} · ${g.onBoard(me).length}/${me.level} out`))}</p>
            <i className="ac-xp" style={{ '--k': me.level >= 9 ? 1 : me.xp / NEED[me.level] } as CSSProperties} />
            <div><button onClick={learn} disabled={me.level >= 9}>{t(l('升级 4', 'Learn 4'))}{kbd('F')}</button><button onClick={roll}>{t(l('刷新 2', 'New row 2'))}{kbd('R')}</button></div>
          </div>
          <div className="ac-row">{me.shop.map((id, i) => {
            if (!id) return <span key={i} className="ac-sold" />
            const q = g.of(id); const have = me.own.filter((p) => p.id === id && p.star === 1).length
            return <button key={i} className={`ac-buy ${have === 2 ? 'three' : have ? 'have' : ''} ${q.cost > me.gold ? 'dear' : ''}`} style={{ '--c': PRICE[q.cost] } as CSSProperties} onClick={() => buy(i)}><img src={face(q.id as HeroId)} alt="" draggable={false} /><b>{t(q.name)}</b><span>{[...q.kin, q.role].map(chip)}</span><em><Sign d={COIN} />{q.cost}</em>{kbd(String(i + 1))}</button>
          })}</div>
          <div className="ac-go">
            <button className={me.keep ? 'on' : ''} onClick={keep} title={t(l('这一排留到下回合', 'Keep this row for the next round'))}>{t(me.keep ? l('已锁定', 'Kept') : l('锁定', 'Keep'))}{kbd('L')}</button>
            <button onClick={arrange} disabled={phase !== 'shop'}>{t(l('自动布阵', 'Place them for me'))}{kbd('Q')}</button>
            <button className="main" onClick={begin} disabled={phase !== 'shop'}>{t(phase === 'fight' ? l('打着呢', 'At it') : l('开打', 'Go'))}{kbd(t(l('空格', 'Space')))}</button>
          </div>
        </footer>
      )}
      {chosen && phase !== 'over' && <aside className="ac-card" style={{ '--c': PRICE[g.of(chosen.id).cost] } as CSSProperties}>{card(g.of(chosen.id), chosen.star)}{!(phase === 'fight' && chosen.at) && <button onClick={sell}>{t(l(`卖掉 +${g.price(chosen)}`, `Sell +${g.price(chosen)}`))}{kbd('E')}</button>}</aside>}
      {news && <p className={`ac-news ${news.tone}`} role="status">{t(news.word)}</p>}
      {help && (
        <div className="ac-ask"><h2>{t(l('摸鱼之弈', 'Pond Tactics'))}</h2>
          <ul>{[l('买人放到木筏上（点一下再点格子，或者直接拖），打起来就不用管了', 'Buy people and put them on the raft: tap and tap, or drag. The fighting they do themselves'), l('三个一样的合成一个更强的', 'Three of the same become one that is better'), l('同类站一起有加成，看左上角', 'Those who belong together help each other: top left'), l('攒钱有利息：每 10 金多 1 金，最多 5 金', 'Savings earn: 1 for every 10, up to 5'), l('没有倒计时，活到最后就赢', 'No clock. Be the last one with any health')].map((s) => <li key={s.en}>{t(s)}</li>)}</ul>
          {!!friends.length && <p>{t(l('你认识的人也在牌池里：「老友」', 'The people you know are in it too: Old friends'))}</p>}
          <button className="main" onClick={() => setHelp(false)}>{t(l('知道了', 'All right'))}</button></div>
      )}
      {quit && <div className="ac-ask"><p>{t(l('不玩了？这一局不会保存。', 'Leaving? This game will not be kept.'))}</p><button className="main" onClick={onClose}>{t(l('离开', 'Leave'))}</button><button onClick={() => setQuit(false)}>{t(l('接着玩', 'Stay'))}</button></div>}
      {phase === 'over' && <div className="ac-ask end"><img src={face(self)} alt="" /><h1>{t(l(`第 ${me.place} 名`, `Number ${me.place}`))}</h1><p>{t(me.place === 1 ? l('全场就剩你一个，鱼都给你鼓掌。+8 M2 Coin', 'Nobody left but you. The fish applaud. +8 M2 Coin') : me.place < 4 ? l('前三，可以吹一天', 'In the top three. Worth a day of bragging') : l('下次一定', 'Next time, surely'))}</p>{!!record && <small>{t(l(`最好成绩：第 ${record} 名`, `Best so far: ${record}`))}</small>}<div><button className="main" onClick={restart}>{t(l('再来一局', 'Again'))}</button><button onClick={onClose}>{t(l('离开', 'Leave'))}</button></div></div>}
    </div>
  )
}
