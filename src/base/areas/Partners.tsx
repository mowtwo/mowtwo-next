import { PERSON } from '../person'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FORMS } from '../forms'
import type { FormId, Game, PetId } from '../game'
import { Hero } from '../Hero'
import { Pet } from '../Pet'
import { block, bone, hull, pair, plate, prism, rock, solid, star } from '../shape'
import { HOMES, SPIRITS, TABLETS } from './rules'
import { ball, box, cyl, flat, type G, Gate, half, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'
import { dim, Flags, Open, Sky } from './sky'

const PI = Math.PI
/**
 * Partner land: a floating island cut like a cake. Six slices, six worlds that gave you a creature
 * and sent you out; pale paths keep them apart, and in the middle stands the place where partners
 * grow up. Slices are 60° wide; angle 0 is the front, positive is to the right.
 */
const at = (deg: number, r: number): [number, number] => [Math.sin((deg * PI) / 180) * r, Math.cos((deg * PI) / 180) * r]
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const SLICES = [
  { mid: -30, a: '#6fb84a', b: '#7fc858', c: '#5fa63e' }, // tall grass
  { mid: 30, a: '#e8d49a', b: '#f2e2b0', c: '#d9c288' }, // a beach that is not quite real
  { mid: 90, a: '#a7d98a', b: '#b8e59c', c: '#f2b8d8' }, // the magic school's lawn
  { mid: 150, a: '#34407e', b: '#3e4c92', c: '#2b3568' }, // observatory tiles
  { mid: -150, a: '#c9bfa4', b: '#d6cdb4', c: '#b5aa8c' }, // temple flags
  { mid: -90, a: '#6e6a8c', b: '#7c789c', c: '#5c5878' }, // another planet's dust
]
const ground = () =>
  painted(2048, 2048, (x) => {
    const k = 1024 / 12.4
    const p = (deg: number, r: number): [number, number] => { const [a, b] = at(deg, r); return [1024 + a * k, 1024 + b * k] }
    x.fillStyle = '#e9e2cf'; x.fillRect(0, 0, 2048, 2048)
    for (const [n, s] of SLICES.entries()) {
      const edge = new Path2D()
      // the slice, held back from its neighbours by a path of even width
      const inset = (r: number) => (Math.asin(0.5 / r) * 180) / PI
      for (let i = 0; i <= 20; i++) { const r = 12.4; const lim = 30 - inset(r); edge.lineTo(...p(s.mid - lim + (i / 20) * lim * 2, r)) }
      for (let i = 0; i <= 12; i++) { const r = 3.7; const lim = 30 - inset(r); edge.lineTo(...p(s.mid + lim - (i / 12) * lim * 2, r)) }
      edge.closePath()
      x.save(); x.fillStyle = s.a; x.fill(edge); x.clip(edge)
      for (let i = 0; i < 90; i++) {
        const [a, b] = p(s.mid - 30 + rnd(i + n * 97) * 60, 3.7 + Math.sqrt(rnd(i * 3 + n * 31)) * 8.7)
        x.fillStyle = i % 3 ? s.b : s.c; x.globalAlpha = 0.55; x.beginPath()
        if (n === 3 || n === 4) x.rect(a - 38, b - 26, 74, 50)
        else { const q = 5 + (i % 3); for (let j = 0; j < q; j++) { const r = (18 + rnd(i + j * 7) * 34) * (n === 5 ? 0.8 : 1); x.lineTo(a + Math.cos((j / q) * 7) * r, b + Math.sin((j / q) * 7) * r * 0.7) } }
        x.fill()
      }
      x.globalAlpha = 1
      if (n === 1) {
        // wire grid showing through the sand, then the sea
        x.strokeStyle = 'rgba(40,150,170,0.35)'; x.lineWidth = 3
        for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(1024 + i * 66, 1024); x.lineTo(1024 + i * 66, 2048); x.moveTo(1024, 1240 + i * 66); x.lineTo(2048, 1240 + i * 66); x.stroke() }
        x.lineWidth = 210; x.strokeStyle = '#3fa9c9'; x.beginPath(); x.arc(1024, 1024, 11.6 * k, 0, 7); x.stroke(); x.lineWidth = 12; x.strokeStyle = '#eafcff'; x.beginPath(); x.arc(1024, 1024, 10.15 * k, 0, 7); x.stroke()
      }
      if (n === 5) for (const [d, r, q] of [[-100, 6.2, 0.9], [-78, 9.4, 1.2], [-112, 9.4, 0.7], [-70, 6, 0.5]]) { const [a, b] = p(d, r); x.fillStyle = '#524e6c'; x.beginPath(); x.arc(a, b, q * k, 0, 7); x.fill(); x.fillStyle = '#8a86aa'; x.beginPath(); x.arc(a, b + 8, q * k * 0.82, 0, 7); x.fill(); x.fillStyle = '#625e80'; x.beginPath(); x.arc(a, b + 14, q * k * 0.74, 0, 7); x.fill() }
      if (n === 3) { x.strokeStyle = '#ffd766'; x.fillStyle = '#ffd766'; x.lineWidth = 3; let last: [number, number] | null = null; for (let i = 0; i < 9; i++) { const q = p(s.mid - 22 + ((i * 17) % 44), 5 + i * 0.7); if (last) { x.beginPath(); x.moveTo(...last); x.lineTo(...q); x.stroke() } x.beginPath(); x.arc(q[0], q[1], 8, 0, 7); x.fill(); last = q } }
      x.restore()
      x.strokeStyle = 'rgba(255,255,255,0.65)'; x.lineWidth = 5; x.stroke(edge)
    }
    // stepping stones along the paths, a ring round the middle
    x.strokeStyle = '#c9bfa6'; x.lineWidth = 4
    for (let d = 0; d < 360; d += 60) for (let r = 4.2; r < 12.4; r += 0.8) { const [a, b] = p(d, r); x.save(); x.translate(a, b); x.rotate((-d * PI) / 180); x.strokeRect(-24, -20, 48, 40); x.restore() }
    for (const r of [2.1, 3.5]) { x.beginPath(); x.arc(1024, 1024, r * k, 0, 7); x.stroke() }
  })

const house = (x: number, z: number, r: number): G[] => {
  // where the hurt ones are looked after: white walls, red roof
  const t = (a: number, b: number): [number, number] => [x + Math.cos(r) * a + Math.sin(r) * b, z - Math.sin(r) * a + Math.cos(r) * b]
  const pt = (a: number, y: number, b: number): V3 => { const [u, v] = t(a, b); return [u, y, v] }
  return [put(block(2.5, 1.2, 1.9), '#f4f0e6', pt(0, 0.6, 0), 1, [0, r, 0]), put(hull([[1.45, 1.15, 1.15], [1.45, 1.15, -1.15], [1.45, 1.35, 1.15], [1.45, 1.35, -1.15], [0.8, 2, 0.4], [0.8, 2, -0.4]]), '#d6413c', [x, 0, z], 1, [0, r, 0]), put(block(0.7, 0.85, 0.12), '#7fc4e6', pt(0, 0.45, 0.96), 1, [0, r, 0]), ...pair((s) => [put(block(0.5, 0.42, 0.1), '#7fc4e6', pt(s * 0.8, 0.72, 0.95), 1, [0, r, 0])]), put(plate([[0, -0.2], [0.24, 0.05], [0.14, 0.2], [0, 0.11], [-0.14, 0.2], [-0.24, 0.05]], 0.08), '#fff', pt(0, 1.5, 1.08), 1, [-0.35, r, 0])]
}
/** what you keep a partner in, a bit of every kind: two shells, a gold belt, ribs like a capsule's and a star for a clasp */
const orb = (c: string, [x, y, z]: V3, r: number): G[] => [
  put(half, c, [x, y + r * 0.05, z], r), put(half, '#f6efdc', [x, y - r * 0.05, z], r, [PI, 0, 0]), put(prism(r * 1.05, r * 1.05, r * 0.2), '#e0b04a', [x, y, z]),
  put(plate(star(r * 0.42, r * 0.2), r * 0.16, r * 0.04), '#ffe9a8', [x, y, z + r * 1.02]), ...pair((s) => [bone('#ffffff', [x + s * r * 0.5, y + r * 0.2, z + r * 0.8], [x + s * r * 0.28, y + r * 0.9, z + r * 0.32], r * 0.07, r * 0.05)]), put(rock, '#e0b04a', [x, y + r * 1.02, z], r * 0.16),
]
const meadow = (): G[] => {
  const out: G[] = [...house(-7, 6.6, 0.75)]
  // three balls on a table: the first choice you ever made
  out.push(put(block(1.7, 0.12, 0.7), '#8a5a34', [-2.7, 0.56, 4.9], 1, [0, -0.5, 0]), ...pair((s) => [put(box, '#6d4426', [-2.7 + s * 0.6, 0.27, 4.9 + s * 0.33], [0.12, 0.54, 0.4], [0, -0.5, 0])]))
  for (const [i, c] of ['#4fae4a', '#f0713a', '#4fa8e8'].entries()) { const d = (i - 1) * 0.5; const q: V3 = [-2.7 + d * 0.88, 0.76, 4.9 + d * 0.48]; out.push(...orb(c, q, 0.17)) }
  // ledges you can only jump down
  for (let i = 0; i < 4; i++) out.push(put(block(0.85, 0.3, 0.3), '#a8794a', [-9.3 + i * 0.46, 0.15, 2.9 + i * 0.5 + 0.6], 1, [0, 0.83, 0]), put(block(0.87, 0.1, 0.34), '#4fa544', [-9.3 + i * 0.46, 0.32, 3.5 + i * 0.5], 1, [0, 0.83, 0]))
  return out
}
const tall = (): G[] => {
  const out: G[] = []
  // knee-high grass you can walk into
  for (let i = 0; i < 74; i++) {
    const [x, z] = [-4.6 + rnd(i) * 3.2, 6.9 + rnd(i + 200) * 3.3]
    if (Math.hypot(x, z) > 11.4 || x > -0.9) continue
    const c = ['#3f8f3a', '#4fa544', '#357d34'][i % 3]
    out.push(...[-1, 0, 1].map((s) => bone(c, [x + s * 0.05, 0, z], [x + s * 0.2, 0.42 + rnd(i + s) * 0.2, z + (rnd(i + 9) - 0.5) * 0.12], 0.05, 0.004)))
  }
  return out
}
const TRAM: [number, number, number] = [7.4, 5.6, -0.62]
const beach = (): G[] => {
  const out: G[] = []
  // telephone boxes standing in the sea, none of them connected
  for (const [i, d] of [16, 27, 38].entries()) { const [x, z] = at(d, 10.6); out.push(put(block(0.85, 0.12, 0.85), '#8a9aa8', [x, 0.06, z]), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => put(box, '#d8e2e8', [x + a * 0.34, 1.05, z + b * 0.34], [0.09, 1.9, 0.09]))), put(block(0.9, 0.22, 0.9), i === 1 ? '#2f8f6a' : '#d8e2e8', [x, 2.05, z]), put(box, '#2f8f6a', [x, 1.05, z - 0.2], [0.34, 0.5, 0.2]), bone('#1f5f48', [x - 0.13, 1.15, z - 0.05], [x + 0.13, 1.15, z - 0.05], 0.05, 0.05)) }
  // an old tram, parked where there are no rails
  const [tx, tz, r] = TRAM
  const q = (a: number, y: number, b: number): V3 => [tx + Math.cos(r) * a + Math.sin(r) * b, y, tz - Math.sin(r) * a + Math.cos(r) * b]
  out.push(put(block(3, 0.75, 1.15), '#d8a03c', q(0, 0.62, 0), 1, [0, r, 0]), put(block(3.02, 0.24, 1.17), '#2f6a52', q(0, 0.36, 0), 1, [0, r, 0]), put(block(2.9, 0.6, 1.05), '#3a4a58', q(0, 1.22, 0), 1, [0, r, 0]), ...[-1.36, -0.68, 0, 0.68, 1.36].map((a) => put(box, '#d8a03c', q(a, 1.24, 0), [0.12, 0.62, 1.14], [0, r, 0])), put(block(3.1, 0.2, 1.2), '#ece4d0', q(0, 1.62, 0), 1, [0, r, 0]), ...[-0.95, 0.95].flatMap((a) => [-0.45, 0.45].map((b) => put(prism(0.24, 0.24, 0.12), '#2a2630', q(a, 0.22, b), 1, [PI / 2, 0, -r]))), bone('#2a2630', q(-0.3, 1.7, 0), q(0.35, 2.2, 0), 0.03, 0.03))
  // a signpost with an opinion about every direction
  out.push(put(cyl, '#7a5a3a', [2.5, 1, 7.6], [0.07, 2, 0.07]), ...[0, 1, 2, 3].map((i) => put(plate([[-0.42, -0.11], [0.3, -0.11], [0.46, 0], [0.3, 0.11], [-0.42, 0.11]], 0.05), ['#f2e2b0', '#8fd4e8', '#f2b0a0', '#c8e0a0'][i], [2.5, 1.85 - i * 0.3, 7.6], 1, [0, i * 1.9 + 0.4, (i - 1.5) * 0.12])))
  // a cradle with an egg in it, building blocks round about
  out.push(put(block(0.9, 0.28, 0.6), '#f2b0c0', [4.9, 0.3, 4.1]), ...pair((s) => [put(torus(0.34, 0.05, PI), '#e88aa4', [4.9 + s * 0.42, 0.34, 4.1], 1, [PI, PI / 2, 0])]), put(rock, '#f8f4ea', [4.9, 0.62, 4.1], [0.27, 0.34, 0.27]), ...[0, 1, 2].map((i) => put(plate([[-0.09, 0], [0, 0.09], [0.09, 0], [0, -0.09]], 0.03), '#e88a3c', [4.9 + (i - 1) * 0.16, 0.6 + (i % 2) * 0.13, 4.345 - Math.abs(i - 1) * 0.03], 1, [0, (i - 1) * 0.6, 0])), ...(['#d6413c', '#3f8fd0', '#ffc93c'] as const).map((c, i) => put(block(0.28, 0.28, 0.28, 0.04), c, [5.75 + (i % 2) * 0.32, 0.14 + (i === 2 ? 0.28 : 0), 3.75 + (i === 2 ? -0.1 : 0)], 1, [0, i, 0])))
  return out
}
const planet = (): G[] => {
  const out: G[] = [
    // the scout's landing pod, hatch open
    put(prism(0.55, 0.95, 1.3), '#e6ebf0', [-9.8, 1.05, -2.5]), put(prism(0.2, 0.55, 0.55), '#e07a3a', [-9.8, 1.95, -2.5]), put(prism(0.97, 0.9, 0.18), '#3f74b8', [-9.8, 0.62, -2.5]), ...[0.5, 2.6, 4.7].map((a) => bone('#8a94a4', [-9.8 + Math.cos(a) * 0.7, 0.5, -2.5 + Math.sin(a) * 0.7], [-9.8 + Math.cos(a) * 1.25, 0.02, -2.5 + Math.sin(a) * 1.25], 0.07, 0.1)), put(plate([[-0.3, 0], [0.3, 0], [0.26, 0.75], [-0.26, 0.75]], 0.06), '#2a3348', [-9.02, 0.62, -2.2], 1, [-0.1, 1.2, 0]),
    // dish
    put(prism(0.12, 0.3, 1), '#8a94a4', [-8.9, 0.5, 3.4]), put(prism(0.75, 0.2, 0.3), '#e6ebf0', [-8.9, 1.35, 3.4], 1, [0.7, 0.6, 0]), bone('#e07a3a', [-8.9, 1.35, 3.4], [-8.65, 1.85, 3.8], 0.04, 0.06),
    // capsule stand
    put(prism(0.42, 0.55, 0.35), '#3a4258', [-6.3, 0.17, 2.3]), put(prism(0.3, 0.3, 0.1), '#ffc93c', [-6.3, 0.38, 2.3]), ...orb('#3f74b8', [-6.3, 0.72, 2.3], 0.28),
  ]
  for (let i = 0; i < 12; i++) { const [x, z] = at(-68 - rnd(i) * 44, 10.4 + rnd(i + 5) * 1.2); out.push(put(rock, i % 2 ? '#56526e' : '#686484', [x, 0.12, z], [0.4 + rnd(i) * 0.3, 0.3 + rnd(i + 3) * 0.4, 0.36])) }
  return out
}
const CRYSTALS: V3[] = [[-10.4, 1.2, 1.5], [-10.9, 0.8, 0.9], [-10.1, 0.7, 0.6], [-8.3, 0.6, -4.6], [-8.7, 0.9, -5.1]]
const lawn = (): G[] => [
  // a house that is a hat
  put(prism(1.6, 1.7, 0.16, 12), '#4a3a9a', [9.6, 1.12, -2.3]), put(prism(1, 1.1, 1.05), '#f6e4c4', [9.6, 0.52, -2.3]), put(prism(0.62, 1.05, 1), '#5a48b8', [9.6, 1.68, -2.3]), put(prism(0.3, 0.62, 0.75), '#5a48b8', [9.7, 2.5, -2.33], 1, [0, 0, -0.18]), bone('#5a48b8', [9.8, 2.8, -2.36], [10.4, 3.2, -2.5], 0.29, 0.02), put(prism(1.07, 1.08, 0.18), '#ffc93c', [9.6, 1.28, -2.3]), put(plate([[-0.26, 0], [0.26, 0], [0.26, 0.55], [0, 0.78], [-0.26, 0.55]], 0.08), '#7a4a34', [8.72, 0.02, -1.72], 1, [0, -0.99, 0]),
  // cauldron
  put(prism(0.72, 0.5, 0.75), '#2f2a40', [8.2, 0.55, 2.9]), put(prism(0.8, 0.76, 0.14), '#463f60', [8.2, 0.95, 2.9]), ...[0.4, 2.5, 4.6].map((a) => bone('#2f2a40', [8.2 + Math.cos(a) * 0.4, 0.3, 2.9 + Math.sin(a) * 0.4], [8.2 + Math.cos(a) * 0.6, 0, 2.9 + Math.sin(a) * 0.6], 0.07, 0.06)), bone('#a8794a', [8.3, 0.9, 2.8], [8.8, 1.75, 2.5], 0.04, 0.05),
  // brooms in a rack
  put(box, '#8a5a34', [10.7, 0.75, 1], [0.12, 0.1, 1.5]), ...pair((s) => [put(box, '#8a5a34', [10.7, 0.4, 1 + s * 0.7], [0.14, 0.8, 0.12])]), ...[-0.4, 0, 0.4].flatMap((d, i) => [bone('#a8794a', [10.55, 0.1, 1 + d], [10.72, 1.7, 1 + d], 0.03, 0.03), put(prism(0.06, 0.16, 0.42, 6), ['#e8b84a', '#d88a5a', '#c8a03c'][i], [10.54, 0.22, 1 + d])]),
  // lamp posts carrying stars, flower beds
  ...([[6.4, -2.9], [6.9, 3.6]] as [number, number][]).flatMap(([x, z]) => [put(cyl, '#6a5aa8', [x, 0.8, z], [0.06, 1.6, 0.06]), put(prism(0.16, 0.24, 0.2), '#6a5aa8', [x, 0.1, z]), put(torus(0.2, 0.03, PI * 1.4), '#ffc93c', [x + 0.02, 1.75, z], 1, [0, 0, 0.9])]),
  ...Array.from({ length: 26 }, (_, i) => { const [x, z] = at(64 + rnd(i) * 52, 5 + rnd(i + 60) * 6.4); return put(rock, ['#ff9ac0', '#ffe07a', '#ffffff', '#b48aff'][i % 4], [x, 0.09, z], [0.09, 0.08, 0.09]) }),
]
const temple = (): G[] => {
  const [S, D, M] = ['#dcd3ba', '#b8ad90', '#7fa06a']
  const col = (x: number, z: number, h: number): G[] => [put(block(0.7, 0.22, 0.7), D, [x, 0.11, z]), ...Array.from({ length: Math.ceil(h / 0.6) }, (_, i) => put(prism(0.24, 0.26, 0.58), i % 2 ? S : '#cfc5aa', [x, 0.5 + i * 0.6, z])), ...(h > 2 ? [put(block(0.74, 0.22, 0.74), D, [x, h + 0.3, z])] : [])]
  return [
    ...col(-6.1, -9, 2.4), ...col(-3, -10.2, 2.4), put(block(4, 0.36, 0.8), S, [-4.55, 3.0, -9.6], 1, [0, 0.37, 0]), put(solid([[-1.2, 0, 0.3], [1.2, 0, 0.3], [-1.2, 0, -0.3], [1.2, 0, -0.3], [0, 0.6, 0.3], [0, 0.6, -0.3]]), D, [-4.55, 3.16, -9.6], 1, [0, 0.37, 0]),
    ...col(-8.2, -6.7, 1.2), ...col(-1.7, -8.2, 0.6), put(prism(0.25, 0.25, 1.3), S, [-7.3, 0.25, -7.9], 1, [0, 0.8, PI / 2]),
    ...[0, 1, 2].map((i) => put(block(3 - i * 0.5, 0.16, 1.4 - i * 0.35), i % 2 ? D : S, [-4.45, 0.08 + i * 0.16, -9.3 - i * 0.12], 1, [0, 0.37, 0])),
    // the sword nobody has pulled out yet
    put(rock, D, [-3, 0.25, -6.3], [0.75, 0.5, 0.65]), put(rock, M, [-3.3, 0.5, -6.1], [0.3, 0.12, 0.26]), put(plate([[-0.11, 0], [0.11, 0], [0.13, 1.2], [-0.13, 1.2]], 0.05), '#d5dee8', [-3, 0.5, -6.3], 1, [0, 0.3, 0.1]), put(block(0.7, 0.12, 0.16), '#e0b04a', [-3.12, 1.72, -6.3], 1, [0, 0.3, 0.1]), bone('#7a3a3a', [-3.12, 1.75, -6.3], [-3.17, 2.15, -6.3], 0.05, 0.05), put(rock, '#e0b04a', [-3.18, 2.2, -6.3], 0.09),
    // two banners
    ...([[-6.8, -4.9], [-2.1, -9.6]] as [number, number][]).flatMap(([x, z]) => [put(cyl, '#8a7a5a', [x, 1.2, z], [0.05, 2.4, 0.05])]),
  ]
}
const watch = (): G[] => [
  put(prism(1.6, 1.7, 1.1, 12), '#eceaf6', [5.1, 0.55, -9.2]), put(prism(1.68, 1.68, 0.14, 12), '#ffd766', [5.1, 1.14, -9.2]), put(half, '#5a68c0', [5.1, 1.2, -9.2], [1.55, 1.3, 1.55]), put(block(0.5, 1.3, 1.1), '#1c2350', [4.9, 1.95, -8.5], 1, [-0.75, -0.2, 0]), bone('#eceaf6', [5, 1.7, -8.9], [4.7, 2.8, -7.7], 0.26, 0.34), put(prism(0.38, 0.38, 0.12), '#ffd766', [4.7, 2.8, -7.7], 1, [0.83, -0.2, 0]), put(plate([[-0.28, 0], [0.28, 0], [0.28, 0.6], [0, 0.8], [-0.28, 0.6]], 0.08), '#5a68c0', [4.45, 0.02, -7.62], 1, [0, -0.39, 0]),
  // star tiles on posts, for finding your way
  ...([[7.9, -6.4], [2, -7.2], [7, -4.7]] as [number, number][]).flatMap(([x, z], i) => [put(prism(0.2, 0.36, 0.9), '#5a68c0', [x, 0.45, z]), put(plate(star(0.3, 0.14, 4 + i), 0.08), '#ffd766', [x, 1.35, z])]),
]
const base = (): G[] => {
  const out: G[] = [put(prism(12.45, 12.2, 0.5, 36, 0.12), '#d8cfb8', [0, -0.27, 0])]
  // earth and rock under the island
  for (let i = 0; i < 44; i++) { const a = i * 2.4; const r = 11.4 * Math.sqrt(rnd(i)); const h = (12.6 - r) * 0.55 + 1; out.push(put(rock, ['#8a7a68', '#75665a', '#9a8a74'][i % 3], [Math.cos(a) * r, -0.6 - h, Math.sin(a) * r], [2.1, h, 2.1], [0, i, 0])) }
  // the altar
  out.push(put(prism(1.75, 1.9, 0.18, 6), '#ece6d6', [0, 0.09, 0]), put(prism(1.3, 1.45, 0.2, 6), '#cfd8e6', [0, 0.27, 0]), put(prism(0.55, 0.75, 0.34, 6), '#5a68a0', [0, 0.54, 0]))
  for (let i = 0; i < 6; i++) { const [x, z] = at(i * 60 + 30, 1.62); out.push(put(prism(0.1, 0.17, 0.9, 6), '#ece6d6', [x, 0.6, z])) }
  return out
}
const GEMS = ['#8fe05a', '#ffb05a', '#6fc8ff', '#ffe05a', '#c79bff', '#ff8ab0']

/** a yellow tail in the grass; walk up and it is gone */
function Tail({ game }: { game: Game }) {
  const up = useMemo(() => ({ v: 1 }), [])
  return (
    <Spin f={(g, t) => {
      const far = Math.hypot(game.x + 3.1, game.z - 8.3) > 2.6
      up.v += ((far ? 1 : 0) - up.v) * (far ? 0.02 : 0.3)
      g.position.set(-3.1, -0.95 + up.v * 1.05, 8.3)
      g.rotation.set(0, 0.3, Math.sin(t * 5) * 0.12 * (Math.sin(t * 0.9) > 0 ? 1 : 0.15))
    }}>
      <Solid rough={0.5} build={() => [put(plate([[-0.05, 0], [0.05, 0], [0.12, 0.26], [0.0, 0.3], [0.2, 0.62], [0.06, 0.64], [0.42, 1.02], [0.2, 1.12], [-0.12, 0.72], [0.02, 0.68], [-0.16, 0.34], [-0.04, 0.3]], 0.06), '#ffd23d'), put(plate([[-0.05, 0], [0.05, 0], [0.09, 0.16], [-0.05, 0.16]], 0.064), '#8a5428')]} />
    </Spin>
  )
}

const BANNERS = [{ at: [-6.76, 1.75, -4.9] as V3, w: 0.95, h: 1, color: '#c22f3a' }, { at: [-2.06, 1.75, -9.6] as V3, w: 0.95, h: 1, color: '#2f5fb8' }]
/** the emblems on the six stones: sun, two halves, card, flame, fist, cross of two */
const SIGNS: (() => G[])[] = [
  () => [put(plate(star(0.17, 0.09, 8), 0.03), '#fff')],
  () => [put(plate([[-0.16, -0.14], [0.13, 0.16], [-0.16, 0.16]], 0.03), '#fff'), put(plate([[-0.12, -0.17], [0.16, -0.17], [0.16, 0.12]], 0.03), '#fff')],
  () => [put(box, '#fff', [0, 0, 0], [0.24, 0.32, 0.03], [0, 0, 0.2])],
  () => [put(plate([[-0.13, -0.16], [0.13, -0.16], [0.15, 0.02], [0.06, -0.02], [0.02, 0.2], [-0.06, 0.02], [-0.15, 0.08]], 0.03), '#fff')],
  () => [...[-1.5, -0.5, 0.5, 1.5].map((i) => put(box, '#fff', [i * 0.075, 0.05, 0], [0.06, 0.16, 0.03])), put(box, '#fff', [-0.02, -0.09, 0], [0.26, 0.09, 0.03])],
  () => [put(box, '#fff', [0, 0, 0], [0.08, 0.36, 0.03], [0, 0, 0.7]), put(box, '#fff', [0, 0, 0], [0.08, 0.36, 0.03], [0, 0, -0.7])],
]
const HUE: V3[] = [[2.7, 1.3, 0.4], [0.6, 1.5, 2.8], [2.6, 0.6, 0.6], [2.8, 0.9, 0.2], [2.7, 1.9, 0.4], [1.8, 0.8, 2.8]]
const turnIn = (x: number, z: number) => Math.atan2(-x, -z)
const stones = (): G[] => [
  ...TABLETS.flatMap(([x, z], i) => { const a = turnIn(x, z); return [put(box, ['#5d6b86', '#66758f'][i % 2], [x, 0.62, z], [0.5, 1.24 + (i % 3) * 0.12, 0.16], [0, a, 0]), put(box, '#48546c', [x, 0.06, z], [0.62, 0.14, 0.34], [0, a, 0])] }),
  ...SPIRITS.flatMap(({ x, z }) => [put(cyl, '#48546c', [x, 0.1, z], [0.46, 0.2, 0.46]), put(cyl, '#8a97b4', [x, 0.22, z], [0.36, 0.06, 0.36])]),
]
function Spirits({ form }: { form: FormId | null }) {
  return (
    <>
      <Solid rough={0.7} build={stones} />
      {TABLETS.map(([x, z], i) => <group key={i} position={[x - Math.sin((42 + i * 3.1) * PI / 180) * 0.1, 0.85, z - Math.cos((42 + i * 3.1) * PI / 180) * 0.1]} rotation={[0, turnIn(x, z), 0]}><Lit color={HUE[i]} build={SIGNS[i]} /></group>)}
      {SPIRITS.map((p, i) => (
        <group key={p.form} visible={form !== p.form}>
          <group position={[p.x, 0.62, p.z]} scale={0.72}>
            <Hero id={p.form} pose={(g, t) => { g.position.y = Math.sin(t * 1.5 + i * 2) * 0.06; g.rotation.y = Math.atan2(p.sx - p.x, p.sz - p.z) + Math.sin(t * 0.6 + i) * 0.3; g.scale.setScalar(PERSON); return { pace: 0 } }} />
          </group>
          <Spin f={(g, t) => { g.position.set(p.x, 0.32, p.z); g.rotation.y = t * (i ? -0.8 : 0.8) }}>
            <Lit color={FORMS[p.form].color} build={() => [put(torus(0.4, 0.014, PI * 1.5), '#fff', [0, 0, 0], 1, flat), put(torus(0.31, 0.01, PI * 1.2), '#fff', [0, 0.06, 0], 1, [PI / 2, 0, 1])]} />
          </Spin>
        </group>
      ))}
    </>
  )
}
export default function Partners({ game, pals, form }: { game: Game; pals: PetId[]; form: FormId | null }) {
  const map = useMemo(ground, [])
  const haze = useRef<THREE.MeshBasicMaterial>(null)
  return (
    <>
      <Sky r={60} />
      <mesh rotation={flat} position={[0, 0.006, 0]} receiveShadow>
        <circleGeometry args={[12.4, 48]} />
        <meshStandardMaterial map={map} roughness={0.85} />
      </mesh>
      <Solid rough={0.85} build={base} />
      <Solid rough={0.7} build={meadow} />
      <Open rough={0.8} build={tall} sway={(_, y) => y * 0.22} />
      <Flags list={BANNERS} />
      <Solid rough={0.7} build={beach} />
      <Solid rough={0.6} metal={0.15} build={planet} />
      <Solid rough={0.7} build={lawn} />
      <Solid rough={0.85} build={temple} />
      <Solid rough={0.6} metal={0.1} build={watch} />
      {/* clouds under and around, small islands far off */}
      <Spin f={(g, t) => { g.rotation.y = t * 0.006; dim(haze.current, [0.9, 0.96, 1], 0.12) }}>
        <mesh geometry={useMemo(() => cloud(), [])}>
          <meshBasicMaterial ref={haze} color="#f4fbff" transparent opacity={0.92} />
        </mesh>
      </Spin>
      <Lit color={[0.5, 1.7, 2.9]} build={() => CRYSTALS.map(([x, h, z], i) => put(solid([[-0.2, 0, -0.16], [0.2, 0, -0.16], [0, 0, 0.22], [0.16, h * 0.75, 0.06], [-0.16, h * 0.7, 0], [0.02, h, -0.04]]), '#fff', [x, 0, z], 1, [0, i, (i % 3 - 1) * 0.22]))} />
      <Lit color={[0.7, 2.4, 1.1]} build={() => [put(prism(0.66, 0.66, 0.04), '#fff', [8.2, 0.99, 2.9])]} />
      <Lit color={[2.6, 1.9, 0.6]} build={() => [put(plate(star(0.15, 0.075), 0.05), '#fff', [6.42, 1.72, -2.9]), put(plate(star(0.15, 0.075), 0.05), '#fff', [6.92, 1.72, 3.6]), put(prism(0.16, 0.16, 0.05), '#fff', [-9.45, 1.35, -1.86], 1, [PI / 2, 0, 0.5])]} />
      {/* bits of data adrift over the beach */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Spin key={i} f={(g, t) => { const [x, z] = at(12 + i * 10, 7 + (i % 3) * 1.4); g.position.set(x, 1.7 + (i % 2) * 0.8 + Math.sin(t * 0.8 + i) * 0.2, z); g.rotation.set(t * 0.4 + i, t * 0.6, 0) }}>
          <mesh>
            <boxGeometry args={[0.3, 0.3, 0.3]} />
            <meshBasicMaterial color={[0.3, 1.8, 1.6]} wireframe toneMapped={false} />
          </mesh>
        </Spin>
      ))}
      {/* rings turning over the observatory */}
      <Spin f={(g, t) => { g.position.set(5.1, 3.5, -9.2); g.rotation.set(0.5, t * 0.3, 0.3) }}>
        <Lit color={[2.2, 1.7, 0.7]} build={() => [put(torus(1.3, 0.02), '#fff', [0, 0, 0], 1, flat), put(torus(0.95, 0.018), '#fff', [0, 0, 0], 1, [0.5, 0.4, 0]), put(ball, '#fff', [1.3, 0, 0], 0.09), put(ball, '#fff', [0, 0, 0], 0.2)]} />
      </Spin>
      {GEMS.map((c, i) => { const [x, z] = at(i * 60 + 30, 1.62); const q = new THREE.Color(c); return (
        <Spin key={c} f={(g, t) => { g.position.set(x, 1.28 + Math.sin(t * 1.6 + i) * 0.05, z); g.rotation.y = t + i }}>
          <Lit color={[q.r * 2.2, q.g * 2.2, q.b * 2.2]} build={() => [put(hull([[0, 0.16, 0], [0.09, 0, 0], [0, -0.16, 0], [0, 0, 0.09], [0, 0, -0.09]]), '#fff')]} />
        </Spin>
      ) })}
      {/* two strands winding round each other */}
      <Spin f={(g, t) => { g.position.y = 0.8; g.rotation.y = t * 0.7 }}>
        <Lit color={[1.1, 1.9, 2.8]} build={() => [0, 1].flatMap((s) => Array.from({ length: 18 }, (_, i) => { const p = (k: number): V3 => [Math.cos(k * 0.5 + s * PI) * 0.4, k * 0.1, Math.sin(k * 0.5 + s * PI) * 0.4]; return bone('#fff', p(i), p(i + 1), 0.025, 0.025) }))} />
      </Spin>
      <Tail game={game} />
      <Spirits form={form} />
      {HOMES.map(({ id, x, z }, i) => (
        <Pet key={id} id={id} pose={(g, t) => { g.visible = !pals.includes(id); g.position.set(x, Math.abs(Math.sin(t * 2.2 + i)) * 0.07, z); g.rotation.y = Math.sin(t * 0.7 + i) * 0.4 }} />
      ))}
      <Gate at={[0, 0, 9.6]} color="#5fd8a8" size={0.8} />
    </>
  )
}
function cloud() {
  const list: G[] = []
  for (let i = 0; i < 60; i++) { const a = i * 2.4; const r = 17 + rnd(i) * 26; const s = 1.6 + rnd(i + 7) * 3; list.push(put(rock, '#fff', [Math.cos(a) * r, -5.5 - rnd(i + 4) * 5, Math.sin(a) * r], [s * 1.7, s * 0.55, s])) }
  const pos = list.flatMap((g) => Array.from(g.getAttribute('position').array))
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
}
