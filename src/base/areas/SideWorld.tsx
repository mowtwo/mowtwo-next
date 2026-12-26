import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { FormId, Game, HeroId } from '../game'
import { rivalFrame } from '../acts'
import { Hero } from '../Hero'
import { plate, rock, solid } from '../shape'
import { SCROLLERS } from '../side'
import { BOXES, CAR, CAVE, COINS, DEN, DUMMY, END, FLAG, GATE, RIM, PLANKS, SLABS, snap, SNAPPER } from '../sideways'
import { FightFx } from './FightFx'
import { PropModel } from './FightProps'
import type { KitId } from '../kits'
import { Chatter, hop, type Move, One, shake } from './cast'
import { b, block, bone, hull, INK, mop, pair, person, prism, put, torus } from './person'
import { box, type G, Lit, painted, Solid, Spin } from './shared'

/** Three games in a row, all of them flat: the depth is only for looking at. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
const pick = (cs: string[], i: number) => cs[Math.floor(rnd(i) * cs.length)]
const [FRONT, BACK] = [1.9, -2.4]
const DEEP = FRONT - BACK
const MID = (FRONT + BACK) / 2

/* ---------- the ground, a block at a time ---------- */
const inSlab = (x: number, y: number) => SLABS.some(([a, c, d, e]) => x > a && x < c && y > d && y < e)
const ground = (): G[] => {
  const out: G[] = []
  // pipes and steps are not made of ground
  const bare = (x: number, y: number) => y > 0 || (y > CAVE && x > 4.5 && x < 10.5)
  for (let i = 0; i < END * 2; i++) for (let j = 1; j <= 10; j++) {
    const [x, y, n] = [-END + i + 0.5, -j + 0.5, i * 13.7 + j * 5.1]
    // the half blocks at the edges of the pits
    const [l, r] = [inSlab(x - 0.25, y), inSlab(x + 0.25, y)]
    if ((!l && !r) || bare(x, y) || (x < -12.5 || x > 12.5 ? j > 5 : j > 9)) continue
    const w = l && r ? 1 : 0.5
    const top = j === 1
    const c = x < -12 ? pick(top ? ['#e08a4a', '#d8803f'] : ['#c8703a', '#b8622f', '#d07a42'], n) : x < 19.5 ? (y > -2 ? pick(['#8a5f3c', '#7a5232', '#94683f'], n) : pick(['#5f6470', '#6c727e', '#555a66'], n)) : pick(['#6a6e7c', '#626674'], n)
    out.push(put(block(w - 0.03, 0.97, DEEP, 0.05), c, [x + (l && r ? 0 : l ? -0.25 : 0.25), y, MID]))
    if (top && x < 19.5) out.push(put(block(w, 0.26, DEEP + 0.12, 0.05), x < -12 ? '#5ac04a' : '#4aa84a', [x + (l && r ? 0 : l ? -0.25 : 0.25), -0.12, MID]))
    // ore in the stone
    if (x > -12 && x < 12.5 && y < CAVE && rnd(n + 3) > 0.72) for (let k = 0; k < 3; k++) out.push(put(box, pick(['#e8b83a', '#7ad8e8', '#d8703a', '#e84a5a'], n), [x - 0.25 + rnd(n + k) * 0.5, y - 0.2 + rnd(n + k * 2) * 0.4, FRONT], [0.16, 0.14, 0.06]))
  }
  // the thin roof of the mine, where the blocks do not fit
  for (let x = -11.5; x < 3.5; x++) if (x < -9 || x > -6) out.push(put(block(0.97, 0.6, DEEP, 0.05), pick(['#5f6470', '#6c727e'], x), [Math.min(x, 3), -1.3, MID]))
  // steps out of the mine
  SLABS.slice(-4).forEach(([a, c, d, e], i) => { for (let y = d; y < e; y += 1.2) out.push(put(block(c - a - 0.03, 1.17, DEEP, 0.05), pick(['#6c727e', '#5f6470', '#787e8a'], i + y), [(a + c) / 2, y + 0.6, MID])) })
  // the wall behind the mine
  out.push(put(box, '#2c2a36', [0, -3.6, BACK - 0.1], [24.4, 5.2, 0.2]))
  for (let i = 0; i < 46; i++) out.push(put(block(0.95, 0.95, 0.16, 0.04), pick(['#38353f', '#33303c', '#403c48'], i), [-11.5 + (i * 7) % 23, -5.5 + Math.floor(rnd(i) * 4), BACK + 0.02]))
  return out
}
/** pipes, bricks, a castle, one hill with eyes */
const plumbing = (): G[] => [
  ...([[-37.2, 1.5], [-25.2, 2.1]] as const).flatMap(([x, h]) => [put(prism(0.66, 0.66, h - 0.4, 16), '#3aa848', [x, (h - 0.4) / 2, 0]), put(prism(0.8, 0.8, 0.45, 16), '#4ac058', [x, h - 0.225, 0]), put(prism(0.6, 0.6, 0.02, 16), '#143a1c', [x, h + 0.005, 0]), put(box, '#8af08a', [x - 0.3, (h - 0.4) / 2, 0.6], [0.1, h - 0.45, 0.06])]),
  ...([[-17.5, 1], [-16.5, 1], [-16.5, 2]] as const).map(([x, y]) => put(block(0.97, 0.97, 1.6, 0.07), '#d8a060', [x, y - 0.5, 0])),
  // the castle that is not the right one
  ...[[-14.6, 1.6, 3.2], [-12.6, 1.6, 3.2]].map(([x, w, h]) => put(block(w, h, 1.4, 0.03), '#c87a58', [x, h / 2, -3.4])), put(block(1, 2.4, 1.2, 0.02), '#b86a4a', [-13.6, 1.2, -3.5]), put(block(1.5, 1.5, 1.3, 0.03), '#c87a58', [-13.6, 4, -3.4]), ...[-15.2, -14.6, -14, -13.2, -12.6, -12].map((x) => put(block(0.38, 0.4, 1.3, 0.02), '#d88a68', [x, 3.4, -3.4])), ...[-14.1, -13.6, -13.1].map((x) => put(block(0.32, 0.35, 1.2, 0.02), '#d88a68', [x, 4.9, -3.4])), put(prism(0.45, 0.45, 0.08, 12), INK, [-13.6, 1.15, -2.85], 1, [PI / 2, 0, 0]), put(box, INK, [-13.6, 0.6, -2.86], [0.9, 1.2, 0.08]), bone('#e8e8ec', [-13.6, 4.8, -3.4], [-13.6, 6.2, -3.4], 0.04, 0.04), put(solid([[0, 0, 0], [0, 0.5, 0], [0.75, 0.25, 0], [0, 0, 0.03], [0, 0.5, 0.03], [0.75, 0.25, 0.03]]), '#e04a3a', [-13.58, 5.65, -3.4]),
  // hills and bushes, all with the same face
  ...([[-44, 2.6], [-31.6, 1.7], [-20, 2.9]] as const).flatMap(([x, r]) => [put(new THREE.SphereGeometry(r, 14, 9), '#6ac85a', [x, 0, -5.4], [1, 1.25, 0.6]), ...pair((s) => [b('#234a24', [x + s * 0.3, r * 0.72, -5.4 + r * 0.5], [0.09, 0.24, 0.05])])]), ...[-40.6, -34.8, -23, -18.8].flatMap((x) => [-0.55, 0, 0.55].map((d) => b('#4ab04a', [x + d, 0.12 + (d ? 0 : 0.18), -2.9], [0.5, 0.42, 0.4]))),
]
const mining = (): G[] => [
  ...PLANKS.filter((p) => p[2] > DEN / 2).flatMap(([a, c, y], i) => Array.from({ length: Math.round(c - a) }, (_, k) => put(block(0.95, 0.18, i < 2 ? DEEP - 0.2 : 1.5, 0.03), k % 2 ? '#b8854a' : '#a8743c', [a + k + 0.5, y - 0.09, i < 2 ? MID : 0]))),
  // square trees, a hut with no door, a work bench, a chest
  ...([[-5.2, 3.4], [2.6, 4.2], [12.2, 3.2], [17.6, 3.8]] as const).flatMap(([x, h], i) => [put(block(0.46, h, 0.46, 0.03), '#7a5232', [x, h / 2, -3.4]), ...[[0, 0, 2.4, 1.2], [-0.3, 0.8, 1.7, 0.9], [0.2, 1.4, 1, 0.6]].map(([dx, dy, w, hh]) => put(block(w, hh, 1.5, 0.05), pick(['#4aa84a', '#3f983f', '#5ab854'], i + dy), [x + dx, h + dy, -3.4]))]),
  put(block(4, 0.2, 1.4, 0.02), '#8a5f3c', [14.9, 4.6, -3.2]), ...pair((s) => [put(block(0.3, 4.5, 0.4, 0.02), '#9a6d45', [14.9 + s * 1.8, 2.3, -3.2])]), put(box, '#5a4030', [14.9, 2.3, -3.7], [3.4, 4.4, 0.1]), put(solid([[-2.4, 0, -0.8], [2.4, 0, -0.8], [-2.4, 0, 0.8], [2.4, 0, 0.8], [0, 1.5, -0.8], [0, 1.5, 0.8]]), '#b8503a', [14.9, 4.7, -3.2]), put(block(1.1, 0.12, 0.6, 0.02), '#a8743c', [14.2, 0.75, -2.9]), ...pair((s) => [put(box, '#8a5f3c', [14.2 + s * 0.42, 0.36, -2.9], [0.12, 0.72, 0.45])]),
  put(block(1, 0.62, 0.7, 0.05), '#a8703a', [-10.9, CAVE + 0.32, -1.5]), put(box, '#3a2a1c', [-10.9, CAVE + 0.42, -1.5], [1.04, 0.05, 0.74]), put(block(0.14, 0.2, 0.06), '#e8b83a', [-10.9, CAVE + 0.42, -1.13]),
  // the ore nobody can mine, pit props, icicles
  ...Array.from({ length: 7 }, (_, i) => put(rock, i % 2 ? '#8a5ae8' : '#6a3ac8', [2.6 + (rnd(i) - 0.5) * 0.9, CAVE + 0.25 + rnd(i + 3) * 0.7, -1.3 + (rnd(i + 7) - 0.5) * 0.4], 0.26)), ...[-7.6, 1].flatMap((x) => [put(box, '#7a5232', [x, CAVE + 2.1, -2.1], [0.24, 4.2, 0.24]), put(box, '#7a5232', [x + 1.6, CAVE + 2.1, -2.1], [0.24, 4.2, 0.24]), put(box, '#8a5f3c', [x + 0.8, CAVE + 4.2, -2.1], [2.2, 0.26, 0.28])]), ...[-11, -5, -4.4, -0.2, 3].map((x) => put(solid([[-0.18, 0, -0.15], [0.18, 0, -0.15], [0, 0, 0.2], [0, -0.7, 0]]), '#5f6470', [x, -1.6, -1])),
]
const street = (): G[] => [
  put(box, '#b8a488', [35, 0.03, MID], [26.8, 0.06, DEEP]), ...Array.from({ length: 13 }, (_, i) => put(box, i % 2 ? '#c8b498' : '#ac987c', [22.6 + i * 2, 0.05, MID], [1.94, 0.06, DEEP - 0.1])), put(box, '#d8c8a8', [35, -0.2, FRONT + 0.08], [27, 0.5, 0.16]),
  // a temple yard with too much in it: gate, lanterns, drum, a row of people who came to watch
  ...[27.6, 33.4, 39.2].map((x) => put(prism(0.24, 0.27, 4.6, 10), '#c83a2a', [x, 2.3, -3.6])), put(block(13.6, 0.36, 0.7, 0.04), '#a82a1e', [33.4, 4.5, -3.6]), put(solid([[-8, 0, -1.3], [8, 0, -1.3], [-8, 0, 1.3], [8, 0, 1.3], [-6.4, 1.4, 0], [6.4, 1.4, 0]]), '#3a5a6a', [33.4, 4.75, -3.6]), ...pair((s) => [bone('#3a5a6a', [33.4 + s * 7.6, 4.85, -3.6], [33.4 + s * 8.7, 5.5, -3.6], 0.18, 0.06)]),
  put(prism(0.75, 0.75, 0.7, 14), '#c83a2a', [30.5, 1.35, -3.3], 1, [PI / 2, 0, 0]), put(prism(0.68, 0.68, 0.74, 14), '#f0e0c0', [30.5, 1.35, -3.3], 1, [PI / 2, 0, 0]), ...pair((s) => [bone('#6a3a24', [30.5 + s * 0.8, 0, -3.3], [30.5 + s * 0.35, 0.9, -3.3], 0.09, 0.09)]),
  ...Array.from({ length: 9 }, (_, i) => { const [x, c] = [32 + i * 0.78, ['#4a6ab8', '#e8c23a', '#5aa85a', '#d86a9a', '#8a6ac8', '#e8883a'][i % 6]]; return [bone(c, [x, 0, -3.1], [x, 0.85 + rnd(i) * 0.2, -3.1], 0.26, 0.18), b(['#f0c49a', '#d8a078', '#8a5a3c'][i % 3], [x, 1.22 + rnd(i) * 0.2, -3.1], 0.2), b(['#2a1c14', '#6a4a24', '#1c1c24'][(i * 2) % 3], [x, 1.3 + rnd(i) * 0.2, -3.14], [0.21, 0.17, 0.2])] }).flat(),
  // the wall at the end and the cup behind it
  ...pair((s) => [put(prism(0.12, 0.14, 2.4, 8), '#8a92a0', [FLAG + 1.4 + s * 0.8, 1.2, -1.4])]), put(block(2.3, 0.7, 0.16, 0.03), '#2a4a9a', [FLAG + 1.4, 2.7, -1.4]), ...Array.from({ length: 10 }, (_, i) => put(box, (i % 2) === Math.floor(i / 5) % 2 ? '#ffffff' : INK, [FLAG + 0.55 + (i % 5) * 0.42, 2.85 - Math.floor(i / 5) * 0.3, -1.3], [0.42, 0.3, 0.04])), put(prism(0.3, 0.12, 0.4, 10), '#ffd23a', [FLAG + 0.2, 1.35, -1.4]), put(prism(0.05, 0.2, 0.3, 8), '#ffd23a', [FLAG + 0.2, 1.02, -1.4]), put(block(0.6, 0.85, 0.5, 0.03), '#6a3a24', [FLAG + 0.2, 0.43, -1.4]), ...pair((s) => [put(torus(0.13, 0.03), '#ffd23a', [FLAG + 0.2 + s * 0.34, 1.4, -1.4])]),
]
const cloud = (x: number, y: number, z: number, k: number): G[] => [-1, -0.3, 0.45, 1.05].map((d, i) => b('#ffffff', [x + d * k, y + [0, 0.32, 0.4, 0][i] * k, z], [0.72 * k, [0.42, 0.6, 0.62, 0.4][i] * k, 0.4]))
const sky = () => painted(2048, 512, (x) => {
  // each third its own hour of the day
  const grad = (from: string, to: string, a: number, w: number) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, from); g.addColorStop(1, to); x.fillStyle = g; x.fillRect(a, 0, w, 512) }
  grad('#5aa0f8', '#a8dcff', 0, 2048); 
  const over = (from: string, to: string, a: number, w: number) => { for (let i = 0; i < 24; i++) { x.globalAlpha = (i + 1) / 24; grad(from, to, a + i * 6, i === 23 ? w : 6) } x.globalAlpha = 1 }
  over('#3a78c8', '#9ad0c8', 720, 600); over('#f0703a', '#ffd48a', 1330, 720)
  // far hills, and roofs at the end
  for (const [c, base, amp, a, w] of [['#8ac8e0', 330, 40, 0, 860], ['#6ab0a0', 350, 60, 760, 680]] as const) { x.fillStyle = c; x.beginPath(); x.moveTo(a, 512); for (let i = 0; i <= w; i += 8) x.lineTo(a + i, base - Math.abs(Math.sin(i * 0.013 + a)) * amp - Math.sin(i * 0.004) * 20); x.lineTo(a + w, 512); x.fill() }
  x.fillStyle = '#ffe9b0'; x.beginPath(); x.arc(1700, 230, 74, 0, 7); x.fill()
  x.fillStyle = '#a8503a'; for (let i = 0; i < 15; i++) { const [a, h] = [1390 + i * 46, 60 + rnd(i) * 80]; x.fillRect(a, 440 - h, 40, h + 80); x.beginPath(); x.moveTo(a - 10, 440 - h); x.lineTo(a + 20, 420 - h); x.lineTo(a + 50, 440 - h); x.fill() }
})

/* ---------- who is about ---------- */
const greenbro = (): G[] => person({ skin: '#f8c49a', top: '#3aa848', legs: '#2a4ab0', boots: '#7a4a24', gloves: '#ffffff', arms: ['hips', [[0.44, 1.2, 0.1], [0.5, 1.62, 0.22]]], eyes: 'dots', mouth: 'smile', brow: '#4a2c14', extra: [
  b('#3aa848', [0, 1.84, -0.02], [0.25, 0.17, 0.25]), put(block(0.34, 0.05, 0.2, 0.02), '#2f9040', [0, 1.78, 0.24], 1, [0.1, 0, 0]), b('#ffffff', [0, 1.87, 0.2], [0.085, 0.085, 0.03]), b('#f0b088', [0, 1.63, 0.24], [0.075, 0.065, 0.08]), ...pair((s) => [b('#4a2c14', [s * 0.07, 1.57, 0.21], [0.075, 0.035, 0.03]), put(block(0.07, 0.42, 0.03, 0.01), '#2a4ab0', [s * 0.11, 1.2, 0.15]), b('#ffd23a', [s * 0.11, 1.08, 0.17], 0.035)]), put(block(0.36, 0.22, 0.05, 0.02), '#2a4ab0', [0, 1.0, 0.14]),
] })
const toadling = (): G[] => [bone('#ffffff', [0, 0.12, 0], [0, 0.55, 0], 0.26, 0.2), ...pair((s) => [b('#7a4a24', [s * 0.12, 0.07, 0.04], [0.1, 0.07, 0.14]), bone('#2a4ab0', [s * 0.16, 0.6, 0.1], [s * 0.18, 0.3, 0.17], 0.08, 0.09), bone('#f8d0ac', [s * 0.22, 0.5, 0], [s * 0.4, 0.72, 0.14], 0.06, 0.07)]), b('#f8d0ac', [0, 0.82, 0], [0.27, 0.25, 0.24]), ...pair((s) => [b(INK, [s * 0.09, 0.84, 0.23], [0.024, 0.06, 0.015])]), b('#ffffff', [0, 1.18, -0.02], [0.5, 0.36, 0.48]), ...[[0, 0.42], [1.4, 0.44], [-1.4, 0.44], [PI, 0.4]].map(([a, r]) => b('#e0402a', [Math.sin(a) * r, 1.2, Math.cos(a) * r - 0.02], [0.17 - Math.abs(Math.sin(a)) * 0.1, 0.17, 0.17 - Math.abs(Math.cos(a)) * 0.1])), b('#e0402a', [0, 1.5, -0.02], [0.2, 0.06, 0.2])]
const digger = (): G[] => [
  put(box, '#f0c090', [0, 1.62, 0], [0.42, 0.42, 0.36]), put(box, '#e8b83a', [0, 1.87, 0], [0.5, 0.16, 0.46]), put(box, '#c8982a', [0, 1.8, 0.1], [0.54, 0.05, 0.6]), ...pair((s) => [put(box, '#ffffff', [s * 0.1, 1.64, 0.185], [0.1, 0.1, 0.01]), put(box, '#4a3a2a', [s * 0.08, 1.63, 0.19], [0.05, 0.08, 0.01]), put(box, '#6a4a34', [s * 0.12, 0.42, 0], [0.19, 0.78, 0.22]), put(box, '#a85a3a', [s * 0.31, 1.24, 0.06], [0.15, 0.28, 0.2])]), put(box, '#6a4426', [0, 1.46, 0.17], [0.34, 0.14, 0.06]), put(box, '#a85a3a', [0, 1.12, 0], [0.46, 0.58, 0.26]), put(box, '#f0c090', [0.31, 1.2, 0.26], [0.13, 0.13, 0.36]), put(box, '#f0c090', [-0.31, 0.98, 0.02], [0.13, 0.34, 0.14]),
  put(box, '#8a5a34', [0.31, 1.45, 0.46], [0.06, 1, 0.06]), ...[-0.3, -0.15, 0, 0.15, 0.3].map((x) => put(box, '#7ad8e8', [0.31, 1.95 - Math.abs(x) * 0.5, 0.46 + x], [0.09, 0.12, 0.16])),
]
const referee = (): G[] => person({ skin: '#d8a078', top: '#f4f2ec', legs: '#22242e', boots: '#15161c', arms: ['point', [[0.46, 1.4, 0.05], [0.48, 1.8, 0.08]]], mouth: 'open', brow: '#1c1a1a', extra: [...mop('#1c1a1a', 1.69), ...[-0.12, 0, 0.12].map((x) => put(box, INK, [x, 1.18, 0.155], [0.055, 0.5, 0.02])), put(hull([[0.08, 0.02, 0], [0.08, -0.03, 0], [0.02, 0, 0.04]]), '#c8202a', [0, 1.44, 0.17])] })
/** red, round, never on holiday */
const redbro = (): G[] => person({ skin: '#f8c49a', top: '#d8302a', legs: '#2a4ab0', boots: '#7a4a24', gloves: '#ffffff', wide: 1.2, arms: ['hips', 'hips'], eyes: 'dots', mouth: 'smile', brow: '#4a2c14', extra: [
  b('#d8302a', [0, 1.84, -0.02], [0.26, 0.17, 0.26]), put(block(0.36, 0.05, 0.2, 0.02), '#b8241e', [0, 1.78, 0.24], 1, [0.1, 0, 0]), b('#ffffff', [0, 1.87, 0.21], [0.085, 0.085, 0.03]), b('#f0b088', [0, 1.63, 0.24], [0.085, 0.075, 0.09]), ...pair((s) => [b('#4a2c14', [s * 0.08, 1.56, 0.21], [0.09, 0.045, 0.03]), put(block(0.07, 0.42, 0.03, 0.01), '#2a4ab0', [s * 0.13, 1.2, 0.17]), b('#ffd23a', [s * 0.13, 1.08, 0.19], 0.035)]), put(block(0.42, 0.22, 0.05, 0.02), '#2a4ab0', [0, 1.0, 0.16]),
] })
/** the living room under the pipes */
const den = (): G[] => {
  const pipe = (x: number, h: number): G[] => [put(prism(0.66, 0.66, h - 0.4, 16), '#3aa848', [x, DEN + (h - 0.4) / 2, 0]), put(prism(0.8, 0.8, 0.45, 16), '#4ac058', [x, DEN + h - 0.225, 0]), put(prism(0.6, 0.6, 0.02, 16), '#143a1c', [x, DEN + h + 0.005, 0])]
  return [
    // everything outside is earth
    put(box, '#141824', [-28.5, DEN + 3, BACK - 1.2], [70, 34, 0.2]), put(box, '#1c2234', [-28.5, DEN - 5, MID], [64, 8, DEEP]), put(box, '#1c2234', [-28.5, DEN + 10.6, MID], [64, 8.4, DEEP]), ...pair((s) => [put(box, '#1c2234', [-28.5 + s * 22, DEN + 3, MID], [19, 7, DEEP])]),
    ...Array.from({ length: 25 }, (_, i) => [put(block(0.97, 0.97, DEEP, 0.05), pick(['#2f6ab8', '#3a78c8', '#2a5ea8'], i), [-40.5 + i, DEN - 0.5, MID]), put(block(0.97, 0.97, DEEP, 0.05), pick(['#2f6ab8', '#3a78c8'], i + 9), [-40.5 + i, DEN + 6.9, MID])]).flat(),
    ...Array.from({ length: 6 }, (_, i) => [-39.5, -17.1].map((x) => put(block(0.97, 1.04, DEEP, 0.05), pick(['#2f6ab8', '#2a5ea8'], i + x), [x, DEN + 0.53 + i * 1.06, MID]))).flat(),
    put(box, '#24406e', [-28.4, DEN + 3.2, BACK], [22, 6.4, 0.12]), ...Array.from({ length: 44 }, (_, i) => put(block(1.9, 0.62, 0.1, 0.02), pick(['#28487a', '#223c68', '#2c4e84'], i * 3), [-38 + (i % 11) * 1.95 + (Math.floor(i / 11) % 2) * 0.6, DEN + 0.6 + Math.floor(i / 11) * 1.5, BACK + 0.08])),
    ...pipe(-37.5, 1.4), ...pipe(-20, 1.4), ...Array.from({ length: 3 }, (_, i) => put(block(0.95, 0.18, 1.5, 0.03), i % 2 ? '#b8854a' : '#a8743c', [-28.9 + i, DEN + 2.51, 0])),
    // the flower pot
    put(prism(0.72, 0.52, 0.8, 14), '#c86a3a', [-24, DEN + 0.4, 0]), put(prism(0.8, 0.8, 0.24, 14), '#d87a48', [-24, DEN + 0.88, 0]), put(prism(0.66, 0.66, 0.02, 14), '#3a2416', [-24, DEN + 1.005, 0]),
    // sofa, telly with one channel, a plunger on a plinth, spare hats
    put(block(2.6, 0.5, 0.9, 0.12), '#c8382e', [-33.6, DEN + 0.42, -1.75]), put(block(2.6, 0.9, 0.3, 0.1), '#a82a22', [-33.6, DEN + 0.9, -2.1]), ...pair((s) => [put(block(0.32, 0.8, 0.95, 0.1), '#a82a22', [-33.6 + s * 1.35, DEN + 0.55, -1.75])]), put(block(1.2, 0.5, 0.6, 0.04), '#7a5232', [-30.3, DEN + 0.25, -1.9]), put(block(1, 0.8, 0.6, 0.08), '#2a2c38', [-30.3, DEN + 0.92, -1.9]), ...pair((s) => [bone('#c8ccd4', [-30.3, DEN + 1.3, -1.9], [-30.3 + s * 0.35, DEN + 1.85, -1.9], 0.02, 0.012)]),
    put(prism(0.3, 0.36, 0.7, 6), '#e8e4da', [-22, DEN + 0.35, -1.8]), put(prism(0.12, 0.24, 0.2, 12), '#c8202a', [-22, DEN + 0.82, -1.8]), bone('#e8b83a', [-22, DEN + 0.9, -1.8], [-22, DEN + 1.7, -1.8], 0.045, 0.045),
  ]
}
const snapper = (): G[] => [bone('#3aa848', [0, -1.1, 0], [0, 0.1, 0], 0.1, 0.12), ...pair((s) => [put(hull([[0.16, 0, 0], [0.05, 0.1, 0.12], [0.3, 0.25, 0]]), '#4ac058', [s * 0.1, -0.45, 0])])]
const jaw = (up: 1 | -1) => (): G[] => [b('#d8302a', [0, up * 0.13, 0], [0.4, 0.27, 0.38]), put(box, '#ffffff', [0, up * 0.02, 0.06], [0.68, 0.06, 0.62]), ...[-0.22, 0.02, 0.24].map((x, i) => b('#ffffff', [x, up * (0.24 + (i % 2) * 0.08), 0.22 - Math.abs(x) * 0.2], [0.08, 0.06, 0.05])), ...[-0.24, -0.08, 0.08, 0.24].map((x) => put(solid([[-0.06, 0, 0], [0.06, 0, 0], [0, 0, 0.06], [0, -up * 0.13, 0.02]]), '#ffffff', [x, 0, 0.3]))]
/** a wooden man who has never once hit back */
const dummy = (): G[] => [put(prism(0.5, 0.6, 0.2, 10), '#6a4a2c', [0, 0.1, 0]), bone('#a8743c', [0, 0.2, 0], [0, 1.5, 0], 0.17, 0.19), b('#d8b070', [0, 1.72, 0], [0.24, 0.26, 0.23]), ...pair((s) => [bone('#8a5f3c', [0, 1.2, 0], [s * 0.6, 1.3, 0.1], 0.065, 0.06), put(plate([[-0.05, 0.05], [0.05, -0.05]].flatMap(([a, c]) => [[a - 0.012, c + 0.012], [a + 0.012, c - 0.012]]) as [number, number][], 0.02), INK, [s * 0.09, 1.76, 0.22])]), put(prism(0.27, 0.27, 0.2, 12), '#c8202a', [0, 0.95, 0]), put(prism(0.14, 0.14, 0.03, 12), '#f4f0e6', [0, 0.95, 0.27], 1, [PI / 2, 0, 0])]
const poke: Move = (g, t, p) => { g.rotation.z = Math.sin(t * 1.3) * 0.02; g.position.y = Math.abs(Math.sin(p * 8)) * 0.12 * shake(p) }
const ACTS: Record<string, [() => G[], Move, number]> = {
  greenbro: [greenbro, hop, 0], redbro: [redbro, (g, t, p) => { g.position.y = DEN + Math.abs(Math.sin(t * 2.2)) * 0.04 + Math.abs(Math.sin(p * 8)) * 0.3 * shake(p) }, DEN], toadling: [toadling, hop, 0], digger: [digger, (g, t, p) => { g.position.y = CAVE + Math.abs(Math.sin(p * 8)) * 0.12 * shake(p); g.rotation.x = Math.max(0, Math.sin(t * 3)) * 0.22 }, CAVE], referee: [referee, poke, 0],
}
const capBody = (): G[] => [bone('#f4d8a8', [0, 0.1, 0], [0, 0.42, 0], 0.22, 0.2), ...pair((s) => [b('#2a1a14', [s * 0.17, 0.08, 0.05], [0.15, 0.09, 0.2]), b('#ffffff', [s * 0.12, 0.62, 0.34], [0.08, 0.12, 0.04]), b(INK, [s * 0.1, 0.61, 0.38], [0.035, 0.07, 0.02]), bone(INK, [s * 0.05, 0.72, 0.36], [s * 0.24, 0.82, 0.3], 0.03, 0.03), put(hull([[0.03, 0, 0], [0, 0.09, 0], [0, 0, 0.03]]), '#ffffff', [s * 0.12, 0.42, 0.32])]), b('#a8603a', [0, 0.66, 0], [0.42, 0.34, 0.38])]
const slimeBody = (): G[] => [b('#5a9af0', [0, 0.3, 0], [0.44, 0.34, 0.4]), b('#a8d0ff', [-0.14, 0.44, 0.24], [0.09, 0.06, 0.05]), ...pair((s) => [b(INK, [s * 0.12, 0.32, 0.38], [0.04, 0.07, 0.02])])]
const carBody = (): G[] => [
  put(block(3.2, 0.62, 1.4, 0.14), '#e8c23a', [0, 0.72, 0]), put(hull([[0.95, 0, 0.6], [0.95, 0, -0.6], [0.6, 0.55, 0.5], [0.6, 0.55, -0.5]]), '#e8c23a', [-0.15, 1, 0]), ...pair((s) => [put(box, '#8ad0f0', [-0.15 + s * 0.38, 1.24, 0.6], [0.6, 0.32, 0.05], [-0.16, 0, 0]), put(prism(0.34, 0.34, 0.24, 14), '#22242e', [s * 1, 0.36, 0.66], 1, [PI / 2, 0, 0]), put(prism(0.16, 0.16, 0.26, 10), '#c8ccd4', [s * 1, 0.36, 0.67], 1, [PI / 2, 0, 0]), put(prism(0.34, 0.34, 0.24, 14), '#22242e', [s * 1, 0.36, -0.66], 1, [PI / 2, 0, 0])]), put(block(0.2, 0.16, 1.44, 0.04), '#c8ccd4', [1.6, 0.52, 0]), put(block(0.2, 0.16, 1.44, 0.04), '#c8ccd4', [-1.6, 0.52, 0]), b('#fff8d0', [1.58, 0.78, 0.45], 0.11), put(box, INK, [0.2, 0.72, 0.71], [0.18, 0.04, 0.03]),
]

export default function SideWorld({ game, who, kit }: { game: Game; who: { id: HeroId | FormId; mode: number }; kit: KitId }) {
  const m = useMemo(() => ({ sky: sky() }), [])
  // the map starts afresh every time you come in; the numbers live in the game
  const s = game.side
  const [coins, boxes, dots] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const o = useMemo(() => new THREE.Object3D(), [])
  const lamps = useRef<(THREE.PointLight | null)[]>([])
  const glow = useMemo(() => [new THREE.Color(3, 1.9, 0.5), new THREE.Color(0.6, 1.7, 3), new THREE.Color(3, 2.8, 2.2)], [])
  const shade = useMemo(() => [new THREE.Color('#ffc02a'), new THREE.Color('#9a7450')], [])
  useFrame(() => {
    if (coins.current) {
      COINS.forEach(([x, y], i) => { o.position.set(x, y, 0); o.rotation.set(PI / 2, 0, s.t * 3 + i * 0.3); o.scale.setScalar(s.coins.has(i) ? 0.0001 : 1); o.updateMatrix(); coins.current!.setMatrixAt(i, o.matrix) })
      BOXES.forEach((q, i) => {
        // what comes out of the box goes up, turns over, and is gone
        const u = s.bumped.has(i) ? (s.t - s.bumped.get(i)!) / 0.6 : 2
        o.position.set(q.x + 0.5, q.y + 1.3 + Math.sin(Math.min(1, u) * PI) * 1.2, 0); o.rotation.set(PI / 2, 0, u * 14); o.scale.setScalar(u < 1 && q.in === 'coin' ? 1.1 : 0.0001); o.updateMatrix(); coins.current!.setMatrixAt(COINS.length + i, o.matrix)
      })
      coins.current.instanceMatrix.needsUpdate = true
    }
    if (boxes.current) {
      BOXES.forEach((q, i) => { const u = s.bumped.has(i) ? (s.t - s.bumped.get(i)!) / 0.25 : 1; o.position.set(q.x + 0.5, q.y + 0.5 + (u < 1 ? Math.sin(u * PI) * 0.3 : 0), 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); boxes.current!.setMatrixAt(i, o.matrix); boxes.current!.setColorAt(i, shade[s.bumped.has(i) ? 1 : 0]) })
      boxes.current.instanceMatrix.needsUpdate = true
      if (boxes.current.instanceColor) boxes.current.instanceColor.needsUpdate = true
    }
    if (dots.current) {
      // rays from where a blow lands, a ring behind them, and a flash in the middle
      let n = 0
      for (const q of s.sparks) {
        const u = q.t / 0.26
        if (u >= 1) continue
        for (let i = 0; i < PUFFS; i++) {
          const a = i * (PI * 2 / PUFFS) + q.x
          const k = (0.25 + (1 - (1 - u) ** 3) * (0.8 + (i % 3) * 0.35)) * q.size
          o.position.set(q.x + Math.cos(a) * k, q.y + Math.sin(a) * k, 0.55)
          o.rotation.set(0, 0, a)
          o.scale.set(0.5 * q.size * (1 - u), 0.09 * q.size * (1 - u * 0.6), 0.05)
          o.updateMatrix(); dots.current.setMatrixAt(n, o.matrix); dots.current.setColorAt(n++, glow[q.blue ? 1 : i % 3 ? 0 : 2])
        }
        o.position.set(q.x, q.y, 0.5); o.rotation.set(0, 0, PI / 4 + q.y); o.scale.setScalar(Math.max(0.001, 0.75 * q.size * (1 - u * 2.4))); o.scale.z = 0.05; o.updateMatrix(); dots.current.setMatrixAt(n, o.matrix); dots.current.setColorAt(n++, glow[2])
      }
      // gathering it
      const q = s.move
      if (q && q.m.rank > 2 && q.t < q.m.at) for (let i = 0; i < PUFFS; i++) { const [a, k] = [i * 0.524 + s.t * 3, 1.4 * (1 - ((q.t * 3 + i * 0.13) % 1))]; o.position.set(game.x - s.dir * 0.35 + Math.cos(a) * k, s.y + 0.75 + Math.sin(a) * k, 0.4); o.rotation.set(0, 0, a); o.scale.set(0.3, 0.05, 0.05); o.updateMatrix(); dots.current.setMatrixAt(n, o.matrix); dots.current.setColorAt(n++, glow[2]) }
      dots.current.count = n
      dots.current.instanceMatrix.needsUpdate = true
      if (dots.current.instanceColor) dots.current.instanceColor.needsUpdate = true
    }
    // the two lamps are wherever you are
    const under = game.height < -15
    lamps.current.forEach((p, i) => p?.position.set(under ? [-34, -24][i] : [-8, 1][i], under ? DEN + 4.6 : -3.4, under ? 1.4 : 0.6))
  }, -0.5)
  return (
    <>
      <color attach="background" args={['#8accf8']} />
      <mesh position={[0, 4, -26]}><planeGeometry args={[150, 40]} /><meshBasicMaterial map={m.sky} toneMapped={false} /></mesh>
      <Solid rough={0.85} build={ground} />
      <Solid rough={0.5} build={plumbing} />
      <Solid rough={0.8} build={mining} />
      <Solid rough={0.6} build={street} />
      <Solid rough={0.7} build={den} />
      <Lit color={[0.6, 1.5, 0.9]} build={() => [put(box, '#fff', [-30.35, DEN + 0.94, -1.58], [0.7, 0.5, 0.02])]} />
      <Spin f={(g) => { const k = snap(game.side.t); g.position.set(SNAPPER.x, SNAPPER.top - 0.75 + k * 1.5, 0); g.visible = k > 0.02 }}>
        <Solid rough={0.45} build={snapper} />
        {([1, -1] as const).map((up) => <Spin key={up} f={(g, t) => { g.position.y = 0.38; g.rotation.x = -up * (0.25 + Math.abs(Math.sin(t * 7)) * 0.45) }}><Solid rough={0.45} build={jaw(up)} /></Spin>)}
      </Spin>
      <Spin f={(g) => { const u = game.side.dummy; g.position.set(DUMMY, 0, -0.9); g.rotation.z = u < 1.2 ? -game.side.dir * Math.exp(-u * 3.5) * Math.cos(u * 16) * 0.5 : 0 }}><Solid rough={0.8} build={dummy} /></Spin>
      <Spin f={(g, t) => { g.position.x = Math.sin(t * 0.05) * 3 }}><Lit color={[0.95, 0.97, 1]} build={() => [[-43, 6.4, 1.2], [-35, 7.4, 0.9], [-27, 6.2, 1.3], [-19, 7.2, 1], [-7, 6.8, 1.2], [5, 7.4, 1], [12, 6.6, 0.9]].flatMap(([x, y, k]) => cloud(x, y, -8, k))} /></Spin>
      <Lit color={[2.4, 1.3, 0.5]} build={() => [[-10, -3.4], [-4.6, -3.4], [3.6, -3.2]].map(([x, y]) => put(rock, '#fff', [x, y, -2], 0.15)).concat([26, 29, 32, 35, 38, 41].map((x) => put(new THREE.SphereGeometry(0.27, 10, 7), '#fff', [x, 3.75 + Math.sin(x) * 0.12, -2.9], [1, 1.2, 1])))} />
      <Solid build={() => [[-10, -3.4], [-4.6, -3.4], [3.6, -3.2]].map(([x, y]) => bone('#7a5232', [x, y - 0.5, -2.2], [x, y - 0.1, -2.02], 0.05, 0.05))} />
      <pointLight ref={(p) => void (lamps.current[0] = p)} position={[-8, -3.4, 0.6]} color="#ffb05a" intensity={26} distance={8} />
      <pointLight ref={(p) => void (lamps.current[1] = p)} position={[1, -3.4, 0.6]} color="#ffb05a" intensity={26} distance={8} />
      <instancedMesh ref={coins} args={[undefined, undefined, COINS.length + BOXES.length]} frustumCulled={false}><cylinderGeometry args={[0.26, 0.26, 0.09, 14]} /><meshStandardMaterial color="#ffd23a" roughness={0.25} metalness={0.5} emissive="#a86a00" emissiveIntensity={0.5} /></instancedMesh>
      <instancedMesh ref={boxes} args={[undefined, undefined, BOXES.length]} frustumCulled={false} castShadow><boxGeometry args={[0.98, 0.98, 0.98]} /><meshStandardMaterial map={useMemo(() => painted(128, 128, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#a86a30'; x.lineWidth = 10; x.strokeRect(5, 5, 118, 118); x.fillStyle = '#8a4a14'; x.font = '900 92px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 64, 70); for (const a of [20, 108]) for (const c of [20, 108]) x.fillRect(a - 5, c - 5, 10, 10) }), [])} roughness={0.5} /></instancedMesh>
      <instancedMesh ref={dots} args={[box, undefined, PUFFS * 8]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      {s.foes.map((f, i) => (
        <Spin key={i} f={(g, t) => { const e = game.side.foes[i]; const flung = !!e.fly && e.t < 1; const flat_ = !flung && e.gone && e.t < 0.4; g.visible = !e.gone || !!flat_ || flung; g.position.set(e.x, e.y, 0); g.rotation.y = e.dir * 0.7; g.scale.set(flat_ ? 1.3 : 1, flat_ ? 0.2 : e.kind === 'slime' ? 1 + THREE.MathUtils.clamp(e.vy * 0.04, -0.2, 0.25) : 1 + Math.sin(t * 9) * 0.04, 1); g.rotation.z = flung ? -Math.sign(e.fly) * e.t * 16 : e.kind === 'cap' ? Math.sin(t * 7) * 0.08 : 0 }}><Solid rough={0.4} build={f.kind === 'cap' ? capBody : slimeBody} /></Spin>
      ))}
      {/* the car: worse every time you hit it */}
      <Spin f={(g, t) => { const k = game.side.car / CAR.hits; const j = game.side.hit < 0.15 && Math.abs(game.x - CAR.x) < 2.7 && k > 0 ? Math.sin(t * 90) * 0.04 : 0; g.position.set(CAR.x + j, 0, -1.25); g.rotation.z = (1 - k) * 0.09; g.scale.set(1 + (1 - k) * 0.08, 0.35 + k * 0.65, 1) }}><Solid rough={0.3} metal={0.2} build={carBody} /></Spin>
      {/* the shutter that opens for a winner */}
      <Spin f={(g) => { const q = game.side.rival; g.position.set(GATE + 0.25, game.side.won ? Math.min(6, q.t * 3) : 0, 0) }}><Solid rough={0.5} build={() => Array.from({ length: 9 }, (_, i) => put(block(0.42, 0.42, DEEP - 0.3, 0.04), i % 2 ? '#e8b83a' : '#2a2c38', [0, 0.24 + i * 0.46, MID]))} /></Spin>
      {/* and the wall of light on the near side, for as long as somebody is fighting */}
      <Spin f={(g, t) => { const q = game.side; g.visible = q.fighting; g.position.set(RIM, 0, MID); const hit = Math.max(0, 1 - q.rim * 2.5); g.children.forEach((c, i) => { const mat = (c as THREE.Mesh).material as THREE.MeshBasicMaterial; mat.opacity = i ? 0.55 + hit * 0.45 : 0.13 + Math.sin(t * 2.4) * 0.03 + hit * 0.45 }) }}>
        <mesh position={[0, 4, 0]} rotation={[0, PI / 2, 0]}><planeGeometry args={[DEEP - 0.3, 8]} /><meshBasicMaterial color={[0.5, 1.6, 2.6]} transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
        {[0.06, 1.4, 2.8, 4.2, 5.6].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.05, 0.05, DEEP - 0.3]} /><meshBasicMaterial color={[0.8, 2.2, 3]} transparent opacity={0.6} depthWrite={false} toneMapped={false} /></mesh>)}
        {[-1, 1].map((k) => <mesh key={k} position={[0, 4, k * (DEEP / 2 - 0.2)]}><boxGeometry args={[0.09, 8, 0.09]} /><meshBasicMaterial color={[0.8, 2.2, 3]} transparent opacity={0.6} depthWrite={false} toneMapped={false} /></mesh>)}
      </Spin>
      <Pad x={-44.7} />
      <Spin f={(g) => { g.visible = game.side.won }}><Pad x={34} /></Spin>
      <Rival game={game} />
      <FightFx game={game} who={who} kit={kit} />
      {SCROLLERS.map((f) => <One key={f.id} who={f} game={game} move={ACTS[f.id][1]}><Solid rough={0.6} build={ACTS[f.id][0]} /></One>)}
      <Chatter game={game} cast={SCROLLERS} />
    </>
  )
}
/** in here, out in the ring: two fists over a ring of light */
function Pad({ x }: { x: number }) {
  return (
    <group position={[x, 0, -0.7]}>
      <Solid rough={0.4} build={() => [put(new THREE.CylinderGeometry(0.95, 1.1, 0.14, 8), '#39424f', [0, 0.07, 0]), ...[-1, 1].map((s) => put(block(0.16, 2.3, 0.2, 0.05), '#c8402c', [s * 1.05, 1.15, -0.2])), put(block(2.5, 0.3, 0.26, 0.06), '#c8402c', [0, 2.35, -0.2]), ...[-1, 1].flatMap((s) => [put(block(0.34, 0.3, 0.3, 0.08), '#ffd23a', [s * 0.3, 2.78, -0.15]), put(block(0.2, 0.2, 0.22, 0.04), '#e8a020', [s * 0.62, 2.74, -0.15])])]} />
      <Lit color={[3, 1.3, 0.4]} build={() => [put(new THREE.TorusGeometry(0.78, 0.045, 6, 28), '#fff', [0, 0.16, 0], 1, [PI / 2, 0, 0])]} />
      {[0, 1, 2].map((i) => <Spin key={i} f={(g, t) => { const u = (t * 0.45 + i / 3) % 1; g.position.y = 0.2 + u * 1.9; g.scale.setScalar(0.95 - u * 0.35) }}><Lit color={[2.2, 0.9, 0.3]} build={() => [put(new THREE.TorusGeometry(0.75, 0.018, 5, 28), '#fff', [0, 0, 0], 1, [PI / 2, 0, 0])]} /></Spin>)}
    </group>
  )
}
/** the three who hit back: the same joints as you have */
const PUFFS = 12
function Rival({ game }: { game: Game }) {
  const [wave, moon, rope] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  useFrame(({ clock }) => {
    const [{ rival: r, wave: w }, t] = [game.side, clock.elapsedTime]
    if (wave.current) { wave.current.visible = !!w && r.who < 2; if (w) { wave.current.position.set(w.x, 0.95, 0); wave.current.rotation.set(t * 9, 0, w.dir > 0 ? 0 : PI); wave.current.scale.setScalar(1 + Math.sin(t * 30) * 0.1) } }
    if (moon.current) { moon.current.visible = !!w && r.who === 2; if (w) { moon.current.position.set(w.x, 1, 0); moon.current.rotation.y = w.dir > 0 ? 0 : PI; moon.current.scale.setScalar(1.3 + Math.sin(t * 30) * 0.08) } }
    if (rope.current) { rope.current.visible = r.rope > 0; if (r.rope > 0) { const to = game.x < r.x ? -1 : 1; rope.current.position.set(r.x + to * 0.5, 1.15, 0); rope.current.rotation.y = to > 0 ? 0 : PI; (rope.current.children[0] as THREE.Group).scale.x = r.rope; (rope.current.children[1] as THREE.Group).position.x = r.rope } }
  })
  const who = (n: 0 | 1 | 2) => (g: THREE.Group, t: number) => {
    const r = game.side.rival
    const to = game.x < r.x ? -1 : 1
    const shake = game.side.stop > 0 && (r.mode === 'hit' || r.mode === 'air' || r.mode === 'down') ? Math.sin(t * 130) * 0.11 : 0
    g.position.set(r.x + shake, r.y, 0)
    // knocked down he keeps facing the way he fell
    if (r.mode !== 'air' && r.mode !== 'lie' && r.mode !== 'down') g.rotation.y = to * 1.57
    // flat for an instant where he is hit
    const flat_ = game.side.stop > 0 && (r.mode === 'hit' || r.mode === 'air' || r.mode === 'down') ? Math.min(0.16, game.side.stop) : 0
    g.scale.set(1.2 * (1 + flat_ * 0.7), 1.2 * (1 - flat_ * 0.5), 1.2 * (1 - flat_ * 0.9))
    return { pace: r.mode === 'walk' ? 0.8 : 0, frame: r.mode === 'walk' && r.t > 0.05 ? null : rivalFrame(r, t), show: r.who === n && Math.abs(game.x - r.x) < 24 }
  }
  return (
    <>
      <Hero id="karate" pose={who(0)} />
      <Hero id="shinobi" pose={who(1)} />
      <Hero id="pale" pose={who(2)} />
      <group ref={wave} visible={false}><Lit color={[0.7, 1.8, 3]} build={ball} /></group>
      <group ref={moon} visible={false}><PropModel id="crestR" /></group>
      <group ref={rope} visible={false}><group><Solid build={() => [put(box, '#c8a868', [0.5, 0, 0], [1, 0.045, 0.045])]} /></group><group><Solid metal={0.6} rough={0.3} build={() => [put(solid([[0, 0.12, 0], [0, -0.12, 0], [0, 0, 0.05], [0, 0, -0.05], [0.42, 0, 0]]), '#d8dce4')]} /></group></group>
    </>
  )
}
const ball = (): G[] => [b('#fff', [0, 0, 0], 0.34), ...[0, 1, 2, 3].map((i) => bone('#fff', [-0.1, Math.cos(i * 1.57) * 0.28, Math.sin(i * 1.57) * 0.28], [-1.1, Math.cos(i * 1.57) * 0.1, Math.sin(i * 1.57) * 0.1], 0.1, 0.01))]
