/**
 * Go: stones, breath, ko, counting, and an opponent that plays the rest of the game out a few thousand
 * times in its head. Black is 1 and goes first, white is -1. No pictures in here.
 */
export type Size = 9 | 13
export type Play = { n: Size; board: number[]; side: 1 | -1; past: { at: number; took: number }[]; /** every position there has been: none may come back */ seen: string[]; /** stones taken by black, by white */ took: [number, number]; passes: number }
export const KOMI = 7.5
export const PASS = -1
export const start = (n: Size): Play => ({ n, board: Array.from({ length: n * n }, () => 0), side: 1, past: [], seen: [], took: [0, 0], passes: 0 })

const near = new Map<number, number[][]>()
export function beside(n: number): number[][] {
  let t = near.get(n)
  if (!t) near.set(n, (t = Array.from({ length: n * n }, (_, i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter((j) => j >= 0 && j < n * n))))
  return t
}
const corners = new Map<number, number[][]>()
export function across(n: number): number[][] {
  let t = corners.get(n)
  if (!t) corners.set(n, (t = Array.from({ length: n * n }, (_, i) => { const [x, y] = [i % n, Math.floor(i / n)]; return [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([a, b]) => x + a >= 0 && x + a < n && y + b >= 0 && y + b < n).map(([a, b]) => (y + b) * n + x + a) })))
  return t
}
/** the stones joined to this one, and how many free points they touch */
export function group(b: ArrayLike<number>, n: number, i: number): { stones: number[]; free: number[] } {
  const by = beside(n)
  const c = b[i]
  const stones = [i]
  const free: number[] = []
  const done = new Set([i])
  for (let k = 0; k < stones.length; k++) for (const j of by[stones[k]]) {
    if (done.has(j)) continue
    if (b[j] === c) { done.add(j); stones.push(j) } else if (!b[j]) { done.add(j); free.push(j) }
  }
  return { stones, free }
}
/** null if it is not allowed */
export function move(g: Play, at: number): Play | null {
  if (at === PASS) return { ...g, side: -g.side as 1 | -1, past: [...g.past, { at, took: 0 }], passes: g.passes + 1 }
  if (g.board[at]) return null
  const board = [...g.board]
  board[at] = g.side
  let took = 0
  for (const j of beside(g.n)[at]) if (board[j] === -g.side) { const s = group(board, g.n, j); if (!s.free.length) { took += s.stones.length; for (const k of s.stones) board[k] = 0 } }
  if (!took && !group(board, g.n, at).free.length) return null
  const key = board.join('')
  if (g.seen.includes(key)) return null
  return { ...g, board, side: -g.side as 1 | -1, past: [...g.past, { at, took }], seen: [...g.seen, key], took: g.side > 0 ? [g.took[0] + took, g.took[1]] : [g.took[0], g.took[1] + took], passes: 0 }
}
/** stones and what they surround, once the dead ones are off the board */
export function count(b: ArrayLike<number>, n: number): { black: number; white: number; owner: number[] } {
  const by = beside(n)
  const owner = Array.from(b)
  const done = new Set<number>()
  for (let i = 0; i < n * n; i++) {
    if (b[i] || done.has(i)) continue
    const area = [i]
    let edge = 0
    done.add(i)
    for (let k = 0; k < area.length; k++) for (const j of by[area[k]]) { if (b[j]) edge |= b[j] > 0 ? 1 : 2; else if (!done.has(j)) { done.add(j); area.push(j) } }
    for (const k of area) owner[k] = edge === 1 ? 1 : edge === 2 ? -1 : 0
  }
  return { black: owner.filter((o) => o > 0).length, white: owner.filter((o) => o < 0).length, owner }
}

/* ------------------------------------------------------------------ playing it out in the head -- */

/** a fast board: groups are kept as linked stones, and their free points are counted with repeats */
class Quick {
  b: Int8Array
  head: Int16Array
  next: Int16Array
  lib: Int16Array
  size: Int16Array
  n: number
  by: number[][]
  di: number[][]
  ko = -1
  open: number[] = []
  spot: Int16Array
  constructor(n: number) {
    const m = n * n
    this.n = n; this.by = beside(n); this.di = across(n)
    this.b = new Int8Array(m); this.head = new Int16Array(m); this.next = new Int16Array(m); this.lib = new Int16Array(m); this.size = new Int16Array(m); this.spot = new Int16Array(m)
  }
  load(b: ArrayLike<number>) {
    this.open.length = 0
    this.b.fill(0); this.ko = -1
    for (let i = 0; i < this.b.length; i++) { this.spot[i] = this.open.length; this.open.push(i) }
    for (let i = 0; i < this.b.length; i++) if (b[i]) this.lay(i, b[i])
  }
  copy(o: Quick) {
    this.b.set(o.b); this.head.set(o.head); this.next.set(o.next); this.lib.set(o.lib); this.size.set(o.size); this.spot.set(o.spot)
    this.ko = o.ko; this.open.length = o.open.length
    for (let i = 0; i < o.open.length; i++) this.open[i] = o.open[i]
  }
  /** put a stone down and join it up; nothing is taken yet */
  lay(i: number, c: number) {
    this.b[i] = c; this.head[i] = i; this.next[i] = i; this.size[i] = 1
    const last = this.open.pop()!
    if (last !== i) { this.open[this.spot[i]] = last; this.spot[last] = this.spot[i] }
    let free = 0
    for (const j of this.by[i]) if (!this.b[j]) free++; else this.lib[this.head[j]]--
    this.lib[i] = free
    for (const j of this.by[i]) if (this.b[j] === c && this.head[j] !== this.head[i]) this.join(this.head[j], this.head[i])
  }
  join(a: number, z: number) {
    if (this.size[a] < this.size[z]) [a, z] = [z, a]
    this.lib[a] += this.lib[z]; this.size[a] += this.size[z]
    let k = z
    do { this.head[k] = a; k = this.next[k] } while (k !== z)
    const t = this.next[a]; this.next[a] = this.next[z]; this.next[z] = t
  }
  lift(h: number) {
    let k = h
    const all: number[] = []
    do { all.push(k); k = this.next[k] } while (k !== h)
    for (const s of all) { this.b[s] = 0; this.spot[s] = this.open.length; this.open.push(s) }
    for (const s of all) for (const j of this.by[s]) if (this.b[j]) this.lib[this.head[j]]++
    return all
  }
  can(i: number, c: number) {
    if (this.b[i] || i === this.ko) return false
    for (const j of this.by[i]) {
      const q = this.b[j]
      if (!q) return true
      // counted with repeats: subtract the times this very point is counted
      let mine = 0
      for (const k of this.by[i]) if (this.b[k] && this.head[k] === this.head[j]) mine++
      if (q === c ? this.lib[this.head[j]] > mine : this.lib[this.head[j]] === mine) return true
    }
    return false
  }
  eye(i: number, c: number) {
    for (const j of this.by[i]) if (this.b[j] !== c) return false
    let bad = 0
    for (const j of this.di[i]) if (this.b[j] === -c) bad++
    return bad < (this.di[i].length === 4 ? 2 : 1)
  }
  /** stones taken */
  put(i: number, c: number) {
    this.lay(i, c)
    this.ko = -1
    let took = 0
    let only = -1
    for (const j of this.by[i]) if (this.b[j] === -c && this.lib[this.head[j]] === 0) { const all = this.lift(this.head[j]); took += all.length; only = all[0] }
    if (took === 1 && this.size[this.head[i]] === 1 && this.lib[this.head[i]] === 1) this.ko = only
    return took
  }
  /** the one point left to a group that can be taken next, or -1 */
  last(j: number) {
    const h = this.head[j]
    if (this.lib[h] > 4) return -1
    let k = h
    let p = -1
    do { for (const q of this.by[k]) if (!this.b[q]) { if (p >= 0 && p !== q) return -1; p = q } k = this.next[k] } while (k !== h)
    return p
  }
}
/** to the end, more or less at random: take what can be taken, run from being taken, never fill an eye */
function roll(q: Quick, side: number, last: number, dice: () => number): void {
  let c = side
  let idle = 0
  for (let left = q.b.length * 3; left > 0 && idle < 2; left--, c = -c) {
    let at = -1
    if (last >= 0 && q.b[last]) {
      if (dice() < 0.9) for (const j of [last, ...q.by[last]]) {
        if (!q.b[j]) continue
        const p = q.last(j)
        if (p < 0 || !q.can(p, c)) continue
        // theirs: take it. mine: run, if that gives it room
        if (q.b[j] === -c || q.by[p].filter((k) => !q.b[k]).length > 1) { at = p; if (q.b[j] === -c) break }
      }
    }
    if (at < 0) {
      const open = q.open
      const from = Math.floor(dice() * open.length)
      for (let k = 0; k < open.length; k++) { const i = open[(from + k) % open.length]; if (!q.eye(i, c) && q.can(i, c)) { at = i; break } }
    }
    if (at < 0) { idle++; last = -1; q.ko = -1; continue }
    idle = 0
    q.put(at, c)
    last = at
  }
}
/** whose each point is at the end, or 0 */
function settle(q: Quick, i: number) {
  if (q.b[i]) return q.b[i]
  let s = 0
  for (const j of q.by[i]) if (q.b[j]) { if (s && s !== q.b[j]) return 0; s = q.b[j] }
  return s
}
/** from -1 (white's for certain) to 1 (black's), for every point */
export function owners(g: Play, times = 300, dice: () => number = Math.random): number[] {
  const root = new Quick(g.n)
  root.load(g.board)
  const q = new Quick(g.n)
  const sum = Array.from({ length: g.board.length }, () => 0)
  for (let k = 0; k < times; k++) { q.copy(root); roll(q, k % 2 ? 1 : -1, -1, dice); for (let i = 0; i < sum.length; i++) sum[i] += settle(q, i) }
  return sum.map((s) => s / times)
}
/** the end: dead stones come off, and what is left is counted */
export function score(g: Play, own = owners(g)): { black: number; white: number; lead: number; dead: number[]; owner: number[] } {
  const dead = g.board.flatMap((c, i) => {
    if (!c) return []
    const { stones } = group(g.board, g.n, i)
    return (stones.reduce((s, k) => s + own[k], 0) / stones.length) * c < -0.25 ? [i] : []
  })
  const b = g.board.map((c, i) => (dead.includes(i) ? 0 : c))
  const { black, white, owner } = count(b, g.n)
  return { black, white: white + KOMI, lead: black - white - KOMI, dead, owner }
}
export type Level = 'easy' | 'mid'
type Node = { at: number; side: number; n: number; w: number; /** wins of games in which this was played later on */ rn: number; rw: number; kids: Node[] | null }
export type Thought = { at: number; /** how sure it is of winning */ sure: number; quit?: boolean }
export function think(g: Play, level: Level, ms = level === 'easy' ? 160 : 1700, dice: () => number = Math.random): Thought {
  const N = g.n * g.n
  const root = new Quick(g.n)
  root.load(g.board)
  const own = owners(g, 160, dice)
  const now = score(g, own)
  const lead = now.lead * g.side
  // the other side has stopped, and this is won: stop too
  if (g.passes === 1 && lead > 0) return { at: PASS, sure: 1 }
  const fair = (i: number) => !g.board[i] && !root.eye(i, g.side) && move(g, i) !== null
  const spots = Array.from({ length: N }, (_, i) => i).filter(fair)
  // nothing left that is not decided already
  const late = g.past.length > N * 0.45
  const live = spots.filter((i) => Math.abs(own[i]) < 0.9 || beside(g.n)[i].some((j) => g.board[j] && Math.abs(own[j]) < 0.8))
  if (!spots.length || (late && !live.length)) return { at: PASS, sure: lead > 0 ? 1 : 0 }
  const mine = late && live.length ? live : spots
  const last = g.past.at(-1)?.at ?? -1
  const line = (i: number) => { const [x, y] = [i % g.n, Math.floor(i / g.n)]; return Math.min(x, y, g.n - 1 - x, g.n - 1 - y) }
  const by = beside(g.n)
  // a head start for moves that look like moves
  const prior = (q: Quick, i: number, c: number, prev: number): [number, number] => {
    let [n, w] = [6, 3]
    const e = line(i)
    if (e === 0 && by[i].every((j) => !q.b[j])) { n += 12; w += 1 } else if ((e === 2 || e === 3) && by[i].every((j) => !q.b[j])) { n += 6; w += 4.2 }
    for (const j of by[i]) if (q.b[j] && q.last(j) === i) { n += 14; w += q.b[j] === -c ? 13 : q.by[i].filter((k) => !q.b[k]).length > 1 ? 11 : 2 }
    if (prev >= 0) { const d = Math.abs((i % g.n) - (prev % g.n)) + Math.abs(Math.floor(i / g.n) - Math.floor(prev / g.n)); if (d < 4) { n += 5; w += 3.6 } }
    return [n, w]
  }
  const grow = (q: Quick, side: number, list: number[] | null, prev: number): Node[] => (list ?? q.open.filter((i) => !q.eye(i, side) && q.can(i, side))).map((at) => { const [rn, rw] = prior(q, at, side, prev); return { at, side, n: 0, w: 0, rn, rw, kids: null } })
  const top: Node = { at: last, side: -g.side, n: 0, w: 0, rn: 0, rw: 0, kids: grow(root, g.side, mine, last) }
  const q = new Quick(g.n)
  const until = performance.now() + ms
  const most = level === 'easy' ? 260 : 60000
  const trail: number[] = []
  for (let k = 0; k < most && ((k & 15) !== 0 || performance.now() < until); k++) {
    q.copy(root)
    trail.length = 0
    const path = [top]
    let node = top
    let side = g.side as number
    while (node.kids?.length) {
      let [best, top1] = [node.kids[0], -1]
      for (const c of node.kids) {
        const beta = c.rn / (c.rn + c.n + 4e-3 * c.rn * c.n + 1e-9)
        const v = (1 - beta) * (c.n ? c.w / c.n : 0.5) + beta * (c.rw / c.rn) + (c.n ? 0.12 * Math.sqrt(Math.log(node.n + 1) / c.n) : 0.12)
        if (v > top1) { top1 = v; best = c }
      }
      if (!q.can(best.at, side)) { node.kids.splice(node.kids.indexOf(best), 1); continue }
      q.put(best.at, side)
      trail.push(side > 0 ? best.at : -best.at - 1)
      node = best
      path.push(node)
      side = -side
      if (!node.kids && node.n < 6) break
      if (!node.kids) node.kids = grow(q, side, null, node.at)
    }
    const from = trail.length
    const rest: number[] = []
    rollInto(q, side, node.at, dice, rest)
    trail.push(...rest)
    let s = -KOMI
    for (let i = 0; i < N; i++) s += settle(q, i)
    const won = s > 0 ? 1 : -1
    // who played where first, for the moves that were not chosen here but were made later
    for (let d = path.length - 1; d >= 0; d--) {
      const p = path[d]
      p.n++
      if (won === p.side) p.w++
      if (!p.kids) continue
      const c = -p.side
      const first = new Set<number>()
      const other = new Set<number>()
      for (let i = d; i < trail.length && i < from + N; i++) { const t = trail[i]; const [who, at] = t >= 0 ? [1, t] : [-1, -t - 1]; if (who === c) { if (!other.has(at)) first.add(at) } else if (!first.has(at)) other.add(at) }
      for (const kid of p.kids) if (first.has(kid.at)) { kid.rn++; if (won === c) kid.rw++ }
    }
  }
  const kids = top.kids!
  if (!kids.length) return { at: PASS, sure: 0 }
  kids.sort((x, y) => y.n - x.n)
  const best = level === 'easy' && kids.length > 2 && dice() < 0.22 ? kids[1 + Math.floor(dice() * 2)] : kids[0]
  const sure = kids[0].n ? kids[0].w / kids[0].n : 0.5
  return { at: best.at, sure, quit: level === 'mid' && late && sure < 0.06 && lead < -12 }
}
function rollInto(q: Quick, side: number, last: number, dice: () => number, out: number[]) {
  const put = q.put
  q.put = (i, c) => { out.push(c > 0 ? i : -i - 1); return put.call(q, i, c) }
  roll(q, side, last, dice)
  q.put = put
}
