import type { L } from '../i18n/types.ts'
import type { Block, Spot } from './game.ts'

/**
 * The city south of the two loops: six avenues, four streets, a park, a square with a town hall,
 * and the sea at the bottom. You drive in, and you can get out and walk.
 */
const l = (zh: string, en: string): L => ({ zh, en })
type P = [x: number, z: number]
/** two pieces of ground joined along one line: the old road, and the town */
export const REACH = { old: { x: 86, z0: -64, z1: 70 }, town: { x: 152, z0: 66, z1: 232 } }
export const inTown = (z: number) => z > REACH.town.z0
export const AVENUES = [-132, -88, -44, 0, 44, 88, 132]
export const STREETS = [84, 124, 164, 204]
/** the park takes the middle, and one avenue stops for it; so does the square */
const gap = (x: number, z: number) => x === 0 && z > 84 && z < 164
/** every stretch of street, end to end */
export const STRETCHES: { a: P; b: P }[] = [
  ...STREETS.map((z) => ({ a: [AVENUES[0], z] as P, b: [AVENUES.at(-1)!, z] as P })),
  ...AVENUES.filter((x) => x !== 0).map((x) => ({ a: [x, STREETS[0]] as P, b: [x, STREETS.at(-1)!] as P })),
  { a: [0, 164], b: [0, 204] },
  // down from the loops
  { a: [28, 48], b: [44, 84] }, { a: [-30, 49], b: [-44, 84] },
]
const off = (p: P, a: P, b: P) => { const [dx, dz] = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t) }
export const offStreet = (x: number, z: number) => { let d = Infinity; for (const s of STRETCHES) d = Math.min(d, off([x, z], s.a, s.b)); return d }
const rnd = (i: number) => { const v = Math.sin(i * 73.3 + 19.1) * 43758.5453; return v - Math.floor(v) }

/* ---------------- what stands in it ---------------- */
export type Tower = { x: number; z: number; w: number; d: number; h: number; tint: string; top: 'tank' | 'pad' | 'mast' | 'step' | 'flat'; /** what it says up there */ sign?: L; shop?: string }
const TINTS = ['#d9d2c6', '#c79a80', '#9fb2c4', '#e2cfa0', '#b7bfae', '#c8b0b8', '#8d9db0', '#d8c0a8', '#a9b9bd']
const SIGNS: L[] = [l('摸鱼大厦', 'Slacking Tower'), l('M2 Coin', 'M2 Coin'), l('明天再说集团', 'Tomorrow Group'), l('再睡五分钟', 'Five More Minutes'), l('甲方爸爸中心', 'The Client Is Right'), l('在路上了', 'On My Way (Still in Bed)'), l('已读不回通讯', 'Seen. No Reply Telecom'), l('最终版_改_v9', 'Final_v9_REAL'), l('收到收到', 'Noted Noted')]
/** the blocks between the streets: middle, half size, inside the pavement */
export const PLOTS = STREETS.slice(0, -1).flatMap((z, j) => AVENUES.slice(0, -1).map((x, i) => ({ x: x + 22, z: z + 20, i, j, open: (i === 2 || i === 3) && j < 2 })))
export const TOWERS: Tower[] = (() => {
  const out: Tower[] = []
  let sign = 0
  PLOTS.forEach((p, n) => {
    if (p.open) return
    // tall in the middle, low at the edges
    const down = 1 - Math.min(1, Math.hypot(p.x / 150, (p.z - 144) / 95))
    const wide = rnd(n) > 0.62
    const lots: P[] = wide ? [[-7.4, 0], [7.4, 0]] : [[-7.4, -6.2], [7.4, -6.2], [-7.4, 6.2], [7.4, 6.2]]
    lots.forEach(([dx, dz], k) => {
      const q = n * 7 + k
      const h = 7 + down * 26 * (0.5 + rnd(q + 0.4) * 0.9) + rnd(q + 0.7) * 5
      const tall = h > 22
      out.push({ x: p.x + dx, z: p.z + dz, w: 13.4 - rnd(q + 0.2) * 1.6, d: (wide ? 23 : 11) - rnd(q + 0.3) * 1.4, h, tint: TINTS[Math.floor(rnd(q + 0.9) * TINTS.length)], top: tall ? (rnd(q + 0.5) > 0.5 ? 'step' : 'mast') : rnd(q + 0.5) > 0.66 ? 'tank' : rnd(q + 0.5) > 0.4 ? 'pad' : 'flat', ...(tall && k % 2 === 0 && sign < SIGNS.length ? { sign: SIGNS[sign++] } : {}) })
    })
  })
  // the town hall, at the top of the square
  out.push({ x: 0, z: 98, w: 20, d: 12, h: 30, tint: '#e8dcc0', top: 'mast', sign: l('市政厅', 'City Hall') })
  return out
})()
export const POND = { x: 0, z: 146, r: 8.5 }
export const WHEEL = { x: 100, z: 219, r: 11 }
/** along the kerbs, in the park, and palms by the sea */
export const GREENS: { x: number; z: number; s: number; palm?: true }[] = (() => {
  const out: { x: number; z: number; s: number; palm?: true }[] = []
  for (let i = 0; i < 70; i++) {
    const [x, z] = [(rnd(i + 0.11) - 0.5) * 74, 130 + rnd(i + 0.53) * 28]
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 2.5 || Math.abs(x) < 3 || Math.abs(z - 144) < 2 || out.some((t) => Math.hypot(t.x - x, t.z - z) < 4.4)) continue
    out.push({ x, z, s: 0.8 + rnd(i) * 0.6 })
  }
  for (let x = -126; x < 130; x += 14) if (Math.abs(x - WHEEL.x) > 9 && Math.abs(x) > 5) out.push({ x, z: 214.5, s: 0.95 + rnd(x) * 0.3, palm: true })
  for (const x of AVENUES) for (const z of STREETS.slice(0, -1)) if (!gap(x, z + 20) && x > -130) for (const u of [11, 29]) out.push({ x: x - 6.7, z: z + u, s: 0.55 })
  return out
})()
/** lamp posts and hydrants are only to look at; these you run into */
const HOT = { x: 13, z: 117.500 }
const BAND = { x: -13, z: 117.500 }
export const TOWN_BLOCKS: Block[] = [
  ...TOWERS.map((t) => ({ x: t.x, z: t.z, w: t.w, d: t.d })), ...GREENS.map((t) => ({ x: t.x, z: t.z, r: 0.35 * Math.max(0.8, t.s) })),
  { x: POND.x, z: POND.z, r: POND.r }, { x: WHEEL.x, z: WHEEL.z, w: 9, d: 5 }, { x: HOT.x, z: HOT.z, w: 2.4, d: 1.4 }, { x: BAND.x, z: BAND.z, w: 5, d: 2.4 },
]
export const TOWN_SPOTS: Spot[] = [
  { id: 'hall', x: 0, z: 106.4, r: 2.4, h: 4, name: l('市政厅的告示', 'The notice at City Hall'), act: { say: [l('「本市禁止鸣笛。违者请再鸣一次，好让我们找到你。」', '"No honking in town. Offenders please honk again so that we can find you."'), l('「街上的 M2 Coin 谁捡到归谁，市长已经捡过一轮了。」', '"M2 Coin found in the street is yours. The mayor has been round once already."')] }, at: { x: 0, z: 104, w: 1.4, d: 0.5, h: 3 } },
  { id: 'hotdog', x: 13, z: 119.6, r: 1.7, h: 2.8, name: l('热狗摊', 'The hot dog stand'), act: { say: [l('「加辣、加酱、加班，你要哪个？」', '"Chilli, mustard or overtime?"'), l('「我在这儿摆了十年摊，一条狗都没见过。」', '"Ten years on this corner. Not one dog."')] }, at: { x: 13, z: 117.5, w: 1.2, d: 0.7, h: 2.6 } },
  { id: 'band', x: -13, z: 120.4, r: 1.9, h: 2.8, name: l('广场乐队', 'The band on the square'), act: { say: [l('「我们只会一首歌，但是会六种速度。」', '"We know one song. We know it at six speeds."'), l('「鼓手去停车了，已经找了三天车位。」', '"The drummer is parking. It has been three days."')] }, at: { x: -13, z: 117.5, w: 2.4, d: 1, h: 2.2 } },
  { id: 'ferris', x: 92, z: 212.500, r: 2, h: 3, name: l('海边摩天轮', 'The big wheel'), act: { say: [l('「一圈八分钟。告白请提前两分钟开口，别卡在最低点。」', '"Eight minutes a turn. If you must propose, start early: nobody likes doing it at the bottom."')] }, at: { x: 95, z: 219, w: 1.4, d: 1.4, h: 3 } },
]

/* ---------------- who else is about ---------------- */
/** once round two or three blocks, on the right; each corner is a square one */
const LOOPS: P[][] = [
  [[-132, 84], [-132, 164], [-44, 164], [-44, 84]], [[44, 84], [44, 124], [132, 124], [132, 84]], [[-88, 124], [-88, 204], [0, 204], [0, 164], [-44, 164], [-44, 124]],
  [[0, 164], [0, 204], [88, 204], [88, 164]], [[44, 124], [44, 204], [132, 204], [132, 124]], [[-132, 164], [-132, 204], [-88, 204], [-88, 164]],
]
const around = LOOPS.map((q) => { const legs = q.map((a, i) => { const b = q[(i + 1) % q.length]; return { a, b, n: Math.hypot(b[0] - a[0], b[1] - a[1]) } }); return { legs, long: legs.reduce((s, x) => s + x.n, 0) } })
/** where something `s` metres round a loop is, and which way it looks */
export function onLoop(k: number, s: number): { x: number; z: number; yaw: number } {
  const { legs, long } = around[k % around.length]
  let r = ((s % long) + long) % long
  const i = legs.findIndex((q) => { if (r <= q.n) return true; r -= q.n; return false })
  const q = legs[Math.max(0, i)]
  const yaw = Math.atan2(q.b[0] - q.a[0], q.b[1] - q.a[1])
  // round a corner on a curve, not on a pin
  const next = legs[(i + 1) % legs.length]
  const past = legs[(i + legs.length - 1) % legs.length]
  const C = 6
  const dir = (g: { a: P; b: P; n: number }): P => [(g.b[0] - g.a[0]) / g.n, (g.b[1] - g.a[1]) / g.n]
  const [d, e, f] = [dir(q), dir(next), dir(past)]
  const turn = (a: number, b: number, t: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t
  let [x, z, y] = [q.a[0] + d[0] * r, q.a[1] + d[1] * r, yaw]
  if (q.n - r < C) { const t = (C - (q.n - r)) / (2 * C); const u = 2 * C * t; x = q.b[0] - d[0] * C + d[0] * u * (1 - t / 1) + e[0] * C * t * t * 2; z = q.b[1] - d[1] * C + d[1] * u * (1 - t / 1) + e[1] * C * t * t * 2; y = turn(yaw, Math.atan2(e[0], e[1]), t) }
  else if (r < C) { const t = 0.5 + r / (2 * C); const u = 1 - t; x = q.a[0] + d[0] * C - d[0] * 2 * C * u * (1 - u) - f[0] * C * u * u * 2; z = q.a[1] + d[1] * C - d[1] * 2 * C * u * (1 - u) - f[1] * C * u * u * 2; y = turn(Math.atan2(f[0], f[1]), yaw, t) }
  return { x: x - Math.cos(y) * 2.4, z: z + Math.sin(y) * 2.4, yaw: y }
}
export type Cab = { loop: number; at: number; v: number; x: number; z: number; yaw: number; /** cross with you, for that long */ cross: number }
export const cabs = (): Cab[] => Array.from({ length: 12 }, (_, i) => ({ loop: i % LOOPS.length, at: i < LOOPS.length ? 20 : around[i % LOOPS.length].long / 2 + 12, v: 5, x: 0, z: 0, yaw: 0, cross: 0 })).map((c) => Object.assign(c, onLoop(c.loop, c.at)))
/** they stop for you rather than drive through you, and for each other */
export function rolls(all: Cab[], dt: number, you: { x: number; z: number }) {
  for (const c of all) {
    const block = (o: { x: number; z: number }) => { const [dx, dz] = [o.x - c.x, o.z - c.z]; const d = Math.hypot(dx, dz); return d < 7.5 && (dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw)) / (d || 1) > 0.72 }
    const stop = block(you) || all.some((o) => o !== c && block(o) && Math.cos(o.yaw - c.yaw) > 0.3)
    c.v += ((stop ? 0 : 6.4) - c.v) * Math.min(1, dt * (stop ? 5 : 1.2))
    c.cross = Math.max(0, c.cross - dt)
    c.at += c.v * dt
    Object.assign(c, onLoop(c.loop, c.at))
  }
}
/** the pavements, for those on foot: round the outside of a block */
export type Walker = { plot: number; at: number; way: 1 | -1; pace: number; x: number; z: number; yaw: number; /** jumped out of the way, that long ago */ leap: number; look: number }
const [PW, PD] = [15.6, 13.6]
export const walkers = (): Walker[] => Array.from({ length: 26 }, (_, i) => ({ plot: Math.floor(rnd(i + 0.2) * PLOTS.length), at: rnd(i + 0.6) * 110, way: rnd(i) > 0.5 ? 1 as const : -1 as const, pace: 1.1 + rnd(i + 0.8) * 0.7, x: 0, z: 0, yaw: 0, leap: 9, look: Math.floor(rnd(i + 0.4) * 6) }))
export function strolls(all: Walker[], dt: number, car: { x: number; z: number; v: number }) {
  const round = 4 * (PW + PD)
  let hopped = false
  for (const w of all) {
    const p = PLOTS[w.plot]
    w.leap += dt
    w.at += w.way * w.pace * dt
    let r = ((w.at % round) + round) % round
    let [x, z, yaw] = [0, 0, 0]
    if (r < 2 * PW) [x, z, yaw] = [-PW + r, -PD, Math.PI / 2]
    else if ((r -= 2 * PW) < 2 * PD) [x, z, yaw] = [PW, -PD + r, 0]
    else if ((r -= 2 * PD) < 2 * PW) [x, z, yaw] = [PW - r, PD, -Math.PI / 2]
    else { r -= 2 * PW; [x, z, yaw] = [-PW, PD - r, Math.PI] }
    Object.assign(w, { x: p.x + x, z: p.z + z, yaw: w.way > 0 ? yaw : yaw + Math.PI })
    // a car on the pavement: up and over it goes
    if (car.v > 3 && w.leap > 1.2 && Math.hypot(w.x - car.x, w.z - car.z) < 3.4) { w.leap = 0; hopped = true }
  }
  return hopped
}

/* ---------------- lying about ---------------- */
export const COINS: P[] = [
  ...[-110, -66, 66, 110].flatMap((x) => STREETS.map((z) => [x, z] as P)), ...[-132, -88, -44, 44, 88, 132].flatMap((x) => [104, 184].map((z) => [x, z] as P)),
  [0, 184], [-20, 113], [20, 113], [-22, 144], [22, 144], [0, 134.5], [-60, 219], [-20, 219], [40, 219], [130, 219],
]
