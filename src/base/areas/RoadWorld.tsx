import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Game } from '../game'
import { VEHICLES } from '../gear'
import { CAR, type CarId, CARS, COURSES, HOUSES, offRoad, PLACES, RACERS, TREES, WIDE } from '../race'
import { Vehicle3D } from '../Ride'
import { rock, solid } from '../shape'
import { b, block, bone, hull, INK, mop, pair, person, prism, put, spikes, torus } from './person'
import { Course } from './Track'
import { Town } from './Town'
import { box, flat, type G, Lit, painted, Solid, Spin, type V3 } from './shared'

/** Two loops of road, a town in the middle, a mountain of cherry trees, a beach, and the stone age. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }

/* ---------- cars, all of them looking along +Z, open at the top so that you can see who drives ---------- */
const wheels = (z: number, r: number, x: number, c = '#1c1e26', hub = '#c8ccd4', w = 0.3): G[] => pair((s) => [z, -z].flatMap((q) => [put(prism(r, r, w, 14), c, [s * x, r, q], 1, [0, 0, PI / 2]), put(prism(r * 0.55, r * 0.55, w + 0.03, 8), hub, [s * x, r, q], 1, [0, 0, PI / 2])]))
const BODY: Record<CarId, { body: () => G[]; lit: () => G[]; color: V3 }> = {
  // a wardrobe with wheels
  granny: { color: [2.4, 2, 1.2], lit: () => pair((s) => [b('#fff', [s * 0.5, 0.78, 1.42], 0.12)]), body: () => [
    put(block(1.6, 0.5, 2.7, 0.12), '#d8303a', [0, 0.62, 0]), put(block(1.56, 0.5, 0.5, 0.1), '#d8303a', [0, 0.9, 1.1]), ...pair((s) => [put(block(0.08, 1.15, 0.08, 0.02), '#e8e8ec', [s * 0.74, 1.45, 0.95]), put(block(0.08, 1.15, 0.08, 0.02), '#e8e8ec', [s * 0.74, 1.45, -1.25]), put(block(0.08, 0.55, 2.2, 0.02), '#d8303a', [s * 0.76, 1.05, -0.15]), put(block(0.3, 0.1, 2.5, 0.04), '#f4f2ec', [s * 0.66, 2.05, -0.15])]), put(block(1.6, 0.1, 0.4, 0.04), '#f4f2ec', [0, 2.05, 0.95]), put(block(1.6, 0.1, 0.6, 0.04), '#f4f2ec', [0, 2.05, -1.2]), put(block(0.9, 0.12, 0.06, 0.02), '#f4f2ec', [0, 0.82, 1.38]), put(box, '#ffd23a', [0, 0.62, -1.37], [0.7, 0.2, 0.03]), put(block(0.7, 0.4, 0.4, 0.1), '#e8b88a', [0.2, 0.98, -1.55]), ...wheels(0.92, 0.32, 0.72),
    // a basket of leeks, a windmill
    ...[0, 1, 2].map((i) => bone(i ? '#5ac04a' : '#f4f2ec', [0.05 + i * 0.12, 1.1, -1.6], [0.02 + i * 0.16, 1.75, -1.72], 0.05, 0.03)), bone('#c8ccd4', [-0.74, 2.05, -1.2], [-0.74, 2.5, -1.2], 0.02, 0.02), ...[0, 1, 2, 3].map((i) => put(solid([[0, 0, 0], [0.26, 0.1, 0], [0.22, 0.24, 0], [0.05, 0.02, 0.05]]), ['#ff5a8a', '#ffd23a', '#5ab8ff', '#7ae06a'][i], [-0.74, 2.5, -1.14], 1, [0, 0, i * PI / 2])),
  ] },
  panda: { color: [2.6, 2.2, 1.2], lit: () => pair((s) => [put(block(0.4, 0.2, 0.1, 0.02), '#fff', [s * 0.58, 0.95, 1.62])]), body: () => [
    put(block(1.75, 0.34, 3.6, 0.08), '#16171c', [0, 0.46, 0]), put(block(1.72, 0.3, 3.5, 0.08), '#f6f6f4', [0, 0.74, 0]), put(solid([[-0.8, 0.88, 0.75], [0.8, 0.88, 0.75], [-0.68, 1.3, 0.25], [0.68, 1.3, 0.25], [-0.8, 0.86, 0.6], [0.8, 0.86, 0.6]]), '#5a7a90', [0, 0, 0]), ...pair((s) => [put(solid([[s * 0.8, 0.86, 0.6], [s * 0.8, 0.86, -1.3], [s * 0.7, 1.14, -0.9], [s * 0.7, 1.14, 0.2], [s * 0.66, 0.86, 0], [s * 0.6, 1.1, -0.3]]), '#f6f6f4'), put(block(0.36, 0.2, 0.12, 0.02), '#16171c', [s * 0.58, 0.98, 1.56]), put(box, '#e0303a', [s * 0.56, 0.78, -1.76], [0.42, 0.14, 0.04])]), put(block(1.6, 0.06, 0.34, 0.02), '#16171c', [0, 1.08, -1.6]), ...pair((s) => [put(box, '#16171c', [s * 0.6, 0.98, -1.55], [0.06, 0.18, 0.12])]), put(block(1.2, 0.32, 0.7, 0.04), '#e8e0c8', [0, 1.02, -1.0]), ...[-0.35, 0, 0.35].map((x) => put(block(0.28, 0.16, 0.34, 0.02), '#fffdf4', [x, 1.25, -1])), ...wheels(1.12, 0.36, 0.78, '#16171c', '#e8e8ea'),
  ] },
  van: { color: [2.4, 2, 1.2], lit: () => pair((s) => [put(block(0.3, 0.26, 0.08, 0.02), '#fff', [s * 0.62, 0.86, 1.82])]), body: () => [
    put(block(1.8, 0.9, 3.7, 0.12), '#c8ccd2', [0, 0.82, 0]), put(solid([[-0.86, 1.2, 1.75], [0.86, 1.2, 1.75], [-0.8, 1.95, 1.2], [0.8, 1.95, 1.2], [-0.86, 1.2, 1.55], [0.86, 1.2, 1.55]]), '#4a6478'), ...pair((s) => [put(block(0.1, 0.8, 0.1, 0.02), '#b8bcc4', [s * 0.82, 1.6, 0.3]), put(block(0.1, 0.8, 2, 0.02), '#4a6478', [s * 0.82, 1.6, -0.8]), put(block(0.14, 0.12, 3, 0.03), '#c8ccd2', [s * 0.8, 2.02, -0.3]), put(box, '#e0303a', [s * 0.8, 1.05, -1.84], [0.14, 0.5, 0.04])]), put(block(1.7, 0.12, 0.9, 0.04), '#c8ccd2', [0, 2.02, -1.4]), put(block(1.76, 0.24, 0.12, 0.04), '#3a3e48', [0, 0.5, 1.86]), put(box, '#c8202a', [0, 0.9, 1.87], [0.24, 0.1, 0.03]),
    // the fridge, tied on
    put(block(0.9, 1.4, 0.8, 0.06), '#f4f6f8', [0.2, 2.5, -1.35], 1, [0, 0.12, PI / 2]), put(box, '#8a92a0', [0.55, 2.98, -0.98], [0.3, 0.05, 0.05]), ...[-0.35, 0.6].map((x) => put(torus(0.52, 0.025), '#ff8a2a', [x, 2.45, -1.35], [1, 1, 1], [0, PI / 2, 0])), ...wheels(1.2, 0.36, 0.8),
  ] },
  stone: { color: [1, 1, 1], lit: () => [], body: () => [
    ...[1.15, -1.15].map((z) => put(new THREE.CylinderGeometry(0.56, 0.56, 1.9, 11), '#a8a298', [0, 0.56, z], 1, [0, 0, PI / 2])), ...pair((s) => [bone('#8a5a34', [s * 0.72, 0.72, 1.6], [s * 0.72, 0.72, -1.6], 0.13, 0.13), bone('#9a683e', [s * 0.72, 0.75, 1.0], [s * 0.6, 2.1, 0.7], 0.06, 0.05), bone('#9a683e', [s * 0.72, 0.75, -1.1], [s * 0.6, 2.1, -0.9], 0.06, 0.05)]), bone('#8a5a34', [-0.75, 0.95, 0.75], [0.75, 0.95, 0.75], 0.1, 0.1), put(block(1.1, 0.14, 0.7, 0.05), '#9a683e', [0, 0.72, -0.45]), put(solid([[-0.8, 2.1, 0.9], [0.8, 2.14, 0.85], [-0.75, 2.05, -1.1], [0.85, 2.1, -1.05], [0, 2.32, 0.1], [-0.2, 2.0, 0.4]]), '#e8d0a0'), ...[[-0.3, 0.3], [0.4, -0.2], [0.1, -0.75]].map(([x, z]) => put(rock, '#6a4a2a', [x, 2.24, z], [0.13, 0.05, 0.11])),
  ] },
  kart: { color: [1.6, 2.2, 2.8], lit: () => pair((s) => [b('#fff', [s * 0.22, 0.34, -1.35], 0.1)]), body: () => [
    put(block(1.1, 0.2, 2.5, 0.08), '#d8202a', [0, 0.32, 0]), put(hull([[0.42, 0.24, 1.15], [0.3, 0.66, 0.8], [0.2, 0.28, 1.65], [0.4, 0.5, 0.6]]), '#e8303a'), put(block(1.5, 0.14, 0.2, 0.05), '#f4f2ec', [0, 0.32, 1.5]), ...pair((s) => [put(block(0.26, 0.3, 1.1, 0.08), '#2a5ad8', [s * 0.62, 0.38, -0.1]), bone('#c8ccd4', [s * 0.2, 0.5, -0.8], [s * 0.22, 0.34, -1.35], 0.09, 0.11)]), put(block(0.7, 0.7, 0.16, 0.08), '#2a2c38', [0, 0.72, -0.62], 1, [-0.2, 0, 0]), put(torus(0.2, 0.035), '#22242e', [0, 0.86, 0.45], 1, [1.1, 0, 0]), b('#f4f2ec', [0, 0.58, 1.18], [0.15, 0.13, 0.12]), put(plateM(), '#d8202a', [0, 0.6, 1.32]), ...wheels(0.92, 0.33, 0.74, '#1c1e26', '#ffd23a', 0.36),
  ] },
  when: { color: [0.8, 1.8, 3.2], lit: () => [...pair((s) => [put(block(0.14, 0.05, 3.2, 0.01), '#fff', [s * 0.9, 0.42, 0])]), ...[0, 1, 2].map((i) => bone('#fff', [0, 1.22, -1.2], [Math.cos(i * 2.09 + 0.5) * 0.2, 1.22 + Math.sin(i * 2.09 + 0.5) * 0.2, -1.2], 0.03, 0.03))], body: () => [
    put(solid([[-0.86, 0.36, 1.85], [0.86, 0.36, 1.85], [-0.8, 0.6, 1.8], [0.8, 0.6, 1.8], [-0.9, 0.9, -1.6], [0.9, 0.9, -1.6], [-0.9, 0.34, -1.75], [0.9, 0.34, -1.75], [-0.88, 0.86, 0.5], [0.88, 0.86, 0.5]]), '#b8bec6'), put(solid([[-0.78, 0.86, 0.75], [0.78, 0.86, 0.75], [-0.6, 1.26, 0.1], [0.6, 1.26, 0.1], [-0.78, 0.84, 0.55], [0.78, 0.84, 0.55]]), '#3a4a58'),
    // the doors go up
    ...pair((s) => [put(solid([[s * 0.8, 1.05, 0.5], [s * 0.8, 1.05, -0.5], [s * 1.5, 2.0, 0.42], [s * 1.5, 2.0, -0.42], [s * 1.62, 1.9, 0.42], [s * 1.62, 1.9, -0.42], [s * 0.9, 0.98, 0.5], [s * 0.9, 0.98, -0.5]]), '#c8ced6'), put(prism(0.2, 0.24, 0.5, 8), '#5a626e', [s * 0.45, 0.95, -1.6], 1, [PI / 2 + 0.3, 0, 0]), put(box, '#e0402a', [s * 0.5, 0.66, -1.72], [0.6, 0.16, 0.04])]), put(block(0.5, 0.5, 0.3, 0.04), '#3a3e48', [0, 1.22, -1.38]), ...wheels(1.15, 0.35, 0.8, '#1c1e26', '#8a92a0'),
  ] },
}
function plateM(): G { return hull([[0.1, -0.05, 0], [0.1, 0.06, 0], [0.02, 0.05, 0.03], [0.08, -0.05, 0.03]]) }

/* ---------- who drives them: sitting, so only the upper half matters ---------- */
const seated = (g: G[]) => g.map((q) => q.translate(0, -0.55, 0))
const DRIVER: Record<string, () => G[]> = {
  stone: () => seated(person({ skin: '#f0bc8c', top: '#f08a2a', legs: '#f08a2a', boots: '#f0bc8c', wide: 1.3, belly: 0.4, arms: ['hold', 'hold'], mouth: 'open', brow: INK, extra: [...mop('#1c1614', 1.7, undefined, 1.1), ...spikes('#1c1614', 1.78, 0.15, [[0, 0.8, 0.12], [0.8, 0.7, 0.1], [-0.8, 0.7, 0.1]], 0.08), ...[[-0.2, 1.3], [0.15, 1.1], [0.25, 1.36], [-0.05, 0.95]].map(([x, y]) => put(rock, '#1c1614', [x, y, 0.2], [0.05, 0.05, 0.02])), put(solid([[-0.07, 1.42, 0.2], [0.07, 1.42, 0.2], [0.06, 1.08, 0.24], [-0.09, 1.12, 0.24], [0, 1.3, 0.27]]), '#3a7ad8'), b('#8a6a50', [0, 1.54, 0.12], [0.16, 0.08, 0.1])] })),
  kart: () => seated(person({ skin: '#f8c49a', top: '#e0302a', legs: '#2a4ab0', gloves: '#ffffff', wide: 1.1, belly: 0.3, arms: ['hold', 'hold'], eyes: 'dots', mouth: 'smile', brow: '#4a2c14', extra: [b('#e0302a', [0, 1.84, -0.02], [0.25, 0.17, 0.25]), put(block(0.34, 0.05, 0.2, 0.02), '#c8202a', [0, 1.78, 0.24], 1, [0.1, 0, 0]), b('#ffffff', [0, 1.87, 0.2], [0.085, 0.085, 0.03]), b('#f0b088', [0, 1.63, 0.24], [0.08, 0.07, 0.08]), ...pair((s) => [b('#4a2c14', [s * 0.08, 1.56, 0.21], [0.09, 0.045, 0.03]), put(block(0.08, 0.42, 0.03, 0.01), '#2a4ab0', [s * 0.12, 1.2, 0.18])])] })),
  panda: () => seated(person({ top: '#e8e8ec', legs: '#4a6a9a', arms: ['hold', 'hold'], mouth: 'line', brow: '#2a1c14', extra: [...mop('#3a2618', 1.68, undefined, 1.13), ...spikes('#3a2618', 1.74, 0.17, [[0.3, 0.3, 0.1], [-0.4, 0.3, 0.12], [2.2, 0.2, 0.12], [-2.2, 0.2, 0.12]], 0.08), ...pair((s) => [b('#c8a080', [s * 0.085, 1.69, 0.185], [0.05, 0.022, 0.02])])] })),
  when: () => seated(person({ skin: '#f0cba8', top: '#f4f2ea', legs: '#4a4a5a', arms: ['hold', 'hold'], mouth: 'open', brow: '#e8e8ec', extra: [...spikes('#f0f0f4', 1.72, 0.18, [[0, 0.6, 0.24], [0.9, 0.5, 0.26], [-0.9, 0.5, 0.26], [1.7, 0.2, 0.28], [-1.7, 0.2, 0.28], [2.6, 0.3, 0.26], [-2.6, 0.3, 0.26], [3.1, 0.6, 0.24]], 0.1), ...mop('#f0f0f4', 1.7), ...pair((s) => [put(torus(0.06, 0.012), '#8a92a0', [s * 0.09, 1.68, 0.21])]), put(solid([[-0.05, 1.42, 0.17], [0.05, 1.42, 0.17], [0.08, 0.95, 0.19], [-0.08, 0.95, 0.19], [0, 1.2, 0.21]]), '#e0302a')] })),
  van: () => seated(person({ skin: '#c89468', top: '#6a7a4a', legs: '#3a3a42', belly: 0.35, arms: ['hold', 'hold'], mouth: 'smile', brow: INK, extra: [...mop('#1c1a1c', 1.69), b('#5a6a8a', [0, 1.83, 0], [0.24, 0.12, 0.24]), put(block(0.28, 0.03, 0.18, 0.01), '#4a5a78', [0, 1.8, 0.27]), bone('#f4f2ea', [0.06, 1.57, 0.21], [0.16, 1.56, 0.32], 0.012, 0.012), put(torus(0.2, 0.05), '#f4f2ea', [0, 1.42, 0], [1, 1, 0.8], [PI / 2, 0, 0])] })),
}

/* ---------- the land ---------- */
/** a strip along a course; `skip` leaves out what would lie across the other road */
function strip(courses: number[], a: number, z: number, skip = false, dash = 0): THREE.BufferGeometry {
  const [at, idx]: [number[], number[]] = [[], []]
  for (const k of courses) {
    const c = COURSES[k]
    const other = COURSES[1 - k]
    c.forEach((p, i) => {
      if (dash && i % dash >= dash / 2) return
      const [q, r] = [c[(i + 1) % c.length], c[(i + 2) % c.length]]
      if (skip && other.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < WIDE - 0.3 + Math.abs(a) * 0.05)) return
      const side = (u: [number, number], v: [number, number], w: number): V3 => { const d = Math.hypot(v[0] - u[0], v[1] - u[1]); return [u[0] - ((v[1] - u[1]) / d) * w, 0, u[1] + ((v[0] - u[0]) / d) * w] }
      const n = at.length / 3
      at.push(...side(p, q, a), ...side(p, q, z), ...side(q, r, a), ...side(q, r, z))
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
    })
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(at.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  g.setIndex(idx)
  return g
}
const land = () => painted(1024, 1024, (x) => {
  const at = (u: number, v: number): [number, number] => [512 + (u / 92) * 512, 512 + (v / 92) * 512]
  x.fillStyle = '#7ab85a'; x.fillRect(0, 0, 1024, 1024)
  const soft = (u: number, v: number, r: number, c: string) => { const [a, d] = at(u, v); const k = (r / 92) * 512; const g = x.createRadialGradient(a, d, k * 0.6, a, d, k); g.addColorStop(0, c); g.addColorStop(1, `${c}00`); x.fillStyle = g; x.beginPath(); x.arc(a, d, k, 0, 7); x.fill() }
  soft(84, 0, 30, '#f0dca0'); soft(84, 44, 30, '#f0dca0'); soft(84, -44, 30, '#f0dca0'); soft(-78, 48, 30, '#d8a868'); soft(-52, 62, 24, '#d8a868'); soft(0, 0, 26, '#b8b4ac'); soft(0, 20, 14, '#b8b4ac'); soft(0, -20, 15, '#b8b4ac'); soft(-20, -60, 30, '#f0b8cc'); soft(-54, -54, 26, '#e8a8c0'); soft(20, -62, 24, '#f0b8cc')
  for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,240' : '40,60,30'},${0.03 + rnd(i + 0.3) * 0.06})`; const s = 1 + rnd(i + 0.7) * 3; x.fillRect(rnd(i + 0.1) * 1024, rnd(i + 0.6) * 1024, s, s) }
  // the sea, past the beach
  const [sx] = at(83, 0); const g = x.createLinearGradient(sx - 12, 0, sx + 4, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, '#ffffff'); g.addColorStop(1, '#4ab8d8'); x.fillStyle = g; x.fillRect(sx - 12, 0, 80, 1024)
})
const sky = () => painted(64, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3a86d8'); g.addColorStop(0.35, '#86c2f0'); g.addColorStop(0.5, '#e8f2ec'); g.addColorStop(1, '#d8e8e0'); x.fillStyle = g; x.fillRect(0, 0, 64, 512) })
const windows = (x: number, z: number, w: number, d: number, h: number, c: string): G[] => { const out: G[] = []; for (let y = 1.6; y < h - 0.8; y += 1.7) for (let u = -w / 2 + 0.9; u < w / 2 - 0.4; u += 1.4) for (const s of [1, -1]) out.push(put(box, rnd(x + y * 3 + u) > 0.75 ? '#ffe6a0' : c, [x + u, y, z + s * (d / 2 + 0.01)], [0.85, 1, 0.06])); return out }
const houses = (): G[] => HOUSES.flatMap(({ x, z, w, d, h, kind }, i): G[] => {
  if (kind === 'tower') { const c = ['#d8d0c4', '#c8886a', '#8aa0b8', '#e0c890', '#a8b4a0'][i % 5]; return [put(block(w, h, d, 0.08), c, [x, h / 2, z]), put(block(w + 0.3, 0.4, d + 0.3, 0.05), '#6a6e7a', [x, h, z]), ...windows(x, z, w, d, h, '#5a7a94'), put(block(1.2, 1, 1.2, 0.05), '#8a8e98', [x - w * 0.2, h + 0.6, z])] }
  if (kind === 'bowl') return [put(block(w, h, d, 0.1), '#3a4a8a', [x, h / 2, z]), put(block(w + 0.4, 0.5, d + 0.4, 0.06), '#ff6a8a', [x, h, z]), put(block(5, 1.8, 0.2, 0.04), '#ffe8f0', [x, 2.6, z - d / 2 - 0.05]), put(block(2.4, 1.9, 0.2, 0.03), '#1c2440', [x - 4.4, 1, z - d / 2 - 0.02]),
    // the pin you can see from the other side of town
    put(new THREE.LatheGeometry([[0, 0], [0.75, 0.1], [1.05, 1.1], [0.6, 2.3], [0.4, 2.9], [0.55, 3.5], [0.35, 4], [0, 4.1]].map(([r, y]) => new THREE.Vector2(r, y)), 18), '#ffffff', [x + 4, h + 0.2, z]), ...[2.72, 3].map((y) => put(torus(0.44, 0.06), '#e0303a', [x + 4, h + 0.2 + y, z], 1, flat)), b('#1c2440', [x + 1.8, h + 1, z - 0.6], 0.85)]
  if (kind === 'tofu') return [put(block(w, h, d, 0.05), '#e8dcc0', [x, h / 2, z]), put(solid([[-w / 2 - 0.6, 0, -d / 2 - 0.6], [w / 2 + 0.6, 0, -d / 2 - 0.6], [-w / 2 - 0.6, 0, d / 2 + 0.6], [w / 2 + 0.6, 0, d / 2 + 0.6], [-w / 2, 1.9, 0], [w / 2, 1.9, 0]]), '#4a5a6a', [x, h, z]), put(block(3.4, 1.1, 0.12, 0.02), '#2a4a8a', [x, 2.7, z - d / 2 - 0.1]), put(block(0.9, 0.7, 0.16, 0.05), '#fffdf4', [x, 2.7, z - d / 2 - 0.16]), ...[-2.6, -1.8, 1.8, 2.6].map((u) => put(block(0.7, 0.5, 0.6, 0.03), '#fffdf4', [x + u, 0.9, z - d / 2 - 0.5])), put(block(6.4, 0.6, 0.9, 0.03), '#a8743c', [x, 0.33, z - d / 2 - 0.5])]
  if (kind === 'wash') return [...pair((s) => [put(block(1, h, d, 0.05), '#4ab8e0', [x + s * (w / 2 - 0.5), h / 2, z])]), put(block(w, 0.8, d, 0.06), '#f4f6f8', [x, h, z]), put(box, '#2a3a4a', [x, h / 2, z + 0.4], [w - 2, h - 0.6, d - 1.2]), ...[-2, -0.7, 0.7, 2].map((u, k) => put(prism(0.55, 0.55, 2.6, 10), ['#ff6a8a', '#ffd23a', '#5ae0a0', '#6a8aff'][k], [x + u, 1.5, z - d / 2 + 0.3])), ...[0, 1, 2, 3, 4].map((k) => b('#ffffff', [x - 2.6 + k * 1.2, h + 0.8 + (k % 2) * 0.35, z], 0.45 + (k % 3) * 0.1))]
  if (kind === 'cave') return [put(rock, '#b8a48a', [x, 1.6, z], [w * 0.62, 2.9, d * 0.62]), put(prism(1, 1, 0.5, 9), '#2a2018', [x + 2.2, 1.2, z - 2.4], 1, [PI / 2, 0, -0.75]), bone('#8a5a34', [x, 3.8, z], [x + 0.2, 5, z], 0.3, 0.25), put(rock, '#e8d0a0', [x + 0.2, 5.1, z], [1.4, 0.3, 1.2])]
  if (kind === 'garage') return [put(block(w, h, d, 0.05), '#5a6a7a', [x, h / 2, z]), put(block(w + 0.4, 0.4, d + 0.4, 0.05), '#ffb83a', [x, h, z]), ...[0, 1, 2, 3, 4].map((k) => put(box, k % 2 ? '#d8dce4' : '#c0c6d0', [x, 0.3 + k * 0.5, z - d / 2 - 0.03], [5, 0.46, 0.08])), put(block(1.6, 1, 0.14, 0.04), '#ffb83a', [x, h + 0.9, z - d / 2]), put(torus(0.28, 0.08), '#2a2c38', [x, h + 0.9, z - d / 2 - 0.1])]
  if (kind === 'noodle') return [put(block(w, 0.9, 1.2, 0.05), '#a8603a', [x, 0.5, z + d / 2 - 0.7]), put(block(w, h, 1.4, 0.05), '#8a4a34', [x, h / 2, z - d / 2 + 0.7]), ...Array.from({ length: 8 }, (_, k) => put(block(0.98, 0.1, 3.4, 0.02), k % 2 ? '#f8f4e8' : '#e0403a', [x - 3.5 + k, h, z + 0.5], 1, [0.16, 0, 0])), ...pair((s) => [put(prism(0.32, 0.32, 0.7, 10), '#e0303a', [x + s * 3.2, 2.5, z + d / 2])]), put(prism(0.62, 0.36, 0.5, 14), '#f4f2ea', [x, 1.2, z + d / 2 - 0.7])]
  return [put(block(w, h, d, 0.06), ['#e0a878', '#a8c0a0'][i % 2], [x, h / 2, z]), put(block(w + 0.4, 0.4, d + 0.4, 0.05), '#6a5a50', [x, h, z]), ...windows(x, z, w, d, h, '#5a7a94')]
})
const trees = (): G[] => TREES.flatMap(({ x, z, s, kind }, i): G[] => {
  if (kind === 'palm') return [bone('#a8804a', [x, 0, z], [x + 0.5 * s, 4 * s, z], 0.24 * s, 0.15 * s), ...Array.from({ length: 6 }, (_, k) => { const a = k * 1.047 + i; return bone(k % 2 ? '#4aa04a' : '#3a8a44', [x + 0.5 * s, 4 * s, z], [x + 0.5 * s + Math.cos(a) * 1.9 * s, 3.5 * s + (k % 2) * 0.4, z + Math.sin(a) * 1.9 * s], 0.24 * s, 0.05) })]
  if (kind === 'pine') return [bone('#6a4a30', [x, 0, z], [x, 1.2 * s, z], 0.22, 0.2), ...[0, 1, 2].map((k) => put(prism(0.15, (1.5 - k * 0.35) * s, 1.6 * s, 7), ['#3a7a4a', '#448a52', '#4e985a'][k], [x, (1.6 + k * 1.05) * s, z]))]
  const cs = kind === 'pink' ? ['#f8a8c4', '#f4bcd0', '#ffd0e0'] : ['#5aa84a', '#6ab854', '#4e9844']
  return [bone(kind === 'pink' ? '#5a3a34' : '#7a5438', [x, 0, z], [x, 2.1 * s, z], 0.24 * s, 0.16 * s), ...[[0, 3, 0, 1.45], [0.9, 2.6, 0.3, 1], [-0.8, 2.7, -0.4, 1.05]].map(([dx, dy, dz, r], k) => put(rock, cs[k], [x + dx * s, dy * s, z + dz * s], [r * s, r * 0.8 * s, r * s]))]
})
const sights = (): G[] => [
  // fountain, lighthouse, the gate to the mountain, an arch over the line, tyres on the bends
  put(prism(3, 3.1, 0.6, 20), '#d8d4c8', [0, 0.3, 0]), put(prism(2.6, 2.6, 0.06, 20), '#5ac0e0', [0, 0.6, 0]), put(prism(0.4, 0.6, 1.8, 10), '#d8d4c8', [0, 1.2, 0]), put(prism(1.2, 0.4, 0.4, 14), '#d8d4c8', [0, 2.1, 0]), bone('#e8b83a', [0, 2.2, 0], [0, 3, 0], 0.2, 0.16), b('#e8b83a', [0, 3.25, 0.05], 0.27), put(hull([[0.05, 0, 0], [0, 0.05, 0.2], [0, -0.05, 0]]), '#ff8a2a', [0, 3.22, 0.28]),
  put(prism(1.1, 1.7, 10, 14), '#ffffff', [80, 5, -14]), ...[2, 5, 8].map((y) => put(prism(1.75 - y * 0.062, 1.85 - y * 0.062, 1.4, 14), '#e0403a', [80, y, -14])), put(prism(1.4, 1.4, 0.3, 14), '#3a3e48', [80, 10.1, -14]), put(prism(0.15, 1.2, 1.1, 14), '#e0403a', [80, 12.2, -14]),
  ...pair((s) => [bone('#d8402a', [-46 + s * 2.6, 0, -61], [-46 + s * 2.3, 5.4, -61], 0.28, 0.24)]), put(block(7.4, 0.5, 0.6, 0.1), '#d8402a', [-46, 5.5, -61]), put(block(5.4, 0.34, 0.4, 0.05), '#d8402a', [-46, 4.4, -61]), put(block(8, 0.22, 0.8, 0.05), '#22242e', [-46, 5.85, -61]),
  ...COURSES.flatMap((c) => { const [p, q] = [c[0], c[1]]; const a = Math.atan2(q[0] - p[0], q[1] - p[1]); const out: G[] = [...pair((s) => [put(block(0.5, 5.4, 0.5, 0.05), '#f4f4f0', [p[0] + Math.cos(a) * s * 6.2, 2.7, p[1] - Math.sin(a) * s * 6.2])]), put(block(12.9, 1.1, 0.4, 0.05), '#22242e', [p[0], 5.3, p[1]], 1, [0, a, 0])]; for (let i = 0; i < 24; i++) out.push(put(box, (i + (i >> 1)) % 2 ? '#ffffff' : '#22242e', [p[0] + Math.cos(a) * ((i % 12) - 5.5), 5.06 + (i >= 12 ? 0.5 : 0), p[1] - Math.sin(a) * ((i % 12) - 5.5)], [1, 0.5, 0.46], [0, a, 0])); return out }),
  ...COURSES.flatMap((c, k) => c.flatMap((p, i): G[] => { if (i % 3) return []; const [u, q, w] = [c[(i + c.length - 5) % c.length], c[(i + 1) % c.length], c[(i + 6) % c.length]]; const [a, d] = [Math.atan2(p[0] - u[0], p[1] - u[1]), Math.atan2(w[0] - p[0], w[1] - p[1])]; const bend = Math.atan2(Math.sin(d - a), Math.cos(d - a)); if (Math.abs(bend) < 0.42) return []; const n = Math.atan2(q[0] - p[0], q[1] - p[1]); const s = Math.sign(bend); const [x, z] = [p[0] - Math.cos(n) * s * (WIDE + 1.1), p[1] + Math.sin(n) * s * (WIDE + 1.1)]; if (offRoad(x, z) < WIDE + 0.6) return []; return [put(torus(0.42, 0.2), (i / 3 + k) % 2 ? '#e0403a' : '#f4f4f0', [x, 0.2, z], 1, flat), put(torus(0.42, 0.2), (i / 3 + k) % 2 ? '#f4f4f0' : '#e0403a', [x, 0.56, z], 1, flat)] })),
  // the mountains that go nowhere
  ...Array.from({ length: 15 }, (_, i) => { const a = PI + 0.25 + i * 0.19; const r = 112 + rnd(i) * 14; return put(new THREE.ConeGeometry(22 + rnd(i + 2) * 12, 26 + rnd(i + 5) * 20, 6), ['#7a9aa8', '#8aa8b0', '#6a8e9c'][i % 3], [Math.cos(a) * r, 8, Math.sin(a) * r * 0.86], 1, [0, i, 0]) }),
]
const layer = (n: number) => ({ depthWrite: false, polygonOffset: true, polygonOffsetFactor: -n, polygonOffsetUnits: -n * 6 })

export default function RoadWorld({ game }: { game: Game }) {
  const m = useMemo(() => { const s = sky(); return { land: land(), sky: s, verge: strip([0, 1], -WIDE - 1.1, WIDE + 1.1), tar: strip([0, 1], -WIDE, WIDE), edge: [strip([0, 1], WIDE - 0.55, WIDE - 0.38, true), strip([0, 1], -WIDE + 0.38, -WIDE + 0.55, true)], mid: strip([0, 1], -0.09, 0.09, true, 6) } }, [])
  const dome = useRef<THREE.Mesh>(null)
  // the horizon is further away here than anywhere else
  const camera = useThree((q) => q.camera) as THREE.PerspectiveCamera
  useEffect(() => {
    const was = camera.far
    camera.far = 320
    camera.updateProjectionMatrix()
    return () => { camera.far = was; camera.updateProjectionMatrix() }
  }, [camera])
  const marks = useRef<THREE.InstancedMesh>(null)
  const beam = useRef<THREE.Group>(null)
  const st = useMemo(() => ({ o: new THREE.Object3D(), n: 0, x: 0, z: 0 }), [])
  const [track, setTrack] = useState(game.race.track)
  useFrame(({ camera, clock }) => {
    const g = game.race
    if (g.track !== track) { setTrack(g.track); if (marks.current) marks.current.count = 0; st.n = 0 }
    dome.current?.position.set(camera.position.x, 0, camera.position.z)
    // rubber on the road where you slid
    if (marks.current && g.slide && Math.hypot(g.x - st.x, g.z - st.z) > 0.55) {
      const mesh = marks.current
      for (const s of [1, -1]) { st.o.position.set(g.x - Math.cos(g.yaw) * s * 0.7 - Math.sin(g.yaw), g.y + 0.06, g.z + Math.sin(g.yaw) * s * 0.7 - Math.cos(g.yaw)); st.o.rotation.set(0, Math.atan2(g.vx, g.vz), 0); st.o.scale.set(0.2, 0.01, 0.75); st.o.updateMatrix(); mesh.setMatrixAt(st.n % 240, st.o.matrix); st.n++ }
      mesh.count = Math.min(240, st.n)
      mesh.instanceMatrix.needsUpdate = true
      Object.assign(st, { x: g.x, z: g.z })
    }
    if (beam.current) { const p = g.job && PLACES[g.job.call.to]; beam.current.visible = !!p && g.mode === 'free'; if (p) { beam.current.position.set(p.x, 0, p.z); beam.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.04) } }
  })
  return (
    <>
      {track && <Course key={track.id} t={track} />}
      {!track && <color attach="background" args={['#cfe4ec']} />}
      {!track && <fog attach="fog" args={['#cfe4ec', 70, 215]} />}
      <group visible={!track}>
      <Town game={game} />
      <mesh ref={dome} renderOrder={-9}><sphereGeometry args={[230, 24, 14]} /><meshBasicMaterial map={m.sky} side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={flat} receiveShadow renderOrder={-8}><planeGeometry args={[184, 184]} /><meshStandardMaterial map={m.land} roughness={1} /></mesh>
      <mesh geometry={m.verge} receiveShadow renderOrder={-7}><meshStandardMaterial color="#c8b48c" roughness={1} side={THREE.DoubleSide} {...layer(1)} /></mesh>
      <mesh geometry={m.tar} receiveShadow renderOrder={-6}><meshStandardMaterial color="#5a5e6a" roughness={0.9} side={THREE.DoubleSide} {...layer(2)} /></mesh>
      {[...m.edge, m.mid].map((g, i) => <mesh key={i} geometry={g} renderOrder={-5}><meshStandardMaterial color={i === 2 ? '#ffd45a' : '#f4f4f0'} roughness={0.8} side={THREE.DoubleSide} {...layer(3)} /></mesh>)}
      </group>
      <instancedMesh ref={marks} args={[box, undefined, 240]} count={0} frustumCulled={false}><meshBasicMaterial color="#26282f" transparent opacity={0.55} depthWrite={false} /></instancedMesh>
      <group visible={!track}>
      <Solid rough={0.75} build={houses} />
      <Solid rough={0.9} build={trees} />
      <Solid rough={0.7} build={sights} />
      <Lit color={[2.4, 2, 1]} build={() => [put(prism(1, 1, 1.2, 12), '#fff', [80, 11, -14])]} />
      {/* home, and somewhere to be */}
      <Spin f={(g, t) => { g.position.set(-52, 2.1, 9); g.rotation.set(0, PI / 2 + 0.4, t * 0.6) }}><Lit color={[0.6, 1.8, 2.8]} build={() => [put(torus(1.8, 0.09), '#fff'), put(torus(1.5, 0.03), '#fff')]} /></Spin>
      <group ref={beam} visible={false}><mesh position={[0, 9, 0]}><cylinderGeometry args={[2.6, 2.6, 18, 24, 1, true]} /><meshBasicMaterial color={[1.5, 0.6, 2.2]} transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} fog={false} /></mesh><mesh rotation={flat} position={[0, 0.09, 0]}><ringGeometry args={[5.8, 6.4, 40]} /><meshBasicMaterial color={[1.6, 0.6, 2.3]} toneMapped={false} /></mesh></group>
      </group>
      <Yours game={game} />
      {RACERS.map((r, i) => (
        <Spin key={r.id} f={(g, t) => { const q = game.race.racers[i]; g.visible = !game.race.track || game.race.rival === q; g.position.set(q.x, q.y + Math.abs(Math.sin(t * 15 + i)) * 0.03 * Math.min(1, q.v / 5), q.z); g.rotation.set(q.tilt, q.yaw, 0, 'YXZ') }}>
          <Solid rough={0.4} metal={r.id === 'when' ? 0.5 : 0.1} build={BODY[r.id].body} />{r.id !== 'stone' && <Lit color={BODY[r.id].color} build={BODY[r.id].lit} />}
          <group position={[0, CAR[r.id].seat - 0.1, -0.2]}><Solid rough={0.65} build={DRIVER[r.id]} /></group>
        </Spin>
      ))}
    </>
  )
}
const FLAMES = 16
function Yours({ game }: { game: Game }) {
  const g = useRef<THREE.Group>(null)
  const cars = useRef<(THREE.Group | null)[]>([])
  const own = useRef<(THREE.Group | null)[]>([])
  const puff = useRef<THREE.InstancedMesh>(null)
  const fire = useRef<THREE.Group>(null)
  const st = useMemo(() => ({ lean: 0, o: new THREE.Object3D(), p: Array.from({ length: FLAMES }, () => ({ x: 0, z: 0, t: 9 })), n: 0, last: 0 }), [])
  useFrame(({ clock }, dt) => {
    const [r, t] = [game.race, clock.elapsedTime]
    const s = -r.vx * Math.cos(r.yaw) + r.vz * Math.sin(r.yaw)
    st.lean += (THREE.MathUtils.clamp(s * 0.02, -0.12, 0.12) - st.lean) * Math.min(1, dt * 8)
    if (g.current) { g.current.position.set(r.x, r.y + Math.abs(Math.sin(t * 17)) * 0.03 * Math.min(1, Math.abs(r.speed) / 6), r.z); g.current.rotation.set(r.tilt, r.yaw, st.lean, 'YXZ') }
    CARS.forEach((id, i) => { const c = cars.current[i]; if (c) c.visible = !game.own && id === r.car })
    VEHICLES.forEach((id, i) => { const c = own.current[i]; if (c) c.visible = id === game.own })
    if (fire.current) { fire.current.visible = r.fast || r.push > 0; fire.current.scale.set(1, 1, 0.8 + Math.sin(t * 50) * 0.25) }
    st.last += dt
    if (r.slide && Math.abs(s) > 1 && st.last > 0.05) { st.last = 0; const k = st.n++ % 2 ? 1 : -1; st.p[st.n % FLAMES] = { x: r.x - Math.sin(r.yaw) * 1.3 - Math.cos(r.yaw) * k * 0.8, z: r.z - Math.cos(r.yaw) * 1.3 + Math.sin(r.yaw) * k * 0.8, t: 0 } }
    if (puff.current) {
      st.p.forEach((q, i) => { q.t += dt; const u = q.t / 0.8; st.o.position.set(q.x, r.y + 0.3 + u * 0.8, q.z); st.o.scale.setScalar(u < 1 ? 0.25 + Math.sin(u * PI) * 0.55 : 0.0001); st.o.updateMatrix(); puff.current!.setMatrixAt(i, st.o.matrix) })
      puff.current.instanceMatrix.needsUpdate = true
    }
  }, -0.5)
  return (
    <>
      <group ref={g}>
        {CARS.map((id, i) => <group key={id} ref={(e) => { cars.current[i] = e }} visible={false}><Solid rough={0.4} metal={id === 'when' ? 0.5 : 0.1} build={BODY[id].body} />{id !== 'stone' && <Lit color={BODY[id].color} build={BODY[id].lit} />}</group>)}
        {/* somebody who came with a car of their own drives that */}
        {VEHICLES.map((id, i) => <group key={id} ref={(e) => { own.current[i] = e }} visible={false}><Vehicle3D id={id} game={game} /></group>)}
        <group ref={fire} position={[0, 0.45, -1.7]} visible={false}><Lit color={[0.7, 1.6, 3.2]} build={() => pair((s) => [bone('#fff', [s * 0.4, 0, 0], [s * 0.4, 0.05, -1.5], 0.2, 0.01)])} /></group>
      </group>
      <instancedMesh ref={puff} args={[rock, undefined, FLAMES]} frustumCulled={false}><meshBasicMaterial color="#f0f0ec" transparent opacity={0.4} depthWrite={false} /></instancedMesh>
    </>
  )
}
