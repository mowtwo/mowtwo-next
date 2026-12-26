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
