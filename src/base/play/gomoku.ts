/** Five in a row on fifteen lines. No forbidden moves: five or more wins, whoever makes it. No imports: this runs in a worker and in the checks. */
export const N = 15
export type Level = 'easy' | 'mid'
export type Play = { board: number[]; side: 1 | -1; past: number[] }
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]] as const
export const start = (): Play => ({ board: Array(N * N).fill(0), side: 1, past: [] })
export const move = (g: Play, at: number): Play | null => {
  if (g.board[at] !== 0) return null
  const board = g.board.slice()
  board[at] = g.side
  return { board, side: -g.side as 1 | -1, past: [...g.past, at] }
}
/** the stones that won it, if the last one did */
export function line(g: Play): number[] | null {
  const at = g.past.at(-1)
  if (at === undefined) return null
  const [c, x, y] = [g.board[at], at % N, Math.floor(at / N)]
  for (const [dx, dy] of DIRS) {
    const run = [at]
    for (const s of [1, -1]) for (let k = 1; ; k++) {
      const [a, b] = [x + dx * k * s, y + dy * k * s]
      if (a < 0 || b < 0 || a >= N || b >= N || g.board[b * N + a] !== c) break
      run.push(b * N + a)
    }
    if (run.length >= 5) return run
  }
  return null
}
export const full = (g: Play) => g.past.length === N * N

/* What a stone would make along one line, looking four squares each way. 0 empty, 1 mine, 2 shut. */
const FIVE = 6, OPEN4 = 5, FOUR = 4, OPEN3 = 3, THREE = 2, OPEN2 = 1
const five = (l: number[]) => { let [a, b] = [4, 4]; while (a > 0 && l[a - 1] === 1) a--; while (b < 8 && l[b + 1] === 1) b++; return b - a >= 4 }
const ways = (l: number[]) => { let n = 0; for (let i = 0; i < 9; i++) if (!l[i]) { l[i] = 1; if (five(l)) n++; l[i] = 0 } return n }
function shape(l: number[]): number {
  if (five(l)) return FIVE
  const w = ways(l)
  if (w) return w > 1 ? OPEN4 : FOUR
  let [best, twos] = [0, 0]
  for (let i = 0; i < 9; i++) {
    if (l[i]) continue
    l[i] = 1
    const v = ways(l)
    if (v > 1) best = Math.max(best, OPEN3)
    else if (v) best = Math.max(best, THREE)
    else if (!best) for (let j = i + 1; j < 9; j++) if (!l[j]) { l[j] = 1; if (ways(l) > 1) twos++; l[j] = 0 }
    l[i] = 0
  }
  return best || (twos ? OPEN2 : 0)
}
const TABLE = new Int8Array(6561).fill(-1)
const cells = Array<number>(9).fill(0)
const WORTH = [0, 90, 130, 1000, 1300, 60000, 1000000]
/** what the empty square `at` is worth to `c`: the four lines through it, and more when two of them threaten at once */
function worth(b: number[], at: number, c: number): number {
  const [x, y] = [at % N, (at / N) | 0]
  let [sum, fours, threes] = [0, 0, 0]
  for (const [dx, dy] of DIRS) {
    let code = 0
    for (let k = -4; k <= 4; k++) {
      if (!k) { cells[4] = 1; continue }
      const [p, q] = [x + dx * k, y + dy * k]
      const v = p < 0 || q < 0 || p >= N || q >= N ? 2 : b[q * N + p] === 0 ? 0 : b[q * N + p] === c ? 1 : 2
      cells[k + 4] = v
      code = code * 3 + v
    }
    let s = TABLE[code]
    if (s < 0) s = TABLE[code] = shape(cells)
    sum += WORTH[s]
    if (s === FOUR) fours++
    else if (s === OPEN3) threes++
  }
  if (fours > 1 || (fours && threes)) sum += 40000
  else if (threes > 1) sum += 9000
  return sum + 7 - Math.max(Math.abs(x - 7), Math.abs(y - 7))
}
type Spot = { at: number; me: number; you: number }
/** every empty square with company nearby */
function spots(b: number[], c: number): Spot[] {
  const out: Spot[] = []
  for (let at = 0; at < N * N; at++) {
    if (b[at]) continue
    const [x, y] = [at % N, (at / N) | 0]
    let near = false
    for (let q = Math.max(0, y - 2); q <= Math.min(N - 1, y + 2) && !near; q++) for (let p = Math.max(0, x - 2); p <= Math.min(N - 1, x + 2); p++) if (b[q * N + p]) { near = true; break }
    if (near) out.push({ at, me: worth(b, at, c), you: worth(b, at, -c) })
  }
  return out
}
const WIN = 1e8
/** the moves worth a look, best first; when somebody is about to win there is not much choice */
function picks(all: Spot[], wide: number): Spot[] {
  const mine = all.filter((s) => s.me >= WORTH[FIVE])
  if (mine.length) return mine.slice(0, 1)
  const stop = all.filter((s) => s.you >= WORTH[FIVE])
  if (stop.length) return stop
  return all.sort((a, b) => b.me + b.you * 0.8 - a.me - a.you * 0.8).slice(0, wide)
}
let until = 0
function search(b: number[], c: number, depth: number, a: number, z: number, ply: number): number {
  const all = spots(b, c)
  if (!all.length) return 0
  let [me, you, yours] = [0, 0, 0]
  for (const s of all) { if (s.me > me) me = s.me; if (s.you > you) you = s.you; if (s.you >= WORTH[FIVE]) yours++ }
  if (me >= WORTH[FIVE]) return WIN - ply
  if (yours > 1) return -WIN + ply + 1
  // four, open at both ends, and nobody to stop it
  if (!yours && me >= 40000) return WIN - ply - 2
  if (ply >= 12 || (depth <= 0 && !yours) || performance.now() > until) return me * 1.1 - you * 0.8
  for (const s of picks(all, 9)) {
    b[s.at] = c
    const v = -search(b, -c, yours ? depth : depth - 1, -z, -a, ply + 1)
    b[s.at] = 0
    if (v > a) a = v
    if (a >= z) break
  }
  return a
}
export function think(g: Play, level: Level, ms = 900, rnd = Math.random): number {
  if (!g.past.length) return 7 * N + 7
  const b = g.board.slice()
  const all = spots(b, g.side)
  if (!all.length) return b.indexOf(0)
  if (level === 'easy') {
    // sees its own five and nearly always yours; an open three slips past it now and then
    const seen = all.map((s) => ({ at: s.at, v: s.me * (0.6 + rnd() * 0.5) + (s.you >= WORTH[FIVE] ? (rnd() < 0.93 ? s.you * 0.5 : 0) : rnd() < 0.55 ? s.you * 0.7 : s.you * 0.08) + rnd() * 60 }))
    return seen.reduce((p, q) => (q.v > p.v ? q : p)).at
  }
  until = performance.now() + ms
  let order = picks(all, 14)
  if (order.length === 1) return order[0].at
  let best = order[0].at
  for (const depth of [1, 2, 3, 4, 5, 6]) {
    let [top, pick] = [-Infinity, best]
    const got: { s: Spot; v: number }[] = []
    for (const s of order) {
      b[s.at] = g.side
      const v = -search(b, -g.side, depth, -Infinity, -top, 1)
      b[s.at] = 0
      if (performance.now() > until) return best
      got.push({ s, v })
      if (v > top) [top, pick] = [v, s.at]
    }
    best = pick
    if (Math.abs(top) > WIN / 2) break
    order = got.sort((p, q) => q.v - p.v).map((p) => p.s)
  }
  return best
}
