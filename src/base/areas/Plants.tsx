// oxlint-disable react/only-export-components
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as THREE from 'three'
import { SEED, type SeedId, type Shape } from '../farm'

import { ball, bone, box, cone, cyl, type G, prism, put, rock, type V3 } from '../shape'

/** What stands on a bed: sixty crops out of fifteen ways to grow, each through its five ages, and dead at the end. */
const PI = Math.PI
const { cos, sin } = Math
const ring = (n: number, off = 0) => Array.from({ length: n }, (_, i) => off + (i / n) * PI * 2)
const mix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`
/** one leaf, out from the middle and up */
const leaf = (c: string, a: number, r: number, h: number, w = 0.06, lean = 0.55): G => put(cone, c, [cos(a) * r, h / 2, sin(a) * r], [w, h, w * 0.5], [sin(a) * lean, 0, -cos(a) * lean])
type Kind = { /** how many stand on one bed */ n: 1 | 4; body: (leaf: string, stem: string) => G[]; fruit: (c: string, leaf: string, id: SeedId) => G[] }
const crown = (y: number, r: number, c: string): G[] => [put(rock, c, [0, y, 0], [r, r * 0.86, r]), put(rock, mix(c, '#ffffff', 0.12), [r * 0.5, y + r * 0.28, r * 0.25], r * 0.62), put(rock, mix(c, '#000000', 0.14), [-r * 0.55, y - r * 0.1, -r * 0.2], r * 0.66)]
const hang = (n: number, r: number, y: number, size: number, c: string, long = 1): G[] => ring(n, 0.4).map((a, i) => put(ball, c, [cos(a) * r, y + (i % 3) * 0.13 - 0.1, sin(a) * r], [size, size * long, size]))
/** three canes and something winding up them */
const canes = (l: string, s: string): G[] => [...ring(3).map((a) => bone('#b98a52', [cos(a) * 0.42, 0, sin(a) * 0.42], [0, 1.25, 0], 0.022, 0.016)), ...ring(11).map((a, i) => leaf(i % 2 ? l : s, a * 3.1, 0.38 - i * 0.026, 0.24, 0.1, 0.9).translate(0, 0.08 + i * 0.09, 0))]
export const KINDS: Record<Shape, Kind> = {
  root: { n: 4, body: (l, s) => ring(6).map((a, i) => leaf(i % 2 ? l : s, a, 0.08, 0.38, 0.06)), fruit: (c) => [put(ball, c, [0, 0.06, 0], [0.13, 0.13, 0.13]), put(cyl, mix(c, '#000000', 0.18), [0, 0.15, 0], [0.05, 0.05, 0.05])] },
  leafy: { n: 4, body: (l, s) => ring(7).map((a, i) => put(ball, i % 2 ? l : s, [cos(a) * 0.17, 0.13, sin(a) * 0.17], [0.13, 0.17, 0.05], [0.5 * sin(a), PI / 2 - a, 0])), fruit: (c) => [put(rock, c, [0, 0.2, 0], [0.17, 0.18, 0.17])] },
  blade: { n: 4, body: (l, s) => ring(7).map((a, i) => leaf(i % 2 ? l : s, a, 0.06, 0.5, 0.032, 0.28)), fruit: (c) => [put(ball, c, [0, 0.05, 0], [0.09, 0.1, 0.09]), ...ring(4).map((a) => put(ball, c, [cos(a) * 0.13, 0.47, sin(a) * 0.13], 0.055))] },
  grain: { n: 4, body: (l, s) => ring(9, 0.2).map((a, i) => bone(i % 2 ? l : s, [cos(a) * 0.14, 0, sin(a) * 0.14], [cos(a) * 0.22, 0.6, sin(a) * 0.22], 0.014, 0.01)), fruit: (c) => ring(9, 0.2).map((a) => put(prism(0.03, 0.045, 0.24, 6), c, [cos(a) * 0.23, 0.7, sin(a) * 0.23], 1, [sin(a) * 0.35, 0, -cos(a) * 0.35])) },
  stalk: { n: 4, body: (l, s) => [put(prism(0.035, 0.05, 1.05, 6), s, [0, 0.52, 0]), ...[0.3, 0.5, 0.7, 0.9].flatMap((y, i) => [leaf(l, i * 2.2, 0.16, 0.4, 0.07, 0.95).translate(0, y - 0.1, 0)])], fruit: (c) => [put(prism(0.05, 0.075, 0.3, 7), c, [0.09, 0.62, 0.02], 1, [0, 0, -0.3]), put(prism(0.045, 0.07, 0.26, 7), c, [-0.09, 0.8, 0], 1, [0, 0, 0.3]), put(cone, '#e8d08a', [0, 1.15, 0], [0.06, 0.18, 0.06])] },
  bush: { n: 4, body: (l, s) => [...crown(0.26, 0.24, l), put(cyl, s, [0, 0.06, 0], [0.03, 0.12, 0.03])], fruit: (c) => hang(6, 0.24, 0.24, 0.068, c, 1.35) },
  melon: { n: 1, body: (l, s) => [...ring(6).map((a, i) => bone(s, [0, 0.03, 0], [cos(a) * 0.55, 0.04, sin(a) * 0.55 + (i % 2) * 0.05], 0.018, 0.012)), ...ring(11, 0.3).map((a, i) => put(ball, i % 2 ? l : mix(l, '#ffffff', 0.12), [cos(a) * (0.35 + (i % 3) * 0.12), 0.14 + (i % 2) * 0.05, sin(a) * (0.35 + (i % 3) * 0.12)], [0.15, 0.025, 0.13], [0.2, a, 0.15]))], fruit: (c) => ([[0.05, 0.05, 1], [-0.42, 0.3, 0.72], [0.38, -0.36, 0.66]] as V3[]).flatMap(([x, z, k]) => [...ring(7).map((a, i) => put(ball, i % 2 ? c : mix(c, '#000000', 0.16), [x + cos(a) * 0.1 * k, 0.2 * k, z + sin(a) * 0.1 * k], [0.15 * k, 0.2 * k, 0.15 * k])), put(cyl, '#5a7a34', [x, 0.42 * k, z], [0.025, 0.1, 0.025], [0.2, 0, 0.2])]) },
  climb: { n: 1, body: canes, fruit: (c, _, id) => (id === 'grape' ? ring(4).flatMap((a, k) => Array.from({ length: 8 }, (_v, i) => put(ball, i % 2 ? c : mix(c, '#ffffff', 0.18), [cos(a) * 0.36 + ((i % 3) - 1) * 0.055, 0.72 - Math.floor(i / 3) * 0.075 + (k % 2) * 0.12, sin(a) * 0.36 + (i % 2) * 0.05], 0.045))) : id === 'kiwi' || id === 'passion' ? hang(8, 0.36, 0.55, 0.085, c, 1.15) : ring(6).map((a, i) => put(prism(0.045, 0.06, 0.4, 7), c, [cos(a) * 0.36, 0.5 + (i % 2) * 0.2, sin(a) * 0.36]))) },
  flower: { n: 4, body: (l, s) => [put(prism(0.018, 0.024, 0.55, 5), s, [0, 0.27, 0]), leaf(l, 0.4, 0.09, 0.3, 0.075, 0.8), leaf(l, 3.4, 0.09, 0.3, 0.075, 0.8), leaf(s, 1.9, 0.08, 0.24, 0.065, 0.8)], fruit: (c, _, id) => [...ring(8).map((a) => put(ball, c, [cos(a) * 0.11, 0.6 + (id === 'tulip' ? 0.04 : 0), sin(a) * 0.11], [0.07, id === 'tulip' ? 0.12 : 0.03, 0.045], [0, -a, id === 'sunflower' ? 0.1 : 0.5])), put(ball, id === 'sunflower' ? '#6a4326' : id === 'rose' ? mix(c, '#000000', 0.25) : '#ffe27a', [0, 0.62, 0], [0.075, 0.05, 0.075])] },
  shroom: { n: 4, body: (l) => [put(prism(0.05, 0.065, 0.18, 7), l, [0, 0.09, 0]), put(prism(0.035, 0.045, 0.12, 7), l, [0.14, 0.06, 0.07])], fruit: (c) => [put(cone, c, [0, 0.22, 0], [0.17, 0.13, 0.17]), put(cone, mix(c, '#ffffff', 0.15), [0.14, 0.14, 0.07], [0.1, 0.08, 0.1])] },
  spear: { n: 4, body: (l, s) => [bone(s, [0.1, 0, -0.08], [0.12, 1, -0.1], 0.03, 0.024), ...[0.45, 0.7, 0.92].map((y, i) => leaf(l, i * 2.1, 0.12, 0.28, 0.045, 1.1).translate(0.1, y - 0.1, -0.08))], fruit: (c) => [put(cone, c, [-0.06, 0.18, 0.06], [0.1, 0.36, 0.1]), put(cone, mix(c, '#000000', 0.15), [0.08, 0.12, 0.12], [0.075, 0.25, 0.075])] },
  spiky: { n: 4, body: (l, s) => ring(9).map((a, i) => leaf(i % 2 ? l : s, a, 0.13, 0.36, 0.05, 0.95)), fruit: (c, l) => [put(prism(0.09, 0.12, 0.28, 8), c, [0, 0.27, 0]), ...ring(5).map((a) => leaf(l, a, 0.04, 0.2, 0.03, 0.5).translate(0, 0.4, 0))] },
  tree: { n: 1, body: (l) => [put(prism(0.075, 0.12, 0.8, 7), '#8a5a35', [0, 0.4, 0]), bone('#8a5a35', [0, 0.6, 0], [0.3, 0.95, 0.1], 0.045, 0.03), ...crown(1.15, 0.52, l)], fruit: (c, _, id) => hang(id === 'durian' || id === 'pomelo' ? 5 : 11, 0.5, 1.08, id === 'durian' || id === 'pomelo' ? 0.15 : id === 'cherry' || id === 'longan' || id === 'olive' ? 0.065 : 0.095, c, id === 'durian' || id === 'mango' ? 1.3 : 1) },
  palm: { n: 1, body: (l, s) => [bone('#a8835a', [0, 0, 0], [0.12, 1.25, 0], 0.09, 0.06), ...ring(8).map((a, i) => leaf(i % 2 ? l : s, a, 0.34, 0.75, 0.13, 1.25).translate(0.12, 0.98, 0))], fruit: (c, _, id) => (id === 'banana' ? ring(7).map((a) => put(prism(0.03, 0.04, 0.24, 6), c, [0.12 + cos(a) * 0.13, 1.02, sin(a) * 0.13], 1, [sin(a) * 0.5, 0, -cos(a) * 0.5])) : ring(4).map((a) => put(ball, c, [0.12 + cos(a) * 0.15, 1.08, sin(a) * 0.15], [0.12, 0.15, 0.12]))) },
  // a post, and three-sided arms that come up it and hang over
  cactus: { n: 1, body: (l, s) => [put(prism(0.045, 0.05, 0.95, 6), '#a8a294', [0, 0.47, 0]), ...ring(7).flatMap((a, i) => [bone(i % 2 ? l : s, [cos(a) * 0.09, 0.1, sin(a) * 0.09], [cos(a) * 0.14, 0.98, sin(a) * 0.14], 0.045, 0.045), bone(i % 2 ? l : s, [cos(a) * 0.14, 0.97, sin(a) * 0.14], [cos(a) * 0.46, 0.72 - (i % 2) * 0.12, sin(a) * 0.46], 0.045, 0.028)])], fruit: (c) => ring(5, 0.2).flatMap((a, i) => dragon(c).map((g) => g.clone().scale(0.62, 0.62, 0.62).translate(cos(a) * 0.45, 0.52 - (i % 2) * 0.1, sin(a) * 0.45))) },
}
/** the fruit itself, scales and all; also what is in your hand while you eat one. `half`: what one bite leaves */
export function dragon(c = '#f0288a', half = false): G[] {
  const scales = ring(4).flatMap((a, i) => [0, 1, 2].map((k) => put(cone, k === 2 ? '#7ad05a' : '#c8e06a', [cos(a + k * 0.8) * (0.15 - Math.abs(k - 1) * 0.025), -0.08 + k * 0.1, sin(a + k * 0.8) * (0.15 - Math.abs(k - 1) * 0.025)], [0.03, 0.13, 0.014], [sin(a + k * 0.8) * 0.75, -(a + k * 0.8), -cos(a + k * 0.8) * 0.75 + i * 0])))
  if (!half) return [put(ball, c, [0, 0, 0], [0.16, 0.2, 0.16]), ...scales, ...ring(5).map((a) => leaf('#8ad85a', a, 0.03, 0.16, 0.025, 0.45).translate(0, 0.16, 0))]
  // white inside, full of black seeds
  return [put(new THREE.SphereGeometry(1, 10, 5, 0, PI * 2, PI / 2, PI / 2), c, [0, 0, 0], [0.16, 0.2, 0.16]), put(prism(0.15, 0.15, 0.02, 12), '#fff4fa', [0, 0, 0]), ...Array.from({ length: 16 }, (_, i) => put(box, '#1a1420', [cos(i * 2.4) * 0.033 * Math.sqrt(i), 0.012, sin(i * 2.4) * 0.033 * Math.sqrt(i)], 0.012)), ...ring(4).map((a) => put(cone, '#c8e06a', [cos(a) * 0.14, -0.09, sin(a) * 0.14], [0.03, 0.12, 0.014], [sin(a) * 0.75, -a, -cos(a) * 0.75]))]
}
/** one of anything, to hold in the hand */
export function fruitOf(id: SeedId): G[] {
  if (id === 'dragon') return dragon()
  const s = SEED[id]
  const long = s.shape === 'climb' || s.shape === 'stalk' || s.shape === 'spear' || id === 'banana'
  const leafy = s.shape === 'leafy' || s.shape === 'flower' || s.shape === 'blade' || s.shape === 'grain'
  return [
    ...(leafy ? [put(rock, s.fruit, [0, 0.02, 0], [0.13, 0.13, 0.13]), ...ring(5).map((a) => leaf(s.leaf, a, 0.06, 0.2, 0.05, 0.5).translate(0, -0.12, 0))] : long ? [put(prism(0.05, 0.065, 0.32, 7), s.fruit, [0, 0, 0])] : [put(ball, s.fruit, [0, 0, 0], s.shape === 'melon' ? [0.18, 0.16, 0.18] : [0.125, 0.135, 0.125])]),
    bone('#6a8a3a', [0, 0.12, 0], [0.02, 0.2, 0], 0.012, 0.01), leaf(s.leaf, 0.5, 0.06, 0.12, 0.04, 1).translate(0, 0.13, 0),
  ]
}
const AT: Record<1 | 4, [number, number, number][]> = { 1: [[0, 0, 0.3]], 4: [[-0.36, -0.36, 0], [0.36, -0.34, 1.9], [-0.34, 0.36, 3.6], [0.36, 0.36, 5.1]] }
const SIZE = [0, 0.26, 0.5, 0.78, 1, 1]
const kept = new Map<string, G>()
/** `age` 0 to 5; 6 is dead */
export function plantOf(id: SeedId, age: number): G {
  const key = `${id}${age}`
  const had = kept.get(key)
  if (had) return had
  const s = SEED[id]
  const k = KINDS[s.shape]
  const at = AT[k.n]
  const out: G[] = []
  for (const [x, z, turn] of at) {
    const one: G[] = []
    if (age === 0) one.push(put(rock, '#6a4326', [0, 0.01, 0], [0.16, 0.06, 0.16]), put(ball, mix(s.fruit, '#ffffff', 0.3), [0, 0.07, 0], [0.035, 0.025, 0.03]))
    else if (age === 1) one.push(bone('#7ac85a', [0, 0, 0], [0, 0.15, 0], 0.016, 0.014), ...[0.4, 3.5].map((a) => put(ball, '#8fe06a', [cos(a) * 0.075, 0.17, sin(a) * 0.075], [0.075, 0.018, 0.045], [0, -a, 0.35])))
    else if (age === 6) one.push(...k.body('#a8895a', '#8a6a42').map((g) => g.clone().scale(1, 0.62, 1).rotateZ(0.32).rotateX(0.14)))
    else {
      one.push(...k.body(s.leaf, mix(s.leaf, '#1a4a20', 0.3)))
      if (age === 4) { const y = s.shape === 'tree' ? 1.15 : s.shape === 'palm' || s.shape === 'cactus' ? 0.95 : s.shape === 'climb' ? 0.6 : 0.42; const r = s.shape === 'tree' ? 0.5 : k.n === 1 ? 0.36 : 0.16; one.push(...ring(k.n === 1 ? 9 : 4, 0.7).map((a, i) => put(ball, id === 'dragon' ? '#fff8e0' : i % 2 ? '#ffffff' : mix(s.fruit, '#ffffff', 0.55), [cos(a) * r, y + (i % 3) * 0.12 - 0.08, sin(a) * r], k.n === 1 ? 0.07 : 0.045))) }
      if (age === 5) one.push(...k.fruit(s.fruit, s.leaf, id))
    }
    const b = age === 0 || age === 1 ? 1.15 : age === 6 ? 1 : SIZE[age]
    out.push(...one.map((g) => (g.index ? g.toNonIndexed() : g.clone()).scale(b, b, b).rotateY(turn).translate(x, 0, z)))
  }
  const g = mergeGeometries(out)
  kept.set(key, g)
  return g
}
/** what has no business being there */
export const weeds = (): G[] => ring(7, 0.4).flatMap((a, i) => ring(4, i).map((b) => leaf(i % 2 ? '#9ac83a' : '#7aa82a', b, 0.045, 0.3 + (i % 3) * 0.08, 0.026, 0.4).translate(cos(a) * 0.58, 0, sin(a) * 0.58)))
export const bug = (): G[] => [...[0, 1, 2, 3].map((i) => put(ball, i ? (i % 2 ? '#b8e04a' : '#9ac83a') : '#e8523a', [i * 0.075 - 0.1, 0.05 + (i % 2) * 0.02, 0], 0.05)), ...[-1, 1].map((s) => bone('#2a2430', [-0.12, 0.09, s * 0.02], [-0.16, 0.15, s * 0.045], 0.007, 0.007))]

