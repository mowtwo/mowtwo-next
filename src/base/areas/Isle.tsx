import { PERSON } from '../person'
import { useFrame } from '@react-three/fiber'
import { b as bodyPart, person } from './person'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Hero } from '../Hero'
import { Pet } from '../Pet'
import type { Game, PetId } from '../game'
import IslandLife from './Life'
import Beach from './Beach'
import { air } from '../air'
import { ball, box, cone, cyl, flat, type G, Gate, half, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'
import { Bow, dim, Falling, Fireflies, Flags, Lamp, Mist, Open, outdoors, Sky } from './sky'
import { pedlar } from '../Held'
import { prism, rock } from '../shape'

/** One island for the three kingdoms and manors: castle, farm and burrow, cottage and wishing pond. */
const PI = Math.PI
const boulder = new THREE.DodecahedronGeometry(1)

const ground = () =>
  painted(1024, 1024, (x) => {
    // 1024 px = 24 m, north up
    const p = (a: number, b: number): [number, number] => [512 + a * 42.6, 512 + b * 42.6]
    const disc = (a: number, b: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.arc(...p(a, b), r * 42.6, 0, 7); x.fill() }
    disc(0, 0, 12, '#f0dca0')
    disc(0, 0, 11, '#e6cf8c')
    disc(0, 0, 10.6, '#86c44a')
    for (let i = 0; i < 260; i++) { const a = i * 2.4; const r = Math.sqrt(i / 260) * 10.2; disc(Math.cos(a) * r, Math.sin(a) * r, 0.25 + (i % 5) * 0.12, i % 2 ? 'rgba(120,186,62,0.55)' : 'rgba(150,212,92,0.5)') }
    x.strokeStyle = '#ecd9a4'
    x.lineCap = 'round'
    x.lineWidth = 62
    for (const l of [[[0, 9], [0, 0]], [[0, 0.5], [-3, 2.4], [-5.6, 2.8]], [[0, 0.5], [-3, -1.6], [-5.4, -3.2]], [[0, 0.5], [3, 1.8], [5, 2.6]], [[0, 0.5], [4, -1], [7.4, 0.3]], [[1, 5], [3.8, 5.8]]] as [number, number][][]) { x.beginPath(); l.forEach((q, i) => (i ? x.lineTo(...p(...q)) : x.moveTo(...p(...q)))); x.stroke() }
    // the plaza: fitted stone round a ringed star
    disc(0, 0.2, 3.4, '#b9a985')
    disc(0, 0.2, 3.25, '#e3d4b0')
    x.strokeStyle = 'rgba(140,118,80,0.55)'
    x.lineWidth = 3
    for (const r of [1.5, 2.1, 2.7]) { x.beginPath(); x.arc(...p(0, 0.2), r * 42.6, 0, 7); x.stroke(); for (let i = 0; i < 18; i++) { const a = (i + r) * 0.349; x.beginPath(); x.moveTo(...p(Math.cos(a) * r, 0.2 + Math.sin(a) * r)); x.lineTo(...p(Math.cos(a) * (r + 0.6), 0.2 + Math.sin(a) * (r + 0.6))); x.stroke() } }
    disc(0, 0.2, 1.42, '#4b6fc4')
    disc(0, 0.2, 1.24, '#f3e3b4')
    x.fillStyle = '#f0a53a'
    x.beginPath()
    for (let i = 0; i < 16; i++) { const a = (i * PI) / 8 - PI / 2; const r = i % 2 ? 0.5 : 1.2; x.lineTo(...p(Math.cos(a) * r, 0.2 + Math.sin(a) * r)) }
    x.fill()
    disc(0, 0.2, 0.36, '#4b6fc4')
    // carpet up to the gate
    x.fillStyle = '#f3c65a'
    x.fillRect(...p(-0.98, -6.4), 1.96 * 42.6, 3.7 * 42.6)
    x.fillStyle = '#c93434'
    x.fillRect(...p(-0.84, -6.4), 1.68 * 42.6, 3.7 * 42.6)
  })

const tower = (x: number, z: number, r: number, h: number, roof = '#ef8a34'): G[] => [
  put(cyl, '#f0dfb6', [x, h / 2, z], [r, h, r]), put(cyl, '#d8c08c', [x, h, z], [r * 1.18, 0.22, r * 1.18]), ...Array.from({ length: 8 }, (_, i) => put(box, '#f0dfb6', [x + Math.cos(i * 0.785) * r * 1.08, h + 0.2, z + Math.sin(i * 0.785) * r * 1.08], [0.18, 0.2, 0.18], [0, -i * 0.785, 0])),
  put(cone, roof, [x, h + 0.1 + r * 1.35, z], [r * 1.12, r * 2.7, r * 1.12]), put(cyl, '#8a5a35', [x, h + r * 2.85, z], [0.025, 0.7, 0.025]),
  put(box, '#5a4a6a', [x, h * 0.7, z + r], [0.2, 0.42, 0.08]), put(half, '#5a4a6a', [x, h * 0.7 + 0.2, z + r], [0.1, 0.12, 0.04]),
]
const tree = (x: number, z: number, s: number, c = '#4f9f3e'): G[] => [put(cyl, '#8a5a35', [x, 0.4 * s, z], [0.12 * s, 0.8 * s, 0.12 * s]), put(rock, c, [x, 1.15 * s, z], [0.62 * s, 0.6 * s, 0.6 * s]), put(rock, '#69b84c', [x - 0.2 * s, 1.5 * s, z + 0.1 * s], [0.4 * s, 0.38 * s, 0.4 * s])]
const pine = (x: number, z: number, s: number): G[] => [put(cyl, '#7a4e2c', [x, 0.2 * s, z], [0.1 * s, 0.4 * s, 0.1 * s]), ...[0, 1, 2].map((i) => put(cone, ['#2f7f4a', '#3a9056', '#48a162'][i], [x, (0.75 + i * 0.42) * s, z], [(0.6 - i * 0.14) * s, 0.75 * s, (0.6 - i * 0.14) * s]))]

/** behind the castle: a few steps that have no business being there */
const way = (): G[] => [...[0, 1, 2, 3, 4].map((k) => put(box, k % 2 ? '#a8a294' : '#b8b2a2', [3.5 + k * 0.42, 0.07 + k * 0.16, -9.75], [0.44, 0.16 + k * 0.32, 1.1])), ...[0, 1, 2, 3].map((k) => put(box, k % 2 ? '#f08a3a' : '#e8532a', [3.5 + k * 0.42, 0.16 + k * 0.32, -9.75], [0.36, 0.02, 0.5 - Math.abs(k - 1.5) * 0.12])), put(box, '#8a8676', [3.1, 0.3, -9.1], [0.26, 0.6, 0.16], [0, 0.3, 0.12])]
const castle = (): G[] => [
  put(box, '#ead7aa', [0, 1.3, -7.8], [6.4, 2.6, 1.8]), put(box, '#d8c08c', [0, 2.65, -7.8], [6.6, 0.2, 2]), ...Array.from({ length: 11 }, (_, i) => put(box, '#f0dfb6', [-3 + i * 0.6, 2.88, -6.95], [0.32, 0.32, 0.22])),
  put(box, '#f0dfb6', [0, 2.6, -8.2], [2.6, 3.8, 1.5]), put(new THREE.ConeGeometry(1, 1, 4, 1), '#ef8a34', [0, 5.3, -8.2], [2.2, 1.7, 1.5], [0, PI / 4, 0]),
  ...tower(-3.3, -7.3, 0.72, 3.4), ...tower(3.3, -7.3, 0.72, 3.4), ...tower(-1.55, -8.5, 0.5, 5), ...tower(1.55, -8.5, 0.5, 5),
  // gate
  put(box, '#c9ad74', [0, 1, -6.86], [2.1, 2, 0.2]), put(cyl, '#c9ad74', [0, 2, -6.86], [1.05, 0.2, 1.05], [PI / 2, 0, 0]), put(box, '#7a4326', [0, 0.95, -6.74], [1.5, 1.9, 0.1]), put(cyl, '#7a4326', [0, 1.9, -6.74], [0.75, 0.1, 0.75], [PI / 2, 0, 0]), put(box, '#4e2a16', [0, 1.3, -6.68], [0.04, 2.6, 0.02]),
  ...[-1, 1].flatMap((s) => [put(torus(0.1, 0.025), '#f3c65a', [s * 0.24, 1.1, -6.66]), ...[0, 1, 2, 3].map((i) => put(box, i % 2 ? '#d8c08c' : '#e6d3a4', [s * (1.55 + i * 0.36), 0.12 + i * 0.12, -6.4], [0.36, 0.24 + i * 0.24, 0.8])), put(cyl, '#8a5a35', [s * 2.05, 2.42, -6.84], [0.03, 0.62, 0.03], [0, 0, PI / 2])]),
]
/** a disc turned to face `yaw` */
const facing = (yaw: number): V3 => {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, yaw, 0, 'YXZ')))
  return [e.x, e.y, e.z]
}
const farm = (): G[] => {
  const [x, z] = [-7, -3.8]
  const [hx, hz] = [-7.4, 1.4]
  const out: G[] = [
    // mill
    put(prism(0.72, 1.12, 2.9), '#f6ead0', [x, 1.45, z]), put(cyl, '#b9a07a', [x, 0.2, z], [1.2, 0.4, 1.2]), put(cone, '#d8553c', [x, 3.5, z], [0.95, 1.25, 0.95]), put(box, '#7a4326', [x + 0.5, 0.75, z + 0.92], [0.6, 1.1, 0.12], [0, 0.45, 0]), put(cyl, '#6b4327', [x, 2.6, z + 0.95], [0.1, 0.7, 0.1], [PI / 2, 0, 0]),
    // the burrow: a green hill with a round door
    put(half, '#6fb23f', [hx, -0.05, hz], [1.75, 1.45, 1.6]), put(cyl, '#c98a4a', [hx + 0.95, 0.62, hz + 1.05], [0.7, 0.3, 0.7], facing(0.72)), put(cyl, '#d8453c', [hx + 1.04, 0.62, hz + 1.15], [0.55, 0.22, 0.55], facing(0.72)), put(ball, '#ffd23d', [hx + 1.4, 0.6, hz + 1.1], 0.06), put(cyl, '#a86a4a', [hx - 0.4, 1.7, hz - 0.2], [0.17, 0.8, 0.17]), put(cyl, '#8a5236', [hx - 0.4, 2.1, hz - 0.2], [0.22, 0.12, 0.22]),
    // patch
    put(box, '#7a4e2c', [-4.6, 0.06, 5.4], [3, 0.14, 1.8]),
  ]
  for (let i = 0; i <= 6; i++) for (const b of [4.35, 6.45]) if (!(b > 6 && i === 3)) out.push(put(box, '#f3e3c0', [-6.25 + i * 0.55, 0.28, b], [0.1, 0.56, 0.06]))
  return out
}
const east = (): G[] => [
  // the big tree
  put(prism(0.42, 0.75, 2.4), '#8a5a35', [6.4, 1.2, -4.3]), ...[0, 1.3, 2.6, 3.9, 5.2].map((a) => put(cone, '#7a4e2c', [6.4 + Math.cos(a) * 0.75, 0.14, -4.3 + Math.sin(a) * 0.75], [0.24, 0.9, 0.24], [Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3])),
  put(ball, '#3a2720', [6.4, 1.2, -3.76], [0.2, 0.28, 0.06]),
  // the cottage with bear ears
  put(cyl, '#fff1d8', [8.3, 0.65, -1.1], [0.92, 1.3, 0.92]), put(half, '#c98a5a', [8.3, 1.25, -1.1], [1.15, 1, 1.15]), ...[-1, 1].flatMap((s) => [put(ball, '#c98a5a', [8.3 + s * 0.72, 2.15, -1.1], [0.36, 0.36, 0.2]), put(ball, '#ffc9a8', [8.3 + s * 0.72, 2.14, -0.96], [0.21, 0.21, 0.1]), put(ball, '#8fd4f0', [8.3 + s * 0.55, 0.85, -0.38], [0.16, 0.18, 0.06])]), put(box, '#8a4f2c', [8.3, 0.5, -0.2], [0.46, 0.95, 0.08]), put(ball, '#fff1d8', [8.3, 1.5, -0.12], [0.3, 0.2, 0.16]), put(ball, '#4a2c1c', [8.3, 1.56, 0.03], [0.09, 0.06, 0.05]), ...[-1, 1].map((s) => put(ball, '#2a1c1a', [8.3 + s * 0.34, 1.76, -0.14], [0.06, 0.08, 0.05])),
  // pond rim
  ...Array.from({ length: 16 }, (_, i) => put(rock, i % 2 ? '#c9bfa8' : '#b0a68e', [7 + Math.cos(i * 0.393) * 1.72, 0.08, 2.6 + Math.sin(i * 0.393) * 1.72], [0.32, 0.2, 0.26], [0, i, 0])), put(cyl, '#5cae48', [6.4, 0.14, 3.2], [0.3, 0.02, 0.3]), put(cyl, '#5cae48', [7.7, 0.14, 2], [0.24, 0.02, 0.24]), put(ball, '#ff9ac0', [7.7, 0.22, 2], [0.12, 0.09, 0.12]),
  // three stands for three partners
  ...[[2.4, 5.9], [3.8, 5.6], [5.2, 5.9]].flatMap(([a, b], i) => [put(cyl, '#e6d3a4', [a, 0.1, b], [0.52, 0.2, 0.52]), put(cyl, ['#5cae48', '#ef6a34', '#3f9be0'][i], [a, 0.21, b], [0.42, 0.03, 0.42])]),
]
const crown = (): G[] => [
  ...[[0, 3.5, 0, 1.55], [-1.15, 3, 0.3, 1.05], [1.15, 3.05, 0.2, 1.1], [0.1, 3, 1, 1.05], [0.1, 4.4, -0.2, 1.05]].map(([a, b, c, r], i) => put(rock, i % 2 ? '#5cae48' : '#4a9a3c', [6.4 + a, b, -4.3 + c], r)), ...[[-1, 2.4, 1], [0.6, 2.3, 1.7], [1.6, 2.6, 0.9], [-0.3, 3.4, 1.4]].map(([a, b, c]) => put(ball, '#e5383b', [6.4 + a, b, -4.3 + c], 0.13)),
]
const greens = (): G[] => [
  ...tree(-4.4, -7.4, 1.2), ...tree(4.9, -7.4, 1.1, '#5aa848'), ...pine(-5.6, -6.4, 1.25), ...pine(-9.2, -2.2, 1.1), ...pine(8.4, -3.6, 1), ...tree(-9.1, 3.8, 1), ...tree(9.2, 4.2, 1, '#5aa848'), ...pine(7.4, 6.4, 1), ...tree(-7.6, 6.4, 0.95), ...pine(5.6, 8, 0.9),
  // toadstools
  ...[[-2.6, -4.6, 1], [-3.1, -4.3, 0.7], [4, -2.6, 0.8], [-2.4, 7.4, 1], [2.6, 8, 0.8]].flatMap(([a, b, s]) => [put(cyl, '#fff1d8', [a, 0.14 * s, b], [0.09 * s, 0.28 * s, 0.09 * s]), put(half, '#e5383b', [a, 0.26 * s, b], [0.27 * s, 0.22 * s, 0.27 * s]), put(ball, '#fff', [a, 0.46 * s, b + 0.05 * s], 0.05 * s), put(ball, '#fff', [a + 0.14 * s, 0.38 * s, b + 0.12 * s], 0.04 * s)]),
  // flowers
  ...Array.from({ length: 60 }, (_, i) => { const a = i * 2.4 + 0.6; const r = 4 + ((i * 37) % 60) / 10; return put(ball, ['#ffffff', '#ffd23d', '#ff9ac0', '#b48aff'][i % 4], [Math.cos(a) * r, 0.1, Math.sin(a) * r], [0.07, 0.05, 0.07]) }),
]
const vane = (): G[] => [
  // signpost by the landing
  put(cyl, '#8a5a35', [1.9, 0.75, 7.6], [0.06, 1.5, 0.06]), ...[0, 1, 2].map((i) => put(box, ['#e6b566', '#d99c4a', '#e6b566'][i], [1.9 + (i % 2 ? -0.18 : 0.18), 1.35 - i * 0.3, 7.64], [0.8, 0.2, 0.06], [0, 0, i % 2 ? 0.06 : -0.06])),
  // the post of the weather vane
  put(cyl, '#4b4566', [-1.9, 0.1, 5.3], [0.2, 0.2, 0.2]), put(cyl, '#4b4566', [-1.9, 0.95, 5.3], [0.045, 1.7, 0.045]), ...[0, 1].map((k) => put(box, '#4b4566', [-1.9, 1.5, 5.3], [0.7, 0.035, 0.035], [0, k * PI / 2, 0])),
]
const shore = (): G[] => [
  ...Array.from({ length: 46 }, (_, i) => { const a = i * 0.1366 + 0.05; const r = 11.7 + (i % 3) * 0.22; const s = 0.28 + ((i * 7) % 5) * 0.1; return { a, g: put(boulder, ['#c9b98e', '#a99c80', '#d8c89c'][i % 3], [Math.cos(a) * r, -0.18, Math.sin(a) * r], [s * 1.3, s, s], [i, i * 2, 0]) } }).filter((b) => Math.abs(b.a - 0.17) > 0.13).map((b) => b.g),
]
const trim = (): G[] => {
  const out: G[] = []
  // castle: ashlar blocks standing proud, corner stones, ribs on the roofs, slit frames
  for (let i = 0; i < 26; i++) { const x = -2.9 + ((i * 1.37) % 5.8); if (Math.abs(x) < 1.35) continue; out.push(put(box, i % 2 ? '#dcc791' : '#f6e9c6', [x, 0.35 + ((i * 0.53) % 2), -6.9], [0.46, 0.2, 0.06])) }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) out.push(put(box, '#fbf0d2', [s * 2.52, 0.3 + i * 0.46, -6.86], [i % 2 ? 0.26 : 0.36, 0.3, 0.12]))
  for (const [x, z, r, h] of [[-3.3, -7.3, 0.72, 3.4], [3.3, -7.3, 0.72, 3.4], [-1.55, -8.5, 0.5, 5], [1.55, -8.5, 0.5, 5]]) {
    out.push(put(cyl, '#d8c08c', [x, 0.2, z], [r * 1.15, 0.4, r * 1.15]), put(cyl, '#7a4fd0', [x, h * 0.86, z], [r * 1.05, 0.12, r * 1.05]), put(cyl, '#c9622a', [x, h + 0.16, z], [r * 1.24, 0.1, r * 1.24]))
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * PI) / 4; out.push(put(box, '#ffb060', [x + Math.sin(a) * r * 0.56, h + 0.1 + r * 1.35, z + Math.cos(a) * r * 0.56], [0.05, r * 2.85, 0.05], [Math.cos(a) * -0.392, 0, Math.sin(a) * 0.392])) }
  }
  for (let i = 0; i < 4; i++) out.push(put(box, '#b5793c', [-0.56 + i * 0.373, 1.1, -6.67], [0.05, 2, 0.05]))
  for (const y of [0.5, 1.6]) out.push(put(box, '#4b5560', [0, y, -6.65], [1.5, 0.12, 0.05]))
  // mill: bands and a stone foot; burrow: timber frame and steps; cottage: posts
  out.push(put(cyl, '#8a5a35', [-7, 1.15, -3.8], [1.02, 0.1, 1.02]), put(cyl, '#8a5a35', [-7, 2.85, -3.8], [0.8, 0.12, 0.8]))
  for (let i = 0; i < 9; i++) out.push(put(boulder, i % 2 ? '#a99c80' : '#c9bda0', [-7 + Math.cos(i * 0.7) * 1.2, 0.16, -3.8 + Math.sin(i * 0.7) * 1.2], [0.24, 0.2, 0.24], [i, i, 0]))
  for (const s of [-1, 1]) out.push(put(box, '#7a4e2c', [-6.36 + s * 0.55, 0.55, 2.52 - s * 0.48], [0.13, 1.1, 0.13], [0, 0.72, 0]))
  out.push(put(box, '#7a4e2c', [-6.36, 1.36, 2.52], [1.6, 0.14, 0.2], [0, 0.72, 0]), ...[0, 1, 2].map((i) => put(box, '#c9bda0', [-6.1 + i * 0.34, 0.03, 2.75 + i * 0.05], [0.3, 0.08, 0.6], [0, 0.72, 0])))
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * PI) / 4; out.push(put(box, '#a8703f', [8.3 + Math.sin(a) * 0.93, 0.65, -1.1 + Math.cos(a) * 0.93], [0.1, 1.3, 0.1], [0, a, 0])) }
  // plaza kerb and four lamp posts
  for (let i = 0; i < 28; i++) { const a = (i * PI * 2) / 28; out.push(put(box, i % 2 ? '#cbb98f' : '#b9a67c', [Math.sin(a) * 3.42, 0.04, 0.2 + Math.cos(a) * 3.42], [0.7, 0.12, 0.2], [0, a, 0])) }
  for (const [x, z] of LAMPS) out.push(put(cyl, '#4b4566', [x, 0.12, z], [0.18, 0.24, 0.18]), put(cyl, '#4b4566', [x, 0.8, z], [0.05, 1.3, 0.05]), put(box, '#4b4566', [x, 1.5, z], [0.3, 0.06, 0.3]), put(cone, '#4b4566', [x, 1.98, z], [0.25, 0.24, 0.25]))
  return out
}
const FLAGS = [
  ...[[-3.3, -7.3, 0.72, 3.4], [3.3, -7.3, 0.72, 3.4], [-1.55, -8.5, 0.5, 5], [1.55, -8.5, 0.5, 5]].map(([x, z, r, h]) => ({ at: [x + 0.02, h + r * 2.85 + 0.2, z] as V3, w: 0.85, h: 0.34, color: '#7a4fd0' })),
  ...[-1, 1].map((q) => ({ at: [q * 2.05, 2.4, -6.78] as V3, w: 0.52, h: 1.35, color: '#7a4fd0', hang: true })),
]
const LAMPS = [[-2.6, 3.1], [2.6, 3.1], [-2.6, -2.7], [2.6, -2.7]]
/** what stands out at sea: snow, fire and cloud forest */
const horizon = (): G[] => [
  put(cone, '#9fc4e0', [-19, 4, -25], [9, 9, 7]), put(cone, '#ffffff', [-19, 6.8, -25], [3.5, 3.5, 2.8]), put(cone, '#8ab4d6', [-27, 2.6, -22], [7, 6.4, 6]), put(cone, '#ffffff', [-27, 4.7, -22], [2.5, 2.3, 2.2]),
  put(prism(1.7, 7, 8), '#b8573a', [20, 3.2, -25]), put(cyl, '#7a2f22', [20, 7.2, -25], [1.7, 0.1, 1.7]), put(rock, '#4a9a5c', [27, 0, -18], [6, 2.4, 4]), put(rock, '#55a868', [-31, 0, -9], [5, 2, 4]),
]

function Water() {
  const sea = useRef<THREE.MeshBasicMaterial>(null)
  const map = useMemo(() => {
    const t = painted(256, 256, (x) => {
      x.fillStyle = '#3fb4dc'
      x.fillRect(0, 0, 256, 256)
      x.strokeStyle = 'rgba(255,255,255,0.5)'
      x.lineWidth = 3
      for (let i = 0; i < 14; i++) { const [a, b] = [(i * 83) % 230, (i * 47) % 246 + 5]; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 13, b - 7, a + 26, b); x.stroke() }
    })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(24, 24)
    return t
  }, [])
  return (
    <Spin f={(g, t) => { g.position.y = -0.32 + Math.sin(t * (0.8 + air.wind * 0.6)) * (0.03 + air.wind * 0.04); map.offset.set(air.blown * 0.02, Math.sin(t * 0.3) * 0.04); dim(sea.current, [0.74, 0.91, 1]) }}>
      <mesh rotation={flat}>
        <circleGeometry args={[70, 48]} />
        <meshBasicMaterial ref={sea} map={map} color="#dff4ff" />
      </mesh>
    </Spin>
  )
}
const PETS: [PetId, V3][] = [['leaf', [2.4, 0.22, 5.9]], ['ember', [3.8, 0.22, 5.6]], ['drop', [5.2, 0.22, 5.9]]]

const BOW: V3 = [6, -4, -44]
const FLIES: V3[] = [[-8.2, 0, 4.4], [6.8, 0.3, 2.6], [5, 0, -5.8], [-4, 0, -5.4], [3, 0, 7.6]]
function Glow({ at, power, reach }: { at: V3; power: number; reach: number }) {
  const l = useRef<THREE.PointLight>(null)
  useFrame(() => void (l.current && (l.current.intensity = power * air.night)))
  return <pointLight ref={l} position={at} color="#ffb45c" distance={reach} intensity={0} />
}

/** three red ones, down and away */
function Fruit({ game }: { game: Game }) {
  return (
    <Spin f={(g) => {
      const u = air.t - game.shaken
      g.visible = u < 2.4
      g.children[0].children.forEach((c, i) => {
        const fall = Math.max(0, 2.5 - (u - i * 0.12) ** 2 * 5)
        c.position.set(5.5 + i * 0.75, 0.13 + (u < i * 0.12 ? 2.5 : fall) + (fall ? 0 : Math.abs(Math.sin(u * 7 + i)) * 0.18 * Math.max(0, 1.6 - u)), -2.75 + (i % 2) * 0.3)
        c.scale.setScalar(Math.min(1, Math.max(0.001, (2.4 - u) * 3)))
      })
    }}>
      <group>{[0, 1, 2].map((i) => <group key={i}><Solid rough={0.4} build={() => [put(ball, '#e5383b', [0, 0, 0], 0.13), put(cone, '#4f9f3e', [0.03, 0.15, 0], [0.04, 0.1, 0.02])]} /></group>)}</group>
    </Spin>
  )
}

/** says as little as possible about where they come from, and then tells you everything */
const envoy = () => person({ top: '#ff8ac8', legs: '#fff2f8', boots: '#e0458f', gloves: '#fff2f8', belt: '#ffd23d', arms: ['down', [[0.4, 1.16, 0.2], [0.08, 1.5, 0.3]]], cape: '#e0458f', mouth: 'smile', extra: [
  bodyPart('#e0458f', [0, 1.72, -0.07], [0.29, 0.31, 0.27]), bodyPart('#ff8ac8', [0, 1.98, -0.16], [0.13, 0.14, 0.15]), ...[-1, 1].map((s) => bodyPart('#ffd23d', [s * 0.09, 1.67, 0.19], [0.085, 0.055, 0.03])), bodyPart('#ffd23d', [0, 1.4, 0.16], 0.05),
] })
export default function Isle({ game, pals, decor }: { game: Game; pals: PetId[]; decor: number }) {
  const floor = useMemo(() => outdoors(new THREE.MeshStandardMaterial({ map: ground(), roughness: 1, transparent: true }), false, 0.86) as THREE.MeshStandardMaterial, [])
  // rain makes it shine
  useFrame(() => void (floor.roughness = 1 - air.wet * 0.62))
  return (
    <>
      <Sky />
      <Mist game={game} />
      <Falling />
      <Bow at={BOW} r={24} />
      <Fireflies at={FLIES} />
      <Water />
      <mesh position={[0, -0.26, 0]}>
        <cylinderGeometry args={[11.6, 12.4, 0.5, 20]} />
        <meshStandardMaterial color="#e6cf8c" roughness={1} flatShading />
      </mesh>
      <mesh rotation={flat} receiveShadow position={[0, 0.002, 0]}>
        <circleGeometry args={[11.6, 20]} />
        <primitive object={floor} attach="material" />
      </mesh>
      <Open rough={0.8} build={castle} />
      <Open rough={0.95} build={way} />
      <Open rough={0.8} build={farm} />
      <Open rough={0.8} build={east} />
      <Open rough={0.9} build={greens} sway={(_, y) => Math.max(0, y - 0.12) ** 1.4 * 0.055} />
      <Spin f={(g) => { const u = Math.max(0, 1 - (air.t - game.shaken) / 0.9); g.position.x = Math.sin(air.t * 42) * 0.09 * u }}>
        <Open rough={0.9} build={crown} sway={(_, y) => 0.03 + Math.max(0, y - 1.8) * 0.045} />
      </Spin>
      <Fruit game={game} />
      <IslandLife game={game} decor={decor} />
      <Open rough={0.8} build={vane} />
      <Flags list={FLAGS} />
      {/* the arrow points where the wind goes */}
      <Spin f={(g) => { g.position.set(-1.9, 1.86, 5.3); g.rotation.y = Math.sin(air.t * 0.31) * 0.35 + Math.sin(air.t * 1.7) * 0.1 * (0.3 + air.wind) }}>
        <Solid rough={0.4} metal={0.4} build={() => [put(box, '#e0b04a', [0, 0, 0], [0.9, 0.04, 0.04]), put(cone, '#e0b04a', [0.52, 0, 0], [0.09, 0.2, 0.04], [0, 0, -PI / 2]), put(box, '#e0b04a', [-0.4, 0, 0], [0.24, 0.2, 0.025]), put(cone, '#d8453c', [0, 0.2, 0], [0.13, 0.26, 0.03]), put(ball, '#d8453c', [0.1, 0.33, 0], [0.09, 0.08, 0.03])]} />
      </Spin>
      <Open rough={0.9} build={shore} />
      <Beach game={game} />
      <Spin f={(g) => { g.position.set(-2.9, 0.02 + Math.sin(air.t * 1.3) * 0.02, -4.75); g.rotation.y = 0.15 + Math.sin(air.t * 0.5) * 0.35 }}><Solid rough={0.8} build={envoy} /></Spin>
      <group position={[4.7, 0.02, -1]} rotation={[0, -0.2, 0]} scale={0.95}><Solid rough={0.35} build={pedlar} /></group>
      <Open rough={0.7} build={trim} />
      <Lamp day={[1.25, 1.05, 0.7]} night={[3.4, 2.3, 0.9]} build={() => LAMPS.map(([x, z]) => put(box, '#fff', [x, 1.68, z], [0.2, 0.28, 0.2]))} />
      {/* somebody is home */}
      <Lamp day={[0.1, 0.09, 0.13]} night={[2.6, 1.7, 0.6]} build={() => [...[[-3.3, -7.3, 0.72, 3.4], [3.3, -7.3, 0.72, 3.4], [-1.55, -8.5, 0.5, 5], [1.55, -8.5, 0.5, 5]].map(([x, z, r, h]) => put(box, '#fff', [x, h * 0.7, z + r + 0.045], [0.13, 0.34, 0.02])), put(box, '#fff', [8.02, 0.85, -0.2], [0.02, 0.02, 0.02]), put(cyl, '#fff', [-6.28, 0.95, 2.62], [0.09, 0.03, 0.09], [PI / 2, 0.72, 0])]} />
      <Glow at={[0, 2.6, 0.4]} power={26} reach={11} />
      <Glow at={[0, 2.4, -5.2]} power={12} reach={6} />
      <Open rough={1} build={horizon} />
      <Spin f={(g) => { g.position.set(-7, 2.6, -2.48); g.rotation.z = air.blown * 0.8 }}>
        <Solid build={() => [0, 1, 2, 3].flatMap((i) => { const a = (i * PI) / 2; return [put(box, '#8a5a35', [Math.sin(a) * 0.85, Math.cos(a) * 0.85, 0], [0.08, 1.7, 0.06], [0, 0, -a]), put(box, '#fff8ea', [Math.sin(a) * 1.05 + Math.cos(a) * 0.2, Math.cos(a) * 1.05 - Math.sin(a) * 0.2, 0], [0.4, 1.2, 0.03], [0, 0, -a])] })} />
      </Spin>
      <mesh rotation={flat} position={[7, 0.1, 2.6]}>
        <circleGeometry args={[1.68, 12]} />
        <meshStandardMaterial color="#58c4e8" roughness={0.12} metalness={0.2} />
      </mesh>
      {/* the bottle */}
      <Spin f={(g, t) => { g.position.set(6.4 + Math.sin(t * 0.4) * 0.5, 0.17 + Math.sin(t * 1.6) * 0.03, 2.3); g.rotation.set(0, t * 0.2, 1.25) }}>
        <Solid rough={0.15} build={() => [put(cyl, '#9fe0b8', [0, 0, 0], [0.11, 0.34, 0.11]), put(cyl, '#9fe0b8', [0, 0.23, 0], [0.045, 0.14, 0.045]), put(cyl, '#a5673c', [0, 0.32, 0], [0.05, 0.06, 0.05])]} />
      </Spin>
      {/* balloon and clouds */}
      <Spin f={(g, t) => g.position.set(-9 + Math.sin(t * 0.05) * 4, 8.6 + Math.sin(t * 0.5) * 0.3, -15)}>
        <Solid build={() => [put(ball, '#e5383b', [0, 1.8, 0], [1.5, 1.7, 1.5]), ...[0, 1, 2, 3].map((i) => put(torus(1.52, 0.09), '#ffd23d', [0, 1.8, 0], [1, 1.13, 1], [0, i * 0.785, 0])), put(box, '#a5673c', [0, -0.8, 0], [0.7, 0.5, 0.7]), ...[-1, 1].map((s) => put(cyl, '#8a5a35', [s * 0.36, 0, 0], [0.02, 1.2, 0.02], [0, 0, -s * 0.12]))]} />
      </Spin>
      <Spin f={(g) => { g.position.x = Math.sin(air.blown * 0.05) * 7; g.scale.y = 1 + air.grey * 0.7 }}>
        <Solid rough={1} build={() => [[-14, 12, -32], [4, 14.5, -36], [19, 11.5, -31], [30, 13, -14], [-30, 13, -10], [10, 12, 32], [-12, 13, 34]].flatMap(([a, b, c]) => [put(ball, '#ffffff', [a, b, c], [2.8, 1, 1.2]), put(ball, '#ffffff', [a - 1.7, b - 0.2, c], [1.7, 0.8, 1]), put(ball, '#ffffff', [a + 0.5, b + 0.7, c], [1.5, 1, 1])])} />
      </Spin>
      <Lit color={[2.6, 0.9, 0.2]} build={() => [put(cyl, '#fff', [20, 7.28, -25], [1.45, 0.1, 1.45])]} />
      <Gate at={[0, 0, 8.6]} color="#4ad2ff" size={0.8} />
      <Hero id="elf" pose={(g, t) => { g.position.set(2.2, 0, -4.3); g.rotation.y = -0.35 + Math.sin(t * 0.6) * 0.15; g.scale.setScalar(PERSON); return { pace: 0 } }} />
      <Hero id="mole" pose={(g, t) => { g.position.set(-4.9, 0, 2.6); g.rotation.y = 0.5 + Math.sin(t * 0.5) * 0.15; g.scale.setScalar(PERSON); return { pace: 0 } }} />
      {PETS.map(([id, p], i) => (
        <Pet key={id} id={id} pose={(g, t) => { g.visible = !pals.includes(id); g.position.set(p[0], p[1] + Math.abs(Math.sin(t * 2.4 + i)) * 0.09, p[2]); g.rotation.y = Math.sin(t * 0.8 + i) * 0.35 }} />
      ))}
    </>
  )
}
