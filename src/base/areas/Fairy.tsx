import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Frame } from '../acts'
import { air } from '../air'
import type { Folk } from '../cast'
import { BOSS, BOW, CLASH, DESKS, FOUNTAIN, FREE, GLOOM, LATE, R, SLACKERS, TREES } from '../fairy'
import type { Game } from '../game'
import { Hero } from '../Hero'
import { danceAlong } from '../rites'
import { handOf } from '../Show'
import { coat, Model } from './baked'
import { Chatter, dot, INK, limb, o, One, shake, Soft, wobble } from './cast'
import { heart, Kit, mat, paint, seeded, words } from './kit'
import { person } from './person'
import { bone, hull, pair, plate, prism } from '../shape'
import { Gate, put, Spin } from './shared'

/** Pink clouds, a castle that never has a Monday, and next door the other kind of office. */
const PI = Math.PI
const { sin, cos, max, min, abs } = Math
const s = THREE.MathUtils.smoothstep
const always = { value: 0.85 }

/* ------------------------------------------------------------ the clouds -- */

/** a bank of cloud: flat enough to walk on, all lumps at the edge */
function bank(k: Kit, x: number, z: number, r: number, top: string, lumps: string[], seed: number, picture?: THREE.Texture) {
  const rand = seeded(seed)
  if (picture) { const g = new THREE.CircleGeometry(r + 0.4, 56).rotateX(-PI / 2); k.put(g, mat('#ffffff', { map: picture }), [x, 0, z]) }
  k.lathe([[0.1, -2.6], [r * 0.55, -2.2], [r * 0.95, -1], [r + 0.4, -0.12], [r + 0.3, picture ? -0.03 : 0], [0.01, picture ? -0.03 : 0]], top, [x, 0, z], 60)
  const n = Math.round(r * 4.4)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2 + rand() * 0.1
    const q = 0.75 + rand() * 0.75
    k.ball(q, lumps[i % lumps.length], [x + sin(a) * (r + 0.35 + q * 0.4), -q * 0.72 - rand() * 0.12, z + cos(a) * (r + 0.35 + q * 0.4)], [1.15, 0.82, 1.15])
    if (i % 2) k.ball(q * 1.3, lumps[(i + 1) % lumps.length], [x + sin(a) * r * 0.82, -1.7 - rand(), z + cos(a) * r * 0.82])
  }
}
/** the floor of the court: rings of tiles, a big star, hearts between the points */
const court = () => paint(1024, 1024, (c) => {
  const ring = (r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(512, 512, r, 0, 7); c.fill() }
  ring(512, '#fbd6ea'); ring(430, '#ffe9f5'); ring(424, '#f7c4e2')
  for (let q = 0; q < 6; q++) for (let i = 0; i < 24 + q * 10; i++) {
    const n = 24 + q * 10
    c.fillStyle = (i + q) % 2 ? '#fcdcee' : '#f8cbe6'
    c.beginPath(); c.arc(512, 512, 418 - q * 44, (i / n) * 6.2832, ((i + 1) / n) * 6.2832); c.arc(512, 512, 377 - q * 44, ((i + 1) / n) * 6.2832, (i / n) * 6.2832, true); c.fill()
  }
  ring(156, '#c79af0'); ring(148, '#fff0fa')
  const star = (r: number, q: number, fill: string) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5 - PI / 2; const d = i % 2 ? q : r; c.lineTo(512 + cos(a) * d, 512 + sin(a) * d) } c.fill() }
  star(142, 60, '#ffc2e0'); star(112, 48, '#ffe08a')
})
const gloomy = () => paint(512, 512, (c) => {
  c.fillStyle = '#3a2c54'; c.fillRect(0, 0, 512, 512)
  // carpet tiles, the grey sort
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { c.fillStyle = ['#44345f', '#3d2e58', '#4a3966'][(i * 5 + j * 3) % 3]; c.fillRect(i * 43 + 1, j * 43 + 1, 41, 41) }
})
function clouds() {
  const k = new Kit()
  bank(k, 0, 0, R, '#ffe4f3', ['#fff4fb', '#ffdcef', '#f3d6ff', '#ffeaf6'], 3, court())
  bank(k, GLOOM.x, GLOOM.z, GLOOM.r, '#4a3866', ['#5a4680', '#463463', '#6a5492'], 8, gloomy())
  // the rainbow goes across; it sags a little on the far side
  ;['#ff6a7a', '#ffa24a', '#ffe06a', '#7ade8a', '#6ab8ff', '#7a7af0', '#c07af0'].forEach((c, i) => {
    const w = BOW.d / 7
    k.box([BOW.w + 1.6, 0.14, w], mat(c, { glow: c, power: 0.12 }), [BOW.x - 0.1, -0.13, BOW.z - BOW.d / 2 + w * (i + 0.5)], [0, 0, 0], 0.03)
  })
  return k
}

/* ------------------------------------------------------------ the castle -- */

const PINK = ['#ff9ccb', '#f47ab6', '#ffd0e6']
function castle() {
  const k = new Kit()
  const [wall, trim, gold] = ['#fff3fa', '#ffc4e0', '#ffd23d']
  const glass = mat('#ffe9a8', { glow: '#ffb84a', power: 1.7 })
  const roof = (x: number, y: number, z: number, r: number, h: number, c: string) => {
    k.lathe([[r * 1.25, 0], [r * 1.02, h * 0.16], [r * 0.5, h * 0.55], [r * 0.16, h * 0.88], [0.02, h]], c, [x, y, z], 40)
    k.tube(r * 1.28, r * 1.2, 0.1, gold, [x, y - 0.07, z], [0, 0, 0], 40)
    k.ball(0.09, gold, [x, y + h + 0.02, z]); k.put(new THREE.ExtrudeGeometry(heart(0.15), { depth: 0.06, bevelEnabled: false }), mat('#ff5a9a', { glow: '#ff3a8a', power: 0.9 }), [x, y + h + 0.24, z - 0.03])
  }
  const tower = (x: number, z: number, r: number, h: number, c: string, up = 2.1) => {
    k.lathe([[r * 1.14, 0], [r * 1.02, 0.4], [r, h * 0.6], [r * 1.02, h * 0.9], [r * 1.2, h]], wall, [x, 0, z], 44)
    k.tube(r * 1.1, r * 1.1, 0.14, trim, [x, h * 0.55, z], [0, 0, 0], 40)
    for (const [a, y] of [[-0.35, h * 0.32], [0.3, h * 0.72]]) { const g = new Kit(); g.put(new THREE.CapsuleGeometry(0.15, 0.26, 3, 10), trim, [0, 0, -0.02], [0, 0, 0], [1.3, 1.2, 0.5]); g.put(new THREE.CapsuleGeometry(0.13, 0.26, 3, 10), glass, [0, 0, 0.04], [0, 0, 0], [1, 1, 0.4]); g.position.set(x + sin(a) * r, y, z + cos(a) * r); g.rotation.y = a; k.add(g) }
    roof(x, h, z, r, up, c)
  }
  // the middle: a hall with a tall keep behind it
  k.box([4.6, 2.9, 2.4], wall, [0, 0, -7.9], [0, 0, 0], 0.16); k.box([4.9, 0.22, 2.7], trim, [0, 2.82, -7.9], [0, 0, 0], 0.08)
  for (let i = 0; i < 9; i++) k.box([0.34, 0.34, 0.3], i % 2 ? '#ffd8ea' : wall, [-2.2 + i * 0.55, 3, -6.72], [0, 0, 0], 0.05)
  tower(0, -8.4, 1.15, 5.3, PINK[1], 2.9); tower(-1.75, -8.7, 0.6, 4.4, '#b48af0', 1.9); tower(1.75, -8.7, 0.6, 4.4, '#b48af0', 1.9)
  tower(-3.35, -7.5, 0.92, 3.7, PINK[0]); tower(3.35, -7.5, 0.92, 3.7, PINK[0]); tower(-4.5, -8.6, 0.55, 2.8, '#8ab4f8', 1.5); tower(4.5, -8.6, 0.55, 2.8, '#8ab4f8', 1.5)
  // the gate, a balcony, and the sign over it
  k.door([0, 0, -6.72], '#c86ab0', 1.35, 1.95, '#ffd23d')
  k.box([2.1, 0.12, 0.7], trim, [0, 2.16, -6.5], [0, 0, 0], 0.05); for (let i = 0; i < 7; i++) k.tube(0.035, 0.05, 0.3, gold, [-0.9 + i * 0.3, 2.28, -6.22], [0, 0, 0], 12); k.box([2.1, 0.07, 0.09], gold, [0, 2.56, -6.22], [0, 0, 0], 0.03)
  k.put(new THREE.ExtrudeGeometry(heart(0.62), { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 8 }), mat('#ff6aa8', { glow: '#ff3a8a', power: 0.4 }), [0, 4.1, -7.2])
  k.sign(0.62, 0.62, words('摸', '#ffffff', '#ff6aa8', 190), [0, 4.16, -6.99], [0, 0, 0], '#ffd0e4', 0.8)
  for (const x of [-1.75, 1.75]) { k.window([x, 1.55, -6.66], 0.62, 0.95, false, '#ffd23d'); k.box([0.5, 1.5, 0.04], x < 0 ? '#ff8ac8' : '#a88af0', [x * 1.56, 0.95, -6.6], [0, 0, 0], 0.02) }
  // steps and a carpet, for arriving late on
  for (let i = 0; i < 3; i++) k.box([2.6 - i * 0.3, 0.1, 0.4], '#fff3fa', [0, i * 0.09, -5.9 - i * 0.3], [0, 0, 0], 0.03)
  k.box([1.3, 0.03, 3.4], '#ff8ac8', [0, 0.004, -4.2], [0, 0, 0], 0.01); for (const x of [-0.6, 0.6]) k.box([0.08, 0.035, 3.4], gold, [x, 0.006, -4.2], [0, 0, 0], 0.01)
  return k
}

/* ----------------------------------------------------- the slacking court -- */

const sheet = (title: string) => paint(256, 160, (c) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#2f9a5a'; c.fillRect(0, 0, 256, 26)
  c.fillStyle = '#ffffff'; c.font = '600 16px system-ui'; c.fillText(title, 8, 19)
  c.strokeStyle = '#cfd8d4'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 26 + i * 17); c.lineTo(256, 26 + i * 17); c.moveTo(i * 36, 26); c.lineTo(i * 36, 160); c.stroke() }
  // the numbers are all the same number
  c.fillStyle = '#5a6a64'; c.font = '12px system-ui'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i * 3 + j) % 4) c.fillText('0.8', 8 + i * 36, 40 + j * 17)
})
const game1 = () => paint(256, 160, (c) => {
  c.fillStyle = '#6ad0ff'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#7ade8a'; c.fillRect(0, 120, 256, 40)
  c.fillStyle = '#ff7ab8'; c.fillRect(60, 86, 26, 34); c.fillStyle = '#ffd23d'; for (const x of [120, 150, 180]) { c.beginPath(); c.arc(x, 70, 9, 0, 7); c.fill() }
  c.fillStyle = '#8a5a34'; c.fillRect(200, 92, 30, 28)
})
function desk(k: Kit, x: number, z: number, yaw: number, late: boolean, i: number) {
  const g = new Kit()
  const [top, leg, seat] = late ? ['#6a5a86', '#3a2c54', '#2a1e40'] : ['#fff6fb', '#ff9ccb', ['#8ab4f8', '#ffb84a', '#b48af0'][i % 3]]
  g.box([1.6, 0.08, 0.75], top, [0, 0.72, 0], [0, 0, 0], 0.03)
  for (const a of [-0.7, 0.7]) for (const b of [-0.28, 0.28]) g.tube(0.035, 0.03, 0.72, leg, [a, 0, b], [0, 0, 0], 12)
  g.box([0.78, 0.5, 0.05], late ? '#1c1630' : '#ffffff', [0, 0.95, 0.1], [0, 0, 0], 0.02); g.box([0.08, 0.2, 0.06], leg, [0, 0.78, 0.12], [0, 0, 0], 0.02); g.box([0.3, 0.03, 0.2], leg, [0, 0.8, 0.12], [0, 0, 0], 0.01)
  // whoever sits here sees this; so does whoever comes up behind
  g.sign(0.7, 0.43, late ? sheet('方案_最终版_v9_真的最终.xlsx') : i === 1 ? sheet('Q4 报表.xlsx') : game1(), [0, 1.2, 0.07], [0, PI, 0], '#ffffff', 0.9)
  g.box([0.5, 0.03, 0.17], late ? '#2a1e40' : '#ffd0e6', [0, 0.8, -0.2], [0, 0, 0], 0.01); g.box([0.09, 0.03, 0.13], late ? '#2a1e40' : '#ffd0e6', [0.36, 0.8, -0.2], [0, 0, 0], 0.01)
  // tea
  g.tube(0.07, 0.055, 0.2, late ? '#e8e0d0' : '#e8b88a', [-0.6, 0.8, -0.05], [0, 0, 0], 16); g.tube(0.012, 0.012, 0.16, '#ff5a8a', [-0.58, 0.98, -0.05], [0, 0, -0.2], 8)
  if (late) for (let q = 0; q < 6; q++) g.box([0.34, 0.075, 0.26], q % 2 ? '#e8e4f0' : '#cfc8de', [0.56, 0.8 + q * 0.075, 0.12 + sin(q * 3) * 0.02], [0, sin(q * 2.3) * 0.3, 0], 0.01)
  else { g.ball(0.09, '#7ade8a', [0.62, 0.9, 0.14], [1, 0.8, 1]); g.tube(0.06, 0.05, 0.09, '#ffb84a', [0.62, 0.8, 0.14], [0, 0, 0], 12) }
  // a chair
  g.box([0.55, 0.1, 0.5], seat, [0, 0.38, -0.72], [0, 0, 0], 0.05); g.box([0.52, 0.6, 0.09], seat, [0, 0.46, -0.99], [-0.12, 0, 0], 0.05); g.tube(0.04, 0.04, 0.34, leg, [0, 0.05, -0.72], [0, 0, 0], 10); g.box([0.5, 0.05, 0.08], leg, [0, 0.02, -0.72], [0, 0, 0], 0.02); g.box([0.08, 0.05, 0.5], leg, [0, 0.02, -0.72], [0, 0, 0], 0.02)
  k.with(g, [x, 0, z], yaw)
}
function garden() {
  const k = new Kit()
  DESKS.forEach(([x, z, yaw], i) => desk(k, x, z, yaw, false, i))
  // trees of spun sugar
  TREES.forEach(([x, z, q], i) => {
    const c = ['#ffb8dc', '#c8b0ff', '#a8dcff'][i % 3]
    const g = new Kit()
    g.tube(0.09, 0.13, 1.5, '#fff3e6', [0, 0, 0], [0, 0, 0], 16)
    g.ball(0.72, c, [0, 2.05, 0], [1.05, 0.92, 1.05]); g.ball(0.5, c, [-0.5, 1.7, 0.16]); g.ball(0.48, c, [0.48, 1.75, 0.14]); g.ball(0.42, '#ffffff', [0.12, 2.55, 0.1], [1.1, 0.8, 1.1])
    for (let j = 0; j < 5; j++) g.ball(0.07, mat('#ffe27a', { glow: '#ffc83a', power: 1.4 }), [sin(j * 1.4) * 0.76, 1.6 + (j % 3) * 0.35, cos(j * 1.4) * 0.72])
    k.with(g, [x, 0, z], i, q)
  })
  // the pool: tiers of milk tea
  const p = new Kit()
  p.lathe([[1.3, 0], [1.38, 0.2], [1.32, 0.46], [1.16, 0.46], [1.1, 0.3]], '#fff3fa', [0, 0, 0], 56); p.tube(1.16, 1.16, 0.03, '#d8a878', [0, 0.33, 0], [0, 0, 0], 50)
  p.lathe([[0.18, 0.3], [0.13, 0.7], [0.2, 0.98], [0.62, 1.12], [0.66, 1.2], [0.52, 1.18]], '#ffd0e6', [0, 0, 0], 44); p.tube(0.54, 0.54, 0.02, '#d8a878', [0, 1.15, 0], [0, 0, 0], 36)
  for (let i = 0; i < 16; i++) p.ball(0.07, '#3a2420', [cos(i * 2.4) * (0.35 + (i % 5) * 0.16), 0.36, sin(i * 2.4) * (0.35 + (i % 5) * 0.16)], [1, 0.7, 1])
  k.with(p, [FOUNTAIN.x, 0, FOUNTAIN.z])
  // the rules, carved
  k.box([1.4, 1.5, 0.14], '#fff3fa', [3.2, 0.35, 6.6], [0, -0.3, 0], 0.07); for (const x of [-0.5, 0.5]) k.tube(0.05, 0.06, 0.5, '#ffd23d', [3.2 + x, 0, 6.6 + x * 0.3], [0, 0, 0], 12)
  k.sign(1.2, 1.25, paint(384, 400, (c) => {
    c.fillStyle = '#fff3fa'; c.fillRect(0, 0, 384, 400); c.textAlign = 'center'; c.fillStyle = '#e0458f'; c.font = '900 50px "PingFang SC", sans-serif'; c.fillText('堡 规', 192, 70)
    c.fillStyle = '#7a4a86'; c.font = '600 32px "PingFang SC", sans-serif'; ['能坐着就不站着', '变身必须跳全套', '本堡没有晨会'].forEach((q, i) => c.fillText(q, 192, 150 + i * 62)); c.font = '40px sans-serif'; c.fillText('♥', 192, 350)
  }), [3.2 + sin(-0.3) * 0.08, 1.1, 6.6 + cos(-0.3) * 0.08], [0, -0.3, 0], '#ffffff', 0.25)
  // lamps like wands
  for (const [x, z] of [[-1.9, 5.4], [1.9, 5.4], [-2.6, -3.2], [2.6, -3.2]]) { k.tube(0.05, 0.07, 1.5, '#ffd23d', [x, 0, z], [0, 0, 0], 12); k.ball(0.2, mat('#ffe0f0', { glow: '#ff8ac8', power: 2.2 }), [x, 1.62, z]); for (const q of [-1, 1]) k.ball(0.13, '#ffffff', [x + q * 0.2, 1.55, z], [1.2, 0.5, 0.4]) }
  return k
}
function office() {
  const k = new Kit()
  LATE.forEach(([x, z], i) => desk(k, x, z, 0, true, i))
  // filing cabinets, and paper that has given up being filed
  for (const [x, z, h] of [[13.6, -4, 1.4], [14.4, -4.6, 1.9], [21.6, 0.2, 1.5]]) { k.box([0.75, h, 0.6], '#5a4a78', [x, 0, z], [0, 0, 0], 0.04); for (let q = 0; q < Math.floor(h / 0.45); q++) { k.box([0.65, 0.38, 0.04], '#6e5c90', [x, 0.05 + q * 0.45, z + 0.3], [0, 0, 0], 0.02); k.box([0.2, 0.04, 0.05], '#b0a0d0', [x, 0.24 + q * 0.45, z + 0.33], [0, 0, 0], 0.01) } }
  const rand = seeded(4)
  for (const [x, z, n] of [[14.2, -0.6, 7], [20.6, 1.3, 11], [16, -5.4, 9], [19.2, -5.6, 14]]) for (let q = 0; q < n; q++) k.box([0.42, 0.07, 0.32], q % 3 ? '#e4def0' : '#c4b8dc', [x + rand() * 0.06, q * 0.07, z + rand() * 0.06], [0, rand() * 0.6, 0], 0.01)
  // the tower with the clock
  k.box([1.3, 2.4, 1.1], '#46345f', [20.9, 0, -3.6], [0, -0.55, 0], 0.08); k.box([1.5, 0.16, 1.3], '#6a5492', [20.9, 2.4, -3.6], [0, -0.55, 0], 0.05)
  k.put(new THREE.CylinderGeometry(0.72, 0.72, 0.3, 24).rotateX(PI / 2), '#6a5492', [20.9, 2.95, -3.6], [0, -0.55, 0]); k.put(new THREE.CircleGeometry(0.62, 28), mat('#f4eaff', { glow: '#c8a8ff', power: 0.6 }), [20.9 + sin(-0.55) * 0.16, 2.95, -3.6 + cos(-0.55) * 0.16], [0, -0.55, 0])
  // the banner; every office has one
  for (const x of [15.3, 19.5]) k.tube(0.05, 0.06, 2.9, '#6a5492', [x, 0, -5.7], [0, 0, 0], 10)
  k.sign(4.1, 0.62, paint(832, 126, (c) => { c.fillStyle = '#b0203a'; c.fillRect(0, 0, 832, 126); c.fillStyle = '#ffe27a'; c.font = '900 66px "PingFang SC", sans-serif'; c.textAlign = 'center'; c.fillText('今天不加班，明天也要加', 416, 86) }), [17.4, 2.6, -5.68], [0, 0, 0], '#ffffff', 0.5)
  return k
}

/* ------------------------------------------------------------- the people -- */

const queen = () => person({
  top: '#ff9ccb', legs: '#ffd0e6', boots: '#e0458f', gloves: '#fff3fa', belt: '#ffd23d', arms: [[[0.4, 1.1, 0.14], [0.42, 1.28, 0.4]], 'hold'], mouth: 'smile', brow: '#a85a2a', cape: '#8a5ad0', feet: false,
  extra: [
    // a skirt like a bell
    put(new THREE.LatheGeometry([[0.2, 0.92], [0.34, 0.7], [0.55, 0.35], [0.74, 0.06], [0.7, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 18), '#ff9ccb'), put(new THREE.LatheGeometry([[0.44, 0.5], [0.62, 0.24], [0.78, 0.1], [0.74, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 18), '#fff3fa'),
    o('#c86a2a', [0, 1.7, -0.06], [0.24, 0.26, 0.22]), ...pair((q) => [limb('#c86a2a', [q * 0.2, 1.7, -0.08], [q * 0.27, 1.05, -0.12], 0.09), o('#c86a2a', [q * 0.27, 0.98, -0.1], 0.12), o('#ff9ab0', [q * 0.11, 1.56, 0.19], [0.035, 0.02, 0.01])]),
    put(prism(0.2, 0.17, 0.09, 10), '#ffd23d', [0, 1.93, 0.02]), ...[-0.14, -0.05, 0.05, 0.14].map((x) => bone('#ffd23d', [x, 1.95, 0.13], [x * 1.15, 2.12, 0.15], 0.035, 0.008)), o('#ff4a8a', [0, 1.95, 0.21], 0.035),
    bone('#ffd23d', [0.42, 0.5, 0.42], [0.42, 1.75, 0.4], 0.025, 0.025), o('#ffe6f4', [0.42, 1.88, 0.4], 0.12), ...pair((q) => [put(plate([[0, 0], [q * 0.3, 0.16], [q * 0.32, 0], [q * 0.22, -0.08]], 0.02, 0.004), '#ffffff', [0.42 + q * 0.09, 1.88, 0.38])]),
    ...pair((q) => [put(hull([[0.05, 1.42, 0.02], [0.13, 1.42, -0.02], [0.16, 1.3, 0.06], [0.05, 1.32, 0.1]]), '#fff3fa', [q * 0.2, 0, 0])]),
  ],
})
const prince = () => person({
  top: '#f8f8ff', legs: '#f8f8ff', boots: '#2f3f8a', gloves: '#ffffff', belt: '#ffd23d', arms: ['hips', 'cross'], mouth: 'grim', brow: '#4a3a8a', cape: '#3f6fe0',
  extra: [
    o('#5a4ab0', [0, 1.72, -0.05], [0.235, 0.24, 0.22]), ...[[-0.16, 1.82, 0.12, -0.26, 1.62, 0.24], [-0.05, 1.86, 0.16, -0.1, 1.68, 0.28], [0.08, 1.86, 0.14, 0.16, 1.68, 0.26], [0.18, 1.8, 0.08, 0.28, 1.58, 0.16]].map(([a, b, c, d, e, f]) => bone('#5a4ab0', [a, b, c], [d, e, f], 0.08, 0.01)),
    put(prism(0.13, 0.11, 0.05, 8), '#ffd23d', [0.06, 1.95, 0.02], 1, [0, 0, -0.2]), ...[-0.06, 0.06, 0.16].map((x) => bone('#ffd23d', [x, 1.96 - x * 0.2, 0.08], [x * 1.1, 2.07 - x * 0.2, 0.09], 0.03, 0.006)),
    ...pair((q) => [o('#ffd23d', [q * 0.3, 1.39, 0], [0.12, 0.04, 0.12])]), bone('#ffd23d', [-0.12, 1.34, 0.17], [0.1, 0.96, 0.15], 0.02, 0.02), o('#3f6fe0', [0, 1.33, 0.19], 0.04),
  ],
})
const fish = () => [
  o('#ff9a4a', [0, 0, 0], [0.24, 0.27, 0.42]), o('#fff0d8', [0, -0.1, 0.08], [0.19, 0.18, 0.32]), ...pair((q) => [o('#ffb46a', [q * 0.24, -0.02, 0.02], [0.05, 0.1, 0.16], [0, q * 0.5, q * 0.5]), o('#ffffff', [q * 0.15, 0.08, 0.3], 0.09), o(INK, [q * 0.17, 0.08, 0.37], 0.045), o('#ff8a9a', [q * 0.17, -0.05, 0.32], [0.045, 0.025, 0.02])]),
  o('#ffb46a', [0, 0.04, -0.52], [0.05, 0.26, 0.2]), o('#ffb46a', [0, 0.28, -0.05], [0.04, 0.13, 0.2]), o('#7a3a34', [0, -0.06, 0.41], [0.05, 0.02, 0.02]),
]
const blob = () => [
  o('#2c2040', [0, 0.42, 0], [0.33, 0.4, 0.3]), ...dot(0.12, 0.52, 0.26, 0.055), ...pair((q) => [o('#4a3868', [q * 0.13, 0.43, 0.27], [0.06, 0.025, 0.02]), limb('#2c2040', [q * 0.28, 0.4, 0.06], [q * 0.22, 0.34, 0.36], 0.06), o('#2c2040', [q * 0.13, 0.05, 0.06], [0.1, 0.06, 0.13])]),
  bone('#e8e4f0', [0, 0.24, 0.3], [0, 0.08, 0.33], 0.045, 0.01), o('#b0203a', [0, 0.26, 0.29], 0.05), bone('#2c2040', [0, 0.78, 0], [0.08, 0.98, 0], 0.03, 0.008),
]
/** one of the uniforms, worn by somebody other than you */
function Slacker({ who, mode, frame, sit, y = 0 }: { who: Folk; mode: number; frame: (t: number) => Frame; sit?: boolean; y?: number }) {
  return <Hero id="fairy" mode={mode} pose={(g, t) => { g.position.set(who.x, y, who.z); g.rotation.y = who.yaw; g.scale.setScalar(1.06); return { pace: 0, sit, frame: frame(t) } }} />
}
const WAIT: Frame = { arms: [[-1.15, -0.75], [-1.05, -0.7]], legs: [[0, 0.12], [0, 0.12]], head: [0.1, 0] }
const SPELL = (t: number): Frame => ({ arms: [[0.4, 0.5], [-1.55 + sin(t * 20) * 0.03, 0.05]], legs: [[-0.25, 0.15], [0.3, 0.15]], lean: 0.12 })
const BLOWN = (t: number): Frame => ({ y: min(1.1, t * 0.9) * (1 - s(t, 2.4, 3.4)), turn: t * 7 * (1 - s(t, 1.8, 2.8)), arms: [[-0.4, 1.5], [-0.4, 1.5]], legs: [[0.2, 0.3], [-0.2, 0.3]], head: [-0.3, 0] })
/** afterwards even she takes her shoes off for a minute */
const REST = (t: number): Frame => ({ y: -0.27, lean: -0.08, arms: [[-2.7, 0.5], [-2.7, 0.5 + sin(t) * 0.05]], legs: [[-1.5, 0.14], [-1.5, 0.14]], head: [-0.25, sin(t * 0.6) * 0.3] })

/** what is said flies, and where the two meet there is a good deal of light */
function Words({ game }: { game: Game }) {
  const { t: tr } = useLocale()
  const [mine, hers, knot, root] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Group>(null)]
  const m = useMemo(() => {
    const flat = new THREE.ExtrudeGeometry(heart(1), { depth: 0.4, bevelEnabled: false, curveSegments: 4 })
    const tag = (text: string, back: string, ink: string) => {
      const map = paint(256, 96, (c) => { c.fillStyle = back; c.beginPath(); c.roundRect(4, 4, 248, 88, 40); c.fill(); c.fillStyle = ink; c.font = '900 56px "PingFang SC", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 128, 50, 230) })
      return new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })
    }
    return { flat, late: tag(tr({ en: 'STAY LATE', zh: '加班' }), '#2a1040', '#ff6aa0'), home: tag(tr({ en: 'GO HOME', zh: '下班' }), '#ff5a9a', '#ffffff'), d: new THREE.Object3D(), a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3() }
  }, [tr])
  const tags = useRef<(THREE.Sprite | null)[]>([])
  useFrame(({ camera }) => {
    const q = game.clash.t
    const on = q < CLASH.long
    if (root.current) root.current.visible = on
    if (!on || !mine.current || !hers.current || !knot.current) return
    m.a.copy(handOf(SPELL(0), true)).applyAxisAngle(THREE.Object3D.DEFAULT_UP, game.yaw).add(m.c.set(game.x, 0, game.z))
    m.b.set(BOSS.x - 0.25, 0.95, BOSS.z + 0.45)
    // hers come first and have the better of it; then yours are ready
    const meet = q < 1.7 ? 1 - s(q, 0.5, 1.3) * 0.72 : 0.28 + s(q, 2, CLASH.hit) * 0.72
    const N = 26
    for (let i = 0; i < N; i++) {
      const u = (i / N + q * 1.6) % 1
      const wide = sin(u * PI) * 0.16
      const put1 = (g: THREE.InstancedMesh, from: THREE.Vector3, to: THREE.Vector3, far: number, show: boolean, size: number) => {
        m.d.position.lerpVectors(from, to, u * far).add(m.c.set(sin(i * 2.4 + q * 6) * wide, cos(i * 2.4 + q * 6) * wide, 0))
        m.d.quaternion.copy(camera.quaternion)
        m.d.scale.setScalar(show ? size * (0.7 + (i % 3) * 0.25) : 0)
        m.d.updateMatrix()
        g.setMatrixAt(i, m.d.matrix)
      }
      put1(mine.current, m.a, m.b, meet, q > 1.9 && q < CLASH.hit + 0.4, 0.1)
      put1(hers.current, m.b, m.a, 1 - meet, q > 0.5 && q < CLASH.hit, 0.09)
    }
    mine.current.instanceMatrix.needsUpdate = hers.current.instanceMatrix.needsUpdate = true
    knot.current.visible = q > 1.9 && q < CLASH.hit + 0.35
    knot.current.position.lerpVectors(m.a, m.b, meet)
    knot.current.scale.setScalar(q > CLASH.hit ? 0.3 + (q - CLASH.hit) * 5 : 0.2 + abs(sin(q * 22)) * 0.09)
    ;(knot.current.material as THREE.MeshBasicMaterial).opacity = q > CLASH.hit ? max(0, 0.8 - (q - CLASH.hit) * 2.4) : 0.85
    const [x, y] = tags.current
    if (x && y) {
      x.visible = q > 0.5 && q < CLASH.hit; x.position.lerpVectors(m.b, m.a, max(0.22, (1 - meet) * 0.5)).setY(0.42 + sin(q * 5) * 0.03)
      y.visible = q > 2 && q < CLASH.hit + 0.4; y.position.lerpVectors(m.a, m.b, max(0.14, meet * 0.5)).setY(0.42 + sin(q * 5 + 1) * 0.03)
    }
  })
  return (
    <group ref={root} visible={false}>
      <instancedMesh ref={mine} args={[m.flat, undefined, 26]} frustumCulled={false}><meshBasicMaterial color={[2.4, 0.7, 1.4]} toneMapped={false} /></instancedMesh>
      <instancedMesh ref={hers} args={[undefined, undefined, 26]} frustumCulled={false}><boxGeometry args={[1.5, 1.9, 0.15]} /><meshBasicMaterial color={[0.5, 0.12, 0.85]} toneMapped={false} /></instancedMesh>
      <mesh ref={knot}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={[3, 2, 2.8]} transparent depthWrite={false} toneMapped={false} /></mesh>
      <sprite ref={(q) => void (tags.current[0] = q)} scale={[0.72, 0.27, 1]} material={m.late} />
      <sprite ref={(q) => void (tags.current[1] = q)} scale={[0.72, 0.27, 1]} material={m.home} />
    </group>
  )
}
const off = (game: Game) => game.clash.t > CLASH.hit && game.clash.t < CLASH.hit + CLASH.off

/* ---------------------------------------------------------------- the sky -- */

function Heaven() {
  const [stars, sea] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const { dome, d } = useMemo(() => {
    const g = new THREE.SphereGeometry(90, 32, 24)
    const at = g.getAttribute('position')
    const [rose, peach, violet, deep, out] = ['#ff9cc8', '#ffd2b0', '#8a5ad0', '#2a1a5e', '#000'].map((c) => new THREE.Color(c))
    const col = new Float32Array(at.count * 3)
    for (let i = 0; i < at.count; i++) { const h = at.getY(i) / 90; out.copy(rose).lerp(peach, s(h, -0.2, 0.03) * (1 - s(h, 0.03, 0.2))).lerp(violet, s(h, 0.1, 0.42)).lerp(deep, s(h, 0.36, 0.95)); col.set([out.r, out.g, out.b], i * 3) }
    return { dome: g.setAttribute('color', new THREE.BufferAttribute(col, 3)), d: new THREE.Object3D() }
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const [a, b] = [stars.current, sea.current]
    if (!a || !b) return
    for (let i = 0; i < 130; i++) {
      const [q, h] = [i * 2.39996, 0.22 + ((i * 0.618) % 1) * 0.72]
      const r = Math.sqrt(1 - h * h)
      d.position.set(cos(q) * r * 84, h * 84, sin(q) * r * 84)
      d.rotation.set(0, 0, i)
      d.scale.setScalar((0.16 + (i % 5) * 0.08) * (0.75 + 0.25 * sin(t * (0.7 + (i % 4) * 0.3) + i)))
      d.updateMatrix()
      a.setMatrixAt(i, d.matrix)
    }
    a.instanceMatrix.needsUpdate = true
    if (b.userData.done) return
    // a sea of cloud, a good way down; it does not move, and nobody has minded
    const rand = seeded(11)
    for (let i = 0; i < 150; i++) {
      const [q, r] = [rand() * 6.283, 13 + rand() ** 0.8 * 62]
      d.position.set(sin(q) * r + 5, -7.5 - rand() * 2.5, cos(q) * r)
      const k = 2.4 + rand() * 4.6
      d.rotation.set(0, 0, 0)
      d.scale.set(k * 1.5, k * 0.55, k)
      d.updateMatrix()
      b.setMatrixAt(i, d.matrix)
    }
    b.instanceMatrix.needsUpdate = true
    b.userData.done = true
  })
  return (
    <>
      <mesh geometry={dome} renderOrder={-1}><meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} toneMapped={false} /></mesh>
      <instancedMesh ref={stars} args={[undefined, undefined, 130]} frustumCulled={false}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial color={[1.7, 1.6, 1.3]} toneMapped={false} /></instancedMesh>
      <instancedMesh ref={sea} args={[undefined, undefined, 150]} frustumCulled={false}><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color="#ffc8e4" roughness={1} /></instancedMesh>
      {/* a moon that has put its feet up */}
      <group position={[-30, 34, -62]} rotation={[0, 0.4, 0.5]}><mesh><torusGeometry args={[6, 2.1, 10, 40, PI * 1.05]} /><meshBasicMaterial color={[1.35, 1.2, 0.8]} toneMapped={false} /></mesh></group>
    </>
  )
}
/** the cloud next door has its own weather until it is six */
function Gloom({ game }: { game: Game }) {
  const [bolt, hands] = [useRef<THREE.PointLight>(null), useRef<THREE.Group>(null)]
  const { dark, light, puff } = useMemo(() => ({ puff: new THREE.MeshStandardMaterial({ roughness: 1 }), dark: new THREE.Color('#3a2a56'), light: new THREE.Color('#ffd0e8') }), [])
  const k = useRef(0)
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    k.current += ((off(game) ? 1 : 0) - k.current) * min(1, dt * 1.6)
    // oxlint-disable-next-line react/immutability
    puff.color.lerpColors(dark, light, k.current)
    if (bolt.current) {
      const q = t % 6.5
      bolt.current.intensity = k.current > 0.4 ? 30 * k.current : 12 + (q < 0.09 || (q > 0.17 && q < 0.3) ? 120 : 0)
      bolt.current.color.set(k.current > 0.4 ? '#ffd0a0' : '#a888ff')
    }
    // from nine back round to six
    if (hands.current) { hands.current.children[0].rotation.z = PI / 2 + (k.current * PI) / 2; hands.current.children[1].rotation.z = k.current * PI * 6 }
  })
  return (
    <>
      <pointLight ref={bolt} position={[GLOOM.x, 3.6, GLOOM.z + 1]} distance={11} />
      <Spin f={(g, t) => { g.position.set(GLOOM.x, 5.3 + sin(t * 0.5) * 0.12, GLOOM.z - 2.4) }}>
        {[[0, 0, 0, 1.5], [-1.6, -0.15, 0.2, 1.1], [1.7, -0.1, 0, 1.2], [0.8, 0.5, -0.3, 1.1], [-0.8, 0.45, 0, 1.05]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[r, r * 0.62, r]} material={puff}><icosahedronGeometry args={[1, 2]} /></mesh>)}
      </Spin>
      <group ref={hands} position={[20.9 + sin(-0.55) * 0.18, 2.95, -3.6 + cos(-0.55) * 0.18]} rotation={[0, -0.55, 0]}>
        {[0.34, 0.5].map((h) => <group key={h}><mesh position={[0, h / 2 - 0.05, 0.01]}><boxGeometry args={[0.06, h, 0.02]} /><meshBasicMaterial color="#2a1040" /></mesh></group>)}
      </group>
    </>
  )
}
const find = (id: string) => SLACKERS.find((f) => f.id === id)!

export default function Fairy({ game }: { game: Game }) {
  const paintwork = useMemo(() => coat(always), [])
  // oxlint-disable-next-line react/immutability
  useFrame((_, dt) => void (game.clash.t += min(dt, 0.1)))
  const poked = (id: string) => (game.poked.id === id ? air.t - game.poked.t : 99)
  return (
    <>
      <Heaven />
      <Model make={clouds} paintwork={paintwork} lit={always} casts={false} />
      <Model make={castle} paintwork={paintwork} lit={always} />
      <Model make={garden} paintwork={paintwork} lit={always} />
      <Model make={office} paintwork={paintwork} lit={always} />
      <Gate at={[0, 0, 9.9]} color="#ff8ac8" size={0.8} />
      <group position={[0, 0.02, -4.6]}><Spin f={(g, t) => { g.position.y = sin(t * 1.4) * 0.03; g.rotation.y = max(-0.5, min(0.5, Math.atan2(game.x, game.z + 4.6))) * 0.6 }}><Soft build={queen} /></Spin></group>
      <Slacker who={find('blue')} mode={1} frame={danceAlong} />
      <Slacker who={find('moon')} mode={3} sit y={0.24} frame={(t) => { const k = shake(poked('moon'), 1.6); return { y: k * 0.12, lean: -0.08, arms: [[-0.95 + sin(t * 9) * 0.05, -0.1], [-0.95 + cos(t * 8) * 0.05, -0.15]], legs: [[-1.5, 0.1], [-1.5, 0.1]], head: [0.12, k ? 0.6 : sin(t * 0.4) * 0.12] } }} />
      <One who={find('prince')} game={game} move={wobble}><Soft build={prince} /></One>
      <Spin f={(g, t) => { const k = shake(poked('fish'), 1.8); const a = t * 0.6; g.position.set(FOUNTAIN.x + cos(a) * 0.34 * (1 - k), 1.72 + sin(t * 1.8) * 0.1 + k * 0.5, FOUNTAIN.z + sin(a) * 0.34 * (1 - k)); g.rotation.set(sin(t * 1.8) * 0.12, -a + k * PI * 4, 0) }}><Soft build={fish} /></Spin>
      {LATE.map(([x, z], i) => (
        <Spin key={x} f={(g, t) => {
          const free = off(game)
          // out of the chair and up in the air
          g.position.set(x + (free ? sin(t * 1.1 + i) * 0.5 : 0), free ? abs(sin(t * 5 + i)) * 0.45 : 0.42 + sin(t * 14 + i) * 0.008, z + (free ? -1.35 : -0.68))
          g.rotation.set(free ? 0 : 0.12, free ? PI + sin(t * 2.2 + i) * 0.7 : 0, free ? sin(t * 5 + i) * 0.12 : 0)
        }}><Soft build={blob} /></Spin>
      ))}
      <Slacker who={BOSS} mode={2} frame={(t) => { const q = game.clash.t; return q < CLASH.hit ? SPELL(t) : q < CLASH.hit + 3.4 ? BLOWN(q - CLASH.hit) : off(game) ? REST(t) : { ...WAIT, head: [0.1, sin(t * 0.8) * 0.2], y: abs(sin(t * 1.2)) * 0.03 } }} />
      <Words game={game} />
      <Gloom game={game} />
      <Chatter game={game} cast={useMemo(() => [...SLACKERS.map((f) => (f.id === 'interns' ? { ...f, get lines() { return off(game) ? FREE : f.lines } } : f)), BOSS], [game])} />
    </>
  )
}
