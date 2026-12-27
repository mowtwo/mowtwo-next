import type { Block } from './game.ts'

/** Where everything stands on the mountain. The rules walk round it, the yard is built from it, and so is the view from the road below. */
export type Kind = 'purple' | 'red' | 'grey'
/** `turn`: about the vertical, as three.js counts it */
export type House = { x: number; z: number; w: number; d: number; h: number; kind: Kind; turn?: number }
/** the line everything hangs on: stairs, gate, pond, library */
export const AXIS = -13
export const SOUTH = 18.4
/** a comb: a spine down the west, five teeth, a yard between each two */
export const COMB = { x: -21.8, z: 12.6, turn: 0.54, long: 13, teeth: [-5.2, -2.6, 0, 2.6, 5.2], h: 4.4 }
export const BOOKS = { x: AXIS, z: 0.6, w: 6.6, d: 4.6, h: 4.6 }
export const DRUM = { x: -10.7, z: -3, r: 1.3 }
export const TRACK = { x: 3, z: 10.2, turn: -0.53, w: 7.4, long: 13 }
export const POOLS = { x: -0.2, z: 1.5, turn: -0.53, w: 3.4, d: 5 }
export const EAT = { x: 16.6, z: -9.7, w: 5.2, d: 3.9, h: 3 }
export const EAST = { x: 24.4, z: -9.5, w: 5.2, d: 3.9, h: 7 }
/** two that were missing: a sports hall by the track, a row of shops inside the east gate */
export const GYMNASIUM = { x: 13.4, z: 13.6, w: 5.4, d: 3.6, h: 2.7 }
export const ARCADE = { x: 25.6, z: 6.2, w: 3.6, d: 2.4, h: 2.2 }
export const HOOPS = { x: -6.4, z: -4.2, w: 5, d: 3.4 }
const row = (kind: Kind, h: number, ...at: [number, number, number, number, number?][]): House[] => at.map(([x, z, w, d, turn]) => ({ x, z, w, d, h, kind, turn }))
export const HOUSES: House[] = [
  // either side of the pond: two courtyards, a hall with a glass roof, a pavilion
  ...row('purple', 3.4, [-17.4, 7.3, 4.4, 3.4], [-8.5, 7.3, 4.6, 3.4]), ...row('purple', 3.9, [-7.9, 15.1, 5.4, 3.2]), ...row('purple', 2.3, [-5, 9.6, 1.9, 1.6]), ...row('grey', 2.8, [-16.1, 14.2, 1.5, 2.4]),
  // behind the library
  ...row('grey', 3.6, [-14.4, -3.3, 3, 3.2]), ...row('grey', 3, [-17.8, -6.6, 4.2, 2.2]),
  // the old dormitories: red roofs up the west side
  ...row('red', 3.4, [-19, -13, 4.6, 1.2], [-18.7, -11, 4.6, 1.2], [-19, -9, 4.6, 1.2]), ...row('red', 2.6, [-22.9, -2.9, 2.6, 1.1], [-24.8, -1.4, 2.4, 1.1]), ...row('grey', 3, [-25.2, -6.1, 2.4, 1.4], [-22.4, -5, 2.4, 1.4], [-26.1, 0.9, 2.4, 1.4], [-23.2, 1.3, 2.4, 1.4]),
  // the top row, and the bent one with the round terrace in its elbow
  ...row('purple', 3.6, [-10.6, -15.7, 4.4, 1.3, -0.12], [-10.6, -13.2, 4.4, 1.3, -0.12], [-5.2, -16.4, 4.8, 1.7, 0.2], [-0.1, -17.2, 4.6, 1.7, 0.05]), ...row('purple', 3.2, [-3.9, -12.2, 2.9, 1.3, 0.42], [-1.3, -13.1, 2.9, 1.3, 0.2], [1.6, -13.4, 3.1, 1.3], [-1.5, -10, 2.6, 1.2, 0.5], [0.9, -10.9, 2.7, 1.2, 0.2], [3.7, -11.2, 3, 1.2]),
  ...row('red', 3, [-10, -10.4, 4.2, 1.2, -0.2], [-9, -7.9, 4.2, 1.1, -0.2]),
  // in the middle, whatever fits
  ...row('red', 2.8, [3, -8.4, 4.4, 1, -0.15], [4.4, -6.4, 3.2, 1, -0.15], [8.2, -5.9, 2.8, 1.1, -0.15], [2.6, -4.6, 3, 1, -0.15], [-1.6, -6.4, 3, 1, -0.3], [14.8, 1.6, 3.2, 1, -0.2], [14.2, 3.6, 3.2, 1, -0.2]), ...row('grey', 3, [7.4, -3.7, 3.6, 1.1], [7, -1.3, 3.6, 1.5], [1.6, -2.6, 2.6, 1], [11, -1.2, 2.8, 1], [10.8, 0.8, 3.4, 1.1]),
  // down the lane
  ...row('grey', 2.4, [7.6, -14.4, 2.6, 1.2, -0.3], [9.8, -11.2, 2.4, 1.2, -0.45], [11.2, -7.8, 2, 1.2, -0.5], [12.6, -4.6, 2, 1.2, -0.5]),
  // the east quarter, in pairs
  ...row('purple', 4.4, [16.6, -16.6, 5.2, 1.3], [16.6, -14, 5.2, 1.3], [24.4, -16.4, 5.2, 1.3], [24.4, -13.8, 5.2, 1.3], [24.4, -5.2, 5.2, 1.3], [24.4, -2.6, 5.2, 1.3]),
  // by the east gate
  ...row('red', 2.4, [20.4, 7.2, 3.6, 1.3, -0.62]),
]
/** something long that stands at an angle, as a row of round things */
export const slant = (x: number, z: number, w: number, d: number, turn = 0): Block[] => {
  if (Math.abs(turn) < 0.08) return [{ x, z, w, d }]
  const [long, wide] = [Math.max(w, d), Math.min(w, d)]
  // three.js turns x towards -z
  const [ux, uz] = w >= d ? [Math.cos(turn), -Math.sin(turn)] : [Math.sin(turn), Math.cos(turn)]
  const n = Math.max(2, Math.ceil(long / (wide * 0.7)))
  return Array.from({ length: n }, (_, i) => { const k = (i / (n - 1) - 0.5) * (long - wide); return { x: x + ux * k, z: z + uz * k, r: wide / 2 + 0.08 } })
}
/** from a place given in something that is turned, to a place on the ground */
export const out = (o: { x: number; z: number; turn: number }, x: number, z: number): [number, number] => [o.x + x * Math.cos(o.turn) + z * Math.sin(o.turn), o.z - x * Math.sin(o.turn) + z * Math.cos(o.turn)]
/** roads, as somebody walks them */
export const ROADS: { w: number; at: [number, number][] }[] = [
  { w: 1.7, at: [[27.6, 14.6], [23.6, 12.6], [18.6, 9], [12.4, 5], [8, 2.2], [4.6, 0.2], [0.8, -2.2], [-2.4, -3], [-3.2, -5.2]] },
  { w: 1.5, at: [[-2.4, -3], [-3.2, 0], [-3.6, 4.6], [-3.4, 11], [-2.8, 15.4], [0, 18]] },
  { w: 1.5, at: [[-3.6, 4.4], [-9, 4.3], [-13, 4.3], [-20, 4.3]] },
  { w: 1.3, at: [[-17, 4.2], [-19.6, 0], [-20.6, -5], [-21.6, -10], [-22.4, -15], [-25, -18.6]] },
  { w: 1.3, at: [[-21.8, -8], [-15.6, -8.6], [-14.6, -11.6], [-13.8, -17]] }, { w: 1.3, at: [[-14.6, -11.6], [-7, -11.6], [-5.6, -9], [-3.2, -5.2]] },
  { w: 1.3, at: [[-7, -11.6], [-6.4, -14.6], [0, -15.4], [5, -15.4], [7.4, -11.4], [9.6, -7.4], [11.4, -3], [15, -0.4], [19.4, 0.6], [22.4, 4.4], [23.6, 12.6]] },
  { w: 2, at: [[20.5, -18.6], [20.5, 0]] },
  { w: 1.4, at: [[-13, 13], [-4, 13]] }, { w: 1.1, at: [[-13, 10], [-18.4, 10.4]] },
]
/** what is written over the door, for everything that has a name; `at`: which building */
export const NAMES: { at: [number, number]; zh: string; en: string }[] = ([
  [-17.4, 7.3, '行政楼', 'THE OFFICE'], [-8.5, 7.3, '学生工作室', 'STUDIO'], [-7.9, 15.1, '大学生活动中心', 'STUDENTS’ UNION'], [-17.8, -6.6, '实验楼', 'SCIENCE'], [-14.4, -3.3, '计算中心', 'COMPUTING'],
  [-19, -13, '西区一号楼', 'WEST 1'], [-18.7, -11, '西区二号楼', 'WEST 2'], [-19, -9, '西区三号楼', 'WEST 3'], [-10.6, -13.2, '第二教学楼', 'TEACHING 2'], [-5.2, -16.4, '艺术楼', 'ART AND MUSIC'], [-0.1, -17.2, '外语楼', 'LANGUAGES'], [1.6, -13.4, '第三教学楼', 'TEACHING 3'],
  [3.7, -11.2, '研究生院', 'GRADUATES'], [-9, -7.9, '教工宿舍', 'STAFF HOUSING'], [4.4, -6.4, '留学生楼', 'FAR FROM HOME'], [14.2, 3.6, '校医院', 'CLINIC'], [7, -1.3, '澡堂', 'BATH HOUSE'], [10.8, 0.8, '锅炉房', 'BOILERS'], [16.6, -14, '东区二号楼', 'EAST 2'], [24.4, -13.8, '东区三号楼', 'EAST 3'], [24.4, -2.6, '东区四号楼', 'EAST 4'], [11.2, -7.8, '收发室', 'POST ROOM'],
  [13.4, 13.6, '体育馆', 'SPORTS HALL'], [25.6, 6.2, '商业街', 'THE SHOPS'],
] as const).map(([x, z, zh, en]) => ({ at: [x, z], zh, en }))
/** the open ground between the roads and the walls: nothing stands here */
const clear = (x: number, z: number, pad: number) => [...HOUSES, BOOKS, EAT, EAST, GYMNASIUM, ARCADE].every((h) => { const t = (h as House).turn ?? 0; const [a, b] = [x - h.x, z - h.z]; return Math.abs(a * Math.cos(t) - b * Math.sin(t)) > h.w / 2 + pad || Math.abs(a * Math.sin(t) + b * Math.cos(t)) > h.d / 2 + pad }) && !ROADS.some((r) => r.at.some((p, i) => i > 0 && offLine(x, z, r.at[i - 1], p) < r.w / 2 + 0.1))
const offLine = (x: number, z: number, [ax, az]: [number, number], [bx, bz]: [number, number]) => { const [u, v] = [bx - ax, bz - az]; const t = Math.max(0, Math.min(1, ((x - ax) * u + (z - az) * v) / (u * u + v * v))); return Math.hypot(x - ax - u * t, z - az - v * t) }
/** street lamps: every five metres or so, first one side of the road and then the other, leaning over it */
export const LAMPS: [number, number, number][] = (() => {
  const out: [number, number, number][] = []
  for (const r of ROADS) {
    let [run, side] = [2, 1]
    r.at.forEach((p, i) => {
      if (!i) return
      const [ax, az] = r.at[i - 1]
      const long = Math.hypot(p[0] - ax, p[1] - az)
      const [u, v] = [(p[0] - ax) / long, (p[1] - az) / long]
      for (; run < long; run += 4.8) {
        const spot = [side, -side].map((s) => [ax + u * run - v * s * (r.w / 2 + 0.28), az + v * run + u * s * (r.w / 2 + 0.28), s] as const).find(([x, z]) => Math.abs(x) < 27.4 && Math.abs(z) < 18.2 && clear(x, z, 0.16) && out.every((q) => Math.hypot(q[0] - x, q[1] - z) > 2.6))
        if (spot) { out.push([spot[0], spot[1], Math.atan2(v * spot[2], -u * spot[2])]); side = -spot[2] }
      }
      run -= long
    })
  }
  return out
})()
/** somewhere to sit: x, z, and which way you look */
export const SEATS: [number, number, number][] = [[-11.2, 14.4, -Math.PI / 2], [-14.8, 9.6, Math.PI / 2], [-6.1, 2.6, 0.6], [8.6, 9.4, -2.2], [19.4, 14.6, 2.6], [-4.4, -6.9, Math.PI]]
/** where you can walk to from where, for people with nowhere particular to be */
export const WAYS = (() => {
  const at: [number, number][] = []
  const to: number[][] = []
  const node = (p: [number, number]) => { const i = at.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.3); if (i >= 0) return i; at.push(p); to.push([]); return at.length - 1 }
  const join = (a: number, b: number) => { if (a !== b && !to[a].includes(b)) { to[a].push(b); to[b].push(a) } }
  for (const r of ROADS) r.at.forEach((p, i) => i && join(node(r.at[i - 1]), node(p)))
  // a road that ends against another one meets it at the nearest corner
  for (const r of ROADS) for (const p of [r.at[0], r.at[r.at.length - 1]]) { const i = node(p); if (to[i].length > 1) continue; const near = at.map((q, k) => [k, Math.hypot(q[0] - p[0], q[1] - p[1])] as const).filter(([k, d]) => k !== i && !to[i].includes(k) && d < 2.4).sort((a, b) => a[1] - b[1])[0]; if (near) join(i, near[0]) }
  const roads = at.length
  // and round and round the track
  const n = 20
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const [c, s] = [Math.cos(a), Math.sin(a)]; const straight = (TRACK.long - TRACK.w) / 2; at.push(out(TRACK, c * (TRACK.w / 2 - 0.6), s * (TRACK.w / 2 - 0.6) + Math.sign(s) * straight * Math.min(1, Math.abs(s) * 1.6))); to.push([roads + ((i + 1) % n), roads + ((i + n - 1) % n)]) }
  return { at, to, roads }
})()
