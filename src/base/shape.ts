import * as THREE from 'three'
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js'
import { put as place } from '../zodiac/build'

/**
 * The base's modelling kit, in the language of the site's robot: flat facets, chamfered edges,
 * fitted plates. Nothing here is round; a "ball" is a cut stone and a "cylinder" an octagon.
 */
export type V3 = [number, number, number]
export type G = THREE.BufferGeometry

const facet = (g: G): G => {
  const out = g.index ? g.toNonIndexed() : g.clone()
  out.computeVertexNormals()
  return out
}
// stand-ins: `put` swaps box and cyl for a chamfered solid of the asked size
export const box = new THREE.BoxGeometry(1, 1, 1)
export const cyl = new THREE.CylinderGeometry(1, 1, 1, 8)
export const ball = facet(new THREE.SphereGeometry(1, 10, 7))
export const cone = facet(new THREE.ConeGeometry(1, 1, 8, 1))
/** a cut stone: tree crowns, boulders */
export const rock = facet(new THREE.IcosahedronGeometry(1, 1))
export const half = facet(new THREE.SphereGeometry(1, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2))
/** a ring of square section */
export const torus = (r: number, t: number, arc = Math.PI * 2) => facet(new THREE.TorusGeometry(r, t * 1.1, 4, Math.max(3, Math.round(((r > 1 ? 24 : 12) * arc) / (Math.PI * 2))), arc))
export const flat: V3 = [-Math.PI / 2, 0, 0]

const vec = (p: V3[]) => p.map((q) => new THREE.Vector3(...q))
/** the tightest solid round these points; give the x ≥ 0 half and it is mirrored */
export const hull = (half: V3[]): G => new ConvexGeometry(vec(half.flatMap(([x, y, z]): V3[] => (x ? [[x, y, z], [-x, y, z]] : [[x, y, z]]))))
/** the same without mirroring */
export const solid = (pts: V3[]): G => new ConvexGeometry(vec(pts))

/** a box with its edges cut */
export function block(w: number, h: number, d: number, c = Math.min(0.06, Math.min(w, h, d) * 0.24)): G {
  const [x, y, z] = [w / 2, h / 2, d / 2]
  return hull([-1, 1].flatMap((a) => [-1, 1].flatMap((b): V3[] => [[x, a * (y - c), b * (z - c)], [x - c, a * y, b * (z - c)], [x - c, a * (y - c), b * z]])))
}
/** an n-sided bar with its rims cut; top and bottom may differ */
export function prism(top: number, bottom: number, h: number, n = 8, c = Math.min(0.06, Math.min(top, bottom, h) * 0.24)): G {
  const pts: V3[] = []
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2
    const [s, k] = [Math.sin(a), Math.cos(a)]
    for (const [r, y] of [[top - c, h / 2], [top, h / 2 - c], [bottom, c - h / 2], [bottom - c, -h / 2]]) pts.push([s * r, y, k * r])
  }
  return solid(pts)
}
/** an outline given a thickness and a cut edge */
export const plate = (pts: [number, number][], depth: number, bevel = 0.014) =>
  facet(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(0, 0, -depth / 2))

const kept = new Map<string, G>()
const once = (key: string, make: () => G) => {
  let g = kept.get(key)
  if (!g) kept.set(key, (g = make()))
  return g
}
/** place and paint a shape, ready to merge */
export function put(g: G, color: string, p: V3 = [0, 0, 0], s: V3 | number = 1, r: V3 = [0, 0, 0]): G {
  const [x, y, z] = typeof s === 'number' ? [s, s, s] : s
  if (g === box) return place(once(`b${x},${y},${z}`, () => block(x, y, z)), color, p, 1, r)
  if (g === cyl) {
    const n = x > 1.6 ? 16 : x < 0.09 ? 6 : 8
    return place(once(`c${x},${y}`, () => prism(x, x, y, n)), color, p, [1, 1, z / x], r)
  }
  return place(g, color, p, s, r)
}
/** a six-sided limb from one point to another; thin at one end it is a horn or a claw */
export function bone(color: string, a: V3, b: V3, ra: number, rb: number): G {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)]
  const d = q.clone().sub(p).normalize()
  const u = new THREE.Vector3(0, 0, 1).cross(d)
  if (u.lengthSq() < 0.01) u.set(1, 0, 0).cross(d)
  u.normalize()
  const v = d.clone().cross(u)
  const pts = [0, 1, 2, 3, 4, 5].flatMap((i) => { const [c, s] = [Math.cos(i * 1.0472), Math.sin(i * 1.0472)]; return [[p, ra], [q, rb]].map(([o, r]) => (o as THREE.Vector3).clone().addScaledVector(u, c * (r as number)).addScaledVector(v, s * (r as number))) })
  return place(new ConvexGeometry(pts), color)
}
export const pair = (f: (s: 1 | -1) => G[]) => [...f(1), ...f(-1)]
export const star = (r: number, q: number, n = 5): [number, number][] => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n; const k = i % 2 ? q : r; return [Math.cos(a) * k, Math.sin(a) * k] })

/** a slanted slit of light, like the robot's own eyes */
export const eye = (s: 1 | -1, x: number, y: number, z: number, w: number, h: number, tilt: number, turn = 0.25) =>
  put(plate([[-w / 2, -h / 2], [w / 2, -h * 0.32], [w / 2, h / 2], [-w / 2, h * 0.3]].map(([a, b]) => [a * s, b] as [number, number]), 0.02, 0.004), '#fff', [s * x, y, z], 1, [0, s * turn, s * tilt])
/** the same thing in other colours: whatever has one of the old ones gets its new one */
export function repaint(g: G, to: Record<string, string>): G {
  const c = g.getAttribute('color')
  const list = Object.entries(to).map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)])
  for (let i = 0; i < c.count; i++) {
    const hit = list.find(([a]) => Math.abs(a.r - c.getX(i)) + Math.abs(a.g - c.getY(i)) + Math.abs(a.b - c.getZ(i)) < 0.02)
    if (hit) c.setXYZ(i, hit[1].r, hit[1].g, hit[1].b)
  }
  return g
}
