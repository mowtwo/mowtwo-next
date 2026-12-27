import { tally } from '../stats'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { L } from '../../i18n/types'
import { useLocale } from '../../i18n/context'
import type { Sound } from '../life'
import { hurl, PICTURE, THROWN, type Thrown } from './air'
import { Chief } from './Chief'
import { able, aimed, CARDS, CHIEFS, cutsLeft, deal, type Event, foes, type Kind, mover, play, type Seat, shuffle, type State, think, type Who, WHO } from './brawl'

/** The table for the card fight: you, the landlord, against two, and a good deal of flying food. */
const l = (zh: string, en: string): L => ({ zh, en })
const NAME: Record<Thrown, L> = { egg: l('鸡蛋', 'An egg'), leaf: l('白菜', 'A cabbage'), shoe: l('拖鞋', 'A shoe'), rose: l('鲜花', 'Flowers') }
const SAY = {
  slow: [l('快点吧，我等到花儿都谢了', 'Any day now. My flowers have wilted'), l('地主是不是去种地了？', 'Has the landlord gone off to farm?'), l('你掉线了吗？', 'Has your line gone dead?')],
  hurt: [l('嘶——你等着！', 'Ow— just you wait!'), l('就这？挠痒痒呢', 'Is that all? It tickles'), l('我记住你了', 'I will remember that')],
  heal: [l('干饭人，干饭魂', 'I fight on my stomach'), l('吃饱了才有力气斗地主', 'Nobody beats a landlord hungry')],
  hit: [l('哈哈，掉血了吧！', 'Ha! Felt that one?'), l('地主家也没有余粮了', 'So the landlord has nothing left either')],
  fury: [l('队友你会不会玩啊！', 'Partner, have you ever played this?'), l('打不过牌，我还丢不过你？', 'If I cannot win, I can still throw'), l('这游戏本来就是射击游戏！', 'This was always a shooting game!'), l('全体都有，开火！', 'All guns, fire!'), l('这局不算，再来！', 'This one does not count!')],
  back: [l('还丢？看我的！', 'More? Right, my turn!'), l('来啊，互相伤害啊', 'Fine. Let us both suffer')],
  rose: [l('哟，今天嘴这么甜', 'Well, aren’t you sweet'), l('花收下，地主照斗', 'Thank you. I am still coming for you')],
  nope: [l('就这点小聪明', 'Saw that coming'), l('早看穿你了', 'I know you too well')],
  alone: [l('兄弟你走好，我替你丢两个', 'Rest well, brother. These are for you')],
}
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)]
const Heart = ({ on }: { on: boolean }) => <svg viewBox="0 0 12 12" className={on ? 'on' : ''} aria-hidden><path d="M6 11 1 6 1 3 3 1 6 3 9 1 11 3 11 6Z" /></svg>
const rank = (n: number): L => (n >= 60 ? l('枪神', 'gunslinger') : n >= 25 ? l('神射手', 'sharpshooter') : n >= 8 ? l('新兵', 'recruit') : n ? l('手有点生', 'out of practice') : l('一枪未发，正人君子', 'not one shot fired: a gentleman'))

export default function Trio({ ding, onClose, onWin }: { ding: (s: Sound) => void; onClose: () => void; onWin: (rounds: number) => void }) {
  const { t } = useLocale()
  const [g, setG] = useState<State | null>(null)
  const [sel, setSel] = useState<number[]>([])
  const [note, setNote] = useState<Event | null>(null)
  const [shown, setShown] = useState<{ k: Kind; by: Seat; n: number }[]>([])
  const [talk, setTalk] = useState<(L | null)[]>([null, null, null])
  const [shots, setShots] = useState({ mine: 0, theirs: 0 })
  const [help, setHelp] = useState(false)
  const air = useRef<HTMLDivElement>(null)
  const seats = useRef<(HTMLElement | null)[]>([])
  const live = useRef({ timers: new Set<number>(), hush: [0, 0, 0], got: [0, 0, 0], count: 0, heard: 0 })
  const later = useCallback((ms: number, f: () => void) => { const id = window.setTimeout(() => { live.current.timers.delete(id); f() }, ms); live.current.timers.add(id) }, [])
  useEffect(() => { const w = live.current; return () => w.timers.forEach((id) => window.clearTimeout(id)) }, [])

  const speak = useCallback((who: Seat, line: L) => {
    const n = ++live.current.hush[who]
    setTalk((was) => was.map((x, i) => (i === who ? line : x)))
    later(2400, () => { if (live.current.hush[who] === n) setTalk((was) => was.map((x, i) => (i === who ? null : x))) })
  }, [later])
  /** loud enough to hear, not so often that it hurts */
  const splat = useCallback((s: Sound) => { const now = performance.now(); if (now - live.current.heard > 90) { live.current.heard = now; ding(s) } }, [ding])
  const toss = useCallback((from: Seat, to: Seat, what: Thrown) => {
    const [a, b, o] = [seats.current[from], seats.current[to], air.current]
    if (!a || !b || !o) return
    setShots((s) => (from ? { ...s, theirs: s.theirs + 1 } : { ...s, mine: s.mine + 1 }))
    hurl(o, a, b, what, () => { splat(what === 'rose' ? 'pick' : what === 'shoe' ? 'slap' : 'splash'); b.animate([{ transform: 'translate(0)' }, { transform: `translate(${what === 'rose' ? 0 : 5}px, 2px)` }, { transform: 'translate(0)' }], 140) })
  }, [splat])
  const burst = useCallback((from: Seat, to: () => Seat, n: number, gap = 130) => {
    for (let i = 0; i < n; i++) later(i * gap + Math.random() * 60, () => toss(from, to(), Math.random() < 0.72 ? 'egg' : pick(['leaf', 'shoe'] as Thrown[])))
  }, [later, toss])
  /** you threw something; they do not always take it lying down */
  const mine = (to: Seat, what: Thrown) => {
    toss(0, to, what)
    if (what === 'rose') { if (Math.random() < 0.4) later(600, () => speak(to, pick(SAY.rose))); return }
    const n = ++live.current.got[to]
    if (n % 5 === 0) later(500, () => { speak(to, pick(SAY.back)); burst(to, () => 0, 3 + Math.min(9, n / 5)) })
  }

  const news = useCallback((s: State) => {
    for (const e of s.news) {
      if (e.what === 'play' && e.k) {
        const k = e.k
        setShown((was) => [...was.slice(-2), { k, by: e.by, n: ++live.current.count }])
        ding(k === 'cut' ? 'swing' : k === 'ward' ? 'clang' : k === 'rice' ? 'bite' : k === 'rain' ? 'whirr' : k === 'nope' ? 'mark' : 'pick')
        if (k === 'rice' && e.by && Math.random() < 0.5) speak(e.by, pick(SAY.heal))
      }
      if (e.what === 'hurt') {
        ding('slap')
        seats.current[e.by]?.animate([{ filter: 'brightness(3)' }, { filter: 'none' }], 320)
        if (e.by) { if (Math.random() < 0.55) { speak(e.by, pick(SAY.hurt)); burst(e.by, () => 0, 1 + Math.floor(Math.random() * 3)) } } else if (e.to && Math.random() < 0.5) speak(e.to, pick(SAY.hit))
      }
      if (e.what === 'nope' && e.by) speak(e.by, pick(SAY.nope))
      if (e.what === 'fall' && e.by && s.over === null) { ding('boom'); const left = foes(s, 0)[0]; later(700, () => { speak(left, SAY.alone[0]); burst(left, () => 0, 14, 110) }) }
    }
    setNote(s.news.findLast((e) => e.what !== 'play' && e.what !== 'draw' && e.what !== 'turn') ?? null)
  }, [burst, ding, later, speak])
  const step = useCallback((m: Parameters<typeof play>[1]) => {
    if (!g) return
    const s = play(g, m)
    if (s === g) return ding('miss')
    setSel([])
    setG(s)
    news(s)
    if (s.over !== null) { later(500, () => ding(s.over ? 'win' : 'doh')); tally('trio', !!s.over); if (s.over) { onWin(s.round); burst(1, () => 0, 16, 120); burst(2, () => 0, 16, 120); speak(1, pick(SAY.fury)) } }
  }, [g, ding, news, later, onWin, burst, speak])

  const me = g ? mover(g) : 0
  const my = !!g && g.over === null && me === 0
  const hand = g?.sides[0].hand ?? []
  const none = my && !!g?.ask && g.ask.why !== 'drop' && !hand.some((c) => able(g, c.k))
  // the others take a moment; and so do you when there is nothing you could do
  useEffect(() => {
    if (!g || g.over !== null) return
    if (!my) { const id = window.setTimeout(() => step(think(g)), g.ask ? 620 : 950); return () => window.clearTimeout(id) }
    if (none) { const id = window.setTimeout(() => step({ t: 'pass' }), 700); return () => window.clearTimeout(id) }
    const id = window.setInterval(() => { const who = pick(foes(g, 0)); speak(who, pick(SAY.slow)); burst(who, () => 0, 1 + Math.floor(Math.random() * 3)) }, 16000)
    return () => window.clearInterval(id)
  }, [g, my, none, step, speak, burst])
  // losing badly: the cards hardly matter any more
  const doomed = !!g && g.over === null && foes(g, 0).reduce<number>((n, i) => n + g.sides[i].hp, 0) <= 3 && g.sides[0].hp > 1
  const latest = useRef(g)
  useEffect(() => { latest.current = g })
  useEffect(() => {
    if (!doomed) return
    const id = window.setInterval(() => {
      const now = latest.current
      if (document.hidden || !now || now.over !== null) return
      const who = pick(foes(now, 0))
      if (Math.random() < 0.4) speak(who, pick(SAY.fury))
      // one's partner gets a share, dead or alive
      burst(who, () => (Math.random() < 0.68 ? 0 : ((3 - who) as Seat)), 4 + Math.floor(Math.random() * 7), 105)
    }, 1900)
    return () => window.clearInterval(id)
  }, [doomed, speak, burst])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.code === 'Escape') { e.stopPropagation(); if (help) setHelp(false); else onClose() } }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [onClose, help])

  const begin = (who: Who) => {
    const [a, b] = shuffle(WHO.filter((w) => w !== who), Math.random)
    Object.assign(live.current, { got: [0, 0, 0] })
    setShots({ mine: 0, theirs: 0 }); setShown([]); setNote(null); setSel([]); setTalk([null, null, null])
    ding('standby')
    setG(deal([who, a, b]))
  }
  const x = <button className="base-x" aria-label={t(l('不玩了', 'Leave the table'))} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
  if (!g) return (
    <div className="play trio pick">
      {x}
      <h2>{t(l('三国牌 · 斗地主', 'Three Kingdoms: beat the landlord'))}</h2>
      <p>{t(l('你是地主，一个打两个：多 1 点血，每回合多摸一张、多砍一刀。选一位武将', 'You are the landlord, one against two: a life more, a card more and a strike more every turn. Choose who you are'))}</p>
      <div className="trio-row">
        {WHO.map((w) => (
          <button key={w} style={{ '--c': CHIEFS[w].color } as React.CSSProperties} onClick={() => begin(w)}>
            <Chief who={w} /><b>{t(CHIEFS[w].name)}</b><span className="hp">{Array.from({ length: CHIEFS[w].hp }, (_, i) => <Heart key={i} on />)}</span><em>{t(CHIEFS[w].skill)}</em><small>{t(CHIEFS[w].say)}</small>
          </button>
        ))}
      </div>
    </div>
  )

  const one = hand.find((c) => c.id === sel[0])
  const dropping = my && g.ask?.why === 'drop' ? g.ask.n : 0
  const aim = my && !g.ask && one && aimed(one.k)
  const targets = aim ? foes(g, 0).filter((i) => one.k !== 'raid' || g.sides[i].hand.length) : []
  const tap = (id: number) => {
    if (!my) return
    ding('pick')
    if (dropping) return setSel((s) => (s.includes(id) ? s.filter((i) => i !== id) : [...s, id].slice(-dropping)))
    const c = hand.find((q) => q.id === id)!
    if (sel[0] === id && able(g, c.k)) {
      if (g.ask || !aimed(c.k)) return step({ t: 'play', id })
      if (targets.length === 1) return step({ t: 'play', id, at: targets[0] })
      return setSel([])
    }
    setSel(sel[0] === id ? [] : [id])
  }
  const nameOf = (i: Seat) => t(CHIEFS[g.sides[i].who].name)
  const by = g.ask ? nameOf(g.ask.from) : ''
  const says = (): string => {
    if (g.over !== null) return ''
    if (!my) return t(l(`${nameOf(me)}在想…`, `${nameOf(me)} is thinking…`))
    const a = g.ask
    if (!a) return one ? (able(g, one.k) ? t(CARDS[one.k].say) + (aim ? t(l('。点一个对手', '. Tap one of them')) : t(l('。再点一次打出去', '. Tap again to play it'))) : one.k === 'cut' && !cutsLeft(g, 0) ? t(l('这回合的「斩」用完了', 'No more strikes this turn')) : t(l('现在用不上：', 'Not now: ')) + t(CARDS[one.k].say)) : t(l('轮到你了，点一张牌', 'Your turn. Tap a card'))
    if (a.why === 'drop') return t(l(`手牌太多，选 ${a.n} 张丢掉（还差 ${a.n - sel.length} 张）`, `Too many cards: choose ${a.n} to lose`))
    if (none) return t(l('没有能用的牌…', 'Nothing you can do about it…'))
    if (a.why === 'ward') return a.by === 'rain' ? t(l('箭雨来了！出「挡」或者「识破」', 'Arrows! A parry, or see through it')) : t(l(`${by}砍过来了！出「挡」吗？`, `${by} strikes at you! Parry?`))
    if (a.why === 'dare') return t(l(`${by}找你单挑，出「斩」！`, `${by} challenges you: strike back!`))
    if (a.why === 'nope') return t(l(`${by}对你用「${CARDS[a.card].name.zh}」，要识破吗？`, `${by} plays ${CARDS[a.card].name.en} on you. See through it?`))
    return t(l('你倒下了！吃一口「粮草」还能站起来', 'You are down! Rations would get you up again'))
  }
  const Seatd = ({ i }: { i: Seat }) => {
    const p = g.sides[i]
    const can = targets.includes(i)
    return (
      <div className={`trio-seat s${i} ${me === i && g.over === null ? 'turn' : ''} ${can ? 'aim' : ''} ${p.hp <= 0 ? 'out' : ''}`} style={{ '--c': CHIEFS[p.who].color } as React.CSSProperties}>
        <button ref={(e) => { seats.current[i] = e }} disabled={!can} onClick={() => one && step({ t: 'play', id: one.id, at: i })} aria-label={nameOf(i)}><Chief who={p.who} />{p.bow && <i className="bow">{CARDS.bow.mark}</i>}</button>
        <div>
          <b>{nameOf(i)}<small>{i ? t(l('农民', 'farmer')) : t(l('地主', 'landlord'))}</small></b>
          <span className="hp">{Array.from({ length: p.max }, (_, k) => <Heart key={k} on={k < p.hp} />)}</span>
          <span title={t(CHIEFS[p.who].say)}>{i ? t(l(`手牌 ${p.hand.length}`, `${p.hand.length} cards`)) : t(CHIEFS[p.who].skill)}</span>
          {!!i && g.over === null && <span className="throw">{THROWN.map((w) => <button key={w} aria-label={t(NAME[w])} title={t(NAME[w])} onClick={() => mine(i, w)} dangerouslySetInnerHTML={{ __html: PICTURE[w] }} />)}</span>}
        </div>
        {talk[i] && <q>{t(talk[i]!)}</q>}
      </div>
    )
  }
  const told = (e: Event): string => {
    const [a, b] = [nameOf(e.by), e.to === undefined ? '' : nameOf(e.to)]
    if (e.what === 'hurt') return t(l(`${a}掉了 1 点血`, `${a} is hurt`))
    if (e.what === 'heal') return t(l(`${a}回了 1 点血`, `${a} feels better`))
    if (e.what === 'steal') return t(l(`${a}拿走了${b}一张牌`, `${a} takes a card from ${b}`))
    if (e.what === 'nope') return t(l(`${a}识破了`, `${a} saw through it`))
    if (e.what === 'spare') return t(l(`对着${a}，下不去手！`, `Nobody could strike a face like ${a}’s`))
    if (e.what === 'fall') return t(l(`${a}倒下了`, `${a} falls`))
    if (e.what === 'drop') return t(l(`${a}丢掉 ${e.n} 张牌`, `${a} loses ${e.n} cards`))
    if (e.what === 'skill') return t(l(`${a}：${CHIEFS[g.sides[e.by].who].skill.zh}！`, `${a}: ${CHIEFS[g.sides[e.by].who].skill.en}!`))
    return ''
  }
  return (
    <div className="play trio">
      {x}
      <button className="trio-help" onClick={() => setHelp(!help)}>{t(l('牌怎么用', 'The cards'))}</button>
      {Seatd({ i: 1 })}{Seatd({ i: 2 })}
      <div className="trio-mid">
        <div className="trio-heap">{shown.map((c) => <span key={c.n} className={`card ${CARDS[c.k].sort} by${c.by}`}><b>{CARDS[c.k].mark}</b><small>{t(CARDS[c.k].name)}</small></span>)}</div>
        <p className="trio-told">{note ? told(note) : ''}</p>
      </div>
      <p className="trio-say" aria-live="polite">{says()}</p>
      <div className="trio-mine">
        {Seatd({ i: 0 })}
        <div className="trio-hand" style={{ '--n': hand.length } as React.CSSProperties}>
          {hand.map((c) => <button key={c.id} className={`card ${CARDS[c.k].sort} ${sel.includes(c.id) ? 'up' : ''} ${my && !dropping && !able(g, c.k) ? 'dim' : ''}`} onClick={() => tap(c.id)}><b>{CARDS[c.k].mark}</b><small>{t(CARDS[c.k].name)}</small></button>)}
        </div>
        <div className="trio-do">
          {my && !none && (dropping ? <button disabled={sel.length !== dropping} onClick={() => step({ t: 'drop', ids: sel })}>{t(l('丢掉', 'Lose them'))}</button> : <button onClick={() => step({ t: 'pass' })}>{g.ask ? t(l('不出', 'Let it be')) : t(l('结束回合', 'End turn'))}</button>)}
        </div>
      </div>
      {help && <div className="trio-book" onClick={() => setHelp(false)}>{(Object.keys(CARDS) as Kind[]).map((k) => <p key={k}><b>{t(CARDS[k].name)}</b>{t(CARDS[k].say)}</p>)}</div>}
      {g.over !== null && (
        <div className="play-end">
          <h2>{g.over ? t(l('地主赢了！', 'The landlord wins!')) : t(l('地主被斗倒了', 'Down with the landlord'))}</h2>
          <p>{t(l(`打了 ${g.round} 轮。你丢了 ${shots.mine} 个，挨了 ${shots.theirs} 个。射击评价：${rank(shots.mine).zh}`, `${g.round} rounds. You threw ${shots.mine} and took ${shots.theirs}. As a shot: ${rank(shots.mine).en}`))}</p>
          <div><button onClick={() => begin(g.sides[0].who)}>{t(l('再来一局', 'Again'))}</button><button onClick={() => setG(null)}>{t(l('换武将', 'Somebody else'))}</button><button onClick={onClose}>{t(l('不玩了', 'Enough'))}</button></div>
        </div>
      )}
      <div className="play-air" ref={air} />
    </div>
  )
}
