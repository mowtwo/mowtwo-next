/**
 * Chinese chess: the whole of the rules, and an opponent that looks ahead. No pictures in here.
 * Ninety points, row 0 at the top. Red is positive and at the bottom, and goes first.
 */
export type Board = number[]
export type Step = [from: number, to: number]
export const [K, A, B, N, R, C, P] = [1, 2, 3, 4, 5, 6, 7]
const BACK = [R, N, B, A, K, A, B, N, R]
export function setup(): Board {
  const b: Board = Array.from({ length: 90 }, () => 0)
  BACK.forEach((p, x) => { b[x] = -p; b[81 + x] = p })
  for (const x of [1, 7]) { b[18 + x] = -C; b[63 + x] = C }
  for (const x of [0, 2, 4, 6, 8]) { b[27 + x] = -P; b[54 + x] = P }
  return b
}
const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]] as const
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const
const HOPS = [[1, 2, 0, 1], [-1, 2, 0, 1], [1, -2, 0, -1], [-1, -2, 0, -1], [2, 1, 1, 0], [2, -1, 1, 0], [-2, 1, -1, 0], [-2, -1, -1, 0]] as const
const on = (x: number, y: number) => x >= 0 && x < 9 && y >= 0 && y < 10
const home = (y: number, side: number) => (side > 0 ? y > 4 : y < 5)
const court = (x: number, y: number, side: number) => x > 2 && x < 6 && (side > 0 ? y > 6 && y < 10 : y >= 0 && y < 3)

/** every move that a piece can make, never mind what happens to the general */
export function reach(b: Board, side: number, out: Step[] = [], only = -1): Step[] {
  for (let f = 0; f < 90; f++) {
    if (only >= 0 && f !== only) continue
    const p = b[f] * side
    if (p <= 0) continue
    const x = f % 9
    const y = (f - x) / 9
    const go = (i: number, j: number) => { if (on(i, j) && b[j * 9 + i] * side <= 0) out.push([f, j * 9 + i]) }
    if (p === K) for (const [dx, dy] of DIRS) { if (court(x + dx, y + dy, side)) go(x + dx, y + dy) }
    else if (p === A) { for (const [dx, dy] of DIAG) if (court(x + dx, y + dy, side)) go(x + dx, y + dy) }
    else if (p === B) { for (const [dx, dy] of DIAG) if (on(x + dx * 2, y + dy * 2) && home(y + dy * 2, side) && !b[(y + dy) * 9 + x + dx]) go(x + dx * 2, y + dy * 2) }
    else if (p === N) { for (const [dx, dy, lx, ly] of HOPS) if (on(x + dx, y + dy) && !b[(y + ly) * 9 + x + lx]) go(x + dx, y + dy) }
    else if (p === P) { go(x, y - side); if (!home(y, side)) { go(x + 1, y); go(x - 1, y) } }
    else for (const [dx, dy] of DIRS) {
      let [i, j, over] = [x + dx, y + dy, false]
      for (; on(i, j); i += dx, j += dy) {
        const q = b[j * 9 + i]
        if (p === R) { if (!q) out.push([f, j * 9 + i]); else { if (q * side < 0) out.push([f, j * 9 + i]); break } }
        else if (!over) { if (!q) out.push([f, j * 9 + i]); else over = true }
        else if (q) { if (q * side < 0) out.push([f, j * 9 + i]); break }
      }
    }
  }
  return out
}
/** is this side's general under attack (the two may not look at each other either) */
export function checked(b: Board, side: number): boolean {
  const k = b.indexOf(K * side)
  if (k < 0) return true
  const x = k % 9
  const y = (k - x) / 9
  for (const [dx, dy] of DIRS) {
    let n = 0
    for (let i = x + dx, j = y + dy, d = 1; on(i, j); i += dx, j += dy, d++) {
      const q = b[j * 9 + i] * -side
      if (!q) continue
      if (n === 0 && (q === R || (q === K && dx === 0) || (q === P && d === 1 && (dx !== 0 || dy === -side)))) return true
      if (n === 1 && q === C) return true
      if (++n > 1) break
    }
  }
  // a horse, seen from the general: its leg is next to the horse, not next to him
  for (const [dx, dy, lx, ly] of HOPS) if (on(x + dx, y + dy) && b[(y + dy) * 9 + x + dx] * -side === N && !b[(y + dy - ly) * 9 + x + dx - lx]) return true
  return false
}
export const after = (b: Board, [f, t]: Step): Board => { const c = [...b]; c[t] = c[f]; c[f] = 0; return c }
export const legal = (b: Board, side: number, only = -1): Step[] => reach(b, side, [], only).filter((m) => !checked(after(b, m), side))

export type Play = { board: Board; side: number; past: { step: Step; took: number; key: string; check: boolean }[] }
export const start = (): Play => ({ board: setup(), side: 1, past: [] })
export const move = (g: Play, m: Step): Play => {
  const board = after(g.board, m)
  return { board, side: -g.side, past: [...g.past, { step: m, took: g.board[m[1]], key: board.join() + -g.side, check: checked(board, -g.side) }] }
}
export type End = { winner: number; why: 'mate' | 'stuck' | 'chase' | 'long' | 'same' }
/** over? No move left loses, check or not; checking for ever loses; going round in circles is a draw */
export function result(g: Play): End | null {
  if (!legal(g.board, g.side).length) return { winner: -g.side, why: checked(g.board, g.side) ? 'mate' : 'stuck' }
  const last = g.past.at(-1)
  if (!last) return null
  const same = g.past.flatMap((p, i) => (p.key === last.key ? [i] : []))
  if (same.length >= 3) {
    const loop = g.past.slice(same.at(-3)! + 1)
    const [mine, theirs] = [0, 1].map((k) => loop.filter((_, i) => (loop.length - 1 - i) % 2 === k))
    const [a, b] = [mine.every((p) => p.check), theirs.every((p) => p.check)]
    if (a !== b) return { winner: a ? g.side : -g.side, why: 'chase' }
    return { winner: 0, why: 'same' }
  }
  if (g.past.length >= 120 && g.past.slice(-120).every((p) => !p.took)) return { winner: 0, why: 'long' }
  return null
}

/* ------------------------------------------------------------------ somebody to play against -- */

const WORTH = [0, 10000, 200, 200, 420, 900, 460, 100]
/** where a piece would like to be, for red; black reads it upside down */
const place = (p: number, x: number, y: number): number => {
  const mid = 4 - Math.abs(x - 4)
  if (p === P) return y > 4 ? (y < 7 ? 4 : 0) : 70 + mid * 14 + (y > 0 ? (4 - y) * 9 : -40)
  if (p === N) return mid * 5 + (y < 6 ? 18 : y === 9 ? -14 : 4) + (y > 1 && y < 5 ? 14 : 0) - (y === 8 && x === 4 ? 40 : 0)
  if (p === R) return mid * 3 + (y < 9 ? 12 : 0) + (y < 5 ? 10 : 0)
  if (p === C) return (x === 4 ? 26 : mid * 2) + (y === 0 ? 20 : 0)
  if (p === B) return x === 4 ? 22 : 0
  if (p === A) return x === 4 ? 8 : 4
  if (p === K) return y === 9 ? (x === 4 ? 12 : 4) : (y - 9) * 14
  return 0
}
const TABLE = [0, K, A, B, N, R, C, P].map((p) => Array.from({ length: 90 }, (_, i) => (p ? WORTH[p] + place(p, i % 9, Math.floor(i / 9)) : 0)))
const at = (v: number, i: number) => (v > 0 ? TABLE[v][i] : -TABLE[-v][89 - i])
function weigh(b: Board): number { let s = 0; for (let i = 0; i < 90; i++) if (b[i]) s += at(b[i], i); return s }

export type Level = 'easy' | 'mid'
class Late extends Error {}
/** deeper and deeper until the time is up; takes in every exchange before judging a position */
export function think(g: Play, level: Level, ms = level === 'easy' ? 250 : 1300, dice: () => number = Math.random): Step {
  const b = [...g.board]
  const until = performance.now() + ms
  let nodes = 0
  let score = weigh(b)
  const go = (f: number, t: number) => { const q = b[t]; if (q) score -= at(q, t); score += at(b[f], t) - at(b[f], f); b[t] = b[f]; b[f] = 0; return q }
  const back = (f: number, t: number, q: number) => { b[f] = b[t]; b[t] = q; if (q) score += at(q, t); score -= at(b[f], t) - at(b[f], f) }
  const hist = new Int32Array(8100)
  const order = (ms: Step[], best: number) => {
    const v = ms.map(([f, t]) => (f * 90 + t === best ? 1e9 : b[t] ? 1e6 + WORTH[Math.abs(b[t])] * 10 - WORTH[Math.abs(b[f])] : hist[f * 90 + t]))
    return ms.map((_, i) => i).sort((i, j) => v[j] - v[i]).map((i) => ms[i])
  }
  const calm = (side: number, lo: number, hi: number, left: number): number => {
    if ((++nodes & 1023) === 0 && performance.now() > until) throw new Late()
    const s = score * side
    if (s >= hi || !left) return s
    if (s > lo) lo = s
    for (const [f, t] of order(reach(b, side).filter(([, t]) => b[t]), -1)) {
      if (Math.abs(b[t]) === K) return 30000
      const q = go(f, t)
      const v = -calm(-side, -hi, -lo, left - 1)
      back(f, t, q)
      if (v >= hi) return v
      if (v > lo) lo = v
    }
    return lo
  }
  const seek = (side: number, deep: number, lo: number, hi: number, ply: number): number => {
    if (deep <= 0) return calm(side, lo, hi, level === 'easy' ? 2 : 6)
    if ((++nodes & 1023) === 0 && performance.now() > until) throw new Late()
    let best = -31000 + ply
    for (const [f, t] of order(reach(b, side), -1)) {
      if (Math.abs(b[t]) === K) return 30000 - ply
      const q = go(f, t)
      const v = checked(b, side) ? -31000 : -seek(-side, deep - 1, -hi, -lo, ply + 1)
      back(f, t, q)
      if (v > best) best = v
      if (v > lo) lo = v
      if (lo >= hi) { if (!q) hist[f * 90 + t] += deep * deep; break }
    }
    return best
  }
  let roots = legal(g.board, g.side)
  // it knows the rule about chasing the general for ever, and does not go back and forth itself
  const seen = new Map<string, number>()
  for (const p of g.past) seen.set(p.key, (seen.get(p.key) ?? 0) + 1)
  const again = (m: Step) => (seen.get(after(g.board, m).join() + -g.side) ?? 0) * 60
  let picked = roots[Math.floor(dice() * roots.length)]
  const most = level === 'easy' ? 2 : 12
  // small, so that it does not always open the same way
  const whim = new Map(roots.map((m) => [m, (level === 'easy' ? 70 : 9) * dice()]))
  try {
    for (let deep = 1; deep <= most; deep++) {
      const got: [number, Step][] = []
      let lo = -32000
      for (const m of roots) {
        const q = go(m[0], m[1])
        // wide enough that a whim cannot turn a bound into a choice
        let v: number
        try { v = -seek(-g.side, deep - 1, -32000, -(lo - 90), 1) } catch (e) { back(m[0], m[1], q); throw e }
        back(m[0], m[1], q)
        v += whim.get(m)! - again(m)
        got.push([v, m])
        if (v > lo) lo = v
      }
      got.sort((x, y) => y[0] - x[0])
      roots = got.map(([, m]) => m)
      picked = roots[0]
      if (got[0][0] > 29000) break
    }
  } catch (e) { if (!(e instanceof Late)) throw e }
  return picked
}

const NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九']
export const FACE: Record<number, [string, string]> = { [K]: ['帥', '將'], [A]: ['仕', '士'], [B]: ['相', '象'], [N]: ['馬', '馬'], [R]: ['車', '車'], [C]: ['炮', '砲'], [P]: ['兵', '卒'] }
const PLAIN: Record<number, [string, string]> = { [K]: ['帅', '将'], [A]: ['仕', '士'], [B]: ['相', '象'], [N]: ['马', '马'], [R]: ['车', '车'], [C]: ['炮', '炮'], [P]: ['兵', '卒'] }
/** the way it is written down: 炮二平五 */
export function write(b: Board, [f, t]: Step): string {
  const side = b[f] > 0 ? 1 : -1
  const p = Math.abs(b[f])
  const file = (i: number) => (side > 0 ? NUM[8 - (i % 9)] : `${(i % 9) + 1}`)
  const [y, z] = [Math.floor(f / 9), Math.floor(t / 9)]
  const d = (y - z) * side
  const twin = b.findIndex((q, i) => q === b[f] && i !== f && i % 9 === f % 9)
  const face = PLAIN[p][side > 0 ? 0 : 1]
  const lead = twin >= 0 && p !== A && p !== B ? ((twin > f) === side > 0 ? '前' : '后') + face : face + file(f)
  const far = p === N || p === B || p === A ? file(t) : side > 0 ? NUM[Math.abs(d) - 1] : `${Math.abs(d)}`
  return lead + (d === 0 ? `平${file(t)}` : `${d > 0 ? '进' : '退'}${far}`)
}
