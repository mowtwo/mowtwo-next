import type { L } from '../i18n/types.ts'
import { dayOf } from './clock.ts'

/** The bank on the quay: money put away for a while, big radishes to gamble on, and lottery tickets that take a week. All of it in M2 Coin, all of it by the real clock. Pure rules. */
const l = (zh: string, en: string): L => ({ zh, en })
export const DAY = 86_400_000
/* ---------------- put away ---------------- */
export const TERMS = [{ days: 1, rate: 0.02 }, { days: 3, rate: 0.07 }, { days: 7, rate: 0.2 }, { days: 30, rate: 1 }] as const
export const SLOTS = 4
export const LEAST = 10
export const MOST = 5000
export type Deposit = { sum: number; days: number; from: number }
export const rateOf = (days: number) => TERMS.find((t) => t.days === days)?.rate ?? 0
export const dueAt = (d: Deposit) => d.from + d.days * DAY
export const worth = (d: Deposit, now: number) => (now >= dueAt(d) ? Math.floor(d.sum * (1 + rateOf(d.days))) : d.sum)
/* ---------------- big radishes ---------------- */
/** the cart comes on Sundays and Wednesdays; the bank buys on the days between; what is left when it comes again has gone soft */
export const HEADS = 500
const seeded = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
/** which round it is, whether the cart is here, and how many half days into it */
export function roundOf(now: number): { id: number; cart: boolean; half: number; halves: number; /** ms until the cart is back */ left: number } {
  const day = dayOf(now)
  const d = new Date(now)
  const week = d.getDay()
  const from = week < 3 ? 0 : 3
  const long = week < 3 ? 3 : 4
  const half = (week - from) * 2 + (d.getHours() >= 12 ? 1 : 0)
  const back = new Date(d.getFullYear(), d.getMonth(), d.getDate() + from + long - week).getTime()
  return { id: Math.floor((day - week + 4) / 7) * 2 + (from ? 1 : 0), cart: week === from, half, halves: long * 2, left: back - now }
}
export const costOf = (id: number) => 90 + Math.floor(seeded(id) * 21)
/** what the bank gives for one, each half day of the round; the same for everybody. The first two are the cart's own day: nobody is buying */
export function pricesOf(id: number, halves: number): number[] {
  const cost = costOf(id)
  const kind = seeded(id + 0.31)
  const peak = 2 + Math.floor(seeded(id + 0.47) * (halves - 2))
  return Array.from({ length: halves }, (_, i) => {
    if (i < 2) return 0
    const wob = seeded(id + i * 0.071 + 0.13)
    // now and then it goes through the roof, sometimes it is worth a little, mostly it is not, and sometimes it only ever falls
    const k = kind < 0.12 ? (i === peak ? 2.4 + wob * 2.2 : 0.7 + wob * 0.4) : kind < 0.4 ? (i === peak ? 1.35 + wob * 0.4 : 0.65 + wob * 0.45) : kind < 0.75 ? 0.6 + wob * 0.62 : Math.max(0.25, 0.92 - (i - 2) * 0.11 - wob * 0.05)
    return Math.max(1, Math.round(cost * k))
  })
}
export type Radish = { n: number; /** paid for each */ paid: number; round: number }
export const soft = (r: Radish, now: number) => r.n > 0 && r.round !== roundOf(now).id
/* ---------------- tickets ---------------- */
export const TICKET = 10
export const WAIT = 7
export const TICKETS = 10
export type Ticket = { no: string; at: number }
export const drawAt = (t: Ticket) => t.at + WAIT * DAY
/** one number a day, for every ticket that comes due on it */
export const drawn = (t: Ticket) => { const d = dayOf(drawAt(t)); return [0, 1, 2].map((i) => Math.floor(seeded(d * 3.17 + i * 17.3 + 5) * 10)).join('') }
export const PRIZES: { id: 'all' | 'mixed' | 'two' | 'one'; pays: number; name: L }[] = [
  { id: 'all', pays: 2000, name: l('三个数全中', 'All three, in order') }, { id: 'mixed', pays: 120, name: l('三个数都有，顺序不对', 'All three, any order') },
  { id: 'two', pays: 50, name: l('后两位对上', 'The last two') }, { id: 'one', pays: 10, name: l('最后一位对上', 'The last one') },
]
export const prizeOf = (t: Ticket) => {
  const d = drawn(t)
  const id = t.no === d ? 'all' : [...t.no].sort().join('') === [...d].sort().join('') ? 'mixed' : t.no.slice(1) === d.slice(1) ? 'two' : t.no[2] === d[2] ? 'one' : null
  return PRIZES.find((p) => p.id === id) ?? null
}
/* ---------------- over the counter ---------------- */
export type Bank = { put: Deposit[]; radish: Radish; tickets: Ticket[] }
export const NEW_BANK: Bank = { put: [], radish: { n: 0, paid: 0, round: 0 }, tickets: [] }
export type Deal = { bank: Bank; /** into your pocket, or out of it */ coins: number; say: L; good?: boolean }
export type Order = { do: 'put'; sum: number; days: number } | { do: 'take'; i: number } | { do: 'buy'; n: number } | { do: 'sell'; n: number } | { do: 'bin' } | { do: 'ticket'; no: string } | { do: 'scratch'; i: number }
/** one thing done at the counter; null if it cannot be */
export function deal(b: Bank, coins: number, o: Order, now: number): Deal | null {
  if (o.do === 'put') {
    const sum = Math.floor(o.sum)
    if (!rateOf(o.days) || !(sum >= LEAST) || sum > MOST || sum > coins || b.put.length >= SLOTS) return null
    return { bank: { ...b, put: [...b.put, { sum, days: o.days, from: now }] }, coins: -sum, say: l(`存进 ${sum}，${o.days} 天后来取`, `${sum} put away. Come back in ${o.days} ${o.days > 1 ? 'days' : 'day'}`) }
  }
  if (o.do === 'take') {
    const d = b.put[o.i]
    if (!d) return null
    const got = worth(d, now)
    return { bank: { ...b, put: b.put.filter((_, i) => i !== o.i) }, coins: got, good: got > d.sum, say: got > d.sum ? l(`到期取出 ${got}，利息 ${got - d.sum}`, `${got} back, ${got - d.sum} of it interest`) : l(`提前取出 ${got}，没有利息`, `${got} back. Too early for any interest`) }
  }
  const r = roundOf(now)
  if (o.do === 'buy') {
    const n = Math.floor(o.n)
    const price = costOf(r.id)
    const have = soft(b.radish, now) ? null : b.radish
    if (!r.cart || !have || !(n > 0) || have.n + n > HEADS || n * price > coins) return null
    return { bank: { ...b, radish: { n: have.n + n, paid: Math.round((have.n * have.paid + n * price) / (have.n + n)), round: r.id } }, coins: -n * price, say: l(`买了 ${n} 个大头菜。放不久，记得来卖`, `${n} big radishes. They do not keep`) }
  }
  if (o.do === 'sell') {
    const n = Math.floor(o.n)
    const price = pricesOf(r.id, r.halves)[r.half]
    if (!price || soft(b.radish, now) || !(n > 0) || n > b.radish.n) return null
    const won = (price - b.radish.paid) * n
    return { bank: { ...b, radish: { ...b.radish, n: b.radish.n - n } }, coins: n * price, good: won > 0, say: won >= 0 ? l(`卖掉 ${n} 个，赚了 ${won}`, `${n} sold, ${won} to the good`) : l(`卖掉 ${n} 个，亏了 ${-won}`, `${n} sold, ${-won} down`) }
  }
  if (o.do === 'bin') return soft(b.radish, now) ? { bank: { ...b, radish: NEW_BANK.radish }, coins: Math.min(b.radish.n, 20), say: l('放软了，拿去喂小鱼，换回一点零钱', 'Gone soft. The fish took them, for a little change') } : null
  if (o.do === 'ticket') {
    if (!/^\d{3}$/.test(o.no) || coins < TICKET || b.tickets.length >= TICKETS) return null
    return { bank: { ...b, tickets: [...b.tickets, { no: o.no, at: now }] }, coins: -TICKET, say: l(`${o.no} 收好了，7 天后开奖`, `${o.no}. The draw is in seven days`) }
  }
  const t = b.tickets[o.i]
  if (!t || now < drawAt(t)) return null
  const p = prizeOf(t)
  return { bank: { ...b, tickets: b.tickets.filter((_, i) => i !== o.i) }, coins: p?.pays ?? 0, good: !!p, say: p ? l(`开奖 ${drawn(t)}，${p.name.zh}！+${p.pays}`, `${drawn(t)}: ${p.name.en}! +${p.pays}`) : l(`开奖 ${drawn(t)}，没中。号码挺好看的`, `${drawn(t)}. Not this time. Nice number, though`) }
}
/** how many things are waiting to be fetched */
export const waiting = (b: Bank, now: number) => b.put.filter((d) => now >= dueAt(d)).length + b.tickets.filter((t) => now >= drawAt(t)).length
export function cleanBank(raw: unknown): Bank {
  const b = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const num = (v: unknown, most: number) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(most, n)) : 0 }
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((q): q is Record<string, unknown> => !!q && typeof q === 'object') : [])
  const r = (b.radish && typeof b.radish === 'object' ? b.radish : {}) as Record<string, unknown>
  return {
    put: list(b.put).map((d) => ({ sum: num(d.sum, MOST), days: num(d.days, 30), from: num(d.from, 1e14) })).filter((d) => d.sum >= LEAST && rateOf(d.days) > 0 && d.from > 0).slice(0, SLOTS),
    radish: { n: num(r.n, HEADS), paid: num(r.paid, 999), round: num(r.round, 1e7) },
    tickets: list(b.tickets).filter((t) => typeof t.no === 'string' && /^\d{3}$/.test(t.no) && num(t.at, 1e14) > 0).map((t) => ({ no: t.no as string, at: num(t.at, 1e14) })).slice(0, TICKETS),
  }
}
