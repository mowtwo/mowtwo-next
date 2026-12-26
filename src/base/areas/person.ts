import * as THREE from 'three'
import { block, bone, hull, pair, plate, prism } from '../shape'
import { ball, type G, put, torus, type V3 } from './shared'

/** Anybody with two arms and two legs, about 1.85 tall, facing +Z. What makes them somebody goes in `extra`. */
export type Arm = 'down' | 'hips' | 'cross' | 'up' | 'point' | 'hold' | [V3, V3]
export type Who = {
  skin?: string; top: string; legs: string; boots?: string; gloves?: string; belt?: string
  /** shoulders, belly */ wide?: number; belly?: number
  /** left, right */ arms?: [Arm, Arm]
  /** seen from the front: dots, big cartoon eyes, a slit of light (drawn by whoever asks), none */ eyes?: 'dots' | 'toon' | 'none'; look?: number; brow?: string | null
  mouth?: 'line' | 'smile' | 'grim' | 'open' | 'none'; nose?: boolean; ears?: boolean
  head?: V3; headY?: number; cape?: string; feet?: boolean
  extra?: G[]
}
const INK = '#1b1a20'
const b = (c: string, p: V3, s: V3 | number, r?: V3) => put(ball, c, p, s, r)
export function person(q: Who): G[] {
  const { skin = '#e8b890', top, legs, boots = legs, gloves = skin, wide: w = 1, belly = 0, arms = ['down', 'down'], head: [hx, hy, hz] = [0.2, 0.25, 0.21], eyes = 'dots', mouth = 'line', brow = INK } = q
  const y = q.headY ?? 1.64
  const at = (s: number, a: Arm): [V3, V3] => Array.isArray(a) ? a.map(([p, r, t]): V3 => [p * s, r, t]) as [V3, V3]
    : a === 'hips' ? [[s * (0.3 * w + 0.24), 1.08, -0.06], [s * 0.25 * w, 0.92, 0.1]]
    : a === 'cross' ? [[s * (0.3 * w + 0.08), 1.08, 0.12], [s * -0.1, 1.12 + s * 0.04, 0.26 + s * 0.03]]
    : a === 'up' ? [[s * (0.3 * w + 0.16), 1.52, 0.04], [s * (0.3 * w + 0.12), 1.86, 0.08]]
    : a === 'point' ? [[s * (0.3 * w + 0.05), 1.28, 0.28], [s * 0.26 * w, 1.34, 0.62]]
    : a === 'hold' ? [[s * (0.3 * w + 0.07), 1.06, 0.06], [s * 0.3 * w, 1.06, 0.36]]
    : [[s * (0.3 * w + 0.08), 1.08, -0.02], [s * (0.3 * w + 0.09), 0.82, 0.08]]
  return [
    put(hull([[0.27 * w, 1.38, 0], [0.24 * w, 1.24, 0.15], [0.23 * w, 1.24, -0.13], [0.17 * w, 0.86, 0.11], [0.18 * w, 0.86, -0.1], [0.1, 1.46, 0]]), top), ...(belly ? [b(top, [0, 1.04, 0.07], [0.2 * w + belly * 0.16, 0.25 + belly * 0.05, 0.14 + belly * 0.17])] : []),
    put(hull([[0.18 * w, 0.9, 0.1], [0.18 * w, 0.9, -0.1], [0.17 * w, 0.76, 0.09], [0.17 * w, 0.76, -0.09]]), legs), ...(q.belt ? [put(prism(0.2, 0.2, 0.08, 8), q.belt, [0, 0.89, 0], [0.98 * w, 1, 0.66])] : []),
    bone(skin, [0, 1.4, 0], [0, y - hy * 0.6, 0.01], 0.075, 0.07), b(skin, [0, y, 0.01], [hx, hy, hz]),
    ...pair((s) => {
      const [e, h] = at(s, arms[s > 0 ? 0 : 1])
      return [
        bone(legs, [s * 0.1 * w, 0.8, 0], [s * 0.13 * w, 0.44, 0.02], 0.1 * w, 0.078 * w), bone(boots, [s * 0.13 * w, 0.46, 0.02], [s * 0.14 * w, 0.1, 0], 0.082 * w, 0.07 * w), ...(q.feet === false ? [] : [put(hull([[0.075, 0.12, -0.07], [0.085, 0, -0.09], [0.09, 0, 0.2], [0.06, 0.08, 0.16]]), boots, [s * 0.145 * w, 0, 0])]),
        b(top, [s * 0.27 * w, 1.34, 0], [0.1 * w, 0.1, 0.1]), bone(top, [s * 0.28 * w, 1.33, 0], e, 0.072 * w, 0.06 * w), bone(gloves === skin ? top : gloves, e, h, 0.058 * w, 0.05 * w), b(gloves, h, 0.07),
        ...(eyes === 'dots' ? [b('#ffffff', [s * hx * 0.42, y + 0.03, hz * 0.88], [0.042, 0.032, 0.02]), b(INK, [s * hx * 0.42 + (q.look ?? 0), y + 0.028, hz * 0.88 + 0.018], [0.02, 0.026, 0.01])] : eyes === 'toon' ? [b('#ffffff', [s * hx * 0.44, y + hy * 0.24, hz * 0.8], [0.088, 0.092, 0.05]), b(INK, [s * hx * 0.4 + (q.look ?? 0), y + hy * 0.24, hz * 0.8 + 0.048], 0.018)] : []),
        ...(brow && eyes !== 'none' ? [bone(brow, [s * hx * 0.16, y + (eyes === 'toon' ? hy * 0.68 : 0.075), hz * 0.94], [s * hx * 0.72, y + (eyes === 'toon' ? hy * 0.7 : 0.095), hz * 0.78], 0.016, 0.01)] : []),
        ...(q.ears === false ? [] : [b(skin, [s * hx * 0.98, y, 0], [0.03, 0.05, 0.035])]),
      ]
    }),
    ...(q.nose === false ? [] : [b(skin, [0, y - 0.02, hz * 1.02], [0.028, 0.04, 0.035])]),
    ...(mouth === 'line' ? [b('#7a3a34', [0, y - hy * 0.5, hz * 0.88], [0.055, 0.008, 0.012])] : mouth === 'grim' ? pair((s) => [bone('#7a3a34', [0, y - hy * 0.48, hz * 0.9], [s * 0.06, y - hy * 0.58, hz * 0.82], 0.01, 0.008)]) : mouth === 'smile' ? [b('#ffffff', [0, y - hy * 0.48, hz * 0.86], [0.075, 0.03, 0.02]), ...pair((s) => [bone('#7a3a34', [s * 0.06, y - hy * 0.44, hz * 0.88], [s * 0.095, y - hy * 0.32, hz * 0.78], 0.01, 0.007)])] : mouth === 'open' ? [b('#4a1518', [0, y - hy * 0.52, hz * 0.84], [0.07, 0.055, 0.03])] : []),
    ...(q.cape ? [cloak(q.cape, w)] : []), ...(q.extra ?? []),
  ]
}
/** hangs from both shoulders and gives a little at the hem */
export function cloak(color: string, w = 1, long = 1.24): G {
  const g = new THREE.PlaneGeometry(1, 1, 8, 6)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const [u, v] = [p.getX(i) * 2, 0.5 - p.getY(i)]
    p.setXYZ(i, u * (0.3 + v * 0.17) * w, 1.42 - v * long, -0.13 - v * 0.24 - (1 - u * u) * 0.05 + Math.sin(u * 7) * 0.035 * v)
  }
  g.computeVertexNormals()
  return put(g, color)
}
/** hair as a cap of cut spikes: angle round the head, how far up, how long */
export const spikes = (color: string, y: number, r: number, list: [number, number, number][], thick = 0.09) => list.map(([a, up, long]) => {
  const d: V3 = [Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)]
  return bone(color, [d[0] * r * 0.7, y + d[1] * r * 0.8, d[2] * r * 0.7], [d[0] * (r + long), y + d[1] * (r + long), d[2] * (r + long)], thick, 0.012)
})
/** a cap that covers the top and back of the head */
export const mop = (color: string, y: number, [x, h, z]: V3 = [0.2, 0.25, 0.21], grow = 1.1): G[] => [put(ball, color, [0, y + h * 0.22, -z * 0.18], [x * grow, h * 0.92, z * grow]), ]
export { b, block, bone, hull, INK, pair, plate, prism, put, torus }
