import { useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { flat, Lit, painted, put, Solid, Spin } from '../areas/shared'
import type { Game } from '../game'
import { Hero } from '../Hero'
import { stageOf } from '../mon'
import { Pet } from '../Pet'
import { lookPast } from '../seethrough'
import { Wrecker } from '../Wrecker'
import { ball, block, bone, hull, plate, prism, rock, torus, type G, type V3 } from '../shape'
import type { Ground, P3 } from './ground'
import { armOf, ARMS_IDS, TINT, levelOf, type What } from './arms'
import { ARMOURY, GLASSES, GUNS, SWORD, WORN } from './guns'
import { type Held, isArm, Weapon } from './Weapon'
import { HEROES } from './kits'
import { NEAR } from './cart'
import { SIDE, type WarId } from './looks'
import type { Match } from './match'
import { dirOf, eyeOf, glassy, gunOf, magOf, type Man as Body, zoomOf } from './war'

/** The paint yard: what the match looks like from behind your own eyes. */
const PI = Math.PI
const { sin, cos, min, max, abs } = Math
const rnd = (i: number) => { const v = sin(i * 91.7 + 3.3) * 43758.5453; return v - Math.floor(v) }
export const PAINT = ['#3a9aff', '#ff5a3a'] as const
/** yours, or somebody else's: there may be more than two sides */
const tint = (team: number) => min(1, team)
const RGB: V3[] = [[0.5, 1.7, 3.4], [3.4, 1, 0.5]]

/* ------------------------------------------------------------- the place */
const place = (at: Ground): G[] => {
  const out: G[] = []
  const wild = at.id === 'wild'
  at.boxes.forEach((b, i) => {
    const { x, z, w, d, h } = b
    if (b.k === 'steel') {
      const c = x < 0 ? '#3f78a8' : '#c2683a'
      const long = w > d
      const L = long ? w : d
      const D = long ? d : w
      const r = long ? 0 : PI / 2
      const at = (a: number, y: number, s: number): V3 => long ? [x + a, y, z + s] : [x + s, y, z - a]
      out.push(put(block(L, h, D, 0.05), c, [x, h / 2, z], 1, [0, r, 0]))
      for (let k = 0; k < Math.floor(L / 0.28); k++) for (const s of [-1, 1]) out.push(put(block(0.12, h - 0.34, 0.05, 0.012), x < 0 ? '#4f8cc0' : '#d87c4a', at(-L / 2 + 0.25 + k * 0.28, h / 2, s * D / 2), 1, [0, r, 0]))
      for (const a of [-1, 1]) for (const s of [-1, 1]) out.push(put(block(0.13, h + 0.03, 0.13, 0.02), '#2c3a48', at((a * L) / 2 - a * 0.05, h / 2, (s * D) / 2 - s * 0.05), 1, [0, r, 0]))
      for (const s of [-0.5, 0.5]) out.push(bone('#dfe4ea', at(L / 2 + 0.03, 0.3, s * D * 0.3), at(L / 2 + 0.03, h - 0.2, s * D * 0.3), 0.022, 0.022))
    } else if (b.k === 'crate') {
      out.push(put(block(w * 0.94, h * 0.96, d * 0.94, 0.03), '#a87a48', [x, h / 2, z]))
      for (const y of [0.06, h - 0.06]) for (const s of [-1, 1]) out.push(put(block(w, 0.12, 0.07, 0.015), '#7c5630', [x, y, z + (s * d) / 2 - s * 0.02]), put(block(0.07, 0.12, d, 0.015), '#7c5630', [x + (s * w) / 2 - s * 0.02, y, z]))
      for (const s of [-1, 1]) out.push(put(block(0.1, Math.hypot(w, h) * 0.86, 0.05, 0.012), '#8c6438', [x, h / 2, z + (s * d) / 2], 1, [0, 0, s * 0.78]), put(block(0.05, Math.hypot(d, h) * 0.86, 0.1, 0.012), '#8c6438', [x + (s * w) / 2, h / 2, z], 1, [s * 0.78, 0, 0]))
    } else if (b.k === 'bag') {
      const long = w > d
      const L = long ? w : d
      const n = Math.round(L / 0.55)
      for (let y = 0; y < 3; y++) for (let k = 0; k < n - (y % 2); k++) { const a = -L / 2 + (k + 0.5 + (y % 2) * 0.5) * (L / n); const t = (rnd(i * 50 + y * 9 + k) - 0.5) * 0.16; out.push(put(ball, ['#c4a878', '#b4976a', '#cdb488'][(k + y + i) % 3], long ? [x + a, 0.15 + y * 0.26, z] : [x, 0.15 + y * 0.26, z + a], long ? [0.33, 0.17, 0.34] : [0.34, 0.17, 0.33], [0, t, 0])) }
    } else if (b.k === 'tree') {
      const [t, g] = [rnd(i), ['#4f8a3c', '#5f9a44', '#3f7a3a'][i % 3]]
      out.push(bone('#6a4a30', [x, 0, z], [x, 2.6, z], 0.26, 0.16))
      if (i % 3) for (let k = 0; k < 3; k++) out.push(put(prism(0.12, 1.9 - k * 0.45, 1.5, 7), g, [x, 2.3 + k * 1 + t * 0.4, z], 1, [0, k + t * 3, 0]))
      else for (let k = 0; k < 3; k++) out.push(put(rock, g, [x + cos(k * 2.1 + t) * 0.8, 3.2 + (k % 2) * 0.7, z + sin(k * 2.1 + t) * 0.8], [1.35, 1.1, 1.35], [t, k, 0]))
    } else if (b.k === 'rock') {
      out.push(put(rock, ['#8f9088', '#a09a8c'][i % 2], [x, h * 0.42, z], [w * 0.66, h * 0.66, d * 0.66], [0, rnd(i) * 3, 0]), put(rock, '#7c7d78', [x + w * 0.4, 0.15, z - d * 0.3], [w * 0.28, 0.34, d * 0.26]))
    } else if (b.k === 'wall') {
      out.push(put(block(w, h, d, 0.025), '#e4d2b0', [x, h / 2, z]), put(block(w + 0.05, 0.3, d + 0.05, 0.02), '#a8643c', [x, 0.15, z]), put(block(w + 0.08, 0.1, d + 0.08, 0.02), '#b89468', [x, h, z]))
      // where the plaster has come off
      for (let k = 0; k < 3; k++) { const long = w > d; const a = (rnd(i * 7 + k) - 0.5) * ((long ? w : d) - 0.8); const y = 0.6 + rnd(i * 3 + k) * max(0, h - 1.2); for (const s of [-1, 1]) out.push(put(block(0.5, 0.2, 0.03, 0.006), '#b06a44', long ? [x + a, y, z + s * (d / 2 + 0.005)] : [x + s * (w / 2 + 0.005), y, z + a], 1, [0, long ? 0 : PI / 2, 0])) }
    } else if (b.k === 'house') {
      // shop fronts below, windows above, a roof that goes over the edge, and an awning on the street side
      const [c, trim, roof, cloth] = [['#e8c8a0', '#fff4e0', '#b8583c', '#3a9ab8'], ['#a8c4c8', '#f4fafa', '#4a5c78', '#e8a03a'], ['#e0a890', '#fff0e4', '#6a4a5c', '#5aa05a'], ['#d8d0b0', '#fffbea', '#8a5a3c', '#c8483c']][i % 4]
      const street = z < 0 ? 1 : -1
      out.push(put(block(w, h, d, 0.05), c, [x, h / 2, z]), put(block(w + 0.1, 0.4, d + 0.1, 0.03), '#6a625c', [x, 0.2, z]), put(block(w + 0.06, 0.14, d + 0.06, 0.03), trim, [x, 2.55, z]), put(block(w + 0.7, 0.22, d + 0.7, 0.05), roof, [x, h + 0.05, z]), put(block(w - 0.8, 0.5, d - 0.8, 0.06), roof, [x, h + 0.35, z]))
      for (const a of [-1, 1]) for (const e of [-1, 1]) out.push(put(block(0.22, h, 0.22, 0.03), trim, [x + (a * w) / 2, h / 2, z + (e * d) / 2]))
      const n = Math.floor(w / 2.6)
      for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
        const [a, f] = [x - w / 2 + ((k + 0.5) * w) / n, z + s * (d / 2 + 0.01)]
        out.push(put(block(1.1, 1.15, 0.06, 0.015), trim, [a, 3.55, f]), put(block(0.88, 0.94, 0.09, 0.01), '#3a5470', [a, 3.55, f]), put(block(0.05, 0.94, 0.12, 0.01), trim, [a, 3.55, f]), put(block(1.3, 0.09, 0.26, 0.02), trim, [a, 2.96, f + s * 0.08]))
        if (s !== street) continue
        if (k % 3 === 1) out.push(put(block(1.1, 2.1, 0.08, 0.02), '#5a3c2a', [a, 1.05, f]), put(block(0.8, 0.8, 0.1, 0.01), '#ffd890', [a, 1.55, f]), put(ball, '#e8c050', [a + 0.4, 1, f + s * 0.08], 0.05))
        else out.push(put(block(1.9, 1.35, 0.08, 0.02), trim, [a, 1.35, f]), put(block(1.7, 1.15, 0.11, 0.01), '#ffd890', [a, 1.35, f]), ...[-0.5, 0, 0.5].map((q, m) => put(m % 2 ? rock : ball, ['#e8584a', '#5ab8a0', '#f0b03a'][(k + m) % 3], [a + q, 1, f + s * 0.05], 0.17)))
        for (let q = 0; q < 6; q++) out.push(put(block(0.4, 0.05, 1.1, 0.01), q % 2 ? '#fff8ea' : cloth, [a - 1 + q * 0.4, 2.28, f + s * 0.52], 1, [s * 0.42, 0, 0]))
      }
      // what is on the roof
      out.push(put(block(0.8, 1.3, 0.8, 0.04), '#8a6a58', [x + w * 0.28, h + 0.9, z]), put(prism(0.9, 0.9, 1.1, 10), '#9a7a58', [x - w * 0.24, h + 1.2, z]), put(prism(0.05, 1, 0.5, 10), roof, [x - w * 0.24, h + 2, z]))
    } else if (b.k !== 'cart') {
      if (at.id === 'route') {
        // a balcony of white stone with a rail on the far side, and lamps
        out.push(put(block(w, h, d, 0.04), '#cfc4ae', [x, h / 2, z]), put(block(w + 0.06, 0.1, d + 0.06, 0.02), '#f0e8d4', [x, h - 0.02, z]))
        if (h === 2) {
          const back = Math.sign(z)
          for (let k = 0; k <= 8; k++) out.push(put(block(0.09, 0.8, 0.09, 0.02), '#f0e8d4', [x - w / 2 + 0.2 + (k * (w - 0.4)) / 8, 2.4, z + back * (d / 2 - 0.12)]))
          out.push(put(block(w, 0.1, 0.18, 0.02), '#f0e8d4', [x, 2.82, z + back * (d / 2 - 0.12)]))
          for (let k = 0; k < 3; k++) out.push(put(plate([[-0.8, 0], [0.8, 0], [0.8, 0.9], [0.5, 1.25], [-0.5, 1.25], [-0.8, 0.9]], 0.06), '#8c8270', [x - 3 + k * 3, 0.1, z - back * (d / 2 + 0.01)]))
          for (const a of [-1, 1]) out.push(bone('#3a4450', [x + a * (w / 2 - 0.3), 2, z + back * 1.8], [x + a * (w / 2 - 0.3), 4.4, z + back * 1.8], 0.07, 0.05), put(ball, '#ffe8b0', [x + a * (w / 2 - 0.3), 4.6, z + back * 1.8], 0.24))
        }
        return
      }
      out.push(put(block(w, h, d, 0.06), '#a8a090', [x, h / 2, z]), put(block(w - 0.24, 0.03, d - 0.24, 0.01), '#c4bca8', [x, h + 0.004, z]))
      for (const s of [-1, 1]) out.push(put(block(w * 0.98, 0.07, 0.04, 0.01), '#e8b83a', [x, h - 0.05, z + (s * d) / 2]))
    }
  })
  // round the outside: a wall of tyres and boards, lamps, a tower at each end
  const [hx, hz] = at.half
  if (wild) {
    // nothing round the outside but a fence, and hills after it
    for (const s of [-1, 1]) for (let k = 0; k <= 28; k++) { const a = -hx + (k / 28) * hx * 2; out.push(bone('#7c5a3c', [a, 0, s * (hz + 0.2)], [a, 1.3, s * (hz + 0.2)], 0.08, 0.07), bone('#7c5a3c', [s * (hx + 0.2), 0, a], [s * (hx + 0.2), 1.3, a], 0.08, 0.07)) }
    for (const s of [-1, 1]) for (const y of [0.5, 1.1]) out.push(put(block(hx * 2, 0.12, 0.06, 0.01), '#94704c', [0, y, s * (hz + 0.2)]), put(block(0.06, 0.12, hz * 2, 0.01), '#94704c', [s * (hx + 0.2), y, 0]))
    for (let k = 0; k < 30; k++) { const a = (k / 30) * PI * 2; const r = hx * 1.5 + rnd(k) * 14; out.push(put(rock, ['#6f9a58', '#5f8a50', '#86a868'][k % 3], [cos(a) * r, -1, sin(a) * r], [13, 7 + rnd(k + 5) * 8, 13], [0, a, 0])) }
    return out
  }
  for (const s of [-1, 1]) {
    out.push(put(block(hx * 2 + 1.4, 2.6, 0.5, 0.05), '#8a7a62', [0, 1.3, s * (hz + 0.3)]), put(block(0.5, 2.6, hz * 2 + 0.6, 0.05), s < 0 ? '#4a6c8c' : '#a05a3c', [s * (hx + 0.3), 1.3, 0]))
    for (let k = 0; k < 13; k++) out.push(put(block(0.16, 2.9, 0.62, 0.03), '#5c5040', [-hx + (k / 12) * hx * 2, 1.45, s * (hz + 0.3)]))
    for (let k = 0; k < 9; k++) out.push(put(block(0.62, 2.9, 0.16, 0.03), s < 0 ? '#34506a' : '#7c4028', [s * (hx + 0.3), 1.45, -hz + (k / 8) * hz * 2]))
    for (let k = 0; k < 10; k++) { const x = -hx + 1.4 + rnd(k + s * 20) * (hx * 2 - 2.8); if (Math.abs(x) < 1.5 || at.boxes.some((b) => Math.abs(b.x - x) < b.w / 2 + 0.6 && Math.abs(b.z - s * hz) < b.d / 2 + 0.6)) continue; for (let y = 0; y < 1 + Math.floor(rnd(k * 3 + s) * 3); y++) out.push(put(torus(0.26, 0.11), '#26262c', [x, 0.12 + y * 0.22, s * (hz - 0.05)], 1, flat)) }
    // the towers, out of reach
    const tx = s * (hx + 3.4)
    out.push(...[-1, 1].flatMap((a) => [-1, 1].map((b) => bone('#6a5a44', [tx + a * 1.2, 0, b * 1.2], [tx + a * 0.9, 5.4, b * 0.9], 0.11, 0.1))), put(block(2.7, 0.2, 2.7, 0.03), '#8a7454', [tx, 5.4, 0]), put(block(2.7, 0.8, 0.1, 0.02), '#8a7454', [tx, 5.9, 1.3]), put(block(2.7, 0.8, 0.1, 0.02), '#8a7454', [tx, 5.9, -1.3]), put(prism(0.2, 2.1, 0.9, 4), s < 0 ? '#3f78a8' : '#c2683a', [tx, 7.9, 0], 1, [0, PI / 4, 0]), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => bone('#6a5a44', [tx + a * 1.1, 5.4, b * 1.1], [tx + a * 1.1, 7.5, b * 1.1], 0.06, 0.06))))
  }
  // hills and a town that is only fronts
  for (let k = 0; k < 26; k++) { const a = (k / 26) * PI * 2; const r = hx * 1.67 + rnd(k) * 9; const h = 3 + rnd(k + 5) * 6; out.push(put(k % 3 ? block(4 + rnd(k + 8) * 3, h, 3, 0.05) : rock, k % 3 ? ['#c8a884', '#b89478', '#d4b894'][k % 3] : '#a88a6a', [cos(a) * r * 1.15, k % 3 ? h / 2 : 0, sin(a) * r], k % 3 ? 1 : [7, 5, 7], [0, -a + PI / 2, 0])) }
  return out
}
const meadow = (at: Ground) => painted(2048, 2048, (x) => {
  const k = 1024 / at.half[0]
  const p = (v: number) => 1024 + v * k
  x.fillStyle = '#7fa65c'; x.fillRect(0, 0, 2048, 2048)
  for (let i = 0; i < 1500; i++) { x.fillStyle = ['rgba(96,136,66,.22)', 'rgba(160,184,104,.2)', 'rgba(120,108,72,.12)'][i % 3]; x.beginPath(); x.ellipse(rnd(i) * 2048, rnd(i + 999) * 2048, 10 + rnd(i + 4) * 60, 8 + rnd(i + 6) * 34, rnd(i) * 3, 0, 7); x.fill() }
  // trodden from door to door
  const farms = at.packs.concat(at.starts.slice(0, 6))
  x.strokeStyle = 'rgba(190,164,118,.75)'; x.lineWidth = 34; x.lineCap = 'round'; x.lineJoin = 'round'
  for (const v of [-35, 0, 35]) { x.beginPath(); for (let i = 0; i <= 12; i++) { const a = -at.half[0] + (i / 12) * at.half[0] * 2; x.lineTo(p(a), p(v + 7 + sin(a * 0.12 + v) * 3)) } x.stroke(); x.beginPath(); for (let i = 0; i <= 12; i++) { const a = -at.half[0] + (i / 12) * at.half[0] * 2; x.lineTo(p(v + 7 + sin(a * 0.1 - v) * 3), p(a)) } x.stroke() }
  x.fillStyle = 'rgba(196,170,126,.7)'
  for (const [a, b] of farms) { x.beginPath(); x.ellipse(p(a), p(b), 150, 130, 0, 0, 7); x.fill() }
})
/** the long street: a road down the middle with the cart's own rails in it, and paving on both squares */
const street = (at: Ground) => painted(2048, 860, (x) => {
  const [kx, kz] = [1024 / at.half[0], 430 / at.half[1]]
  const [px, pz] = [(v: number) => 1024 + v * kx, (v: number) => 430 + v * kz]
  x.fillStyle = '#b8ac94'; x.fillRect(0, 0, 2048, 860)
  x.strokeStyle = 'rgba(90,80,64,.16)'; x.lineWidth = 2
  for (let a = 0; a < 2048; a += 41) for (let b = 0; b < 860; b += 41) x.strokeRect(a + ((b / 41) % 2) * 20, b, 41, 41)
  // the squares: rings of paler stone
  for (const [cx, c] of [[-8, 'rgba(106,184,255,.5)'], [27, 'rgba(255,138,104,.5)']] as const) {
    x.fillStyle = '#d8ccb0'; x.fillRect(px(cx - 11), 0, 22 * kx, 860)
    for (let r = 10; r > 1; r -= 1.6) { x.strokeStyle = r > 9 ? c : 'rgba(140,122,94,.5)'; x.lineWidth = r > 9 ? 10 : 4; x.beginPath(); x.arc(px(cx), pz(0), r * kx, 0, 7); x.stroke() }
    for (let k = 0; k < 16; k++) { x.strokeStyle = 'rgba(140,122,94,.3)'; x.lineWidth = 3; x.beginPath(); x.moveTo(px(cx) + cos((k * PI) / 8) * 2 * kx, pz(0) + sin((k * PI) / 8) * 2 * kx); x.lineTo(px(cx) + cos((k * PI) / 8) * 10 * kx, pz(0) + sin((k * PI) / 8) * 10 * kx); x.stroke() }
  }
  const road = (w: number, c: string, off = 0) => { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); for (const [a, b] of at.way) x.lineTo(px(a), pz(b + off)); x.stroke() }
  road(150, 'rgba(96,90,86,.85)'); road(138, '#7c7672')
  for (const s of [-1, 1]) { road(9, '#4c4844', s * 0.75); road(4, '#c8c4bc', s * 0.75) }
  // where each side comes from
  for (const [a, c] of [[-50, PAINT[0]], [46, PAINT[1]]] as const) { x.fillStyle = c; x.globalAlpha = 0.5; x.fillRect(px(a), 0, 4 * kx, 860); x.globalAlpha = 1 }
  for (let i = 0; i < 90; i++) { x.globalAlpha = 0.3; x.fillStyle = PAINT[i % 2]; x.beginPath(); x.ellipse(rnd(i + 70) * 2048, rnd(i + 170) * 860, 4 + rnd(i + 3) * 12, 4 + rnd(i + 9) * 9, i, 0, 7); x.fill() }
  x.globalAlpha = 1
})
const ground = () => painted(1440, 1120, (x) => {
  x.fillStyle = '#c4aa84'; x.fillRect(0, 0, 1440, 1120)
  for (let i = 0; i < 900; i++) { x.fillStyle = ['rgba(150,122,88,.16)', 'rgba(230,212,176,.16)', 'rgba(120,98,74,.12)'][i % 3]; x.beginPath(); x.ellipse(rnd(i) * 1440, rnd(i + 999) * 1120, 8 + rnd(i + 4) * 46, 5 + rnd(i + 6) * 22, rnd(i) * 3, 0, 7); x.fill() }
  // slabs under the middle, a lane down each side
  x.fillStyle = 'rgba(158,150,136,.85)'; x.fillRect(480, 340, 480, 440); x.fillRect(0, 130, 1440, 118); x.fillRect(0, 872, 1440, 118)
  x.strokeStyle = 'rgba(96,88,76,.35)'; x.lineWidth = 3
  for (let i = 0; i <= 12; i++) { x.strokeRect(480 + (i % 4) * 120, 340 + Math.floor(i / 4) * 110, 120, 110) } for (let i = 0; i < 12; i++) { x.strokeRect(i * 120, 130, 120, 118); x.strokeRect(i * 120, 872, 120, 118) }
  for (const [px, c] of [[26, PAINT[0]], [1396, PAINT[1]]] as const) { x.fillStyle = c; x.globalAlpha = 0.75; x.fillRect(px, 100, 18, 920); x.globalAlpha = 1 }
  // other people's afternoons
  for (let i = 0; i < 70; i++) { x.globalAlpha = 0.35; x.fillStyle = PAINT[i % 2]; const [px, py, r] = [rnd(i + 70) * 1440, rnd(i + 170) * 1120, 5 + rnd(i + 3) * 13]; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(px + cos(k + i) * r * 1.8, py + sin(k * 1.7 + i) * r * 1.7, r * 0.25, 0, 7); x.fill() } }
  x.globalAlpha = 1
})
const heaven = () => painted(16, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#4f8fd0'); g.addColorStop(0.36, '#a4cbe6'); g.addColorStop(0.5, '#f4dcb4'); g.addColorStop(1, '#d8b88c'); x.fillStyle = g; x.fillRect(0, 0, 16, 256) })
function Yard({ at }: { at: Ground }) {
  const [map, sky] = useMemo(() => [at.id === 'wild' ? meadow(at) : at.id === 'route' ? street(at) : ground(), heaven()], [at])
  const big = at.half[0] * 3.9
  return (
    <>
      <mesh><sphereGeometry args={[big, 24, 16]} /><meshBasicMaterial map={sky} side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={flat} position={[0, -0.02, 0]}><circleGeometry args={[big * 0.86, 32]} /><meshLambertMaterial color={at.id === 'wild' ? '#789c58' : '#b89a74'} /></mesh>
      <mesh rotation={flat} receiveShadow><planeGeometry args={[at.half[0] * 2, at.half[1] * 2]} /><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      <Solid rough={0.85} build={() => place(at)} />
    </>
  )
}

/* ------------------------------------------------------------- the people */
/** a strap round the chest and a pack on the back in the colour of their side: the rest of them is whoever they are */
const badge = (c: string): G[] => [put(block(0.36, 0.34, 0.16, 0.04), c, [0, 0.7, -0.27]), put(block(0.3, 0.1, 0.05, 0.015), '#23262e', [0, 0.62, -0.36]), ...[-1, 1].flatMap((k) => [put(block(0.16, 0.09, 0.24, 0.03), c, [k * 0.29, 0.86, 0]), put(block(0.07, 0.34, 0.04, 0.01), c, [k * 0.17, 0.72, 0.21])])]
/** what they have in their hands: only that one is ever built */
function Holds({ of }: { of: () => Body }) {
  const now = (): Held => { const m = of(); return m.kit === 'trooper' ? m.bag[m.slot] ?? 'fist' : m.kit }
  const [id, set] = useState<Held>(now)
  useFrame(() => { const k = now(); if (k !== id) set(k) })
  return <Weapon kit={id} bare />
}
/** what they come down under: whatever was lying about at home */
const chutes: ((c: string) => G[])[] = [
  // half a watermelon
  () => [put(prism(0.3, 1.5, 0.75, 10), '#3f9a4a', [0, 0.38, 0]), put(prism(1.36, 1.5, 0.06, 10), '#f4f0d8', [0, -0.02, 0]), put(prism(1.24, 1.24, 0.03, 10), '#e8483f', [0, -0.05, 0]), ...Array.from({ length: 5 }, (_, i) => put(block(0.12, 0.02, 0.1), '#2a1e1e', [cos(i * 1.257) * 0.7, -0.08, sin(i * 1.257) * 0.7]))],
  // a fried egg
  () => [put(prism(1.2, 1.5, 0.14, 9), '#fbf7ee', [0, 0.2, 0]), put(prism(0.7, 0.9, 0.14, 7), '#fbf7ee', [0.9, 0.18, 0.5]), put(rock, '#ffb62a', [0, 0.32, 0], [0.58, 0.34, 0.58])],
  // red shorts, for luck
  () => [put(block(2, 0.7, 1.1, 0.25), '#d8322e', [0, 0.5, 0]), ...[-1, 1].map((s) => put(block(0.9, 0.7, 1.04, 0.16), '#d8322e', [s * 0.6, 0, 0], 1, [0, 0, s * 0.22])), put(block(2.05, 0.16, 1.15, 0.05), '#ffd23a', [0, 0.84, 0]), put(block(0.4, 0.4, 0.05, 0.02), '#ffd23a', [0, 0.45, 0.56], 1, [0, 0, PI / 4])],
  // an umbrella in their own colour
  (c) => [put(prism(0.06, 1.5, 0.7, 8), c, [0, 0.36, 0]), put(prism(0.03, 0.03, 1.5, 5), '#4a3a2a', [0, -0.3, 0]), put(prism(0.02, 0.05, 0.24, 5), '#4a3a2a', [0, 0.78, 0])],
]
const lines = (): G[] => [-1, 1].flatMap((a) => [-1, 1].map((b) => bone('#e8e4d8', [a * 0.16, -1.5, b * 0.1], [a * 0.95, -0.05, b * 0.8], 0.012, 0.012)))
const pod = (c: string): G[] => [put(prism(0.5, 0.72, 0.5, 8), '#3a4254', [0, 0.1, 0]), put(prism(0.72, 0.62, 1.5, 8), '#4a5468', [0, 1.1, 0]), put(prism(0.3, 0.6, 0.5, 8), c, [0, 2.08, 0]), ...[0, 1, 2, 3].map((i) => put(block(0.1, 1.1, 0.5, 0.03), c, [cos(i * PI / 2) * 0.76, 1.5, sin(i * PI / 2) * 0.76], 1, [0, -i * PI / 2, 0]))]
/** the ship itself: somebody has taught a pirate boat to fly and nobody has asked how */
const vessel = (): G[] => [
  put(hull([[1.7, 0.5, 3], [1.7, 0.5, -3.2], [1.2, -0.7, 2.2], [1.2, -0.7, -2.8], [0.2, -1.1, 0], [0.12, 0.5, 5.2], [0.1, -0.4, 4.2]]), '#8a5a34'), put(block(3.1, 0.08, 6), '#c89a60', [0, 0.52, -0.1]),
  ...[-1, 1].flatMap((s) => [put(block(0.1, 0.12, 6.2), '#6a4024', [s * 1.68, 1.02, -0.1]), ...Array.from({ length: 6 }, (_, i) => put(block(0.09, 0.5, 0.09), '#6a4024', [s * 1.68, 0.76, -3 + i * 1.18])), put(plate([[0, 0], [2.6, 0.5], [2.1, 1.1], [1.2, 0.8], [0.4, 1.2]], 0.08), '#a878e8', [s * 1.7, 0.1, -0.4], [s, 1, 1], [0, 0, 0])]),
  put(block(3.2, 1.1, 1.2, 0.06), '#7a4c2a', [0, 1, -3.2]), put(block(3.4, 0.14, 1.4, 0.03), '#c89a60', [0, 1.6, -3.2]), put(torus(0.42, 0.06), '#ffd23a', [0, 2.1, -2.8]),
  // a broom for a mast, bristles up, and a sail made of somebody's blanket
  put(prism(0.09, 0.12, 5, 7), '#a8783c', [0, 3, 0.4]), put(prism(0.55, 0.16, 1.3, 9), '#e0b04a', [0, 6, 0.4]), put(prism(0.2, 0.2, 0.14, 9), '#d8322e', [0, 5.4, 0.4]),
  put(hull([[1.7, 5, 0.5], [2, 1.9, 0.6], [1.7, 3.4, 1.35], [1.65, 5, 0.42], [1.95, 1.9, 0.52]]), '#f4ecd8'), put(rock, '#7a5ad8', [0, 3.5, 1.42], [0.5, 0.5, 0.06]), put(block(3.8, 0.1, 0.1), '#8a5a34', [0, 5, 0.42]),
]
function Arrivals({ match }: { match: Match }) {
  const w = match.war
  const boat = useRef<THREE.Group>(null)
  const over = useRef<(THREE.Group | null)[]>([])
  const birds = useRef<(THREE.Group | null)[]>([])
  const { enter } = w.mode
  const reel = useMemo(() => new THREE.CylinderGeometry(0.02, 0.02, 1, 5).translate(0, 0.5, 0), [])
  useFrame(() => {
    const s = w.ship
    if (boat.current) { boat.current.visible = !!s; if (s) { boat.current.position.set(s.x, s.y + sin(w.t * 1.1) * 0.04, s.z); boat.current.rotation.y = s.yaw } }
    w.men.forEach((m, i) => {
      const g = over.current[i]
      if (!g) return
      g.visible = m.sky === 'chute' || m.sky === 'pod' || m.sky === 'rope'
      if (!g.visible) return
      // your own pod you see from inside, which is to say not at all
      if (m.sky === 'pod' && !i) g.visible = false
      g.position.set(m.x, m.y + (m.sky === 'chute' ? 3 : 0), m.z)
      g.rotation.set(m.sky === 'chute' ? m.vz * 0.02 : 0, m.sky === 'chute' ? m.yaw : i, m.sky === 'chute' ? -m.vx * 0.02 + sin(w.t * 1.7 + i) * 0.05 : 0)
      if (m.sky === 'rope') g.scale.set(1, max(0.1, 11 - m.y), 1)
    })
    birds.current.forEach((g, s) => { if (!g) return; const up = max(0, w.t - 5); g.visible = w.t < 12; g.position.set((s ? 1 : -1) * (w.at.half[0] - 1.4) + (s ? 1 : -1) * up * up * 0.6, 11.4 + up * 1.4, 0); g.rotation.set(0, 0, sin(w.t * 1.4 + s) * 0.03) })
  })
  return (
    <>
      {enter === 'ship' && <group ref={boat}><Solid rough={0.8} build={vessel} /><Lit color={[1.5, 0.7, 3]} build={() => [...[-1, 1].flatMap((s) => [put(rock, '#fff', [s * 0.9, -0.5, -3.5], [0.3, 0.3, 0.9]), put(rock, '#fff', [s * 1.72, 0.3, 2.2], [0.05, 0.16, 0.16]), put(rock, '#fff', [s * 1.72, 0.3, 0.6], [0.05, 0.12, 0.12])]), put(torus(1.1, 0.04), '#fff', [0, -1.5, 0], 1, flat), put(torus(0.7, 0.03), '#fff', [0, -1.9, 0], 1, flat)]} /></group>}
      {w.men.map((m, i) => <group key={i} ref={(o) => void (over.current[i] = o)} visible={false}>{enter === 'ship' ? <Solid rough={0.75} build={() => [...chutes[i % 4](['#7a5ad8', '#3a9aff', '#ff8a3a'][i % 3]), ...lines()]} /> : enter === 'pod' ? <Solid rough={0.5} metal={0.2} build={() => pod(SIDE[tint(m.team)])} /> : <mesh geometry={reel}><meshBasicMaterial color="#2a2a2a" /></mesh>}</group>)}
      {enter === 'rope' && [0, 1].map((s) => <group key={s} ref={(o) => void (birds.current[s] = o)}><Solid rough={0.6} build={() => [put(hull([[0.9, 0.6, 2], [0.9, 0.6, -2], [0.7, -0.6, 1.8], [0.7, -0.6, -2], [0.3, 0.2, 3], [0.5, 1.1, 0.6], [0.5, 1.1, -1.6]]), s ? '#8a4a3a' : '#3a5a8a'), put(block(0.3, 0.4, 3.4, 0.08), s ? '#8a4a3a' : '#3a5a8a', [0, 0.4, -3.4]), put(block(0.1, 1.2, 0.7, 0.04), '#3a4254', [0, 0.9, -5]), put(prism(0.1, 0.14, 0.5, 6), '#3a4254', [0, 1.3, -0.3]), ...[-4.8, -2.4, 0, 2.4, 4.8].map((z) => put(block(0.2, 0.1, 2.4), '#2a303c', [0, -0.68, z]))]} /><Turner /></group>)}
    </>
  )
}
/** blades, and not too fast to look at */
function Turner() {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (g.current) g.current.rotation.y += dt * 9 })
  return <group ref={g} position={[0, 1.6, -0.3]}><mesh><boxGeometry args={[8, 0.05, 0.28]} /><meshStandardMaterial color="#2a303c" /></mesh><mesh rotation={[0, PI / 2, 0]}><boxGeometry args={[8, 0.05, 0.28]} /><meshStandardMaterial color="#2a303c" /></mesh></group>
}
const s0 = (match: Match, n: number) => sin(match.war.t * 3 + n)
function Man({ match, n }: { match: Match; n: number }) {
  const [body, carried, pack, sign, shield] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const { team, face } = match.war.men[n]
  const side = tint(team)
  useFrame(() => {
    const w = match.war
    const m = w.men[n]
    // there for a moment, then gone; and nobody draws what is far behind the trees
    const gone = (m.dead > 0 && w.t - m.fell > 2.4) || Math.hypot(m.x - w.me.x, m.z - w.me.z) > 75 || m.sky === 'pod'
    if (body.current) body.current.visible = !gone
    const g = carried.current
    if (g) { g.visible = !m.dead && !gone && !m.sky; g.position.set(m.x - cos(m.yaw) * m.side, m.y + 0.86 - 0.34 * m.low, m.z + sin(m.yaw) * m.side); g.rotation.set(-m.pitch, m.yaw, 0, 'YXZ'); if (gunOf(m).melee) g.rotation.x -= m.shot < 0.4 ? 1.2 * (1 - m.shot / 0.4) * -1 + 0.9 : 0 }
    if (pack.current) { pack.current.visible = !m.dead && !gone; pack.current.position.set(m.x, m.y - 0.3 * m.low, m.z); pack.current.rotation.set(0, m.yaw, 0) }
    if (sign.current) {
      // friends always have a mark over them; the others only when you have the glasses on, or a plane up
      const seen = team === 0 || (w.me.kit === 'scope' && w.me.on > 0) || w.scout[0] > w.t
      sign.current.visible = seen && !m.dead
      sign.current.position.set(m.x, m.y + 1.95 + sin(w.t * 3 + n) * 0.03, m.z)
      sign.current.rotation.y = w.t * 2
    }
    if (shield.current) { shield.current.visible = m.up && !m.dead; shield.current.position.set(m.x + sin(m.yaw) * 0.95, m.y + 1, m.z + cos(m.yaw) * 0.95); shield.current.rotation.y = m.yaw; (shield.current.material as THREE.MeshBasicMaterial).opacity = 0.16 + 0.22 * max(0, m.shield / 450) }
  })
  return (
    <>
      <group ref={body}>
        <Hero id={face} pose={(g, t) => {
          const m = match.war.men[n]
          g.position.set(m.x, m.y - 0.3 * m.low, m.z)
          g.rotation.set(0, m.yaw, 0)
          if (m.dead) { const k = min(1, (match.war.t - m.fell) * 3); return { pace: 0, frame: { y: 0.1 * k, lean: -1.5 * k, arms: [[-2.6, 0.7], [-2.2, 0.9]], legs: [[0.2, 0.2], [-0.2, 0.25]] } } }
          if (m.sky === 'fall') return { pace: 0, frame: { lean: 1.35, arms: [[-2.3, 0.9], [-2.3, 0.9]], legs: [[0.4 + s0(match, n) * 0.1, 0.25], [0.4 - s0(match, n) * 0.1, 0.25]] } }
          if (m.sky === 'chute' || m.sky === 'rope') return { pace: 0, frame: { arms: [[-2.9, 0.12], [-2.9, 0.12]], legs: [[-0.3 + s0(match, n) * 0.2, 0], [0.2 - s0(match, n) * 0.2, 0]] } }
          if (m.nap > 0) return { pace: 0, frame: { y: 0.12, lean: -PI / 2, arms: [[0, 0.1], [-0.6, -0.2]], legs: [[0, 0], [0, 0]], head: [0.1, 0.2] } }
          if (m.stun) return { pace: 0, frame: { y: 0.05, lean: -1.1, arms: [[-2, 0.8], [-2, 0.8]], legs: [[0.5, 0.2], [0.2, 0.2]] } }
          const s = sin(match.war.t * 9.5 + n) * min(1, m.pace)
          const up = m.ground ? 0 : 0.5
          const swing = gunOf(m).melee || (m.kit === 'blade' && m.on) ? (m.shot < 0.35 ? -2.4 + (m.shot / 0.35) * 2 : -0.9) : -1.42 - m.pitch + max(0, 0.1 - m.shot) * -2
          const knee = m.low
          return { pace: 0, frame: { y: Math.abs(s) * 0.04, lean: 0.1 * min(1, m.pace) + (m.dash ? 0.5 : 0), turn: 0.12, arms: [[swing, 0.02], [swing + 0.08, -0.38]], legs: [[s * 0.8 - up - knee * 1.1, 0], [-s * 0.8 + up + knee * 0.9, 0]], head: [-m.pitch * 0.7, -0.1], roll: m.side * -0.7, ...(t < 0 && { roll: 0 }) } }
        }} />
      </group>
      <group ref={pack}><Solid rough={0.6} build={() => badge(SIDE[side])} /></group>
      <group ref={carried} visible={false}><group position={[-0.12, 0, 0.42]} scale={1.25}><Holds of={() => match.war.men[n]} /></group></group>
      <mesh ref={sign} geometry={rock} scale={[0.07, 0.11, 0.07]} renderOrder={20}><meshBasicMaterial color={PAINT[side]} depthTest={false} transparent toneMapped={false} /></mesh>
      <mesh ref={shield} visible={false}><boxGeometry args={[2.5, 2, 0.05]} /><meshBasicMaterial color={side ? '#ff9a6a' : '#7ac8ff'} transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
    </>
  )
}

/* ------------------------------------------------------------- what flies about */
const TRAILS = 40
const SPOTS = 90
const BITS = 120
const BOOMS = 14
type Trail = { a: THREE.Vector3; b: THREE.Vector3; t: number; side: number; fat: number }
type Bit = { p: THREE.Vector3; v: THREE.Vector3; t: number; c: number; s: number }
function Air({ match }: { match: Match }) {
  const [trails, spots, bits, booms, bolts, rings] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null)]
  const s = useMemo(() => ({ trails: [] as Trail[], bits: [] as Bit[], booms: [] as { p: V3; r: number; t: number; side: number }[], spot: 0, d: new THREE.Object3D(), c: new THREE.Color(), glow: RGB.map((c) => new THREE.Color(...c)), paint: PAINT.map((c) => new THREE.Color(c)), stick: new THREE.CylinderGeometry(1, 1, 1, 5, 1).rotateX(PI / 2).translate(0, 0, 0.5) }), [])
  useFrame(({ camera }, dt) => {
    const w = match.war
    if (!trails.current || !spots.current || !bits.current || !booms.current || !bolts.current || !rings.current) return
    const { d } = s
    const splash = (x: number, y: number, z: number, side: number, n: number, force: number) => { for (let i = 0; i < n; i++) s.bits.push({ p: new THREE.Vector3(x, y, z), v: new THREE.Vector3((Math.random() - 0.5) * force, Math.random() * force * 0.8, (Math.random() - 0.5) * force), t: 0, c: side, s: 0.02 + Math.random() * 0.045 }); if (s.bits.length > BITS) s.bits.splice(0, s.bits.length - BITS) }
    for (const n of match.drawn) {
      if (n.k === 'shot') {
        const by = w.men[n.by]
        const side = tint(by.team)
        const a = new THREE.Vector3(n.from.x, n.from.y - 0.12, n.from.z)
        const b = new THREE.Vector3(n.to.x, n.to.y, n.to.z)
        // out of the barrel, not out of the eye
        const f = dirOf(by.yaw, by.pitch)
        a.addScaledVector(new THREE.Vector3(f.x, f.y, f.z), 0.75).add(new THREE.Vector3(-cos(by.yaw), 0, sin(by.yaw)).multiplyScalar(n.by === 0 ? 0.12 * (1 - by.aim) : 0.12))
        if (a.distanceTo(b) > 0.6) s.trails.push({ a, b, t: 0, side, fat: n.kit === 'scope' ? 0.028 : 0.011 })
        if (s.trails.length > TRAILS) s.trails.shift()
        splash(b.x, b.y, b.z, side, 4, 2.4)
        // and it stays on the ground where it lands
        if (n.to.y < 0.06 || Math.abs(n.to.y - w.at.floorAt(n.to.x, n.to.z, n.to.y + 0.05)) < 0.03) { d.position.set(n.to.x, n.to.y + 0.012, n.to.z); d.rotation.set(-PI / 2, 0, Math.random() * 6); d.scale.setScalar(0.07 + Math.random() * 0.1); d.updateMatrix(); spots.current.setMatrixAt(s.spot % SPOTS, d.matrix); spots.current.setColorAt(s.spot++ % SPOTS, s.paint[side]); spots.current.count = min(SPOTS, s.spot); spots.current.instanceMatrix.needsUpdate = true; if (spots.current.instanceColor) spots.current.instanceColor.needsUpdate = true }
      }
      if (n.k === 'pal') { const a = new THREE.Vector3(n.from.x, n.from.y, n.from.z); const b = new THREE.Vector3(n.to.x, n.to.y, n.to.z); s.trails.push({ a, b, t: 0, side: 0, fat: 0.05 }); if (s.trails.length > TRAILS) s.trails.shift(); splash(b.x, b.y, b.z, 0, 9, 4) }
      if (n.k === 'boom') { const side = tint(w.men[n.by].team); s.booms.push({ p: [n.at.x, n.at.y, n.at.z], r: n.r, t: 0, side }); if (s.booms.length > BOOMS) s.booms.shift(); splash(n.at.x, n.at.y + 0.2, n.at.z, side, 22, 8) }
      if (n.k === 'clink') splash(n.at.x, n.at.y, n.at.z, tint(w.me.team), 5, 3)
      if (n.k === 'down') { const m = w.men[n.who]; splash(m.x, m.y + 0.9, m.z, tint(w.men[n.by].team), 26, 6) }
      if (n.k === 'blink' || n.k === 'rewind') { const m = w.men[n.by]; splash(m.x, m.y + 0.8, m.z, tint(m.team), 14, 4) }
    }
    match.drawn.length = 0
    // --- straight ones: a streak that runs from one end to the other
    let i = 0
    for (const q of s.trails) {
      q.t += dt
      const len = q.a.distanceTo(q.b)
      const head = min(1, (q.t * 130 + 2) / len)
      const tail = max(0, head - max(0.12, 4 / len) - (q.fat > 0.02 ? 0.8 : 0))
      d.position.lerpVectors(q.a, q.b, tail); d.lookAt(q.b)
      const fat = q.fat * max(0, 1 - q.t / (q.fat > 0.02 ? 0.5 : 0.2))
      d.scale.set(fat, fat, max(0.001, (head - tail) * len)); d.updateMatrix()
      trails.current.setMatrixAt(i, d.matrix); trails.current.setColorAt(i++, s.glow[q.side])
    }
    s.trails = s.trails.filter((q) => q.t < (q.fat > 0.02 ? 0.5 : 0.2))
    trails.current.count = i; trails.current.instanceMatrix.needsUpdate = true; if (trails.current.instanceColor) trails.current.instanceColor.needsUpdate = true
    // --- drops
    i = 0
    d.rotation.set(0, 0, 0)
    for (const b of s.bits) { b.t += dt; b.v.y -= 11 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < 0.02) { b.p.y = 0.02; b.v.set(0, 0, 0) } d.position.copy(b.p); d.scale.setScalar(b.s * max(0, 1 - b.t / 0.9)); d.updateMatrix(); bits.current.setMatrixAt(i, d.matrix); bits.current.setColorAt(i++, s.paint[b.c]) }
    s.bits = s.bits.filter((b) => b.t < 0.9)
    bits.current.count = i; bits.current.instanceMatrix.needsUpdate = true; if (bits.current.instanceColor) bits.current.instanceColor.needsUpdate = true
    // --- bangs
    booms.current.children.forEach((g, k) => { const b = s.booms[k]; g.visible = !!b; if (!b) return; b.t += dt; const u = min(1, b.t / 0.42); g.position.set(...b.p); g.scale.setScalar(b.r * (0.25 + 0.75 * (1 - (1 - u) ** 3))); const m = (g as THREE.Mesh).material as THREE.MeshBasicMaterial; m.color.copy(s.glow[b.side]).multiplyScalar(0.4); m.opacity = (g.position.distanceTo(camera.position) < b.r ? 0.12 : 0.42) * (1 - u) })
    s.booms = s.booms.filter((b) => b.t < 0.42)
    // --- things thrown
    i = 0
    for (const b of w.bolts) { if (i >= 48) break; d.position.set(b.x, b.y, b.z); d.lookAt(b.x + b.vx, b.y + b.vy, b.z + b.vz + 1e-4); const k = b.kind === 'star' ? [0.09, 0.02, 0.09] : b.kind === 'rocket' || b.kind === 'trio' || b.kind === 'rain' ? [0.07, 0.07, 0.24] : b.kind === 'mine' ? [0.17, 0.09, 0.17] : [0.09, 0.09, 0.09]; d.scale.set(k[0], k[1], k[2]); d.updateMatrix(); bolts.current.setMatrixAt(i, d.matrix); bolts.current.setColorAt(i++, s.c.copy(s.glow[tint(w.men[b.by].team)]).multiplyScalar(b.kind === 'nade' || b.kind === 'sticky' || b.kind === 'mine' ? 0.5 + (sin(b.age * 28) > 0 ? 0.8 : 0) : 1)) }
    bolts.current.count = i; bolts.current.instanceMatrix.needsUpdate = true; if (bolts.current.instanceColor) bolts.current.instanceColor.needsUpdate = true
    // --- rings on the floor: the ones that mend and the ones that do not
    rings.current.children.forEach((g, k) => { const r = w.rings[k]; g.visible = !!r; if (!r) return; g.position.set(r.x, r.y + 0.05, r.z); g.scale.set(r.r, r.heal ? 0.5 : 1.5, r.r); const m = (g as THREE.Mesh).material as THREE.MeshBasicMaterial; m.color.set(r.heal ? '#ffe27a' : '#b45aff'); m.opacity = min(1, r.t) * (r.heal ? 0.3 : 0.34) * (0.85 + sin(w.t * 7) * 0.15) })
  })
  return (
    <>
      <instancedMesh ref={trails} args={[s.stick, undefined, TRAILS]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={spots} args={[undefined, undefined, SPOTS]} frustumCulled={false} count={0}><circleGeometry args={[1, 9]} /><meshBasicMaterial transparent opacity={0.8} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></instancedMesh>
      <instancedMesh ref={bits} args={[rock, undefined, BITS]} frustumCulled={false}><meshBasicMaterial /></instancedMesh>
      <instancedMesh ref={bolts} args={[ball, undefined, 48]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <group ref={booms}>{Array.from({ length: BOOMS }, (_, i) => <mesh key={i} geometry={ball} visible={false}><meshBasicMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>)}</group>
      <group ref={rings}>{Array.from({ length: 8 }, (_, i) => <mesh key={i} visible={false}><cylinderGeometry args={[1, 1, 1, 28, 1, true]} /><meshBasicMaterial transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>)}</group>
    </>
  )
}
/** capsules, each with somebody small inside, and boxes of plasters */
function Pickups({ match }: { match: Match }) {
  return (
    <>
      {match.war.pads.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]}>
          <Solid rough={0.4} metal={0.3} build={() => [put(prism(0.5, 0.62, 0.12, 10), '#3a4254', [0, 0.06, 0])]} />
          <Lit color={[2.6, 1.7, 0.5]} build={() => [put(torus(0.52, 0.02), '#fff', [0, 0.13, 0], 1, flat)]} />
          <Spin f={(g, t) => { g.visible = !p.wait; g.position.y = 0.42 + sin(t * 2 + i) * 0.05; g.rotation.y = t }}>
            {HEROES.map((k) => <Spin key={k} f={(g) => void (g.visible = p.kit === k)}><group scale={0.5}><Hero id={`war-${k}-0` as WarId} pose={(g) => { g.position.set(0, 0, 0); return { pace: 0 } }} /></group></Spin>)}
            <mesh position={[0, 0.34, 0]} scale={[0.4, 0.52, 0.4]} geometry={ball}><meshBasicMaterial color="#ffe0a0" transparent opacity={0.2} depthWrite={false} /></mesh>
          </Spin>
        </group>
      ))}
      {match.war.packs.map((p, i) => <Spin key={i} f={(g, t) => { g.visible = !p.wait; g.position.set(p.x, p.y + 0.3 + sin(t * 2.4 + i) * 0.05, p.z); g.rotation.y = t * 0.8 }}><Solid rough={0.5} build={() => [put(block(0.46, 0.34, 0.24, 0.05), '#f4f6fa', [0, 0, 0]), ...[-1, 1].flatMap((s) => [put(block(0.2, 0.07, 0.02, 0.004), '#3ac86a', [0, 0, s * 0.122]), put(block(0.07, 0.2, 0.02, 0.004), '#3ac86a', [0, 0, s * 0.122])]), put(torus(0.07, 0.014, PI), '#3a4254', [0, 0.17, 0])]} /></Spin>)}
    </>
  )
}

/** one thing lying there: turning, a little off the ground, with a ring under it in the colour of how good it is */
const lying = (w: What): G[] => (w === 'mag' ? WORN.mag() : w === 'dot' ? [...GLASSES.dot.body, ...GLASSES.dot.lit.map((q) => put(q, '#ff4a3a'))].map((q) => q.clone().translate(0, 0, -0.14).scale(4, 4, 4)) : w === 'four' ? GLASSES.four.body.map((q) => q.clone().translate(0, 0, -0.13).scale(3, 3, 3)) : w.startsWith('helm') ? WORN.helm(TINT[levelOf(w)]) : WORN.vest(TINT[levelOf(w)]))
const ringOf = (w: What) => { const a = armOf(w); return a === 'bolt' || levelOf(w) === 3 ? '#ffb02a' : a === 'lmg' || a === 'dmr' || w === 'four' || levelOf(w) === 2 ? '#5aa8ff' : '#f4f6fa' }
function Lying({ what, x, y, z, n, me }: { what: What; x: number; y: number; z: number; n: number; me: P3 }) {
  const a = armOf(what)
  return (
    <Spin f={(g) => { g.position.set(x, y, z); g.visible = Math.hypot(me.x - x, me.z - z) < 32 }}>
      <mesh rotation={flat} position={[0, 0.03, 0]}><ringGeometry args={[0.42, 0.47, 24]} /><meshBasicMaterial color={ringOf(what)} transparent opacity={0.8} depthWrite={false} toneMapped={false} /></mesh>
      <Spin f={(g, t) => { g.position.y = 0.42 + sin(t * 2.2 + n) * 0.05; g.rotation.y = t * 1.1 + n }}>
        {a ? <group rotation={[0, 0, a === 'pan' ? 0 : 0.25]} scale={1.25}><group position={[0, 0.05, a === 'pan' ? 0 : -0.25]}><Weapon kit={a} bare /></group></group> : <Solid rough={0.5} build={() => lying(what)} />}
      </Spin>
    </Spin>
  )
}
function Things({ match }: { match: Match }) {
  const [no, seen] = useState(-1)
  const [crate, silk, beam] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  useFrame(({ clock }) => {
    const { crate: c, lootNo } = match.war
    if (lootNo !== no) seen(lootNo)
    if (!crate.current || !silk.current || !beam.current) return
    crate.current.visible = !!c
    if (!c) return
    crate.current.position.set(c.x, c.y, c.z)
    crate.current.rotation.set(c.y ? sin(clock.elapsedTime * 1.3) * 0.12 : 0, 0.4, c.y ? sin(clock.elapsedTime) * 0.1 : 0)
    silk.current.visible = c.y > 0
    beam.current.position.y = 12 - c.y
    ;(beam.current.material as THREE.MeshBasicMaterial).opacity = 0.2 + sin(clock.elapsedTime * 3) * 0.05
  })
  return (
    <>
      {match.war.loot.map((q) => <Lying key={q.n} what={q.what} x={q.x} y={q.y} z={q.z} n={q.n} me={match.war.me} />)}
      <group ref={crate} visible={false}>
        <Solid rough={0.7} build={() => [put(block(0.9, 0.7, 0.9, 0.04), '#c8402e', [0, 0.36, 0]), put(block(0.94, 0.1, 0.94, 0.02), '#3a6ac8', [0, 0.66, 0]), ...[-0.3, 0.3].flatMap((x) => [put(block(0.08, 0.72, 0.94, 0.01), '#f0d8a8', [x, 0.36, 0])])]} />
        <group ref={silk}><Solid rough={0.9} build={() => [...Array.from({ length: 8 }, (_, i) => { const [a, b] = [(i / 8) * PI * 2, ((i + 1) / 8) * PI * 2]; const tri = new THREE.BufferGeometry(); const p = (q: number, r: number, y: number) => [cos(q) * r, y, sin(q) * r]; tri.setAttribute('position', new THREE.Float32BufferAttribute([...p(a, 1.5, 2.6), ...p(b, 1.5, 2.6), ...p(b, 0.9, 3.3), ...p(a, 1.5, 2.6), ...p(b, 0.9, 3.3), ...p(a, 0.9, 3.3), ...p(a, 0.9, 3.3), ...p(b, 0.9, 3.3), 0, 3.55, 0], 3)); tri.computeVertexNormals(); return put(tri, i % 2 ? '#f4f0e4' : '#e8503a') }), ...[0, 1, 2, 3].map((i) => bone('#e8e0c8', [cos(i * PI / 2 + 0.8) * 0.5, 0.7, sin(i * PI / 2 + 0.8) * 0.5], [cos(i * PI / 2 + 0.8) * 1.4, 2.65, sin(i * PI / 2 + 0.8) * 1.4], 0.01, 0.01))]} /></group>
        <mesh ref={beam}><cylinderGeometry args={[0.12, 0.3, 24, 10, 1, true]} /><meshBasicMaterial color="#ffb02a" transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
      </group>
    </>
  )
}

/* ------------------------------------------------------------- your own two hands, and your own two eyes */
function Mine({ match, game }: { match: Match; game: Game }) {
  const hold = useRef<THREE.Group>(null)
  const parts = useRef<Partial<Record<Held | 'sword' | 'left' | 'dot' | 'four', THREE.Group | null>>>({})
  const ball_ = useRef<THREE.Group>(null)
  const [rolls, setRolls] = useState(match.war.start.kit === 'ball')
  const flash = useRef<THREE.Mesh>(null)
  const lamp = useRef<THREE.PointLight>(null)
  const v = useMemo(() => ({ walk: 0, sway: [0, 0], was: [0, 0], fov: 62, eye: new THREE.Vector3(), land: 0, air: false, at: new THREE.Vector3(), sword: mergeGeometries(SWORD.body), edge: mergeGeometries(SWORD.lit.map((q) => put(q, '#fff'))) }), [])
  useFrame(({ camera, size, gl }, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    const w = match.war
    // it all stands still, and somebody else has the camera, while you change
    if (game.morph) return void (v.fov = cam.fov)
    match.step(min(dt, 0.1))
    const m = w.me
    // the rest of the base thinks you are standing here: the shadows come along
    Object.assign(game, { x: m.x, z: m.z })
    // and nobody is: you are behind these eyes
    game.close = { look: [m.x, 1, m.z + 1], eye: [m.x, 1.3, m.z], quick: true, hide: true }
    const kit = { gun: gunOf(m) }
    const e = eyeOf(m)
    const f = dirOf(m.yaw, m.pitch)
    const near = 1 - Math.exp(-dt * 20)
    v.walk += dt * 9.5 * m.pace * (m.ground ? 1 : 0)
    if (v.air && m.ground) v.land = 1
    v.air = !m.ground
    v.land *= Math.exp(-dt * 9)
    const slim = size.width / size.height < 0.8
    if (m.dead) {
      // up and back, to see who it was
      const by = w.men[max(0, m.by)]
      cam.position.lerp(v.at.set(m.x - sin(m.yaw) * 2.4, m.y + 2.7, m.z - cos(m.yaw) * 2.4), 1 - Math.exp(-dt * 4))
      cam.lookAt(by.n ? by.x : m.x, by.n ? by.y + 1 : m.y, by.n ? by.z : m.z)
      v.fov += (62 - v.fov) * near
    } else if (m.sky === 'ride' && w.ship) {
      // round the outside of the ship: you are looking for somewhere to live
      const s = w.ship
      cam.position.set(s.x - f.x * 13, s.y + 3.4 - f.y * 13, s.z - f.z * 13)
      cam.up.set(0, 1, 0)
      cam.lookAt(s.x, s.y + 1.4, s.z)
      v.fov += (66 - v.fov) * near
    } else if (m.roll) {
      // from behind and above: there is nothing to see from inside a ball
      const back = max(0.8, min(4.6, w.at.reach(e.x, e.y + 0.5, e.z, -f.x, 0.22, -f.z, 5) - 0.3))
      cam.position.lerp(v.at.set(e.x - f.x * back, e.y + 0.6 + back * 0.24 - f.y * 1.6, e.z - f.z * back), 1 - Math.exp(-dt * 16))
      cam.up.set(0, 1, 0)
      cam.lookAt(e.x + f.x * 7, e.y + f.y * 7 + 0.2, e.z + f.z * 7)
      v.fov += (70 - v.fov) * near
    } else {
      v.eye.set(e.x, e.y + Math.abs(sin(v.walk)) * 0.035 * m.pace * (1 - m.aim * 0.8) - v.land * 0.09, e.z)
      cam.position.copy(v.eye)
      cam.up.set(0, 1, 0)
      cam.lookAt(v.eye.x + f.x, v.eye.y + f.y, v.eye.z + f.z)
      cam.rotateZ((Math.random() - 0.5) * 0.02 * match.ouch - m.side * 0.3)
      const base = (slim ? 78 : 62) + (m.will.run && m.pace > 1 ? 5 : 0) + (m.dash ? 9 : 0) + (m.sky === 'fall' ? 12 : 0)
      v.fov += (base + (zoomOf(m) * (slim ? 1.2 : 1) - base) * (kit.gun.melee ? 0 : m.aim) - v.fov) * (1 - Math.exp(-dt * 26))
    }
    cam.fov = v.fov; cam.near = 0.03; cam.far = w.at.half[0] * 4 + 110
    cam.updateProjectionMatrix(); cam.updateMatrixWorld()
    lookPast(cam, gl, v.eye, 0, false, 0, 1)
    // --- the gun: at the hip, or lifted until the sights are on the line you look along
    const g = hold.current
    if (!rolls && m.kit === 'ball') setRolls(true)
    if (ball_.current) { ball_.current.visible = m.roll && !m.dead; ball_.current.position.set(m.x, m.y, m.z); if (Math.hypot(m.vx, m.vz) > 0.6) ball_.current.rotation.y = Math.atan2(m.vx, m.vz) }
    if (!g) return
    g.visible = !m.dead && !m.sky && !glassy(m) && !m.roll
    const turnBy = [Math.atan2(sin(m.yaw - v.was[0]), cos(m.yaw - v.was[0])), m.pitch - v.was[1]]
    v.was = [m.yaw, m.pitch]
    v.sway = [v.sway[0] + (max(-0.06, min(0.06, turnBy[0] * 0.5)) - v.sway[0]) * near * 0.5, v.sway[1] + (max(-0.05, min(0.05, turnBy[1] * 0.5)) - v.sway[1]) * near * 0.5]
    const sword = m.kit === 'blade' && m.on > 0
    const melee = !!kit.gun.melee || sword
    const holds: Held = m.kit === 'trooper' ? m.bag[m.slot] ?? 'fist' : m.kit
    const model = isArm(holds) ? ARMOURY[holds] : GUNS[holds]
    const sights = m.kit === 'trooper' && !kit.gun.melee && !kit.gun.sharp
    const a = melee ? 0 : m.aim * m.aim * (3 - 2 * m.aim)
    const free = 1 - a * 0.92
    const down = m.load > 0 ? sin(min(1, m.load / kit.gun.load) * PI) : 0
    const run = m.will.run && m.pace > 0.9 && !m.will.fire && a < 0.1 ? 1 : 0
    const [hx, hy, hz] = model.hip
    const kick = match.kick * (1 - a * 0.45)
    const hit = melee ? max(0, 1 - m.shot / (sword ? 0.3 : 0.42)) : 0
    const bob = [cos(v.walk) * 0.011 * m.pace, -Math.abs(sin(v.walk)) * 0.012 * m.pace]
    // right is minus x when you look down +z
    g.position.set(-(hx * (slim ? 0.62 : 1)) * (1 - a) + bob[0] * free + v.sway[0] * free * 0.7 + hit * 0.16, hy * (1 - a) + bob[1] * free - v.sway[1] * free * 0.6 - down * 0.17 + (m.vy > 1 ? -0.012 : 0) - v.land * 0.03 * free, hz + (model.sight - hz) * a - kick * 0.045)
    g.rotation.set(down * 0.7 - kick * 0.05 * free + run * 0.3 + (melee ? 0.35 - hit * 0.2 + sin(hit * PI) * 1.25 : 0), v.sway[0] * free * 1.4 + run * 0.55 + (sword ? -0.5 + sin(hit * PI) * 1.5 : 0) + (1 - a) * 0.05, (sword ? 0.7 : 0) + down * 0.45)
    for (const [k, o] of Object.entries(parts.current)) if (o) o.visible = k === 'sword' ? sword : k === 'left' ? m.kit === 'flash' : k === 'dot' ? sights && m.glass === 1 : k === 'four' ? sights && m.glass === 4 : k === holds && !sword
    if (flash.current && lamp.current) {
      const lit = m.shot < 0.045 && !melee && !kit.gun.fly && m.ammo < magOf(m)
      flash.current.visible = lit
      flash.current.position.set(...model.mouth)
      flash.current.rotation.z = Math.random() * 6
      flash.current.scale.setScalar((0.045 + Math.random() * 0.03) * (1 - a * 0.35))
      lamp.current.intensity = lit ? 1.6 : 0
      lamp.current.position.set(cam.position.x + f.x, cam.position.y + f.y + 0.1, cam.position.z + f.z)
    }
    const root = g.parent!
    root.position.copy(cam.position)
    root.rotation.set(-m.pitch, m.yaw, m.side * 0.3, 'YXZ')
  })
  return (
    <>
    <group>
      <group ref={hold}>
        {([...ARMS_IDS, ...HEROES, 'ball', 'nap'] as Held[]).map((k) => <group key={k} ref={(o) => void (parts.current[k] = o)} visible={false}><Weapon kit={k} /></group>)}
        {(['dot', 'four'] as const).map((k) => <group key={k} ref={(o) => void (parts.current[k] = o)} visible={false}><Solid rough={0.4} metal={0.3} build={() => GLASSES[k].body} /><Lit color={k === 'dot' ? [4, 0.3, 0.2] : [0.3, 0.5, 0.9]} build={() => GLASSES[k].lit} /></group>)}
        <group ref={(o) => void (parts.current.left = o)} position={[0.32, 0, 0]} scale={[-1, 1, 1]} visible={false}><Weapon kit="flash" /></group>
        <group ref={(o) => void (parts.current.sword = o)} visible={false}><mesh geometry={v.sword}><meshStandardMaterial vertexColors roughness={0.4} side={THREE.DoubleSide} /></mesh><mesh geometry={v.edge}><meshBasicMaterial color={[0.5, 3, 0.9]} toneMapped={false} side={THREE.DoubleSide} /></mesh></group>
        <mesh ref={flash} visible={false}><circleGeometry args={[1, 5]} /><meshBasicMaterial color={[1.9, 1.3, 0.6]} toneMapped={false} side={THREE.DoubleSide} transparent opacity={0.9} /></mesh>
      </group>
    </group>
    {/* never inside anything that comes and goes: one lamp more or less, and every surface has to be worked out again */}
    <pointLight ref={lamp} color="#ffc070" distance={5} intensity={0} />
    {rolls ? <group ref={ball_} visible={false} scale={0.9}><Wrecker feed={() => ({ x: match.war.me.x, z: match.war.me.z, roll: match.war.me.roll })} /></group> : null}
    </>
  )
}
/** a snack cart with a parasol: whoever wrote the plan wanted a tank, this is what there was */
const wagon = (): G[] => [
  put(block(1.7, 0.16, 3.2, 0.04), '#5a4030', [0, 0.42, 0]), put(hull([[0.84, 0.5, 1.5], [0.84, 0.5, -1.5], [0.98, 1.36, 1.62], [0.98, 1.36, -1.62]]), '#d8402e'), put(block(2.06, 0.14, 3.44, 0.04), '#f4ead0', [0, 1.43, 0]),
  ...[-1, 1].flatMap((s) => [put(block(0.05, 0.5, 2.6, 0.02), '#ffcf4a', [s * 0.94, 0.95, 0]), ...[-1, 0, 1].map((k) => put(rock, ['#fff', '#d8402e', '#fff'][k + 1], [s * 0.99, 0.95, k * 0.8], [0.05, 0.16, 0.16])), ...[-1.05, 1.05].map((q) => put(torus(0.36, 0.08), '#2a2624', [s * 1, 0.38, q], 1, [0, PI / 2, 0])), ...[-1.05, 1.05].flatMap((q) => [0, 1, 2].map((k) => put(block(0.05, 0.66, 0.07, 0.01), '#c8a060', [s * 1, 0.38, q], 1, [(k * PI) / 3, 0, 0])))]),
  // a pot that has been on since this morning, skewers, and the parasol on its pole
  put(prism(0.42, 0.36, 0.34, 12), '#8a94a0', [0, 1.66, 0.8]), put(prism(0.37, 0.37, 0.04, 12), '#c8482a', [0, 1.82, 0.8]), ...[0, 1, 2, 3, 4].map((k) => bone('#d8b070', [cos(k * 1.26) * 0.2, 1.8, 0.8 + sin(k * 1.26) * 0.2], [cos(k * 1.26) * 0.42, 2.25, 0.8 + sin(k * 1.26) * 0.42], 0.018, 0.018)),
  bone('#e8e4d8', [0, 1.5, -0.6], [0, 3.5, -0.6], 0.05, 0.05), ...Array.from({ length: 8 }, (_, k) => { const [a, b] = [(k / 8) * PI * 2, ((k + 1) / 8) * PI * 2]; return put(hull([[0, 3.62, 0], [0, 3.56, 0], [cos(a) * 1.75, 3.06, sin(a) * 1.75], [cos(b) * 1.75, 3.06, sin(b) * 1.75], [cos(a) * 1.7, 3, sin(a) * 1.7], [cos(b) * 1.7, 3, sin(b) * 1.7]]), k % 2 ? '#fff4e0' : '#d8402e', [0, 0, -0.6]) }),
  // the bar you push it by
  ...[-0.6, 0.6].map((q) => bone('#8a6a4a', [q, 1, -1.6], [q, 1.1, -2.2], 0.04, 0.04)), bone('#8a6a4a', [-0.75, 1.1, -2.2], [0.75, 1.1, -2.2], 0.045, 0.045),
]
/** the cart with the ring you have to stand in, gates at the stops, and the ring that closes: these last only light */
function Marks({ match }: { match: Match }) {
  const [cart, spot, col, ring] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const gates = useRef<(THREE.Mesh | null)[]>([])
  const { cart: c } = match.war
  const colours = useMemo(() => [new THREE.Color(1.6, 1.6, 1.6), new THREE.Color(0.4, 1.4, 3), new THREE.Color(3, 0.9, 0.4), new THREE.Color(3, 2.2, 0.4)], [])
  useFrame(() => {
    const w = match.war
    if (c && cart.current) {
      cart.current.position.set(c.x, 0, c.z); cart.current.rotation.y = c.yaw; cart.current.rotation.z = c.by && !c.fight ? sin(c.u * 5) * 0.012 : 0
      const colour = colours[c.fight ? 3 : c.by ? c.side + 1 : 0]
      for (const o of [spot.current, col.current]) if (o) (o.material as THREE.MeshBasicMaterial).color.copy(colour)
      if (col.current) (col.current.material as THREE.MeshBasicMaterial).opacity = 0.07 + sin(w.t * (c.fight ? 9 : 2)) * 0.03
      gates.current.forEach((g, i) => { if (g) (g.material as THREE.MeshBasicMaterial).opacity = i < c.stop ? 0.06 : 0.3 + sin(w.t * 2) * 0.06 })
    }
    if (ring.current && w.zone) { ring.current.position.set(w.zone.x, 10, w.zone.z); ring.current.scale.set(w.zone.r, 1, w.zone.r); (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.2 + sin(w.t * 2) * 0.04 }
  })
  if (c) return (
    <>
      <group ref={cart}>
        <Solid rough={0.6} build={wagon} />
        <mesh ref={spot} rotation={flat} position={[0, 0.05, 0]}><ringGeometry args={[NEAR - 0.1, NEAR, 56]} /><meshBasicMaterial toneMapped={false} transparent opacity={0.9} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        <mesh ref={col} position={[0, 0.7, 0]}><cylinderGeometry args={[NEAR, NEAR, 1.4, 48, 1, true]} /><meshBasicMaterial toneMapped={false} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
      </group>
      {c.stops.map((u, i) => { const [x, z] = c.spot(u); return (
        <group key={i} position={[x, 0, z]}>
          <Solid rough={0.5} build={() => [-1, 1].flatMap((s) => [bone('#3a4450', [0, 0, s * 7], [0, 4.6, s * 7], 0.14, 0.1), put(ball, '#ffe8b0', [0, 4.75, s * 7], 0.22)])} />
          <mesh ref={(o) => void (gates.current[i] = o)} position={[0, 4.2, 0]}><boxGeometry args={[0.05, 0.5, 13.8]} /><meshBasicMaterial color={i === c.stops.length - 1 ? [3, 2, 0.4] : [0.6, 2.2, 3]} toneMapped={false} transparent opacity={0.3} depthWrite={false} /></mesh>
        </group>) })}
    </>
  )
  return match.war.zone ? <mesh ref={ring}><cylinderGeometry args={[1, 1, 26, 72, 1, true]} /><meshBasicMaterial color={[0.4, 1.2, 3]} toneMapped={false} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} /></mesh> : null
}
/** everything that is hidden now and will be there suddenly, drawn once where nobody sees it */
const slip = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
function Ready({ of }: { of: RefObject<THREE.Group | null> }) {
  const { gl, scene, camera } = useThree()
  const n = useRef(0)
  useFrame(() => {
    // the third picture: by then everybody is where they start
    if (++n.current !== 3 || !of.current) return
    const back: (() => void)[] = []
    of.current.traverse((o) => {
      if ((o as THREE.Light).isLight) return
      if (!o.visible) { o.visible = true; back.push(() => void (o.visible = false)) }
      if (o.frustumCulled) { o.frustumCulled = false; back.push(() => void (o.frustumCulled = true)) }
    })
    const was = gl.getRenderTarget()
    gl.setRenderTarget(slip)
    gl.render(scene, camera)
    gl.setRenderTarget(was)
    for (const f of back) f()
  })
  return null
}

/** the partner that came along */
function Mate({ match }: { match: Match }) {
  const p = match.war.pal!
  return <Pet line={p.mon.line} stage={stageOf(p.mon.lv)} pose={(g, t) => {
    g.visible = p.here
    const leap = p.since < 0.45 ? sin((p.since / 0.45) * PI) : 0
    g.position.set(p.x + sin(p.yaw) * leap * 0.5, p.y + abs(sin(t * 9)) * 0.09 * min(1, p.pace) + leap * 0.35, p.z + cos(p.yaw) * leap * 0.5)
    g.rotation.set(leap * 0.25, p.yaw, 0, 'YXZ')
    g.scale.setScalar([0.9, 0.72, 0.6][stageOf(p.mon.lv)])
  }} />
}
export default function Front({ match, game }: { match: Match; game: Game }) {
  if (import.meta.env.DEV) Object.assign(window, { m2war: match })
  const all = useRef<THREE.Group>(null)
  return (
    <>
      <color attach="background" args={['#a4cbe6']} />
      <group ref={all}>
      <Yard at={match.war.at} />
      <Pickups match={match} />
      <Things match={match} />
      {match.war.men.slice(1).map((m) => <Man key={m.n} match={match} n={m.n} />)}
      {match.war.pal && <Mate match={match} />}
      <Marks match={match} />
      <Arrivals match={match} />
      <Air match={match} />
      <Mine match={match} game={game} />
      <Ready of={all} />
      </group>
    </>
  )
}
