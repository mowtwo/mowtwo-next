import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Animal } from './years'

/**
 * The twelve zodiac animals as one family of round, sleepy toys. They share a body, a face and
 * a rig; an animal only adds its ears or horns, markings, muzzle and tail. Everything is built
 * from primitives with colours stored per vertex: nothing to download, a few draw calls each.
 * Faces +Z, stands on y = 0, about 1.35 tall.
 */
type V3 = [number, number, number]
type Part = THREE.BufferGeometry
const TAU = Math.PI * 2
export const HEAD_Y = 0.86
/** head radii */
const HR: V3 = [0.52, 0.45, 0.46]

const m4 = new THREE.Matrix4()
const col = new THREE.Color()
/** a copy of a shape, placed and painted, ready to merge */
export function put(g: Part, color: string, p: V3 = [0, 0, 0], s: V3 | number = 1, r: V3 = [0, 0, 0]): Part {
  const out = g.index ? g.toNonIndexed() : g.clone()
  for (const k of Object.keys(out.attributes)) if (k !== 'position' && k !== 'normal') out.deleteAttribute(k)
  const sc = typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)
  out.applyMatrix4(m4.compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), sc))
  const n = out.attributes.position.count
  const c = new Float32Array(n * 3)
  col.set(color)
  for (let i = 0; i < n; i++) col.toArray(c, i * 3)
  out.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return out
}
const ball = new THREE.SphereGeometry(1, 28, 20)
const bead = new THREE.SphereGeometry(1, 16, 12)
const cone = new THREE.ConeGeometry(1, 1, 24)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 24)
const mirror = (f: (s: 1 | -1) => Part[]) => [...f(1), ...f(-1)]

/** a tube that thins toward its end */
function horn(points: V3[], r: number, tip = 0.25, seg = 28): Part {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  const g = new THREE.TubeGeometry(curve, seg, r, 12, false)
  const p = g.attributes.position
  const c = new THREE.Vector3()
  const v = new THREE.Vector3()
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c)
    const k = 1 - (1 - tip) * Math.pow(i / seg, 1.4)
    for (let j = 0; j <= 12; j++) {
      const n = i * 13 + j
      v.fromBufferAttribute(p, n).sub(c).multiplyScalar(k).add(c)
      p.setXYZ(n, v.x, v.y, v.z)
    }
  }
  g.computeVertexNormals()
  const end = put(bead, '#fff', curve.getPointAt(1).toArray() as V3, r * tip)
  const body = put(g, '#fff')
  return mergeGeometries([body, end])
}
const paint = (g: Part, color: string) => put(g, color)

/** lay a flat mark on the head: a = left/right angle, b = up/down angle, in radians */
function mark(a: number, b: number, size: V3, color: string, roll = 0): Part {
  const n = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
  const p = new THREE.Vector3(n.x * HR[0], n.y * HR[1], n.z * HR[2])
  const normal = new THREE.Vector3(n.x / HR[0], n.y / HR[1], n.z / HR[2]).normalize()
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll))
  const e = new THREE.Euler().setFromQuaternion(q)
  return put(bead, color, p.toArray() as V3, size, [e.x, e.y, e.z])
}

type Look = {
  coat: string
  belly: string
  feet: string
  /** ears, horns, comb: worn by the animal, and by the mask in its year */
  crown: () => Part[]
  face: () => Part[]
  body?: () => Part[]
  noBody?: boolean
}
const GOLD = '#f2b84e'
const PINK = '#ff9fa0'
const DARK = '#2a1d22'

const roundEar = (coat: string, inner: string, x = 0.36, y = 0.36, r = 0.17) =>
  mirror((s) => [put(ball, coat, [s * x, y, -0.02], [r, r, r * 0.45], [0, s * 0.25, 0]), put(ball, inner, [s * x * 1.01, y, 0.035], [r * 0.66, r * 0.66, r * 0.35], [0, s * 0.25, 0])])
const catEar = (coat: string, inner: string, x = 0.29, y = 0.42, h = 0.3) =>
  mirror((s) => [put(cone, coat, [s * x, y, 0], [0.15, h, 0.08], [0, 0, -s * 0.28]), put(cone, inner, [s * x, y - 0.025, 0.035], [0.09, h * 0.7, 0.06], [0, 0, -s * 0.28])])
const sideEar = (coat: string, inner: string, droop: number) =>
  mirror((s) => [put(ball, coat, [s * 0.57, 0.1 - droop * 0.1, -0.02], [0.17, 0.085, 0.06], [0, 0, -s * droop]), put(ball, inner, [s * 0.575, 0.1 - droop * 0.1, 0.02], [0.11, 0.05, 0.04], [0, 0, -s * droop])])
const muzzle = (color: string, w = 0.2, h = 0.13, d = 0.14, y = -0.13) => put(ball, color, [0, y, 0.38], [w, h, d])
const nose = (color: string, y = -0.07, z = 0.52, w = 0.045) => put(bead, color, [0, y, z], [w, w * 0.72, w * 0.6])
const mouth = (y = -0.15, z = 0.5) => mirror((s) => [put(new THREE.TorusGeometry(0.034, 0.0085, 8, 14, Math.PI), DARK, [s * 0.034, y, z], 1, [0.25, 0, Math.PI])])
const smile = (y = -0.16, z = 0.445) => [put(new THREE.TorusGeometry(0.055, 0.01, 8, 16, Math.PI), DARK, [0, y, z], 1, [0.3, 0, Math.PI])]
const tail = (pts: V3[], r: number, color: string, tip = 0.5) => paint(horn(pts, r, tip), color)

const LOOKS: Record<Animal, Look> = {
  rat: {
    coat: '#9aa3b5', belly: '#eef0f5', feet: PINK,
    crown: () => roundEar('#9aa3b5', PINK, 0.4, 0.36, 0.22),
    face: () => [muzzle('#eef0f5', 0.15, 0.1, 0.17), nose('#ff7d8a', -0.09, 0.56, 0.05), ...mouth(-0.16, 0.51), put(cyl, '#fff', [0, -0.225, 0.49], [0.028, 0.05, 0.012])],
    body: () => [tail([[0, 0.16, -0.26], [0.18, 0.1, -0.46], [0.42, 0.16, -0.46], [0.52, 0.36, -0.38]], 0.03, PINK, 0.3)],
  },
  ox: {
    coat: '#a8683f', belly: '#f4dcc0', feet: '#4a2f28',
    crown: () => [...mirror((s) => [paint(horn([[s * 0.26, 0.3, 0], [s * 0.45, 0.38, 0.02], [s * 0.52, 0.56, 0.05]], 0.08, 0.2), '#ffe9c4')]), ...sideEar('#a8683f', '#f0b9a0', 0.35)],
    face: () => [muzzle('#f4dcc0', 0.27, 0.15, 0.16, -0.17), ...mirror((s) => [put(bead, '#7a4a3a', [s * 0.09, -0.13, 0.52], [0.026, 0.034, 0.02])]), put(new THREE.TorusGeometry(0.055, 0.013, 10, 24), GOLD, [0, -0.22, 0.545]), put(ball, '#7d4527', [0, 0.4, 0.1], [0.17, 0.09, 0.15])],
    body: () => [tail([[0, 0.25, -0.26], [0.1, 0.12, -0.42], [0.18, 0.2, -0.5]], 0.025, '#a8683f', 0.9), put(ball, '#4a2f28', [0.19, 0.23, -0.5], 0.06)],
  },
  tiger: {
    coat: '#ff9d2e', belly: '#fff3df', feet: '#fff3df',
    crown: () => roundEar('#ff9d2e', '#fff0dc', 0.36, 0.36, 0.16),
    face: () => [
      muzzle('#fff3df', 0.2, 0.12, 0.13), nose('#ff6f7a', -0.07, 0.505), ...mouth(-0.15, 0.49),
      // 王 on the forehead
      ...[0.78, 0.62, 0.46].map((b, i) => mark(0, b, [i === 1 ? 0.075 : 0.1, 0.017, 0.014], DARK)), mark(0, 0.62, [0.016, 0.09, 0.014], DARK),
      ...mirror((s) => [-0.22, 0.02, 0.26].map((b, i) => mark(s * (1.08 + (i % 2) * 0.06), b, [0.1, 0.022, 0.014], DARK, s * (0.15 - i * 0.14)))),
    ],
    body: () => [
      tail([[0, 0.18, -0.26], [0.2, 0.14, -0.46], [0.4, 0.3, -0.46], [0.42, 0.52, -0.4]], 0.055, '#ff9d2e', 0.85), put(ball, DARK, [0.42, 0.54, -0.4], 0.055),
      ...mirror((s) => [0.27, 0.4].map((y) => put(bead, DARK, [s * 0.325, y, -0.03], [0.02, 0.02, 0.11]))),
    ],
  },
  rabbit: {
    coat: '#fbf6f2', belly: '#ffffff', feet: '#fbf6f2',
    crown: () => [
      put(ball, '#fbf6f2', [-0.19, 0.68, -0.02], [0.105, 0.34, 0.07], [0, 0, 0.1]), put(ball, PINK, [-0.19, 0.68, 0.025], [0.06, 0.26, 0.045], [0, 0, 0.1]),
      // the other one folds over
      put(ball, '#fbf6f2', [0.2, 0.54, -0.02], [0.1, 0.22, 0.07], [0, 0, -0.2]), put(ball, '#fbf6f2', [0.36, 0.66, 0.03], [0.09, 0.19, 0.065], [0.15, 0, -1.9]), put(ball, PINK, [0.365, 0.645, 0.075], [0.05, 0.13, 0.04], [0.15, 0, -1.9]),
    ],
    face: () => [muzzle('#ffffff', 0.15, 0.09, 0.11), nose('#ff8896', -0.075, 0.485, 0.035), ...mouth(-0.135, 0.47), ...mirror((s) => [put(ball, '#ffffff', [s * 0.021, -0.195, 0.455], [0.02, 0.034, 0.012])])],
    body: () => [put(ball, '#ffffff', [0, 0.2, -0.31], 0.12)],
  },
  dragon: {
    coat: '#23b39a', belly: '#ffe39a', feet: '#1a8f7c',
    crown: () => mirror((s) => [
      paint(horn([[s * 0.2, 0.34, -0.04], [s * 0.27, 0.56, -0.1], [s * 0.4, 0.74, -0.12]], 0.052, 0.4), GOLD), paint(horn([[s * 0.265, 0.54, -0.095], [s * 0.2, 0.66, -0.03], [s * 0.21, 0.74, 0.01]], 0.035, 0.45), GOLD),
      put(cone, '#ff6b4a', [s * 0.53, 0.1, -0.06], [0.09, 0.26, 0.04], [0, 0, -s * 1.25]),
    ]),
    face: () => [
      muzzle('#3cc9af', 0.23, 0.13, 0.19, -0.13), ...mirror((s) => [put(bead, '#0f5f54', [s * 0.075, -0.06, 0.55], [0.024, 0.018, 0.016]), paint(horn([[s * 0.19, -0.13, 0.48], [s * 0.36, -0.2, 0.54], [s * 0.5, -0.08, 0.5], [s * 0.62, -0.13, 0.44]], 0.014, 0.4), GOLD)]), ...smile(-0.17, 0.555),
      ...[0.25, 0.9, 1.5].map((b) => put(cone, '#ff6b4a', [0, Math.cos(b) * 0.5, -Math.sin(b) * 0.5 + 0.06], [0.06, 0.17, 0.09], [-b, 0, 0])),
    ],
    body: () => [tail([[0, 0.16, -0.24], [0.2, 0.1, -0.5], [0.5, 0.2, -0.5], [0.58, 0.42, -0.4]], 0.085, '#23b39a', 0.35), put(cone, '#ff6b4a', [0.6, 0.52, -0.38], [0.08, 0.2, 0.04], [0, 0, -0.2])],
  },
  snake: {
    coat: '#7cc64a', belly: '#f6f0b4', feet: '#7cc64a', noBody: true,
    crown: () => [put(ball, '#ffcf4d', [0, 0.45, 0.12], [0.075, 0.03, 0.075]), ...mirror((s) => [put(ball, '#4f9a33', [s * 0.26, 0.36, 0.08], [0.13, 0.05, 0.12], [0.3, 0, -s * 0.55])])],
    face: () => [muzzle('#8fd45d', 0.24, 0.12, 0.13, -0.13), ...mirror((s) => [put(bead, '#3c7a28', [s * 0.05, -0.08, 0.5], [0.013, 0.013, 0.01])]), ...smile(-0.165, 0.49), put(bead, '#ff4d5a', [0, -0.225, 0.52], [0.022, 0.012, 0.075], [0.4, 0, 0])],
    body: () => [
      put(new THREE.TorusGeometry(0.33, 0.135, 18, 40), '#7cc64a', [0, 0.135, 0], 1, [Math.PI / 2, 0, 0]), put(new THREE.TorusGeometry(0.235, 0.125, 18, 36), '#8fd45d', [0, 0.32, 0], 1, [Math.PI / 2, 0, 0]),
      put(ball, '#7cc64a', [0, 0.46, 0.02], [0.17, 0.2, 0.17]), tail([[0.3, 0.12, -0.12], [0.5, 0.1, -0.1], [0.62, 0.16, 0.06], [0.62, 0.3, 0.12]], 0.09, '#7cc64a', 0.2),
      ...Array.from({ length: 9 }, (_, i) => put(ball, '#4f9a33', [Math.cos((i / 9) * TAU) * 0.35, 0.235, Math.sin((i / 9) * TAU) * 0.35], [0.055, 0.035, 0.055])),
    ],
  },
  horse: {
    coat: '#b5562c', belly: '#f7d9b0', feet: '#3a241f',
    crown: () => [...mirror((s) => [put(ball, '#b5562c', [s * 0.25, 0.48, -0.02], [0.075, 0.17, 0.055], [0, 0, -s * 0.18]), put(ball, '#f0b9a0', [s * 0.25, 0.47, 0.025], [0.042, 0.115, 0.035], [0, 0, -s * 0.18])]), put(ball, '#3a241f', [0.03, 0.44, 0.16], [0.13, 0.11, 0.17], [0.5, 0, 0.25])],
    face: () => [muzzle('#f7d9b0', 0.2, 0.17, 0.2, -0.17), ...mirror((s) => [put(bead, '#6b3a28', [s * 0.075, -0.13, 0.56], [0.022, 0.03, 0.016])]), ...smile(-0.225, 0.55), mark(0, 0.35, [0.05, 0.13, 0.016], '#fff4e2'), ...[0.2, 0.62, 1.05, 1.5].map((b) => put(ball, '#3a241f', [0.02, Math.cos(b) * 0.42, -Math.sin(b) * 0.44], [0.12, 0.13, 0.12]))],
    body: () => [tail([[0, 0.32, -0.26], [0.1, 0.36, -0.44], [0.2, 0.2, -0.54], [0.2, 0.06, -0.5]], 0.085, '#3a241f', 0.35)],
  },
  goat: {
    coat: '#ffeedb', belly: '#fffaf2', feet: '#6b4a3c',
    crown: () => [
      ...mirror((s) => [paint(horn([[s * 0.2, 0.36, 0.02], [s * 0.33, 0.55, -0.08], [s * 0.52, 0.52, -0.16], [s * 0.6, 0.35, -0.08], [s * 0.55, 0.22, 0.06]], 0.085, 0.35), GOLD)]),
      ...mirror((s) => [put(ball, '#ffdcc0', [s * 0.57, -0.02, 0.04], [0.17, 0.075, 0.05], [0, 0, -s * 0.55]), put(ball, PINK, [s * 0.575, -0.025, 0.075], [0.11, 0.042, 0.03], [0, 0, -s * 0.55])]),
    ],
    face: () => [
      muzzle('#fff7ee', 0.16, 0.09, 0.1), nose('#d9787c', -0.075, 0.475, 0.036), ...mouth(-0.135, 0.46),
      // a wool cap: clumps around the hairline, bigger ones on top and behind
      ...Array.from({ length: 9 }, (_, i) => { const a = -1.35 + (i / 8) * 2.7; return put(ball, '#fffdf8', [Math.sin(a) * 0.43, 0.24 + Math.cos(a) * 0.1, Math.cos(a) * 0.3 + 0.02], 0.13 + (i % 2) * 0.018) }),
      ...Array.from({ length: 6 }, (_, i) => put(ball, '#fffdf8', [Math.cos((i / 6) * TAU) * 0.2, 0.4, Math.sin((i / 6) * TAU) * 0.2 - 0.04], 0.155)),
      put(ball, '#fffdf8', [0.03, 0.5, -0.02], 0.15),
      ...Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (0.62 + (i % 5) * 0.19); return put(ball, '#fffdf8', [Math.sin(a) * 0.42, i < 5 ? 0.1 : -0.13, Math.cos(a) * 0.38], 0.16) }),
    ],
    body: () => [
      ...Array.from({ length: 22 }, (_, i) => { const row = i < 9 ? 0 : i < 17 ? 1 : 2; const n = [9, 8, 5][row]; const k = [i, i - 9, i - 17][row]; const a = Math.PI * 0.3 + ((k + row * 0.5) / (n - 0.5)) * Math.PI * 1.4; const r = [0.285, 0.29, 0.2][row]; return put(ball, '#fffdf8', [Math.sin(a) * r, 0.2 + row * 0.145, Math.cos(a) * r * 0.92], 0.115) }),
      put(ball, '#fffdf8', [0, 0.26, -0.37], 0.085),
    ],
  },
  monkey: {
    coat: '#9b6238', belly: '#ffd9b3', feet: '#ffd9b3',
    crown: () => [...mirror((s) => [put(ball, '#9b6238', [s * 0.55, 0.02, -0.03], [0.17, 0.18, 0.07], [0, s * 0.3, 0]), put(ball, '#ffc9a0', [s * 0.555, 0.02, 0.025], [0.105, 0.115, 0.05], [0, s * 0.3, 0])]), put(cone, '#9b6238', [0, 0.49, 0.02], [0.07, 0.2, 0.07], [0.3, 0, 0.15])],
    face: () => [...mirror((s) => [put(ball, '#ffd9b3', [s * 0.15, 0.03, 0.255], [0.19, 0.2, 0.2])]), put(ball, '#ffd9b3', [0, -0.15, 0.25], [0.3, 0.18, 0.225]), ...mirror((s) => [put(bead, '#a8683f', [s * 0.024, -0.075, 0.475], [0.012, 0.01, 0.01])]), ...smile(-0.15, 0.462)],
    body: () => [tail([[0, 0.16, -0.26], [0.26, 0.08, -0.46], [0.5, 0.3, -0.44], [0.4, 0.54, -0.4], [0.27, 0.42, -0.38], [0.35, 0.34, -0.37]], 0.042, '#9b6238', 0.7)],
  },
  rooster: {
    coat: '#fff6e6', belly: '#ffffff', feet: '#ffab2e',
    crown: () => [[-0.13, 0.13], [0.03, 0.17], [0.19, 0.12]].map(([z, r], i) => put(ball, '#ef3340', [0, 0.47 + (i === 1 ? 0.06 : 0), 0.17 - z], [0.055, r, r * 0.72])),
    face: () => [put(cone, '#ffab2e', [0, -0.07, 0.53], [0.1, 0.2, 0.075], [Math.PI / 2 + 0.12, 0, 0]), ...mirror((s) => [put(ball, '#ef3340', [s * 0.045, -0.23, 0.455], [0.045, 0.085, 0.035])])],
    body: () => [
      ...['#1f6f78', '#ef3340', '#f2b84e', '#1f6f78', '#ef3340'].map((c, i) => paint(horn([[(i - 2) * 0.05, 0.3, -0.24], [(i - 2) * 0.1, 0.62 - Math.abs(i - 2) * 0.05, -0.46], [(i - 2) * 0.17, 0.56 - Math.abs(i - 2) * 0.08, -0.68]], 0.07, 0.4), c)),
      ...mirror((s) => [put(ball, '#f2b84e', [s * 0.33, 0.33, -0.02], [0.06, 0.16, 0.18], [0.35, 0, s * 0.25])]),
    ],
  },
  dog: {
    coat: '#e0944a', belly: '#fff5e6', feet: '#fff5e6',
    crown: () => catEar('#e0944a', '#ffd9b8', 0.3, 0.42, 0.28),
    face: () => [...mirror((s) => [put(ball, '#fff5e6', [s * 0.2, -0.15, 0.24], [0.2, 0.15, 0.17]), mark(s * 0.4, 0.42, [0.045, 0.03, 0.014], '#fff5e6')]), muzzle('#fff5e6', 0.17, 0.12, 0.17), nose(DARK, -0.055, 0.535, 0.052), ...mouth(-0.135, 0.525), put(ball, '#ff7d8a', [0, -0.225, 0.475], [0.04, 0.06, 0.02], [0.3, 0, 0])],
    body: () => [tail([[0, 0.3, -0.25], [0.02, 0.48, -0.42], [0.1, 0.62, -0.3], [0.17, 0.5, -0.24]], 0.09, '#e0944a', 0.55)],
  },
  pig: {
    coat: '#ffb3b8', belly: '#ffd6d6', feet: '#e0808c',
    crown: () => mirror((s) => [put(cone, '#ff9aa5', [s * 0.33, 0.37, 0.09], [0.14, 0.27, 0.055], [0.95, 0, -s * 0.5])]),
    face: () => [put(cyl, '#ff8f9d', [0, -0.09, 0.47], [0.135, 0.12, 0.1], [Math.PI / 2, 0, 0]), ...mirror((s) => [put(bead, '#b84f62', [s * 0.048, -0.09, 0.532], [0.02, 0.032, 0.01])]), ...smile(-0.215, 0.42)],
    body: () => [tail([[0, 0.24, -0.27], [0.06, 0.32, -0.36], [0.1, 0.22, -0.4], [0.02, 0.2, -0.42], [0.05, 0.32, -0.47]], 0.025, '#ff8f9d', 0.6)],
  },
}

export type CritterGeos = { body: Part; arm: Part; head: Part; crown: Part; awake: Part; asleep: Part }

export function buildCritter(kind: Animal): CritterGeos {
  const l = LOOKS[kind]
  const body: Part[] = l.noBody
    ? []
    : [put(ball, l.coat, [0, 0.3, 0], [0.32, 0.29, 0.28]), put(ball, l.belly, [0, 0.28, 0.075], [0.23, 0.22, 0.23]), ...mirror((s) => [put(ball, l.feet, [s * 0.15, 0.065, 0.12], [0.11, 0.07, 0.15])])]
  // red scarf with a knot, and a lucky coin
  body.push(put(new THREE.TorusGeometry(0.27, 0.075, 12, 36), '#d9202c', [0, 0.475, 0.02], [1.06, 1, 1], [Math.PI / 2, 0, 0]))
  body.push(put(cyl, GOLD, [0, 0.375, 0.335], [0.075, 0.022, 0.075], [Math.PI / 2 - 0.15, 0, 0]), put(new THREE.BoxGeometry(0.05, 0.05, 0.03), '#9c3a12', [0, 0.375, 0.342], 1, [-0.15, 0, 0]))
  if (l.body) body.push(...l.body())
  const cheeks = mirror((s) => [mark(s * 0.72, -0.2, [0.07, 0.045, 0.012], '#ff8f8f')])
  const eye = mirror((s) => [mark(s * 0.42, 0.06, [0.06, 0.085, 0.03], '#17131c')])
  const glint = mirror((s) => {
    const g = mark(s * 0.42, 0.06, [0.022, 0.026, 0.014], '#dffaff')
    return [g.translate(0.018, 0.035, 0.028)]
  })
  const lid = mirror((s) => [put(new THREE.TorusGeometry(0.066, 0.0135, 8, 20, Math.PI), '#17131c', [s * 0.205, 0.045, 0.425], 1, [0.1, s * 0.42, Math.PI])])
  return {
    body: mergeGeometries(body),
    arm: l.noBody ? put(bead, l.coat, [0, 0, 0], 0.001) : put(new THREE.CapsuleGeometry(0.068, 0.12, 8, 14), l.coat, [0, -0.09, 0]),
    head: mergeGeometries([put(ball, l.coat, [0, 0, 0], HR), ...cheeks, ...l.face()]),
    crown: mergeGeometries(l.crown()),
    awake: mergeGeometries([...eye, ...glint]),
    asleep: mergeGeometries(lid),
  }
}
