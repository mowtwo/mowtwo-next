import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../../i18n/context'
import type { Game } from '../game'
import { rock } from '../shape'
import { AVENUES, COINS, GREENS, PLOTS, POND, REACH, STREETS, STRETCHES, TOWERS, WHEEL } from '../town'
import { b, block, bone, INK, pair, person, prism, put, torus } from './person'
import { box, flat, type G, Lit, painted, Solid, Spin } from './shared'

/** The city by the sea: towers with a thousand windows, yellow cabs, a park, a square, a big wheel. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 73.3 + 19.1) * 43758.5453; return v - Math.floor(v) }
const HALF = 5
const MID = (REACH.town.z0 + REACH.town.z1) / 2
/* ---------------- the ground ---------------- */
const slab = (x: number, z: number, w: number, d: number, y: number) => new THREE.PlaneGeometry(w, d).rotateX(-PI / 2).translate(x, y, z)
/** a stretch of street as a strip, `w` wide, moved aside by `o` */
function strip(a: [number, number], b: [number, number], w: number, y: number, o = 0) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new THREE.PlaneGeometry(w, n).rotateX(-PI / 2).translate(o, 0, 0).rotateY(Math.atan2(b[0] - a[0], b[1] - a[1])).translate((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2)
}
const crossing = (x: number, z: number) => STREETS.includes(z) && AVENUES.includes(x) && !(x === 0 && z < 164)
/** dashes and zebra stripes, all of it paint */
const paint = () => mergeGeometries(STRETCHES.flatMap(({ a, b }) => {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1])
  const at = (s: number): [number, number] => [a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n]
  const out: G[] = []
  const clear = (s: number) => { const [x, z] = at(s); return !AVENUES.some((u) => Math.abs(u - x) < 9) || !STREETS.some((v) => Math.abs(v - z) < 9) }
  for (let s = 2; s < n - 2; s += 4.4) if (clear(s)) out.push(strip(at(s), at(s + 2.2), 0.18, 0.045))
  if (a[0] === b[0] || a[1] === b[1]) for (let s = 0; s <= n; s += 1) { const [x, z] = at(s); if (crossing(x, z)) for (const e of [-7.2, 7.2]) if (s + e > 0 && s + e < n) for (let k = -4; k <= 4; k += 1.3) out.push(strip(at(s + e - 0.9), at(s + e + 0.9), 0.62, 0.045, k)) }
  return out
}))
/* ---------------- the towers ---------------- */
const TILE = [6.4, 7.6]
const panes = () => painted(256, 256, (x) => {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const [u, v] = [i * 64, j * 64]
    x.fillStyle = 'rgba(40,46,60,.16)'; x.fillRect(u, v + 54, 64, 5)
    const lit = rnd(i * 5 + j * 3.7) > 0.78
    const g = x.createLinearGradient(u, v + 10, u + 40, v + 52); g.addColorStop(0, lit ? '#ffe9b0' : '#8fb4cc'); g.addColorStop(0.5, lit ? '#ffd98a' : '#4f7590'); g.addColorStop(1, lit ? '#f4c070' : '#36566e'); x.fillStyle = g
    x.fillRect(u + 13, v + 10, 38, 42)
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(u + 31, v + 10, 2.5, 42); x.fillRect(u + 10, v + 51, 44, 4)
  }
})
const c0 = new THREE.Color()
function tint(g: THREE.BufferGeometry, color: string) { c0.set(color); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => c0.toArray()[i % 3]), 3)); return g }
/** four walls whose windows are all the same size, however big the wall */
function walls(x: number, z: number, w: number, d: number, y0: number, h: number, color: string) {
  return [0, 1, 2, 3].map((k) => {
    const wide = k % 2 ? d : w
    const g = new THREE.PlaneGeometry(wide, h)
    const uv = g.attributes.uv
    // whole windows only, or a corner has half of one
    const [nu, nv] = [Math.max(1, Math.round((wide / TILE[0]) * 4)) / 4, Math.max(1, Math.round((h / TILE[1]) * 4)) / 4]
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * nu, uv.getY(i) * nv)
    g.translate(0, y0 + h / 2, (k % 2 ? w : d) / 2).rotateY((k * PI) / 2).translate(x, 0, z)
    return tint(g, color)
  })
}
const BASE = 3.6
const facades = () => mergeGeometries(TOWERS.flatMap((t) => {
  if (t.top !== 'step') return walls(t.x, t.z, t.w, t.d, BASE, t.h - BASE, t.tint)
  // set back twice on the way up, as they were in the thirties
  const [a, b] = [t.h * 0.58, t.h * 0.84]
  return [...walls(t.x, t.z, t.w, t.d, BASE, a - BASE, t.tint), ...walls(t.x, t.z, t.w * 0.72, t.d * 0.74, a, b - a, t.tint), ...walls(t.x, t.z, t.w * 0.46, t.d * 0.5, b, t.h - b, t.tint)]
}))
const AWN = ['#d8463c', '#2f7d6b', '#e0a53a', '#3a5fa8', '#8a4a86']
const trims = (): G[] => TOWERS.flatMap((t, i): G[] => {
  const { x, z, w, d, h } = t
  const roof = (y: number, a: number, e: number) => [put(box, '#8d8a86', [x, y + 0.15, z], [a + 0.36, 0.3, e + 0.36]), put(box, '#75736f', [x, y + 0.32, z], [a - 0.5, 0.1, e - 0.5])]
  const out = [put(box, '#6a6660', [x, BASE / 2, z], [w - 0.2, BASE, d - 0.2]), put(box, '#cfc8bc', [x, BASE, z], [w + 0.24, 0.34, d + 0.24]), ...(t.top === 'step' ? [...roof(t.h * 0.58, w, d), ...roof(t.h * 0.84, w * 0.72, d * 0.74), ...roof(h, w * 0.46, d * 0.5)] : roof(h, w, d))]
  // shops at the bottom, front and back
  for (const s of [1, -1]) {
    for (let u = -w / 2 + 1.6; u < w / 2 - 0.8; u += 3.4) out.push(put(box, '#e8ddc4', [x + u, 1.5, z + s * (d / 2 - 0.06)], [2.7, 2.2, 0.1]), put(box, '#9cc4d4', [x + u, 1.55, z + s * (d / 2)], [2.3, 1.8, 0.06]), put(block(2.9, 0.1, 1, 0.03), AWN[(i + Math.round(u + 20)) % AWN.length], [x + u, 2.86, z + s * (d / 2 + 0.42)], 1, [s * 0.32, 0, 0]))
  }
  // and down the sides that look onto an avenue
  for (const s of [1, -1]) for (let u = -d / 2 + 1.7; u < d / 2 - 1; u += 3.6) out.push(put(box, '#e8ddc4', [x + s * (w / 2 - 0.06), 1.5, z + u], [0.1, 2.2, 2.7]), put(box, '#9cc4d4', [x + s * (w / 2), 1.55, z + u], [0.06, 1.8, 2.3]), put(block(1, 0.1, 2.9, 0.03), AWN[(i + Math.round(u + 20)) % AWN.length], [x + s * (w / 2 + 0.42), 2.86, z + u], 1, [0, 0, -s * 0.32]))
  if (t.top === 'tank') out.push(put(prism(1.5, 1.5, 2, 12), '#8a5e3c', [x + w * 0.18, h + 2.5, z]), put(new THREE.ConeGeometry(1.7, 1, 12), '#5a4030', [x + w * 0.18, h + 4, z]), ...[0, 1, 2, 3].map((k) => bone('#4a4a50', [x + w * 0.18 + Math.cos(k * 1.57 + 0.78) * 1.2, h, z + Math.sin(k * 1.57 + 0.78) * 1.2], [x + w * 0.18 + Math.cos(k * 1.57 + 0.78) * 1.1, h + 1.6, z + Math.sin(k * 1.57 + 0.78) * 1.1], 0.09, 0.09)))
  if (t.top === 'pad') out.push(put(box, '#a9adb2', [x - w * 0.2, h + 0.9, z + d * 0.12], [2.6, 1.2, 1.8]), put(prism(0.7, 0.7, 0.4, 12), '#6c7076', [x - w * 0.2, h + 1.65, z + d * 0.12]))
  if (t.top === 'mast') out.push(bone('#7a7e86', [x, h, z], [x, h + 7, z], 0.24, 0.05), put(prism(1.1, 1.5, 1.6, 8), '#a8a49c', [x, h + 0.9, z]))
  if (t.top === 'step') out.push(put(new THREE.ConeGeometry(Math.min(w, d) * 0.26, 3.4, 4), '#6f9a90', [x, h + 2, z], 1, [0, PI / 4, 0]))
  return out
})
const signs = (names: string[]) => painted(512, 64 * names.length, (x) => names.forEach((s, i) => {
  x.fillStyle = ['#c8322c', '#1c3f78', '#1d5a4a', '#7a2f6a', '#b8641c'][i % 5]; x.fillRect(0, i * 64, 512, 64)
  x.fillStyle = '#fff6dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '500 40px system-ui, sans-serif'; x.fillText(s, 256, i * 64 + 34, 480)
}))
const SIGNED = TOWERS.filter((t) => t.sign)
const boards = () => mergeGeometries(SIGNED.flatMap((t, i) => [0, PI].map((a) => {
  const big = t.x === 0
  const g = new THREE.PlaneGeometry(big ? 9 : Math.min(11, t.w - 1), big ? 1.2 : 1.5)
  const uv = g.attributes.uv
  for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / SIGNED.length)
  return g.translate(0, big ? 4.7 : BASE + 2.5, t.d / 2 + 0.24).rotateY(a).translate(t.x, 0, t.z)
})))
/* ---------------- the rest of it ---------------- */
const greens = (): G[] => GREENS.flatMap(({ x, z, s, palm }, i): G[] => palm
  ? [bone('#a8804a', [x, 0, z], [x + 0.5 * s, 4.6 * s, z], 0.24 * s, 0.15 * s), ...Array.from({ length: 7 }, (_, k) => { const a = k * 0.9 + i; return bone(k % 2 ? '#4aa04a' : '#3a8a44', [x + 0.5 * s, 4.6 * s, z], [x + 0.5 * s + Math.cos(a) * 2 * s, 4 * s + (k % 2) * 0.4, z + Math.sin(a) * 2 * s], 0.24 * s, 0.03) })]
  : [bone('#6d5138', [x, 0, z], [x, 2.2 * s, z], 0.2 * s, 0.14 * s), ...[[0, 3, 0, 1.4], [0.8, 2.6, 0.3, 0.95], [-0.8, 2.7, -0.4, 1]].map(([dx, dy, dz, r], k) => put(rock, ['#5f9a4a', '#73ac56', '#528a44'][k], [x + dx * s, dy * s, z + dz * s], [r * s, r * 0.82 * s, r * s]))])
const STEEL = '#50565f'
const street = (): G[] => [
  // lamps where the streets meet, hydrants, benches
  ...AVENUES.flatMap((x) => STREETS.flatMap((z): G[] => [[1, 1], [-1, -1]].flatMap(([u, v], k): G[] => {
    const [a, c] = [x + u * 6.4, z + v * 6.4]
    return [bone(STEEL, [a, 0, c], [a, 5, c], 0.11, 0.08), bone(STEEL, [a, 4.9, c], [a - u * 2.4, 5.2, c], 0.07, 0.06), put(block(0.34, 0.9, 0.3, 0.06), '#2b2f36', [a - u * 2.4, 4.75, c]), put(prism(0.14, 0.18, 0.5, 8), k ? '#d8382e' : '#e6b43c', [a + u * 0.9, 0.28, c]), b(k ? '#d8382e' : '#e6b43c', [a + u * 0.9, 0.56, c], 0.15)]
  }))),
  // the pond, with a kerb and two ducks
  put(torus(POND.r, 0.34), '#cfc6b4', [POND.x, 0.12, POND.z], [1, 1, 0.8], [PI / 2, 0, 0]),
  ...[[3, 2, 0.5], [-2, -3, 2.4]].flatMap(([dx, dz, a]) => [b('#fff6dc', [POND.x + dx, 0.36, POND.z + dz], [0.4, 0.26, 0.3], [0, a, 0]), b('#2f7d4a', [POND.x + dx + Math.cos(a) * 0.36, 0.72, POND.z + dz - Math.sin(a) * 0.36], 0.17), b('#f0a030', [POND.x + dx + Math.cos(a) * 0.56, 0.7, POND.z + dz - Math.sin(a) * 0.56], [0.12, 0.05, 0.08], [0, a, 0])]),
  ...pair((s) => [0, 1].flatMap((k) => [put(block(2, 0.12, 0.6, 0.03), '#9a6a42', [s * (12 + k * 9), 0.55, 141]), put(block(2, 0.6, 0.1, 0.03), '#9a6a42', [s * (12 + k * 9), 0.9, 140.7]), ...pair((q) => [put(box, STEEL, [s * (12 + k * 9) + q * 0.8, 0.27, 141], [0.1, 0.54, 0.5])])])),
  // steps and columns for the town hall
  ...[0, 1, 2].map((k) => put(box, '#d6cfbf', [0, 0.1 + k * 0.16, 105.1 - k * 0.5], [14 - k, 0.18, 1.4])), ...[-6, -3.6, 3.6, 6].map((x) => put(prism(0.42, 0.5, 3.6, 12), '#f2ead8', [x, 1.9, 104.6])), put(block(15, 0.6, 1.6, 0.06), '#e4dac4', [0, 3.9, 104.6]),
  put(block(1.6, 1.2, 0.1, 0.03), '#f6f0de', [0, 1.7, 104.2]), ...pair((s) => [put(box, '#6a5038', [s * 0.7, 0.9, 104.2], [0.1, 1.8, 0.1])]),
  // the hot dog stand, and the dog on top of it
  put(block(2.4, 1, 1.4, 0.06), '#e8463a', [13, 0.75, 117.5]), put(block(2.5, 0.1, 1.5, 0.03), '#f4ecd8', [13, 1.28, 117.5]), ...pair((s) => [bone(STEEL, [13 + s * 1.1, 1.2, 117.5], [13 + s * 1.1, 2.5, 117.5], 0.05, 0.05), put(prism(0.32, 0.32, 0.14, 12), '#22252b', [13 + s * 0.8, 0.32, 118.2], 1, [PI / 2, 0, 0])]),
  ...Array.from({ length: 6 }, (_, k) => put(block(0.46, 0.08, 2, 0.02), k % 2 ? '#fff6dc' : '#e8463a', [11.8 + k * 0.46, 2.55, 117.5])), bone('#e0a45a', [12.2, 2.95, 117.5], [13.8, 2.95, 117.5], 0.34, 0.34), bone('#b84a30', [12, 3.14, 117.5], [14, 3.14, 117.5], 0.2, 0.2),
  ...person({ top: '#ffffff', legs: '#3a4252', arms: ['hold', 'hold'], mouth: 'smile', brow: '#4a2c14', extra: [put(prism(0.2, 0.2, 0.18, 10), '#ffffff', [0, 1.95, 0])] }).map((g) => g.translate(13, 0, 116.3)),
  // the band: a bass, a trumpet, nobody at the drums
  ...person({ top: '#2f3f8a', legs: '#23252e', arms: ['hold', 'hold'], mouth: 'smile', brow: INK, extra: [put(rock, '#a8582c', [0.3, 0.75, 0.42], [0.34, 0.5, 0.16]), bone('#4a2c1a', [0.3, 1.1, 0.42], [0.3, 2.1, 0.36], 0.05, 0.04)] }).map((g) => g.translate(-15, 0, 117.5)),
  ...person({ top: '#8a2f3a', legs: '#23252e', arms: ['hold', 'hold'], mouth: 'open', brow: INK, extra: [bone('#e8b83a', [0, 1.55, 0.24], [0, 1.5, 0.8], 0.04, 0.14)] }).map((g) => g.translate(-13.2, 0, 117.8)),
  put(prism(0.5, 0.5, 0.6, 14), '#d8382e', [-11.2, 0.42, 117.3], 1, [PI / 2, 0, 0]), ...pair((s) => [put(prism(0.26, 0.26, 0.3, 12), '#f4ecd8', [-11.2 + s * 0.5, 0.95, 117.3]), put(prism(0.34, 0.34, 0.03, 14), '#e8c04a', [-11.2 + s * 0.9, 1.3, 117.1], 1, [0.2, 0, 0])]),
  // the front: a sea wall, and what holds the wheel up
  put(box, '#d8cfba', [0, 0.35, 231.4], [304, 0.7, 0.6]), ...pair((s) => [bone('#e8ecf0', [WHEEL.x + s * 4.6, 0, WHEEL.z - 1.6], [WHEEL.x, WHEEL.r + 1.6, WHEEL.z - 1.2], 0.26, 0.2), bone('#e8ecf0', [WHEEL.x + s * 4.6, 0, WHEEL.z + 1.6], [WHEEL.x, WHEEL.r + 1.6, WHEEL.z + 1.2], 0.26, 0.2)]), put(block(9, 0.5, 5, 0.1), '#c84a5a', [WHEEL.x, 0.2, WHEEL.z]),
]
const rim = (): G[] => [
  ...[-0.8, 0.8].flatMap((z) => [put(torus(WHEEL.r, 0.12), '#f4f6f8', [0, 0, z]), put(torus(WHEEL.r * 0.55, 0.07), '#f4f6f8', [0, 0, z]), ...Array.from({ length: 12 }, (_, k) => bone('#e86a7a', [0, 0, z * 0.7], [Math.cos((k * PI) / 6) * WHEEL.r, Math.sin((k * PI) / 6) * WHEEL.r, z], 0.07, 0.05))]), put(prism(0.6, 0.6, 2.4, 12), '#c84a5a', [0, 0, 0], 1, [PI / 2, 0, 0]),
]
const CABIN = ['#ff6a7a', '#ffc94a', '#5ac8a8', '#6aa8f0', '#c88af0', '#ff9a5a']

/* ---------------- what moves ---------------- */
const cab = () => mergeGeometries([
  put(block(1.66, 0.55, 3.7, 0.14), '#f4b820', [0, 0.62, 0]), put(block(1.44, 0.56, 1.9, 0.16), '#f4b820', [0, 1.12, -0.12]), put(block(1.47, 0.36, 1.6, 0.05), '#2c3a4a', [0, 1.14, -0.12]), put(block(1.3, 0.38, 1.94, 0.05), '#2c3a4a', [0, 1.14, -0.12]), put(block(0.62, 0.2, 0.24, 0.04), '#fff6dc', [0, 1.52, -0.12]),
  ...pair((s) => [...[1.15, -1.2].flatMap((z) => [put(prism(0.36, 0.36, 0.26, 12), '#1c1e26', [s * 0.74, 0.36, z], 1, [0, 0, PI / 2]), put(prism(0.17, 0.17, 0.28, 8), '#d8dce2', [s * 0.74, 0.36, z], 1, [0, 0, PI / 2])]), put(block(0.34, 0.2, 0.06, 0.02), '#fffbe0', [s * 0.54, 0.7, 1.86]), put(block(0.3, 0.16, 0.06, 0.02), '#d8302a', [s * 0.56, 0.72, -1.86]), ...[-1, 0, 1].map((k) => put(box, k % 2 ? '#22242c' : '#fff6dc', [s * 0.835, 0.66, k * 0.3], [0.02, 0.14, 0.28]))]),
])
const LOOKS = [['#d8574a', '#2f3a52'], ['#4a7ac0', '#e2d8c0'], ['#f0c04a', '#3a4a3a'], ['#6aa06a', '#4a3a52'], ['#f2ede2', '#23252e'], ['#a86ac0', '#3a4a6a']]
const HAIR = ['#2a1c14', '#1c1a1c', '#8a5a2c', '#c8a050', '#4a2c1a', '#e8e4dc']

export function Town({ game }: { game: Game }) {
  const { t } = useLocale()
  const m = useMemo(() => ({
    pave: mergeGeometries([slab(0, MID, REACH.town.x * 2, REACH.town.z1 - REACH.town.z0, 0.012)]), tar: mergeGeometries(STRETCHES.map(({ a, b }, i) => { const long = i < STRETCHES.length - 2 ? HALF : 0; const n = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [((b[0] - a[0]) / n) * long, ((b[1] - a[1]) / n) * long]; return strip([a[0] - u, a[1] - v], [b[0] + u, b[1] + v], HALF * 2, 0.022 + i * 0.0008) })),
    // the plots are a step up, the park is grass
    walks: mergeGeometries(PLOTS.filter((p) => !p.open).map((p) => slab(p.x, p.z, 33, 29, 0.03))), lawn: mergeGeometries([slab(0, 144, 76, 29, 0.03), slab(0, 218, 260, 14, 0.026)]), paint: paint(),
    walls: facades(), panes: panes(), boards: boards(), cab: cab(), folk: LOOKS.map(([top, legs], i) => mergeGeometries(person({ top, legs, arms: ['down', 'down'], mouth: 'smile', brow: HAIR[i], extra: [b(HAIR[i], [0, 1.78, -0.04], [0.23, 0.17, 0.22])] }))),
  }), [])
  m.panes.wrapS = m.panes.wrapT = THREE.RepeatWrapping
  const names = SIGNED.map((s) => t(s.sign!)).join('\n')
  const said = useMemo(() => signs(names.split('\n')), [names])
  const [cars, coins] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const folk = useRef<(THREE.InstancedMesh | null)[]>([])
  const wheel = useRef<THREE.Group>(null)
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const [r, at] = [game.race, clock.elapsedTime]
    if (r.track) return
    o.rotation.set(0, 0, 0, 'YXZ'); o.scale.setScalar(1)
    if (cars.current) { r.cabs.forEach((c, i) => { o.position.set(c.x, c.cross ? Math.abs(Math.sin(at * 26)) * 0.05 : 0, c.z); o.rotation.set(0, c.yaw, 0); o.updateMatrix(); cars.current!.setMatrixAt(i, o.matrix) }); cars.current.instanceMatrix.needsUpdate = true }
    const n = LOOKS.map(() => 0)
    for (const w of r.folk) {
      const mesh = folk.current[w.look]
      if (!mesh) continue
      const u = Math.min(1, w.leap / 0.7)
      o.position.set(w.x, Math.abs(Math.sin(at * 7 + w.at)) * 0.05 + Math.sin(u * PI) * 2.2, w.z); o.rotation.set(0, w.yaw + (u < 1 ? u * PI * 2 : 0), Math.sin(at * 7 + w.at) * 0.03); o.scale.setScalar(0.8); o.updateMatrix(); mesh.setMatrixAt(n[w.look]++, o.matrix)
    }
    folk.current.forEach((mesh, i) => { if (mesh) { mesh.count = n[i]; mesh.instanceMatrix.needsUpdate = true } })
    if (coins.current) { COINS.forEach(([x, z], i) => { o.position.set(x, 0.95 + Math.sin(at * 2 + i) * 0.1, z); o.rotation.set(0, at * 2.2 + i, 0); o.scale.setScalar(r.got.has(i) ? 0 : 1); o.updateMatrix(); coins.current!.setMatrixAt(i, o.matrix) }); coins.current.instanceMatrix.needsUpdate = true }
    if (wheel.current) { wheel.current.rotation.z = at * 0.12; wheel.current.children.forEach((c, i) => { if (i) c.rotation.z = -at * 0.12 }) }
  })
  const layer = (n: number) => ({ polygonOffset: true, polygonOffsetFactor: -n, polygonOffsetUnits: -n * 4 })
  return (
    <>
      <mesh geometry={m.pave} receiveShadow><meshStandardMaterial color="#bdb6a8" roughness={0.95} {...layer(1)} /></mesh>
      <mesh geometry={m.walks} receiveShadow><meshStandardMaterial color="#d6cfc2" roughness={0.95} {...layer(2)} /></mesh>
      <mesh geometry={m.lawn} receiveShadow><meshStandardMaterial color="#7fb260" roughness={1} {...layer(2)} /></mesh>
      <mesh geometry={m.tar} receiveShadow><meshStandardMaterial color="#535865" roughness={0.9} {...layer(3)} /></mesh>
      <mesh geometry={m.paint} receiveShadow><meshStandardMaterial color="#f2efe4" roughness={0.8} {...layer(4)} /></mesh>
      <mesh position={[POND.x, 0.1, POND.z]} rotation={flat}><circleGeometry args={[POND.r, 32]} /><meshStandardMaterial color="#5fb4cc" roughness={0.12} metalness={0.2} /></mesh>
      <mesh position={[0, -0.12, 330]} rotation={flat}><planeGeometry args={[620, 200]} /><meshStandardMaterial color="#3f9fc4" roughness={0.2} metalness={0.15} /></mesh>
      <mesh geometry={m.walls} castShadow receiveShadow><meshStandardMaterial map={m.panes} vertexColors roughness={0.55} metalness={0.08} /></mesh>
      <mesh geometry={m.boards}><meshStandardMaterial map={said} roughness={0.5} emissiveMap={said} emissive="#ffffff" emissiveIntensity={0.35} /></mesh>
      <Solid rough={0.8} build={trims} />
      <Solid rough={0.9} build={greens} />
      <Solid rough={0.7} build={street} />
      <Lit color={[1.6, 2.4, 1.4]} build={() => AVENUES.flatMap((x) => STREETS.flatMap((z) => [put(prism(0.1, 0.1, 0.04, 10), '#fff', [x + 4, 4.5, z + 6.23], 1, [PI / 2, 0, 0]), put(prism(0.1, 0.1, 0.04, 10), '#fff', [x - 4, 4.5, z - 6.57], 1, [PI / 2, 0, 0])]))} />
      <group ref={wheel} position={[WHEEL.x, WHEEL.r + 1.6, WHEEL.z]}>
        <Solid rough={0.5} build={rim} />
        {Array.from({ length: 12 }, (_, k) => <group key={k} position={[Math.cos((k * PI) / 6) * WHEEL.r, Math.sin((k * PI) / 6) * WHEEL.r, 0]}><mesh position={[0, -0.9, 0]}><sphereGeometry args={[0.85, 12, 8]} /><meshStandardMaterial color={CABIN[k % 6]} roughness={0.4} /></mesh></group>)}
      </group>
      <instancedMesh ref={cars} args={[m.cab, undefined, 12]} frustumCulled={false} castShadow><meshStandardMaterial vertexColors roughness={0.35} metalness={0.15} side={THREE.DoubleSide} /></instancedMesh>
      {m.folk.map((g, i) => <instancedMesh key={i} ref={(e) => { folk.current[i] = e }} args={[g, undefined, 26]} frustumCulled={false} castShadow><meshStandardMaterial vertexColors roughness={0.7} side={THREE.DoubleSide} /></instancedMesh>)}
      <instancedMesh ref={coins} args={[undefined, undefined, COINS.length]} frustumCulled={false}><cylinderGeometry args={[0.55, 0.55, 0.12, 24]} onUpdate={(g) => { if (!g.userData.up) { g.rotateX(PI / 2); g.userData.up = true } }} /><meshStandardMaterial color="#ffc93a" emissive="#a86a00" emissiveIntensity={0.5} metalness={0.6} roughness={0.25} /></instancedMesh>
      {/* the car you left stands with its door light on */}
      <Spin f={(g, at) => { g.visible = game.race.afoot; g.position.set(game.race.x, 2.9 + Math.sin(at * 2.4) * 0.12, game.race.z); g.rotation.y = at }}><Lit color={[0.7, 2, 2.6]} build={() => [put(new THREE.ConeGeometry(0.28, 0.5, 4), '#fff', [0, 0, 0], 1, [PI, 0, 0])]} /></Spin>
    </>
  )
}
