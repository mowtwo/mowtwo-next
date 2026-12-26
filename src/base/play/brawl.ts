import type { L } from '../../i18n/types.ts'

/**
 * A small card fight from the Three Kingdoms, two against one: seat 0 is the landlord, 1 and 2 are the farmers.
 * The people are out of a very old book;
 * the cards, their names and what everybody can do are this game's own. No pictures in here: a state,
 * the moves there are, what a move does, and somebody to play against.
 */
export const KINDS = ['cut', 'ward', 'rice', 'farm', 'raid', 'rain', 'dare', 'nope', 'bow'] as const
export type Kind = (typeof KINDS)[number]
const l = (zh: string, en: string): L => ({ zh, en })
/** how many there are, what is printed on it, and what sort of card it is */
export const CARDS: Record<Kind, { n: number; mark: string; name: L; say: L; sort: 'base' | 'plan' | 'gear' }> = {
  cut: { n: 20, mark: '斩', name: l('斩', 'Strike'), say: l('砍对手一刀，掉 1 点血。一回合只能出一张', 'One wound, unless it is parried. Once a turn'), sort: 'base' },
  ward: { n: 12, mark: '挡', name: l('挡', 'Parry'), say: l('别人砍你或者放箭的时候，挡下来', 'Stops a strike or a volley. Only when asked'), sort: 'base' },
  rice: { n: 7, mark: '粮', name: l('粮草', 'Rations'), say: l('吃一口，回 1 点血。倒下的时候还能救命', 'One wound back. Saves you when you fall, too'), sort: 'base' },
  farm: { n: 4, mark: '屯', name: l('屯田', 'Farm'), say: l('种地，摸两张牌', 'Draw two cards'), sort: 'plan' },
  raid: { n: 4, mark: '劫', name: l('劫营', 'Night raid'), say: l('夜里摸进一个对手的营地，拿走一张手牌', 'Take a card out of somebody’s hand'), sort: 'plan' },
  rain: { n: 3, mark: '箭', name: l('箭雨', 'Volley'), say: l('万箭齐飞，对手每人不出「挡」就掉血', 'A wound for every enemy without a parry'), sort: 'plan' },
  dare: { n: 3, mark: '战', name: l('阵前单挑', 'Single combat'), say: l('选一个对手，从他开始轮流出「斩」，先拿不出来的掉血', 'Strikes in turn, they begin. Whoever runs out is hurt'), sort: 'plan' },
  nope: { n: 3, mark: '破', name: l('识破', 'Seen through'), say: l('对手的计冲着你来时，让它对你没用', 'A plan aimed at you comes to nothing'), sort: 'plan' },
  bow: { n: 2, mark: '弩', name: l('连弩', 'Repeating bow'), say: l('装上以后，「斩」想出几张就出几张', 'From now on, as many strikes as you hold'), sort: 'gear' },
}
export const WHO = ['guan', 'zhang', 'zhao', 'zhuge', 'diao'] as const
export type Who = (typeof WHO)[number]
export const CHIEFS: Record<Who, { name: L; hp: number; skill: L; say: L; color: string }> = {
  guan: { name: l('关羽', 'Guan Yu'), hp: 4, color: '#3fae5a', skill: l('温酒', 'Warm wine'), say: l('你的「斩」被挡住时，摸一张牌', 'When your strike is parried, draw a card') },
  zhang: { name: l('张飞', 'Zhang Fei'), hp: 4, color: '#c8ccd8', skill: l('桥头一吼', 'The shout'), say: l('一回合想出几张「斩」，就出几张', 'As many strikes a turn as you hold') },
  zhao: { name: l('赵云', 'Zhao Yun'), hp: 4, color: '#5fb8ff', skill: l('七进七出', 'Seven times through'), say: l('每次用「挡」挡下来，摸一张牌', 'Every time you parry, draw a card') },
  zhuge: { name: l('诸葛亮', 'Zhuge Liang'), hp: 3, color: '#c8a8ff', skill: l('借东风', 'The east wind'), say: l('回合开始时，多摸一张牌', 'Draw one card more every turn') },
  diao: { name: l('貂蝉', 'Diaochan'), hp: 3, color: '#ff8ac0', skill: l('倾城', 'A face like that'), say: l('回合结束摸一张；被「斩」中时，有三成机会对方下不去手', 'Draw one as you finish. Three times in ten a strike is not carried through') },
}
/** what being the landlord is worth, against two */
export const LORD = { hp: 1, draw: 1, cuts: 1 }
export type Card = { id: number; k: Kind }
export type Side = { who: Who; hp: number; max: number; hand: Card[]; bow: boolean; cuts: number }
export type Seat = 0 | 1 | 2
export type Ask =
  | { to: Seat; from: Seat; why: 'ward'; by: 'cut' | 'rain' }
  | { to: Seat; from: Seat; why: 'dare' }
  | { to: Seat; from: Seat; why: 'nope'; card: 'raid' | 'dare' }
  | { to: Seat; from: Seat; why: 'save' }
  | { to: Seat; from: Seat; why: 'drop'; n: number }
/** something that happened, for the table to show */
export type Event = { by: Seat; to?: Seat; what: 'play' | 'hurt' | 'heal' | 'draw' | 'steal' | 'nope' | 'spare' | 'turn' | 'drop' | 'skill' | 'fall' | 'win'; k?: Kind; n?: number }
export type State = { sides: [Side, Side, Side]; deck: Card[]; heap: Card[]; turn: Seat; ask: Ask | null; /** arrows still in the air */ next: Ask[]; /** true: the landlord */ over: boolean | null; news: Event[]; round: number }
export type Move = { t: 'play'; id: number; at?: Seat } | { t: 'pass' } | { t: 'drop'; ids: number[] }
export type Dice = () => number

/** whoever is still standing on the other side */
export const foes = (s: State, me: Seat): Seat[] => (me ? ([0] as Seat[]) : ([1, 2] as Seat[])).filter((i) => s.sides[i].hp > 0)
export function shuffle<T>(xs: T[], dice: Dice): T[] {
  for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]] }
  return xs
}
function draw(s: State, to: Seat, n: number, dice: Dice) {
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) s.deck = shuffle(s.heap.splice(0), dice)
    const c = s.deck.pop()
    if (c) s.sides[to].hand.push(c)
  }
  s.news.push({ by: to, what: 'draw', n })
}
export function deal(who: [Who, Who, Who], dice: Dice = Math.random): State {
  let id = 0
  const deck = shuffle(KINDS.flatMap((k) => Array.from({ length: CARDS[k].n }, (): Card => ({ id: id++, k }))), dice)
  const side = (w: Who, i: number): Side => { const hp = CHIEFS[w].hp + (i ? 0 : LORD.hp); return { who: w, hp, max: hp, hand: [], bow: false, cuts: 0 } }
  const s: State = { sides: who.map(side) as State['sides'], deck, heap: [], turn: 0, ask: null, next: [], over: null, news: [], round: 1 }
  for (const i of [0, 1, 2] as const) draw(s, i, 4, dice)
  s.news = []
  begin(s, 0, dice)
  return s
}
function begin(s: State, who: Seat, dice: Dice) {
  s.turn = who
  s.sides[who].cuts = 0
  s.news.push({ by: who, what: 'turn' })
  draw(s, who, 2 + (who ? 0 : LORD.draw) + (s.sides[who].who === 'zhuge' ? 1 : 0), dice)
}
/** on to the next one still standing */
function pass(s: State, dice: Dice) {
  let i = s.turn as number
  do { i = (i + 1) % 3; if (!i) s.round++ } while (s.sides[i].hp <= 0)
  begin(s, i as Seat, dice)
}
export const cutsLeft = (s: State, i: Seat) => (s.sides[i].bow || s.sides[i].who === 'zhang' ? 99 : 1 + (i ? 0 : LORD.cuts) - s.sides[i].cuts)
/** whose move it is */
export const mover = (s: State): Seat => s.ask?.to ?? s.turn
/** does it have to be aimed at somebody */
export const aimed = (k: Kind) => k === 'cut' || k === 'raid' || k === 'dare'
/** can this card be played by the one who is to move, right now */
export function able(s: State, k: Kind): boolean {
  if (s.over !== null) return false
  const me = mover(s)
  const p = s.sides[me]
  const a = s.ask
  if (a) return a.why === 'ward' ? k === 'ward' || (k === 'nope' && a.by === 'rain') : a.why === 'dare' ? k === 'cut' : a.why === 'nope' ? k === 'nope' : a.why === 'save' ? k === 'rice' : false
  if (k === 'cut') return cutsLeft(s, me) > 0
  if (k === 'rice') return p.hp < p.max
  if (k === 'raid') return foes(s, me).some((i) => s.sides[i].hand.length)
  return k === 'farm' || k === 'rain' || k === 'dare' || (k === 'bow' && !p.bow)
}
const next = (s: State) => { s.ask = s.next.shift() ?? null; if (s.ask && s.sides[s.ask.to].hp <= 0) next(s) }
function hurt(s: State, to: Seat, from: Seat, dice: Dice) {
  const p = s.sides[to]
  p.hp--
  s.news.push({ by: to, to: from, what: 'hurt', n: 1 })
  if (p.hp > 0) return next(s)
  if (p.hand.some((c) => c.k === 'rice')) s.ask = { to, from, why: 'save' }
  else fall(s, to, dice)
}
function fall(s: State, who: Seat, dice: Dice) {
  s.news.push({ by: who, what: 'fall' })
  s.heap.push(...s.sides[who].hand.splice(0))
  if (!who || !foes(s, 0).length) { s.over = !!who; s.ask = null; s.next = []; s.news.push({ by: 0, what: 'win' }); return }
  // the one left behind gets angry
  draw(s, foes(s, 0)[0], 2, dice)
  next(s)
  if (!s.ask && s.turn === who) pass(s, dice)
}
function steal(s: State, by: Seat, from: Seat, dice: Dice) {
  const h = s.sides[from].hand
  if (h.length) { s.sides[by].hand.push(...h.splice(Math.floor(dice() * h.length), 1)); s.news.push({ by, to: from, what: 'steal' }) }
}
/** a new state; `news` holds only what this move brought about. The same state back: not allowed */
export function play(was: State, m: Move, dice: Dice = Math.random): State {
  const s: State = { ...was, sides: was.sides.map((p) => ({ ...p, hand: [...p.hand] })) as State['sides'], deck: [...was.deck], heap: [...was.heap], next: [...was.next], news: [] }
  if (s.over !== null) return was
  const me = mover(s)
  const p = s.sides[me]
  const a = s.ask
  const done = () => { if (p.who === 'diao') { s.news.push({ by: me, what: 'skill' }); draw(s, me, 1, dice) } }
  if (m.t === 'drop') {
    if (a?.why !== 'drop') return was
    const out = p.hand.filter((c) => m.ids.includes(c.id))
    if (out.length !== a.n) return was
    p.hand = p.hand.filter((c) => !out.includes(c)); s.heap.push(...out)
    s.news.push({ by: me, what: 'drop', n: out.length })
    s.ask = null
    pass(s, dice)
    return s
  }
  if (m.t === 'pass') {
    if (a?.why === 'drop') return was
    if (!a) {
      // that was the turn: down to as many cards as you have life left
      done()
      const n = p.hand.length - p.hp
      if (n > 0) s.ask = { to: me, from: me, why: 'drop', n }
      else pass(s, dice)
      return s
    }
    s.ask = null
    if (a.why === 'ward') {
      if (a.by === 'cut' && p.who === 'diao' && dice() < 0.3) { s.news.push({ by: me, what: 'spare' }); next(s) } else hurt(s, me, a.from, dice)
    } else if (a.why === 'dare') hurt(s, me, a.from, dice)
    else if (a.why === 'nope') { if (a.card === 'raid') { steal(s, a.from, me, dice); next(s) } else s.ask = { to: me, from: a.from, why: 'dare' } } else fall(s, me, dice)
    return s
  }
  const c = p.hand.find((q) => q.id === m.id)
  if (!c || !able(s, c.k)) return was
  if (!a && aimed(c.k) && (m.at === undefined || !foes(s, me).includes(m.at) || (c.k === 'raid' && !s.sides[m.at].hand.length))) return was
  p.hand = p.hand.filter((q) => q !== c)
  if (c.k !== 'bow') s.heap.push(c)
  s.news.push({ by: me, to: a ? a.from : m.at, what: 'play', k: c.k })
  if (a) {
    s.ask = null
    if (a.why === 'dare') s.ask = { to: a.from, from: me, why: 'dare' }
    else if (a.why === 'save') {
      p.hp++
      s.news.push({ by: me, what: 'heal', n: 1 })
      next(s)
    } else {
      if (c.k === 'nope') s.news.push({ by: me, to: a.from, what: 'nope' })
      else {
        if (p.who === 'zhao') { s.news.push({ by: me, what: 'skill' }); draw(s, me, 1, dice) }
        if (a.why === 'ward' && a.by === 'cut' && s.sides[a.from].who === 'guan') { s.news.push({ by: a.from, what: 'skill' }); draw(s, a.from, 1, dice) }
      }
      next(s)
    }
    return s
  }
  const at = m.at as Seat
  if (c.k === 'cut') { p.cuts++; s.ask = { to: at, from: me, why: 'ward', by: 'cut' } }
  else if (c.k === 'rice') { p.hp++; s.news.push({ by: me, what: 'heal', n: 1 }) }
  else if (c.k === 'bow') p.bow = true
  else if (c.k === 'farm') draw(s, me, 2, dice)
  else if (c.k === 'rain') { s.next = foes(s, me).map((to) => ({ to, from: me, why: 'ward', by: 'rain' })); next(s) }
  else if (c.k === 'raid' || c.k === 'dare') {
    if (s.sides[at].hand.some((q) => q.k === 'nope')) s.ask = { to: at, from: me, why: 'nope', card: c.k }
    else if (c.k === 'raid') steal(s, me, at, dice)
    else s.ask = { to: at, from: me, why: 'dare' }
  }
  return s
}

/** what a card is worth keeping */
const KEEP: Record<Kind, number> = { rice: 9, ward: 7, nope: 6, bow: 5.5, dare: 4, rain: 5, raid: 5, farm: 6, cut: 3 }
/** Rules of thumb, and no peeking: it only looks at its own hand and at how many cards everybody holds. */
export function think(s: State, dice: Dice = Math.random): Move {
  const me = mover(s)
  const p = s.sides[me]
  const has = (k: Kind) => p.hand.find((c) => c.k === k)
  const count = (k: Kind) => p.hand.filter((c) => c.k === k).length
  const lay = (k: Kind, at?: Seat): Move => ({ t: 'play', id: has(k)!.id, at })
  const a = s.ask
  if (a) {
    if (a.why === 'drop') {
      const seen: Partial<Record<Kind, number>> = {}
      const worth = p.hand.map((c) => { const n = (seen[c.k] = (seen[c.k] ?? 0) + 1); return { id: c.id, v: KEEP[c.k] - (n - 1) * 1.6 } })
      return { t: 'drop', ids: worth.sort((x, y) => x.v - y.v).slice(0, a.n).map((w) => w.id) }
    }
    if (a.why === 'nope') return (a.card === 'dare' ? count('cut') < 2 : p.hand.length <= 3) ? lay('nope') : { t: 'pass' }
    if (a.why === 'ward') return has('ward') ? lay('ward') : a.by === 'rain' && has('nope') ? lay('nope') : { t: 'pass' }
    const k: Kind = a.why === 'dare' ? 'cut' : 'rice'
    return has(k) ? lay(k) : { t: 'pass' }
  }
  // the weakest first: two against one is worse than one against one
  const them = foes(s, me).sort((x, y) => s.sides[x].hp * 2 + s.sides[x].hand.length - s.sides[y].hp * 2 - s.sides[y].hand.length)
  const foe = s.sides[them[0]]
  const rich = [...them].sort((x, y) => s.sides[y].hand.length - s.sides[x].hand.length)[0]
  if (has('farm')) return lay('farm')
  if (has('bow') && !p.bow) return lay('bow')
  if (has('rice') && p.hp < p.max && (p.hp <= 2 || p.hand.length > p.hp || count('rice') > 1)) return lay('rice')
  if (has('raid') && s.sides[rich].hand.length) return lay('raid', rich)
  if (has('rain')) return lay('rain')
  if (has('dare') && (count('cut') >= 2 || foe.hand.length <= 1 || (count('cut') && foe.hand.length <= 3))) return lay('dare', them[0])
  if (has('cut') && cutsLeft(s, me) > 0) return lay('cut', them[0])
  void dice
  return { t: 'pass' }
}
