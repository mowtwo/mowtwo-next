import type { L } from '../i18n/types.ts'

/**
 * Three courses for a race of two, each a place of its own with nothing in it but the road:
 * a mountain pass with five hairpins in a row, a harbour town with walls either side, and a
 * figure of eight that crosses over itself. Drawn after famous ones, bend for bend, not to scale.
 */
export type TrackId = 'pass' | 'port' | 'eight'
type Turn = { /** the step it starts, and the step it is over */ from: number; to: number; way: -1 | 1; /** 1 is a hairpin, 5 a bend you hardly lift for */ grade: 1 | 2 | 3 | 4 | 5; name?: L }
export type Track = { id: TrackId; name: L; note: L; /** once round comes back to the start */ loop: boolean; laps: number; wide: number; at: [x: number, z: number][]; /** how high the road is at each step */ y: number[]; turns: Turn[]; /** steps from the line to the flag */ total: number; /** under a roof from this step to that */ roof?: [number, number]; /** crosses over what is below, from this step to that */ over?: [number, number] }
const l = (zh: string, en: string): L => ({ zh, en })
type P = [number, number]
const TAU = Math.PI * 2
const off = (a: number) => { const d = a % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d }

/** a curve through the points, then walked in even steps */
function even(pts: P[], loop: boolean, step = 1.5): P[] {
  const n = pts.length
  const p = (i: number): P => (loop ? pts[(i + n) % n] : i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i >= n ? [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]] : pts[i])
  const fine: P[] = []
  for (let i = 0; i < (loop ? n : n - 1); i++) {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    for (let k = 0; k < 40; k++) {
      const t = k / 40
      const f = (q: number, r: number, s: number, u: number) => 0.5 * (2 * r + (s - q) * t + (2 * q - 5 * r + 4 * s - u) * t * t + (3 * r - q - 3 * s + u) * t ** 3)
      fine.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])])
    }
  }
  fine.push(loop ? fine[0] : pts[n - 1])
  const long = fine.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - fine[i - 1][0], q[1] - fine[i - 1][1]) : 0), 0)
  const many = Math.round(long / step)
  const out: P[] = []
  let [i, gone] = [1, 0]
  for (let k = 0; k < many; k++) {
    const want = (k / (loop ? many : many - 1)) * long
    for (;;) {
      const d = Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1])
      if (gone + d >= want || i === fine.length - 1) { const t = d ? Math.min(1, (want - gone) / d) : 0; out.push([fine[i - 1][0] + (fine[i][0] - fine[i - 1][0]) * t, fine[i - 1][1] + (fine[i][1] - fine[i - 1][1]) * t]); break }
      gone += d
      i++
    }
  }
  return out
}
/** the bends a co-driver would call out, in order */
function bends(at: P[], loop: boolean): Turn[] {
  const n = at.length
  const to = (i: number) => { const [a, b] = [at[loop ? i % n : Math.min(n - 2, i)], at[loop ? (i + 1) % n : Math.min(n - 1, i + 1)]]; return Math.atan2(b[0] - a[0], b[1] - a[1]) }
  // over four steps, so that a wobble is not a bend
  const bend = at.map((_, i) => (!loop && i > n - 6 ? 0 : off(to(i + 4) - to(i)) / 4))
  const out: Turn[] = []
  for (let i = 0; i < n;) {
    if (Math.abs(bend[i]) < 0.028) { i++; continue }
    const way = Math.sign(bend[i]) as 1 | -1
    let [k, sum, most] = [i, 0, 0]
    while (k < n && Math.sign(bend[k]) === way && Math.abs(bend[k]) >= 0.02) { sum += Math.abs(bend[k]); most = Math.max(most, Math.abs(bend[k])); k++ }
    // yaw is counted the other way round from the wheel: + is to the left
    if (sum > 0.3) out.push({ from: i, to: k, way: way > 0 ? -1 : 1, grade: sum > 2.2 && most > 0.13 ? 1 : most > 0.16 ? 2 : most > 0.11 ? 3 : most > 0.07 ? 4 : 5 })
    i = Math.max(k, i + 1)
  }
  return out
}
const near = (at: P[], x: number, z: number, skip?: (i: number) => boolean) => { let [b, d] = [0, Infinity]; at.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - z); if (q < d && !skip?.(i)) [b, d] = [i, q] }); return b }
/** smooth from 0 to 1 */
export const ease = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k) }

const make = (t: Omit<Track, 'at' | 'y' | 'turns' | 'total' | 'roof' | 'over'> & { pts: P[]; high: (i: number, at: P[]) => number; names?: [L, number, number][] }): Track => {
  const { pts, high, names, ...rest } = t
  const at = even(pts, t.loop)
  const turns = bends(at, t.loop)
  for (const [name, x, z] of names ?? []) { const i = near(at, x, z); const q = turns.reduce((a, b) => (Math.abs((a.from + a.to) / 2 - i) <= Math.abs((b.from + b.to) / 2 - i) ? a : b)); q.name = name }
  return { ...rest, at, y: at.map((_, i) => high(i, at)), turns, total: t.loop ? at.length * t.laps : at.length - 12 }
}

const PASS: P[] = [
  // the lake at the top, a long run down past the rink, two wide bends, then five hairpins
  [-20, -152], [4, -146], [34, -128], [66, -118], [88, -102], [84, -80], [56, -68], [20, -68], [-26, -66], [-58, -54], [-66, -36], [-50, -24], [-16, -20],
  [30, -14], [62, -12], [74, -4], [62, 4], [22, 5], [10, 13], [22, 21], [62, 21], [74, 29], [62, 37], [22, 38], [10, 46], [22, 54], [62, 54], [74, 62], [62, 70], [22, 74],
  [-22, 82], [-50, 98], [-44, 120], [-10, 130], [40, 132], [92, 146],
]
const PORT: P[] = [
  // up from the harbour, round the square, down to the hairpin, through the tunnel, along the water, round the pool
  [-60, 30], [-51, 5], [-43, -18], [-28, -30], [4, -38], [36, -48], [54, -61], [72, -61], [84, -47], [84, -33], [72, -26], [63, -17], [70, -8], [86, -8], [98, 0], [95, 14], [80, 28], [54, 37], [27, 40], [13, 46], [0, 44], [-13, 46], [-22, 56], [-25, 67], [-36, 74], [-46, 72], [-55, 80], [-69, 84], [-79, 74], [-73, 58],
]
const EIGHT: P[] = [
  // the straight, one long right, left right left right, the long left, two rights, under the bridge, a hairpin, the spoon, and back over the top
  [-20, -62], [30, -62], [62, -58], [82, -43], [80, -23], [64, -14], [48, -20], [33, -10], [19, -17], [4, -7], [-10, -4], [-20, 9], [-25, 25], [-42, 36], [-76, 38], [-96, 42], [-102, 52], [-92, 61], [-80, 68], [-79, 82], [-85, 97], [-80, 113], [-65, 119], [-52, 109], [-50, 88], [-51, 60], [-53, 36], [-54, 10], [-60, -12], [-74, -26], [-85, -38], [-82, -49], [-72, -59], [-50, -62],
]
export const TRACKS: Track[] = [
  make({ id: 'pass', name: l('秋名山下坡', 'Mount Akina, downhill'), note: l('一路下坡，后半段五连发卡弯', 'All the way down, with five hairpins in a row'), loop: false, laps: 1, wide: 4.6, pts: PASS, high: (i, at) => 46 * (1 - ease((i / at.length) * 0.92 + 0.04)),
    names: [1, 2, 3, 4, 5].map((k) => [l(`五连发卡 · ${k}`, `Hairpin ${k} of 5`), [74, 10, 74, 10, 74][k - 1], [-4, 13, 29, 46, 62][k - 1]] as [L, number, number]) }),
  make({ id: 'port', name: l('摸纳哥海港街道', 'The streets of Monacoo'), note: l('两边都是墙，还要钻隧道', 'Walls on both sides, and a tunnel'), loop: true, laps: 2, wide: 4.4, pts: PORT,
    high: (_, at) => { const [x, z] = at[_]; return 9 * ease((34 - z) / 74) * ease((x + 66) / 60) },
    names: [[l('赌场弯', 'The casino'), 72, -61], [l('全程最慢的发卡弯', 'The slowest hairpin there is'), 63, -17], [l('隧道', 'The tunnel'), 95, 14], [l('泳池弯', 'The swimming pool'), -36, 74], [l('码头发卡', 'Round the bar'), -79, 74]] }),
  make({ id: 'eight', name: l('8 字环道', 'The figure of eight'), note: l('连续 S 弯，赛道从自己头上跨过去', 'Esses, and a road that crosses over itself'), loop: true, laps: 1, wide: 5, pts: EIGHT, high: () => 0,
    names: [[l('一号弯', 'Turn one'), 82, -43], [l('连续 S 弯', 'The esses'), 33, -10], [l('桥下', 'Under the bridge'), -30, 32], [l('发卡弯', 'The hairpin'), -102, 52], [l('勺子弯', 'The spoon'), -80, 113], [l('全油门左弯', 'Flat out, to the left'), -74, -26]] }),
]
{
  const port = TRACKS[1]
  port.roof = [near(port.at, 93, 17), near(port.at, 38, 39)]
  const eight = TRACKS[2]
  // where it meets itself: up over it and down again
  const low = near(eight.at, -53, 37, (i) => i > eight.at.length / 2)
  const [x, z] = eight.at[low]
  const top = near(eight.at, x, z, (i) => i < eight.at.length / 2)
  eight.y = eight.at.map((_, i) => 6.4 * ease((32 - Math.abs(i - top)) / 24))
  eight.over = [top - 9, top + 9]
}
/** whose course it is that you race each of them on */
export const COURSE_OF = { panda: 0, van: 0, stone: 1, kart: 1, when: 2 } as const
export const trackOf = (id: TrackId) => TRACKS.find((t) => t.id === id)!
/** a step along it, whichever lap; past the end of an open one it stands at the end */
export const stepAt = (t: Track, i: number) => (t.loop ? ((i % t.at.length) + t.at.length) % t.at.length : Math.max(0, Math.min(t.at.length - 1, i)))
/** where, which way and how high, `s` steps on */
export function along(t: Track, s: number) {
  const i = Math.floor(s)
  const k = s - i
  const [a, b] = [stepAt(t, i), stepAt(t, i + 1)]
  const [p, q] = [t.at[a], a === b ? t.at[a] : t.at[b]]
  const [u, v] = a === b ? [t.at[a - 1], p] : [p, q]
  return { x: p[0] + (q[0] - p[0]) * k, z: p[1] + (q[1] - p[1]) * k, y: t.y[a] + (t.y[b] - t.y[a]) * k, yaw: Math.atan2(v[0] - u[0], v[1] - u[1]), tilt: -Math.atan2(t.y[b] - t.y[a], 1.5) }
}
/** the bend coming up, and how many metres off; none within earshot is null */
export function nextTurn(t: Track, s: number): { turn: Turn; left: number } | null {
  const here = t.loop ? stepAt(t, Math.floor(s)) : s
  let best: { turn: Turn; left: number } | null = null
  for (const turn of t.turns) {
    let d = turn.from - here
    if (here >= turn.from && here < turn.to - 2) return { turn, left: 0 }
    if (d < 0) { if (!t.loop) continue; d += t.at.length }
    if (!best || d * 1.5 < best.left) best = { turn, left: d * 1.5 }
  }
  return best && best.left < 90 ? best : null
}
