import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BED, CLAM, CORAL, LIFT, MEADOW, SURFACE, WRECK } from '../deep'
import { rock, solid, star } from '../shape'
import { bone, plate, prism, put, torus } from './person'
import { box, flat, type G, Lit, painted, Solid, Spin, type V3 } from './shared'

/** The floor of the sea and everything that grows, lies or drifts on it. */
const PI = Math.PI
export const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = THREE.MathUtils.smoothstep
/** round things, with only as many sides as their size deserves */
const ORBS = [new THREE.SphereGeometry(1, 8, 6), new THREE.SphereGeometry(1, 11, 8), new THREE.SphereGeometry(1, 16, 11)]
export const o = (c: string, p: V3, s: V3 | number, r?: V3) => { const k = typeof s === 'number' ? s : Math.max(...s); return put(ORBS[k < 0.13 ? 0 : k < 0.34 ? 1 : 2], c, p, s, r) }
export const limb = (c: string, a: V3, b: V3, r: number): G => {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)]
  const d = q.clone().sub(p)
  return put(new THREE.CapsuleGeometry(r, d.length(), 2, 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())), c, p.add(q).multiplyScalar(0.5).toArray() as V3)
}

/** four sides are enough for a twig, and twenty faces for a bead: there are thousands */
const twigOf = (c: string, a: V3, b: V3, ra: number, rb: number): G => {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)]
  const d = q.clone().sub(p)
  return put(new THREE.CylinderGeometry(rb, ra, d.length(), 5, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())), c, p.add(q).multiplyScalar(0.5).toArray() as V3)
}
const BEAD = new THREE.IcosahedronGeometry(1, 0)

/* ---------- the ground ---------- */
/** nought where you can go; beyond that it climbs in steps, up to cliffs */
export function bed(x: number, z: number) {
  const d = Math.max(Math.abs(x) - 42.4, Math.abs(z) - 20.6, 0)
  if (!d) return 0
  const n = Math.sin(x * 0.21 + z * 0.13) + 0.6 * Math.sin(x * 0.47 - z * 0.31 + 2) + 0.35 * Math.sin(x * 0.9 + z * 0.8)
  const raw = Math.max(0, smooth(d, 0, 13) * (8.5 + n * 3) + n * 0.35 * Math.min(1, d))
  const step = Math.floor(raw / 1.7) * 1.7
  return mix(raw, step + smooth(raw - step, 0.9, 1.7) * 1.7, 0.75)
}
const sand = () => painted(1680, 820, (x) => {
  const at = (u: number, v: number): [number, number] => [((u + 42) / 84) * 1680, ((v + 20.5) / 41) * 820]
  const g = x.createLinearGradient(0, 0, 1680, 0); g.addColorStop(0, '#9fd0c4'); g.addColorStop(0.36, '#dcdcc0'); g.addColorStop(0.52, '#fbe6bc'); g.addColorStop(1, '#ffe2b0'); x.fillStyle = g; x.fillRect(0, 0, 1680, 820)
  // hollows and banks
  for (let i = 0; i < 70; i++) { const [u, v, r] = [60 + rnd(i) * 1560, 60 + rnd(i + 0.4) * 700, 40 + rnd(i + 0.8) * 100]; const q = x.createRadialGradient(u, v, 0, u, v, r); const c = i % 3 ? '60,110,120' : '255,250,220'; q.addColorStop(0, `rgba(${c},.13)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; x.fillRect(u - r, v - r, r * 2, r * 2) }
  // ripples the current has drawn, each with a lit and a shaded side
  for (let j = 1; j < 62; j++) for (const [c, dy] of [['rgba(80,95,90,.16)', 0], ['rgba(255,252,230,.22)', 2.4]] as const) { x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); for (let u = 14; u <= 1666; u += 12) { const v = j * 13 + dy + Math.sin(u * 0.012 + j * 0.5) * 9 + Math.sin(u * 0.043 + j) * 3; if (Math.sin(u * 0.021 + j * 1.9) > -0.35) x.lineTo(u, v); else x.moveTo(u, v) } x.stroke() }
  for (let i = 0; i < 3600; i++) { x.fillStyle = rnd(i) > 0.5 ? 'rgba(255,255,240,.14)' : 'rgba(60,80,80,.12)'; const s = 1 + rnd(i + 0.7) * 2.4; x.fillRect(16 + rnd(i + 0.1) * 1646, 16 + rnd(i + 0.6) * 786, s, s) }
  // the street: slabs, kerb stones, a line down the middle
  const [y0, x0] = [at(0, -1.4)[1], at(4.6, 0)[0]]
  x.fillStyle = '#77889a'; x.beginPath(); x.roundRect(x0, y0 - 31, 1680 - x0, 62, 30); x.fill()
  for (let u = x0 + 34; u < 1680; u += 46) { x.strokeStyle = 'rgba(40,60,80,.3)'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, y0 - 30); x.lineTo(u + 5, y0 + 30); x.stroke(); x.fillStyle = '#ffe9a0'; x.fillRect(u + 12, y0 - 2.5, 24, 5) }
  for (let u = x0 + 20; u < 1674; u += 17) for (const s of [-1, 1]) { x.fillStyle = ['#e8d9c0', '#d6c4b4', '#f4e6cc'][Math.floor(rnd(u + s) * 3)]; x.beginPath(); x.arc(u, y0 + s * 34, 6 + rnd(u) * 2.5, 0, 7); x.fill() }
  // the meadow
  const [mx, mz] = at(MEADOW.x, MEADOW.z); const m = x.createRadialGradient(mx, mz, 40, mx, mz, 190); m.addColorStop(0, '#7fd67e'); m.addColorStop(0.75, '#74cf86'); m.addColorStop(1, 'rgba(116,207,134,0)'); x.fillStyle = m; x.beginPath(); x.arc(mx, mz, 190, 0, 7); x.fill()
  for (let i = 0; i < 900; i++) { const [a, r] = [rnd(i) * 6.28, Math.sqrt(rnd(i + 0.5)) * 170]; x.strokeStyle = i % 2 ? 'rgba(40,130,90,.35)' : 'rgba(220,255,190,.4)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(mx + Math.cos(a) * r, mz + Math.sin(a) * r); x.lineTo(mx + Math.cos(a) * r + 2, mz + Math.sin(a) * r - 8); x.stroke() }
  // the bed of the lake: flagstones in a ring, with two carp worked into the middle
  const [lx, lz] = at(-21, -5); x.lineCap = 'round'
  for (let r = 70; r < 200; r += 32) for (let a = 0; a < 6.28; a += 26 / r) { x.fillStyle = `rgba(${rnd(a * r) > 0.5 ? '236,250,240' : '150,205,200'},${0.5 - r / 700})`; x.save(); x.translate(lx + Math.cos(a) * r * 1.3, lz + Math.sin(a) * r); x.rotate(a + PI / 2); x.beginPath(); x.roundRect(-10, -11, 20, 22, 5); x.fill(); x.restore() }
  for (const s of [0, PI]) { x.save(); x.translate(lx, lz); x.rotate(s + 0.4); x.strokeStyle = s ? 'rgba(232,100,70,.75)' : 'rgba(255,255,250,.8)'; x.lineWidth = 15; x.beginPath(); x.arc(0, 0, 38, 0.2, 2.5); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(-30, 23); x.lineTo(-47, 12); x.moveTo(-30, 23); x.lineTo(-48, 30); x.stroke(); x.restore() }
})
/** light through the top of the water: a net that never holds still */
export const net = () => { const t = painted(512, 512, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 46; i++) { const [u, v, r] = [rnd(i) * 512, rnd(i + 0.4) * 512, 34 + rnd(i + 0.8) * 34]; x.lineWidth = 2 + rnd(i + 0.2) * 3; for (const [a, b] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { x.beginPath(); for (let k = 0; k <= 12; k++) { const q = (k / 12) * PI * 2; const l = r * (0.8 + 0.25 * Math.sin(q * 3 + i)); x.lineTo(u + a + Math.cos(q) * l, v + b + Math.sin(q) * l) } x.stroke() } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }
const ground = () => {
  const [nx, nz] = [104, 72]
  const g = new THREE.PlaneGeometry(152, 104, nx, nz).rotateX(-PI / 2)
  const [p, uv, col, c] = [g.attributes.position, g.attributes.uv, [] as number[], new THREE.Color()]
  const [low, mid, high, white] = [new THREE.Color('#7fb3b0'), new THREE.Color('#4f86a6'), new THREE.Color('#5a5fa8'), new THREE.Color('#ffffff')]
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)]
    const y = bed(x, z)
    p.setY(i, y)
    uv.setXY(i, THREE.MathUtils.clamp((x + 42) / 84, 0.004, 0.996), 1 - THREE.MathUtils.clamp((z + 20.5) / 41, 0.008, 0.992))
    c.copy(white).lerp(low, smooth(y, 0.1, 1.6)).lerp(mid, smooth(y, 1.6, 5)).lerp(high, smooth(y, 5.5, 11))
    col.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}
/** the clock and the net, for every surface the light falls on */
export type Tide = { uT: { value: number }; uNet: { value: THREE.Texture } }
function Ground({ tide }: { tide: Tide }) {
  const m = useMemo(() => ({ g: ground(), map: sand() }), [])
  return (
    <mesh geometry={m.g} receiveShadow>
      <meshLambertMaterial map={m.map} vertexColors onBeforeCompile={(s) => {
        Object.assign(s.uniforms, tide)
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = position;')
        // the net is part of the ground, not one more sheet laid over the picture
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea; uniform float uT; uniform sampler2D uNet;').replace('#include <opaque_fragment>', 'float sun = texture2D(uNet, vSea.xz * .105 + vec2(uT * .012, uT * .007)).r * texture2D(uNet, vSea.xz * .083 - vec2(uT * .009, -uT * .011)).r;\noutgoingLight += vec3(.75, 1., .9) * sun * .75 * smoothstep(14., 0., vSea.y);\noutgoingLight *= vec3(1.08, 1.05, 1.02);\n#include <opaque_fragment>')
      }} />
    </mesh>
  )
}

/* ---------- what grows ---------- */
const HUES = [['#ff6f83', '#ffb3a8'], ['#ffa53a', '#ffe08a'], ['#a071f2', '#e0b8ff'], ['#33c9bd', '#b4fff0'], ['#ff5fae', '#ffc4e4'], ['#5b8cff', '#bcd8ff']]
/** a branch that divides, and divides again */
function twig(out: G[], c: string, tip: string, p: THREE.Vector3, d: THREE.Vector3, len: number, r: number, n: number, seed: number, wide: V3, ends?: V3[]) {
  const q = p.clone().addScaledVector(d, len)
  out.push(twigOf(n ? c : tip, p.toArray() as V3, q.toArray() as V3, r, r * 0.72))
  if (!n) return void ends?.push(q.toArray() as V3)
  for (let i = 0; i < 2 + (rnd(seed) > 0.55 ? 1 : 0); i++) twig(out, c, tip, q, d.clone().add(new THREE.Vector3((rnd(seed + i * 3.1 + 0.1) - 0.5) * wide[0], (rnd(seed + i * 1.7 + 0.2) - 0.1) * wide[1], (rnd(seed + i * 2.3 + 0.3) - 0.5) * wide[2])).normalize(), len * 0.78, r * 0.72, n - 1, seed * 1.31 + i + 1, wide, ends)
}
/** one head of coral, six kinds; `ends` collects where it glows */
function coral(kind: number, x: number, z: number, s: number, seed: number, ends: [V3, number][], y = 0, deep = 3): G[] {
  const [c, tip] = HUES[(kind + Math.floor(rnd(seed) * 6)) % 6]
  const out: G[] = [put(rock, '#6d8b98', [0, 0.12, 0], [1.05, 0.5, 0.95], [0, seed, 0]), put(rock, '#5b7a8c', [0.62, 0.05, 0.42], [0.5, 0.32, 0.46], [0, seed * 2, 0])]
  const glow: V3[] = []
  if (kind === 0) for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed; twig(out, c, tip, new THREE.Vector3(Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2), new THREE.Vector3(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize(), 0.62, 0.13, deep, seed + i, [1.5, 0.5, 1.5], i % 2 ? glow : undefined) }
  else if (kind === 1) {
    const g = new THREE.SphereGeometry(1, 26, 15, 0, PI * 2, 0, PI * 0.62)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const [u, v, w] = [p.getX(i), p.getY(i), p.getZ(i)]; const k = 1 + Math.sin(u * 13 + Math.sin(w * 9) * 1.6) * 0.045; p.setXYZ(i, u * k, v * k, w * k) }
    g.computeVertexNormals()
    out.push(put(g, c, [0, 0.3, 0], [0.98, 0.98, 0.92]), o(tip, [0.86, 0.4, 0.5], 0.36), o(c, [-0.76, 0.34, 0.62], 0.3))
  } else if (kind === 2) for (let k = 0; k < 4; k++) {
    const r = 1.12 - k * 0.2
    const g = new THREE.CylinderGeometry(r, r * 0.5, 0.16, 20, 1)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); if (Math.hypot(p.getX(i), p.getZ(i)) > 0.1) { p.setY(i, p.getY(i) + Math.sin(a * 6 + k) * 0.06); p.setX(i, p.getX(i) * (1 + Math.sin(a * 5 + seed) * 0.08)) } }
    g.computeVertexNormals()
    out.push(put(g, k % 2 ? tip : c, [Math.sin(k * 2 + seed) * 0.2, 0.55 + k * 0.42, Math.cos(k * 2 + seed) * 0.2]), bone(c, [0, 0.2 + k * 0.42, 0], [Math.sin(k * 2 + seed) * 0.2, 0.55 + k * 0.42, Math.cos(k * 2 + seed) * 0.2], 0.15, 0.13))
  } else if (kind === 3) for (let i = 0; i < 7; i++) {
    const [a, r, h] = [i * 2.4 + seed, 0.16 + i * 0.09, 1.9 - i * 0.2 + rnd(seed + i) * 0.3]
    out.push(put(new THREE.LatheGeometry([[0.1, 0], [0.17, h * 0.4], [0.2, h * 0.8], [0.26, h], [0.2, h + 0.03], [0.14, h * 0.86], [0.02, h * 0.7]].map(([u, v]) => new THREE.Vector2(u, v)), 11), i % 3 ? c : tip, [Math.cos(a) * r, 0.2, Math.sin(a) * r], 1, [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]))
    glow.push([Math.cos(a) * r * 1.4, h * 0.94, Math.sin(a) * r * 1.4])
  } else if (kind === 4) for (const k of [-0.28, 0.3]) for (let i = 0; i < 5; i++) twig(out, c, tip, new THREE.Vector3(0, 0.2, k), new THREE.Vector3((i - 2) * 0.42, 1, 0).normalize(), 0.62, 0.075, deep, seed + i + k, [1.35, 0.4, 0.1])
  else for (let i = 0; i < 26; i += 4 - deep) { const [a, q] = [i * 2.4 + seed, Math.sqrt(i / 26)]; const [u, w] = [Math.cos(a) * q * 0.8, Math.sin(a) * q * 0.8]; const h = 1.05 + (1 - q) * 0.5 + rnd(seed + i) * 0.25; out.push(twigOf(c, [u * 0.7, 0.3, w * 0.7], [u * 1.25, h, w * 1.25], 0.075, 0.05), put(BEAD, tip, [u * 1.25, h + 0.04, w * 1.25], 0.12)) }
  const turn = seed * 1.7
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), kind === 4 ? 0 : turn), new THREE.Vector3(s, s, s))
  for (const e of glow) ends.push([new THREE.Vector3(...e).applyMatrix4(m).toArray() as V3, 0.045 * s])
  return out.map((g) => g.applyMatrix4(m))
}
/** the ones out of reach, up the slopes: bigger, so that they read from here */
const FAR = Array.from({ length: 40 }, (_, i) => { const side = i % 4; const [x, z] = side < 2 ? [-40 + i * 2.05 + rnd(i) * 2, -22.4 - rnd(i + 0.3) * 4] : side === 2 ? [-40 + i * 2.05, 22.4 + rnd(i + 0.3) * 4] : [(i % 8 < 4 ? -1 : 1) * (44.2 + rnd(i) * 3), -17 + i * 0.85]; return { x, z, kind: (i * 5 + (i >> 2)) % 6, s: 1.3 + rnd(i + 0.6) * 1.5 } })
const reefs = () => {
  const ends: [V3, number][] = []
  const near = CORAL.flatMap((c, i) => coral(c.kind, c.x, c.z, 1, i * 1.37 + 0.4, ends))
  // by side, so that the ones behind you are not drawn
  const far = [0, 1, 2, 3].map((side) => FAR.flatMap((c, i) => ((c.z < -20 ? (c.x < 0 ? 0 : 1) : c.z > 20 ? 2 : 3) === side ? coral(c.kind, c.x, c.z, c.s, i * 0.91 + 7, [], bed(c.x, c.z) - 0.15, 2) : [])))
  return { near, far, ends }
}
/** natural arches and needles along the skyline, so that the sea has a far side */
const crags = (): G[] => {
  const out: G[] = []
  const pile = (x: number, z: number, h: number, r: number, k: number) => { for (let i = 0; i < 5; i++) { const u = i / 4; const w = r * (1.25 - u * 0.75); out.push(put(prism(w * 0.62, w, h * 0.44, 6 + ((i + k) % 3), 0.25), ['#5b8aa4', '#4f7a9c', '#6072a8'][(i + k) % 3], [x + Math.sin(i * 2 + k) * r * 0.3, bed(x, z) + u * h * 0.72 + h * 0.1, z + Math.cos(i * 1.7 + k) * r * 0.25], [1, 1, 0.85], [Math.sin(i + k) * 0.1, i * 1.3 + k, Math.cos(i * 2 + k) * 0.12])) } }
  for (const [x, z, w, h, k] of [[-24, -27, 6, 9, 1], [15, -29, 7, 10, 4], [47, 12, 5, 8, 2]] as const) {
    pile(x - w, z, h * 0.75, 2.3, k); pile(x + w, z, h * 0.7, 2.1, k + 2)
    const y0 = bed(x, z) * 0.5 + h * 0.62; const P = (a: number): V3 => [x - Math.cos(a) * w, y0 + Math.sin(a) * h * 0.42, z]; for (let i = 0; i < 5; i++) { const [p, q] = [P((i / 5) * PI), P(((i + 1.25) / 5) * PI)]; const k2 = 1.5 - Math.abs(i - 2) * 0.05; out.push(put(solid([...[-1, 1].flatMap((s): V3[] => [[p[0], p[1] + k2, z + s], [p[0], p[1] - k2 * 0.7, z + s * 1.3], [q[0], q[1] + k2 * 0.9, z + s * 0.9], [q[0], q[1] - k2 * 0.6, z + s * 1.2]])]), i % 2 ? '#5b8aa4' : '#6072a8')) }
  }
  for (const [x, z, h, r, k] of [[-47, -4, 11, 2.6, 0], [-38, 26, 9, 2.4, 3], [2, 27, 7, 2.2, 5], [28, 27, 10, 2.6, 1], [48, -14, 12, 3, 2], [-7, -28, 8, 2.4, 6]] as const) pile(x, z, h, r, k)
  return out
}
/** shells, stars, urchins and pebbles: the things you only see on the second visit */
const litter = (): G[] => {
  const out: G[] = []
  const busy = (x: number, z: number) => CORAL.some((c) => Math.hypot(c.x - x, c.z - z) < 1.3) || (Math.abs(z + 1.4) < 1.9 && x > 3) || Math.hypot(x - MEADOW.x, z - MEADOW.z) < 8
  for (let i = 0; i < 120; i++) {
    const [x, z, a] = [-41 + rnd(i) * 82, -19 + rnd(i + 0.37) * 38, rnd(i + 0.9) * 6.28]
    if (busy(x, z)) continue
    const c = HUES[i % 6]
    if (i % 5 === 0) out.push(put(plate(star(0.3, 0.42, 5), 0.07, 0.03), c[0], [x, 0.05, z], 1, [-PI / 2, 0, a]))
    else if (i % 5 === 1) for (let k = 0; k < 5; k++) { const q = (k - 2) * 0.36; out.push(bone(k % 2 ? c[1] : '#fff2e2', [x, 0.05, z], [x + Math.sin(a + q) * 0.3, 0.1, z + Math.cos(a + q) * 0.3], 0.03, 0.075)) }
    else if (i % 5 === 2) { out.push(o('#4a2f6a', [x, 0.13, z], 0.15)); for (let k = 0; k < 12; k++) { const [u, v] = [k * 2.4, 0.3 + (k / 12) * 1.2]; out.push(twigOf('#7a54a8', [x, 0.13, z], [x + Math.cos(u) * Math.cos(v) * 0.32, 0.13 + Math.sin(v) * 0.32, z + Math.sin(u) * Math.cos(v) * 0.32], 0.018, 0.004)) } }
    else out.push(put(rock, ['#a8b8b4', '#8aa2a8', '#c8bca4'][i % 3], [x, 0.06, z], [0.14 + rnd(i + 0.2) * 0.22, 0.1 + rnd(i + 0.4) * 0.1, 0.16 + rnd(i + 0.5) * 0.16], [0, a, 0]))
  }
  return out
}

/* ---------- what came down ---------- */
/** a galleon, or most of one: ribs, planks with gaps between them, half a mast */
const wreck = (): G[] => {
  const out: G[] = []
  const W = ['#8a5e3c', '#7a5234', '#9a6c46', '#6d4a30']
  // half the width, and the height of the keel and of the rail, along the length
  const at = (u: number, v: number, s: number): V3 => { const half = 1.75 * Math.sin(Math.min(1, (u + 0.12) * 1.5) * PI * 0.5) * (u > 0.85 ? 1 - (u - 0.85) * 0.9 : 1); const rail = 2.3 + (u - 0.45) ** 2 * 3.4; const a = v * PI * 0.5; return [-4.7 + u * 9.4, 0.1 + (1 - Math.cos(a)) * rail, s * Math.sin(a) * half] }
  const N = 9
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    for (let k = 1; k < 7; k++) {
      // the hole it went down with, and the planks it has lost since
      if ((s > 0 && i > 2 && i < 6 && k > 1 && k < 5) || rnd(i * 7 + k + s * 3) < 0.12) continue
      const [u0, u1, v0, v1] = [i / N, (i + 1.04) / N, k / 7 + 0.012, (k + 1) / 7 - 0.012]
      const q = [at(u0, v0, s), at(u1, v0, s), at(u0, v1, s), at(u1, v1, s)]
      out.push(put(solid([...q, ...q.map(([x, y, z]): V3 => [x, y - 0.03, z - s * 0.1])]), W[(i + k * 3) % 4]))
    }
  }
  for (let i = 0; i <= N; i++) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) out.push(bone('#553722', at(i / N, k / 4, s * 0.95), at(i / N, (k + 1) / 4, s * 0.95), 0.085, 0.075))
  out.push(put(box, '#553722', [0, 0.1, 0], [9.4, 0.24, 0.3]), bone('#553722', [-4.6, 0.2, 0], [-6.7, 3.9, 0], 0.17, 0.09), bone('#6d4a30', [-5.6, 3, 0], [-8.3, 4.6, 0], 0.11, 0.05))
  // decks, the captain's cabin with a lantern, half a mast and what the sail has become
  for (let i = 0; i < 6; i++) if (i !== 2) out.push(put(box, W[i % 4], [-3 + i * 0.66, 1.78, 0], [0.6, 0.09, 2.7]))
  out.push(put(box, W[1], [3.2, 2.1, 0], [2.4, 0.12, 2.9]), put(solid([[2.2, 2.1, 1.2], [2.2, 2.1, -1.2], [4.6, 2.1, 1.2], [4.6, 2.1, -1.2], [2.4, 3.7, 1.1], [2.4, 3.7, -1.1], [5, 3.9, 1.1], [5, 3.9, -1.1]]), W[0]), put(box, '#c89a4a', [3.7, 3.9, 0], [2.9, 0.12, 2.6], [0, 0, 0.06]), put(box, '#c89a4a', [3.6, 2.2, 1.22], [2.5, 0.12, 0.08]), put(box, '#e8dcc0', [-4.0, 2.9, 1.0], [1.5, 0.36, 0.06], [0, 0.55, -0.12]))
  out.push(bone('#6d4a30', [-0.6, 0.3, 0], [-1.7, 6.8, 0.5], 0.19, 0.13), bone('#6d4a30', [-1.35, 5, -1.9], [-1.5, 5.3, 2.6], 0.09, 0.08), put(solid([[-1.35, 5.1, -1.6], [-1.42, 5.15, 0.2], [-1.0, 3.3, -1.2], [-0.8, 2.9, -0.1], [-1.2, 4.2, -1.7], [-0.95, 4, 0]]), '#e6e2d0'), put(solid([[-1.45, 5.2, 0.6], [-1.5, 5.25, 2.3], [-1.05, 3.9, 0.8], [-1.1, 4.3, 2.2], [-1.2, 4.6, 1.5]]), '#d8d2bc'), put(new THREE.CylinderGeometry(0.5, 0.4, 0.5, 9, 1, true), W[2], [-1.6, 6.3, 0.46]))
  // a chest somebody has already been through, two guns, an anchor
  out.push(put(box, '#7a4a2a', [0.4, 0.42, 2.25], [0.95, 0.5, 0.6]), put(new THREE.CylinderGeometry(0.3, 0.3, 0.95, 10, 1, false, 0, PI), '#8a5630', [0.4, 0.82, 1.92], 1, [-0.7, 0, PI / 2]), ...[-0.36, 0.36].map((x) => put(box, '#e0b040', [0.4 + x, 0.43, 2.27], [0.09, 0.54, 0.62])), ...[1.6, 4.1].flatMap((x) => [bone('#3c4654', [x, 1.55, 0.8], [x, 1.5, 2.2], 0.2, 0.15), put(torus(0.15, 0.05), '#2c3440', [x, 1.5, 2.2])]))
  out.push(bone('#5a6674', [-5.6, 0.2, 2.3], [-5.0, 1.6, 2.5], 0.08, 0.07), put(torus(0.16, 0.05), '#5a6674', [-4.93, 1.75, 2.5]), ...[-1, 1].map((s) => bone('#5a6674', [-5.6, 0.2, 2.3], [-5.6 + s * 0.66, 0.62, 2.3 - s * 0.25], 0.09, 0.03)))
  // what lives on it now
  for (let i = 0; i < 26; i++) { const p = at(rnd(i), 0.45 + rnd(i + 0.3) * 0.5, 1.03); out.push(put(BEAD, HUES[i % 6][i % 2], p, [0.13, 0.13, 0.09])) }
  const m = new THREE.Matrix4().compose(new THREE.Vector3(WRECK.x, -0.25, WRECK.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.13, 0.05, 0.05)), new THREE.Vector3(1, 1, 1))
  return out.map((g) => g.applyMatrix4(m))
}
const gold = (): G[] => Array.from({ length: 22 }, (_, i) => put(prism(0.07, 0.07, 0.03, 8), '#ffd34a', [WRECK.x + 0.4 + (rnd(i) - 0.5) * (i < 14 ? 0.75 : 1.9), i < 14 ? 0.5 + rnd(i + 0.3) * 0.12 : 0.05, WRECK.z + 2.3 + (rnd(i + 0.6) - 0.5) * 0.45 + (i < 14 ? 0 : 0.6)], 1, [rnd(i) * 1.4, i, 0]))
const clam = (): G[] => {
  const half = (up: number): G[] => Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.33; return bone(i % 2 ? '#8ea6c4' : '#a8bedb', [0, 0.32, -0.62], [Math.sin(a) * 1.16, 0.32 + up * (0.85 - Math.abs(i - 4) * 0.05), -0.62 + Math.cos(a) * 1.32], 0.12, 0.27) })
  const lip = (y: number, c: string) => Array.from({ length: 17 }, (_, i) => { const a = (i - 8) * 0.17; return o(c, [Math.sin(a) * 1.02, y + (i % 2 ? 0.07 : -0.05), -0.62 + Math.cos(a) * 1.18], [0.16, 0.1, 0.17]) })
  return [...half(-0.2), ...half(0.95).map((g) => g.translate(0, 0.1, 0)), ...lip(0.36, '#7a4ad0'), ...lip(0.86, '#4a8af0'), o('#e8a0c8', [0, 0.42, 0], [0.75, 0.14, 0.6])].map((g) => g.rotateY(0.9).translate(CLAM.x, 0, CLAM.z))
}
const anemone = (): G[] => [put(rock, '#6d8b98', [0, 0.1, 0], [1, 0.45, 0.95]), o('#c85a8a', [0, 0.42, 0], [0.72, 0.34, 0.68]), ...Array.from({ length: 44 }, (_, i) => { const [a, q] = [i * 2.4, Math.sqrt((i + 1) / 44)]; const [u, w] = [Math.cos(a) * q * 0.6, Math.sin(a) * q * 0.58]; const h = 1.25 - q * 0.42 + rnd(i) * 0.16; return [twigOf('#f49ac0', [u, 0.55, w], [u * 1.45, h, w * 1.45], 0.06, 0.045), put(BEAD, i % 3 ? '#ffe2a0' : '#c8ffd8', [u * 1.45, h + 0.03, w * 1.45], 0.08)] }).flat()].map((g) => g.translate(BED.x, 0, BED.z))
const clown = (c: string, band: string, tail: string): G[] => [put(ORBS[1], c, [0, 0, 0], [0.09, 0.15, 0.24]), ...[0.09, -0.06].map((z) => put(ORBS[1], band, [0, 0, z], [0.092, 0.145 - Math.abs(z) * 0.3, 0.032])), put(solid([[0, 0.02, -0.2], [0, -0.02, -0.2], [0.012, 0.13, -0.38], [-0.012, -0.13, -0.38], [0, 0.13, -0.37]]), tail), put(solid([[0, 0.12, 0.1], [0.01, 0.22, -0.04], [-0.01, 0.12, -0.14], [0, 0.2, -0.08]]), tail), ...[-1, 1].flatMap((s) => [o('#ffffff', [s * 0.065, 0.045, 0.16], 0.036), o('#1d1614', [s * 0.085, 0.045, 0.172], 0.02), put(solid([[s * 0.08, 0, 0.04], [s * 0.2, 0.04, -0.06], [s * 0.18, -0.06, -0.07], [s * 0.08, -0.03, 0]]), tail)])]

/* ---------- what moves ---------- */
const ribbon = () => { const g = new THREE.PlaneGeometry(0.34, 1, 1, 7); g.translate(0, 0.5, 0); return g }
/** a stem with leaves down both sides, one high */
const kelp = () => mergeGeometries([new THREE.PlaneGeometry(0.1, 1, 1, 8).translate(0, 0.5, 0), ...Array.from({ length: 11 }, (_, i) => { const g = new THREE.PlaneGeometry(0.95, 0.05, 2, 1); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) * (1 - Math.abs(p.getX(k)) * 1.7) - p.getX(k) ** 2 * 0.03); return g.translate(0.46, 0, 0).rotateY(i * 2.4).translate(0, 0.08 + i * 0.085, 0) })])
const tuft = () => mergeGeometries([0, 1, 2, 3].map((i) => { const g = new THREE.PlaneGeometry(0.13, 1, 1, 3); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) * (0.55 - p.getY(k))); return g.translate(0, 0.5, 0).rotateX((i - 1.5) * 0.24).rotateY(i * 1.3).translate(Math.sin(i * 2) * 0.12, 0, Math.cos(i * 2) * 0.12) }))
type Crop = { n: number; colors: string[]; at: (i: number) => [x: number, z: number, wide: number, high: number] }
/** plants that lean with the current; one draw for each kind */
function Plants({ geometry, tide, set }: { geometry: THREE.BufferGeometry; tide: Tide; set: Crop }) {
  const plant = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return
    const [q, c] = [new THREE.Object3D(), new THREE.Color()]
    for (let i = 0; i < set.n; i++) {
      const [x, z, wide, high] = set.at(i)
      q.position.set(x, bed(x, z) - 0.05, z)
      q.rotation.set(0, rnd(i + 0.8) * PI * 2, 0)
      q.scale.set(wide, high, wide)
      q.updateMatrix()
      mesh.setMatrixAt(i, q.matrix)
      mesh.setColorAt(i, c.set(set.colors[i % set.colors.length]))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return (
    <instancedMesh ref={plant} args={[geometry, undefined, set.n]} frustumCulled={false}>
      <meshLambertMaterial side={THREE.DoubleSide} onBeforeCompile={(s) => {
        s.uniforms.uT = tide.uT
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vHigh;').replace('#include <project_vertex>', 'float w = instanceMatrix[3][0] * .7 + instanceMatrix[3][2]; float tall = length(instanceMatrix[1].xyz); vHigh = position.y;\nvec4 mvPosition = instanceMatrix * vec4(transformed, 1.);\nmvPosition.x += sin(uT * .9 + w + position.y * tall * .5) * .1 * tall * position.y;\nmvPosition.z += cos(uT * .7 + w + position.y * tall * .4) * .07 * tall * position.y;\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;')
        // dark at the foot, and the light comes through the tips
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHigh;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .45 + vHigh * .95;')
      }} />
    </instancedMesh>
  )
}
const inTown = (x: number, z: number) => (x > 3 && Math.abs(z + 1.4) < 2.4) || CORAL.some((c) => Math.hypot(c.x - x, c.z - z) < 1)
const KELP: Crop = { n: 104, colors: ['#4fae5a', '#7cc04a', '#3a9a6c', '#a0bc48'], at: (i) => (i < 44 ? [-41 + rnd(i) * 9, 4.4 + rnd(i + 0.4) * 9.5, 1.1 + rnd(i) * 0.5, 7 + rnd(i + 0.6) * 7] : [-46 + rnd(i) * 92, i % 2 ? -21.4 - rnd(i + 0.4) * 5 : 20.6 + rnd(i + 0.4) * 5, 1 + rnd(i) * 0.5, 4 + rnd(i + 0.6) * 7]) }
const WEED: Crop = { n: 90, colors: ['#3a9a5a', '#5ab84a', '#b0526e', '#8a5ac0'], at: (i) => [-41 + rnd(i) * 82, i % 3 ? (i % 2 ? -18.4 - rnd(i + 0.4) * 1.6 : 18.4 + rnd(i + 0.4) * 1.6) : -17 + rnd(i + 0.4) * 34 > 0 ? 17 : -17.6, 1, 1.2 + rnd(i + 0.6) * 1.8] }
const GRASS: Crop = { n: 330, colors: ['#5fc27a', '#8fd06a', '#46a884', '#d08ac0', '#6ab8d8'], at: (i) => {
  for (let k = 0; k < 6; k++) { const c = i % 3 === 0 ? MEADOW : i % 3 === 1 ? CORAL[i % CORAL.length] : { x: -41 + rnd(i * 1.7) * 82, z: -18 + rnd(i * 2.3) * 36 }; const [a, r] = [rnd(i + k * 0.31) * 6.28, i % 3 === 0 ? 3 + rnd(i + k) * 6 : 1.1 + rnd(i + k) * 1.7]; const [x, z] = [c.x + Math.cos(a) * r, c.z + Math.sin(a) * r]; if (!inTown(x, z) && Math.abs(x) < 42 && Math.abs(z) < 20) return [x, z, 0.8 + rnd(i) * 0.5, 0.35 + rnd(i + 0.6) * 0.55] }
  return [-41.5, 19.5, 0.6, 0.6]
} }
const FISH = 96
const SCHOOLS = [['#ffc24a', '#ff8a3a'], ['#6ad8ff', '#3a8aff'], ['#ff8ab0', '#ffd0dc'], ['#d8f0ff', '#a0c8e8']]
const BUBBLES = 84
/** fish, bubbles, and specks of nothing in particular */
function Swarm() {
  const [fish, bubbles] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const m = useMemo(() => ({ q: new THREE.Object3D(), fish: mergeGeometries([new THREE.SphereGeometry(0.2, 7, 5).scale(0.4, 0.85, 1.35), new THREE.ConeGeometry(0.17, 0.24, 4).rotateX(PI / 2).scale(0.3, 1.2, 1).translate(0, 0, -0.34)]), drop: new THREE.IcosahedronGeometry(1, 1) }), [])
  const tint = (mesh: THREE.InstancedMesh | null) => { fish.current = mesh; const c = new THREE.Color(); if (mesh) for (let i = 0; i < FISH; i++) mesh.setColorAt(i, c.set(SCHOOLS[i % 4][i % 3 ? 0 : 1])) }
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const { q } = m
    if (fish.current) {
      for (let i = 0; i < FISH; i++) {
        const s = i % 4
        const a = t * (0.09 + s * 0.025) * (s % 2 ? 1 : -1) + s * 1.7 + (i >> 2) * 0.035
        const [rx, rz] = [30 - s * 5 + (rnd(i) - 0.5) * 3.4, 14 - s * 1.6 + (rnd(i + 0.3) - 0.5) * 3]
        q.position.set(Math.cos(a) * rx, 4 + s * 2.3 + Math.sin(t * 0.8 + i) * 0.35 + Math.sin(a * 3) * 0.8 + rnd(i + 0.8) * 1.3, Math.sin(a) * rz)
        q.rotation.set(0, Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz) + (s % 2 ? 0 : PI) + Math.sin(t * 9 + i) * 0.16, 0)
        q.scale.setScalar(0.7 + rnd(i + 0.6) * 0.7)
        q.updateMatrix()
        fish.current.setMatrixAt(i, q.matrix)
      }
      fish.current.instanceMatrix.needsUpdate = true
    }
    if (bubbles.current) {
      for (let i = 0; i < BUBBLES; i++) {
        // most of them are the column that carries you up
        const lift = i % 3 !== 0
        const u = (t * (lift ? 0.2 + rnd(i) * 0.1 : 0.06 + rnd(i) * 0.05) + rnd(i + 0.5)) % 1
        const a = i * 2.4 + t * 0.9
        const [x, z] = lift ? [LIFT.x + Math.cos(a) * (0.35 + rnd(i) * 1), LIFT.z + Math.sin(a) * (0.35 + rnd(i) * 1)] : i % 2 ? [1 + (rnd(i + 0.1) - 0.5) * 0.8, -16.4 + (rnd(i + 0.2) - 0.5) * 0.8] : [-41 + rnd(i + 0.1) * 82, -17 + rnd(i + 0.2) * 34]
        q.position.set(x + Math.sin(t * 1.6 + i) * 0.2, (i % 6 === 3 ? 3.2 : 0) + u * (SURFACE - 3.4), z)
        q.rotation.set(0, 0, 0)
        q.scale.setScalar((0.05 + rnd(i + 0.7) * (lift ? 0.2 : 0.12)) * (0.7 + u * 0.6) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 12))
        q.updateMatrix()
        bubbles.current.setMatrixAt(i, q.matrix)
      }
      bubbles.current.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <>
      <instancedMesh ref={tint} args={[m.fish, undefined, FISH]} frustumCulled={false}><meshLambertMaterial emissive="#24404a" /></instancedMesh>
      <instancedMesh ref={bubbles} args={[m.drop, undefined, BUBBLES]} frustumCulled={false}><meshStandardMaterial color="#e8ffff" transparent opacity={0.5} roughness={0.08} envMapIntensity={2} depthWrite={false} /></instancedMesh>
    </>
  )
}
/** something enormous goes past at the edge of what you can see; two rays keep closer */
function Giants() {
  const ray = () => [put(solid([[0, 0.16, 0.3], [0, -0.1, 0.4], [0.5, 0, 0.75], [-0.5, 0, 0.75], [0.42, 0, -0.8], [-0.42, 0, -0.8], [0, 0.12, -0.7]]), '#38507e'), bone('#38507e', [0, 0, -0.7], [0, 0.05, -2.5], 0.05, 0.01), ...[-1, 1].map((s) => bone('#38507e', [s * 0.3, 0, 0.7], [s * 0.34, -0.05, 1.12], 0.08, 0.05))]
  const wing = (s: number) => [put(solid([[0, 0.1, 0.75], [0, -0.06, 0.75], [0, 0.1, -0.8], [0, -0.06, -0.8], [s * 1.9, 0.02, -0.35], [s * 1.0, 0.03, 0.42]]), '#40608e'), put(solid([[s * 0.1, -0.07, 0.6], [s * 0.1, -0.07, -0.6], [s * 1.4, -0.03, -0.25], [s * 0.1, -0.08, 0]]), '#d8e8f0')]
  return (
    <>
      <Spin f={(g, t) => { const u = (t * 0.011) % 1; g.position.set(-62 + u * 124, 10 + Math.sin(t * 0.17) * 1.4, -33); g.rotation.set(0, PI / 2, Math.sin(t * 0.3) * 0.05) }}>
        <Solid rough={0.8} build={() => [put(new THREE.SphereGeometry(1, 20, 12), '#3f6488', [0, 0, 0], [2, 1.9, 6]), put(new THREE.SphereGeometry(1, 16, 9), '#a8c4d4', [0, -0.65, 1.3], [1.7, 1.35, 4.2]), bone('#3f6488', [0, 0.1, -4.6], [0, 0.5, -9], 1.05, 0.28), ...[-1, 1].flatMap((s) => [put(solid([[s * 1.5, -0.8, 2], [s * 1.5, -0.9, 0.6], [s * 4.2, -2.2, -0.8], [s * 3.8, -2.2, -1.4], [s * 1.6, -0.6, 1.2]]), '#36587c'), put(solid([[0, 0.7, -8.6], [0, 0.35, -8.8], [s * 3, 0.9, -10.6], [s * 1, 0.6, -10], [s * 2.6, 0.7, -9.8]]), '#36587c'), o('#101820', [s * 1.72, -0.1, 4], 0.14)]), ...[0, 1, 2, 3, 4].map((i) => bone('#88a8bc', [-1 + i * 0.5, -1.5, 5.3], [-1 + i * 0.5, -1.95, -0.6], 0.03, 0.02))]} />
      </Spin>
      {[0, 1].map((i) => (
        <Spin key={i} f={(g, t) => { const a = t * 0.11 + i * 2.6; g.position.set(Math.cos(a) * (20 + i * 9), 9.5 + i * 2 + Math.sin(t * 0.4 + i), Math.sin(a) * (12 + i * 3)); g.rotation.set(0, -a, -0.2); g.children.slice(1).forEach((w, k) => { w.rotation.z = Math.sin(t * 1.5 + i) * 0.4 * (k ? -1 : 1) }) }}>
          <Solid rough={0.7} build={ray} />
          {[1, -1].map((s) => <group key={s}><Solid rough={0.7} build={() => wing(s)} /></group>)}
        </Spin>
      ))}
    </>
  )
}
const glare = () => painted(64, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#8a8a8a'); g.addColorStop(1, '#000000'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); const h = x.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, '#000'); h.addColorStop(0.3, 'rgba(0,0,0,.2)'); h.addColorStop(0.55, 'rgba(0,0,0,0)'); h.addColorStop(1, '#000'); x.fillStyle = h; x.fillRect(0, 0, 64, 256) })
const SHAFTS = [[-33, 3], [-20, -8], [-7.5, -12], [6, 13], [16, -3], [27, 8], [36, -4]]
function Shafts() {
  const map = useMemo(glare, [])
  const all = useRef<THREE.Group>(null)
  useFrame(({ camera, clock }) => all.current?.children.forEach((q, i) => { const m = q as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); const near = Math.hypot(camera.position.x - m.position.x, camera.position.z - m.position.z); m.material.opacity = (0.24 + 0.1 * Math.sin(clock.elapsedTime * 0.5 + i * 1.8)) * smooth(near, 3, 9) }))
  return <group ref={all}>{SHAFTS.map(([x, z], i) => <mesh key={x} position={[x, 8.6, z]} rotation-order="YXZ" rotation-z={0.16}><planeGeometry args={[3 + (i % 3) * 1.4, 18]} /><meshBasicMaterial map={map} color="#c8fff0" transparent opacity={0.25} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} /></mesh>)}</group>
}

export function Reef({ tide }: { tide: Tide }) {
  const m = useMemo(() => ({ reef: reefs(), ribbon: ribbon(), kelp: kelp(), tuft: tuft() }), [])
  return (
    <>
      <Ground tide={tide} />
      <Solid matt build={() => m.reef.near} />{m.reef.far.map((g, i) => <Solid key={i} casts={false} matt build={() => g} />)}
      <Solid casts={false} matt build={crags} /><Solid casts={false} matt build={litter} />
      <Solid matt build={wreck} /><Solid rough={0.3} metal={0.5} build={gold} />
      <Lit color={[0.6, 1.7, 1.5]} build={() => m.reef.ends.map(([p, r]) => put(BEAD, '#fff', p, r * 1.1))} />
      <Lit color={[2.2, 1.3, 0.5]} build={() => [[2.9, 3], [4.1, 3.1]].map(([x, y]) => put(box, '#fff', [WRECK.x + x, y, WRECK.z + 1.32], [0.5, 0.42, 0.05]))} />
      <Solid rough={0.45} build={() => [...clam(), ...anemone()]} />
      <Lit color={[1.5, 1.35, 1.45]} build={() => [put(ORBS[2], '#fff', [CLAM.x + 0.1, 0.66, CLAM.z + 0.1], 0.24)]} />
      {[0, 1].map((i) => <Spin key={i} f={(g, t) => { const a = t * (0.9 + i * 0.3) + i * 3; g.position.set(BED.x + Math.cos(a) * (0.5 + i * 0.4), 1.35 + i * 0.25 + Math.sin(t * 2 + i) * 0.12, BED.z + Math.sin(a) * (0.5 + i * 0.35)); g.rotation.y = -a + Math.sin(t * 8) * 0.1; g.scale.setScalar(1.25 - i * 0.3) }}><Solid build={() => clown('#ff7a1c', '#ffffff', '#ff9a3c')} /></Spin>)}
      <Spin f={(g, t) => { const a = t * 0.35; g.position.set(BED.x + Math.sin(a) * 3.4, 1.5 + Math.sin(t) * 0.3, BED.z + 0.6 + Math.sin(a * 2) * 1.5); g.rotation.y = Math.atan2(Math.cos(a) * 3.4, Math.cos(a * 2) * 3) }}><Solid build={() => clown('#2a62e8', '#142a78', '#ffd83a')} /></Spin>
      <Plants geometry={m.kelp} tide={tide} set={KELP} /><Plants geometry={m.ribbon} tide={tide} set={WEED} /><Plants geometry={m.tuft} tide={tide} set={GRASS} />
      {/* where the bubbles come out */}
      <Solid rough={0.9} build={() => Array.from({ length: 11 }, (_, i) => put(rock, i % 2 ? '#5b7a8c' : '#6d8b98', [LIFT.x + Math.cos(i * 0.571) * 1.75, 0.08, LIFT.z + Math.sin(i * 0.571) * 1.75], [0.34 + rnd(i) * 0.2, 0.26, 0.34], [0, i, 0]))} />
      <mesh position={[LIFT.x, 0.05, LIFT.z]} rotation={flat}><circleGeometry args={[1.55, 24]} /><meshBasicMaterial color={[0.7, 1.5, 1.5]} transparent opacity={0.5} toneMapped={false} depthWrite={false} /></mesh>
      <mesh position={[LIFT.x, SURFACE / 2, LIFT.z]}><cylinderGeometry args={[1.5, 1.3, SURFACE, 14, 1, true]} /><meshBasicMaterial color="#bffcff" transparent opacity={0.07} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      <Swarm /><Giants /><Shafts />
    </>
  )
}
