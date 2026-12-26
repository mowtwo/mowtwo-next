import * as THREE from 'three'

import { gable, heart, hexagon, Kit, mat, paint, roundRect, words } from './kit'

/** The houses of Giggle Lab, one for every toy: the same models as on its home page (scripts/island/houses.ts over there). */
const PI = Math.PI
const CREAM = '#fff3d6'
const WOOD = '#b98350'
const DARK = '#6b4a2f'
const bush = (k: Kit, x: number, z: number, s = 1, c = '#5fb45a') => {
  k.ball(0.34 * s, c, [x, 0.24 * s, z], [1.1, 0.9, 1])
  k.ball(0.24 * s, '#76c765', [x + 0.26 * s, 0.18 * s, z + 0.1 * s])
}
const flower = (k: Kit, x: number, z: number, c: string) => {
  k.tube(0.025, 0.03, 0.26, '#4d9a4a', [x, 0, z], [0, 0, 0], 8)
  for (let i = 0; i < 5; i++) k.ball(0.075, c, [x + Math.cos(i * 1.257) * 0.085, 0.29, z + Math.sin(i * 1.257) * 0.085], [1, 0.6, 1])
  k.ball(0.055, '#ffd84a', [x, 0.32, z])
}
const chimney = (k: Kit, x: number, y: number, z: number, c = '#d98a62') => {
  k.box([0.42, 1, 0.42], c, [x, y, z], [0, 0, 0], 0.06)
  k.box([0.56, 0.16, 0.56], CREAM, [x, y + 0.95, z], [0, 0, 0], 0.05)
}

/** blocks piled into a heart, over a pink cottage */
function heartCard(k: Kit) {
  k.box([3.3, 1.7, 2.3], '#ffc4cf', [0, 0, -0.2], [0, 0, 0], 0.18)
  k.box([3.44, 0.3, 2.44], CREAM, [0, 0, -0.2], [0, 0, 0], 0.1)
  gable(k, 3.8, 3.1, 0.85, 1.6, '#f0607e')
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - (r % 2); i++) k.ball(0.22, r % 2 ? '#f77f98' : '#e8506f', [(i - (r % 2 ? 3.5 : 4)) * 0.42, 1.78 + r * 0.25, 1.36 - r * 0.45], [0.95, 0.35, 1])
  chimney(k, 1.3, 1.95, -0.7)
  k.box([3.2, 0.9, 0.2], '#ffc4cf', [0, 1.55, -0.2])
  k.door([-0.75, 0, 0.95], '#e0506e')
  k.window([0.75, 1, 0.98], 0.8, 0.7)
  k.box([1.05, 0.2, 0.3], WOOD, [0.75, 0.42, 1.1], [0, 0, 0], 0.05)
  for (const x of [0.45, 0.75, 1.05]) flower(k, x, 1.12, '#ff7f9c')
  for (const f of k.children.slice(-21)) f.position.y += 0.5
  // the heart itself
  const rows = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']
  const reds = ['#ff5a78', '#ff7a92', '#f04a6a', '#ff92a6']
  rows.forEach((row, j) => [...row].forEach((on, i) => { if (on === '1') k.box([0.31, 0.31, 0.4], reds[(i * 3 + j * 5) % 4], [(i - 3) * 0.33, 2.25 + (5 - j) * 0.33, 0.35], [0, 0, 0], 0.06, { rough: 0.5, glow: '#ff4a6a', power: 0.35 }); }))
  bush(k, -1.85, 0.8, 1.1)
  flower(k, 1.75, 1.15, '#ffffff')
  flower(k, 1.5, 1.35, '#ff7f9c')
}
/** one enormous button. Does it work? Press it */
function powerButton(k: Kit) {
  k.box([3.1, 1.5, 2.5], '#ffe08a', [0, 0, -0.2], [0, 0, 0], 0.3)
  k.box([3.3, 0.28, 2.7], '#f0b23a', [0, 1.42, -0.2], [0, 0, 0], 0.13)
  k.door([0.8, 0, 1.03], '#c8772e')
  k.window([-0.7, 0.85, 1.07], 0.72, 0.72, true)
  const g = new Kit()
  g.tube(1.18, 1.26, 0.35, '#fff8e4', [0, 0, 0], [0, 0, 0], 56)
  g.lathe([[0.98, 0.3], [1, 0.55], [0.93, 0.7], [0.75, 0.78], [0, 0.82]], '#ff5a4a', [0, 0, 0], 56, { rough: 0.35, glow: '#ff5038', power: 0.6 })
  const ring = new THREE.TorusGeometry(0.46, 0.085, 6, 24, PI * 1.55)
  g.put(ring, mat('#ffffff', { glow: '#ffffff', power: 1.2 }), [0, 0.8, 0], [-PI / 2, 0, PI * 0.725])
  g.box([0.15, 0.1, 0.55], mat('#ffffff', { glow: '#ffffff', power: 1.2 }), [0, 0.75, -0.42], [0, 0, 0], 0.05)
  g.rotation.x = 0.5
  k.with(g, [0, 1.75, -0.35])
  // it is plugged in
  k.rope([[-1.5, 0.35, 0.2], [-1.9, 0.12, 0.7], [-1.7, 0.08, 1.35], [-1.15, 0.08, 1.5]], 0.07, '#5a5f6a')
  k.box([0.42, 0.24, 0.32], '#ffffff', [-0.92, 0, 1.52], [0, 0.2, 0], 0.06)
  for (const s of [-1, 1]) k.box([0.2, 0.05, 0.05], '#c8ccd4', [-0.65, 0.1, 1.46 + s * 0.08], [0, 0.2, 0], 0.02)
  bush(k, 1.85, 0.9)
}
/** a lighthouse that sends files */
function lighthouse(k: Kit) {
  k.lathe([[1.75, 0], [1.72, 0.18], [1.5, 0.3]], '#d8cdb8')
  k.lathe([[1.28, 0.2], [1.1, 1.3], [0.98, 2.3], [0.92, 3]], '#ffffff')
  for (const [y, r] of [[0.75, 1.215], [1.85, 1.06]]) k.tube(r - 0.055, r + 0.03, 0.55, '#2fb9b0', [0, y, 0], [0, 0, 0], 56)
  k.tube(1.22, 1.12, 0.16, '#2a8f8c', [0, 2.98, 0], [0, 0, 0], 56)
  k.put(new THREE.TorusGeometry(1.14, 0.04, 8, 48), '#2a8f8c', [0, 3.42, 0], [PI / 2, 0, 0])
  for (let i = 0; i < 12; i++) k.tube(0.03, 0.03, 0.32, '#2a8f8c', [Math.cos(i * 0.5236) * 1.14, 3.12, Math.sin(i * 0.5236) * 1.14], [0, 0, 0], 8)
  k.tube(0.62, 0.62, 0.62, mat('#fff1b0', { glow: '#ffd860', power: 2.4, rough: 0.3 }), [0, 3.12, 0], [0, 0, 0], 32)
  k.lathe([[0.86, 0], [0.72, 0.18], [0.3, 0.42], [0, 0.56]], '#ff7a5a', [0, 3.72, 0])
  k.ball(0.1, '#ffd23d', [0, 4.34, 0])
  k.door([0, 0.12, 1.2], '#2a8f8c', 0.72, 1.1)
  // what it sends
  const code = paint(330, 330, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 330, 330); c.fillStyle = '#1d4a52'
    const n = 11; const q = 330 / (n + 2)
    const eye = (x: number, y: number) => { c.fillRect((x + 1) * q, (y + 1) * q, q * 3, q * 3); c.fillStyle = '#fff'; c.fillRect((x + 1.6) * q, (y + 1.6) * q, q * 1.8, q * 1.8); c.fillStyle = '#1d4a52'; c.fillRect((x + 2) * q, (y + 2) * q, q, q); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i * 7 + j * 11 + i * j * 3) % 5 < 2 && !((i < 4 && j < 4) || (i > 6 && j < 4) || (i < 4 && j > 6))) c.fillRect((i + 1) * q, (j + 1) * q, q + 0.5, q + 0.5)
    eye(0, 0); eye(8, 0); eye(0, 8)
  })
  const board = new Kit()
  board.box([1.55, 1.55, 0.16], WOOD, [0, 0.55, 0], [0, 0, 0], 0.08)
  board.sign(1.3, 1.3, code, [0, 1.325, 0.09])
  for (const s of [-1, 1]) board.box([0.14, 0.65, 0.12], DARK, [s * 0.5, 0, 0], [0, 0, 0], 0.03)
  board.rotation.x = -0.12
  k.with(board, [1.65, 0, 0.95], -0.18)
  bush(k, -1.5, 1.05, 0.9)
}
/** a camera with a hat on */
function camera(k: Kit) {
  k.box([3.5, 2.05, 1.9], '#a88be0', [0, 0.1, -0.25], [0, 0, 0], 0.34)
  k.box([3.56, 0.62, 1.96], '#f4ecff', [0, 1.42, -0.25], [0, 0, 0], 0.24)
  k.box([3.2, 0.2, 1.7], '#7a5cc0', [0, 0, -0.25], [0, 0, 0], 0.08)
  const lens = (r: number, d: number, c: string, z: number, look = {}) => k.tube(r, r, d, c, [-0.45, 1.12, z], [PI / 2, 0, 0], 56, look)
  lens(0.98, 0.3, '#f4ecff', 0.65); lens(0.84, 0.42, '#5a4390', 0.65); lens(0.66, 0.46, '#2c2448', 0.65, { rough: 0.25 })
  k.ball(0.6, mat('#6ad0f0', { rough: 0.12, glow: '#7ae0ff', power: 1.1 }), [-0.45, 1.12, 1.02], [1, 1, 0.3])
  k.ball(0.14, mat('#ffffff', { rough: 0.2 }), [-0.68, 1.36, 1.17], [1, 1, 0.4])
  k.door([1.08, 0, 0.72], '#ff9a4a', 0.7, 1.15)
  k.box([0.62, 0.36, 0.12], mat('#fffbe0', { glow: '#fff0b0', power: 1.6 }), [1.12, 1.55, 0.72], [0, 0, 0], 0.08)
  k.tube(0.25, 0.28, 0.2, '#ff7a5a', [1.15, 2.1, -0.25])
  // the magic part
  const hat = new Kit()
  hat.lathe([[1.12, 0], [1.14, 0.06], [0.72, 0.12]], '#4a3a94')
  hat.lathe([[0.72, 0.08], [0.6, 0.45], [0.42, 0.95], [0.26, 1.35], [0.1, 1.7], [0, 1.78]], '#5a48b0')
  hat.tube(0.68, 0.73, 0.2, '#ffd23d', [0, 0.12, 0], [0, 0, 0], 48)
  const star = new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.1 : 0.23; return new THREE.Vector2(Math.sin((i * PI) / 5) * r, Math.cos((i * PI) / 5) * r); }))
  for (const [x, y, z, s] of [[0.08, 0.68, 0.5, 1], [-0.22, 1.12, 0.32, 0.6], [0.35, 1.05, 0.2, 0.5]]) hat.put(new THREE.ExtrudeGeometry(star, { depth: 0.05, bevelSize: 0.02, bevelThickness: 0.02 }), mat('#ffe06a', { glow: '#ffd23d', power: 1.4 }), [x, y, z], [-0.3, x, 0], s)
  hat.rotation.set(0.08, 0, 0.16)
  k.with(hat, [-0.5, 2.2, -0.35], 0, 0.92)
  bush(k, 1.95, 0.7, 0.85)
}
/** three storeys of paperwork, and a pencil */
function office(k: Kit) {
  const blues = ['#7fb6f0', '#9ac8f6', '#b8dcfb']
  blues.forEach((c, i) => {
    const w = 2.75 - i * 0.12
    k.box([w, 1.02, 2 - i * 0.1], c, [-0.35 + i * 0.05, i * 1.05, -0.3], [0, (i - 1) * 0.05, 0], 0.12)
    k.box([w + 0.18, 0.13, 2.16 - i * 0.1], '#ffffff', [-0.35 + i * 0.05, i * 1.05 + 0.96, -0.3], [0, (i - 1) * 0.05, 0], 0.05)
    for (const x of i ? [-1.05, -0.35, 0.35] : [-1.1, 0.5]) k.window([x + i * 0.05, i * 1.05 + 0.52, 0.72 - i * 0.05], 0.46, 0.5, false, '#ffffff', [0, (i - 1) * 0.05, 0])
  })
  k.door([-0.3, 0, 0.72], '#3a78c8', 0.68, 0.95)
  // its roof is a sheet somebody left there
  const page = new THREE.Shape()
  page.moveTo(-0.85, 0); page.lineTo(0.85, 0); page.lineTo(0.85, 1.5); page.lineTo(0.42, 1.95); page.lineTo(-0.85, 1.95); page.lineTo(-0.85, 0)
  k.slab(page, 0.08, '#ffffff', [-0.3, 3.1, -0.3], [-0.28, 0, 0.06], 0.02)
  const lines = new Kit()
  ;[['#e0564a', 0.6], ['#a8b8c8', 1.15], ['#a8b8c8', 1.05], ['#a8b8c8', 0.8]].forEach(([c, w], i) => lines.box([w as number, 0.12, 0.05], c as string, [-0.6 + (w as number) / 2, 1.42 - i * 0.32, 0], [0, 0, 0], 0.02))
  lines.rotation.set(-0.28, 0, 0.06)
  k.with(lines, [-0.3, 3.1, -0.2])
  // sharpened
  const pen = new Kit()
  pen.tube(0.26, 0.26, 2.3, '#ffc93a', [0, 0.6, 0], [0, 0, 0], 6)
  pen.tube(0.26, 0.06, 0.45, '#f4d8a8', [0, 0.16, 0], [0, 0, 0], 6)
  pen.tube(0.075, 0.01, 0.18, '#3a3a44', [0, 0, 0], [0, 0, 0], 6)
  pen.tube(0.27, 0.27, 0.2, '#c8ccd4', [0, 2.88, 0], [0, 0, 0], 24)
  pen.tube(0.24, 0.26, 0.32, '#ff8a9a', [0, 3.06, 0], [0, 0, 0], 24)
  pen.rotation.set(-0.12, 0, -0.14)
  k.with(pen, [1.55, 0, 0.35])
  bush(k, -1.95, 0.75)
}
/** somebody with ears has something to say */
function danmaku(k: Kit) {
  const bubble = roundRect(3.5, 2.35, 0.62)
  k.slab(bubble, 1.7, '#3fc4b8', [0, 0.3, -1.15], [0, 0, 0], 0.12)
  k.slab(roundRect(3.02, 1.6, 0.34), 0.1, '#fdfbf0', [0, 0.86, 0.6], [0, 0, 0], 0.04)
  const tail = new THREE.Shape(); tail.moveTo(-0.45, 0.5); tail.lineTo(0.35, 0.5); tail.lineTo(-0.6, -0.32)
  k.slab(tail, 1, '#3fc4b8', [-0.95, 0.08, -0.6], [0, 0, 0], 0.1)
  for (const s of [-1, 1]) {
    k.put(new THREE.ConeGeometry(0.62, 1.1, 4), '#3fc4b8', [s * 1.08, 3.12, -0.2], [0, PI / 4, -s * 0.16])
    k.put(new THREE.ConeGeometry(0.36, 0.7, 4), '#ffb0b8', [s * 1.07, 3.06, 0.07], [0.1, PI / 4, -s * 0.2])
  }
  // twenty-four hours of remarks, going past
  const talk = paint(604, 320, (c, w, h) => {
    c.fillStyle = '#203a44'; c.fillRect(0, 0, w, h)
    c.font = '900 50px "Arial Rounded MT Bold","Yuanti SC","PingFang SC"'; c.textBaseline = 'middle'
    ;[['哈哈哈哈', '#ffd84a', 40, 48], ['前方高能', '#ff8a9a', 330, 102], ['233333', '#7ae8d8', 90, 160], ['来了来了', '#ffffff', 360, 214], ['这也行？', '#b8a0ff', 30, 270], ['+1', '#8af07a', 480, 40]].forEach(([s, a, x, y]) => { c.fillStyle = a as string; c.fillText(s as string, x as number, y as number); })
  })
  k.sign(2.86, 1.5, talk, [0, 1.66, 0.76], [0, 0, 0], '#ffffff', 1.1)
  k.door([1.02, 0, 0.72], '#227a78', 0.62, 0.86)
  for (const x of [-1.2, 0.35]) k.box([0.3, 0.42, 0.9], '#2a9a92', [x, 0, -0.3])
  const say = (x: number, y: number, c: string, s: number) => { const g = new Kit(); g.slab(roundRect(0.95, 0.5, 0.22), 0.1, c, [0, 0, 0], [0, 0, 0], 0.03); for (const i of [-1, 0, 1]) g.ball(0.055, DARK, [i * 0.2, 0.25, 0.14]); k.with(g, [x, y, 0.1], 0, s); }
  say(-1.75, 2.75, '#fff6c8', 0.95); say(1.75, 2.35, '#ffd8e0', 0.85)
  bush(k, 1.9, 0.7, 0.9)
}
/** a well-kept lawn. Do not step on it */
function mines(k: Kit) {
  k.box([3.7, 0.26, 2.75], WOOD, [0, 0, 0.12], [0, 0, 0], 0.1)
  const cell = ['g', '1', 'g', 'f', '2', 'm', '1', 'g', '1', 'g', 'f', 'g']
  const ink: Record<string, string> = { '1': '#3f88d8', '2': '#3aa050' }
  cell.forEach((c, i) => {
    const [x, z] = [((i % 4) - 1.5) * 0.86, (Math.floor(i / 4) - 1) * 0.83 + 0.12]
    const open = c === '1' || c === '2' || c === 'm'
    k.box([0.79, open ? 0.12 : 0.34, 0.76], open ? '#f0dcb0' : i % 2 ? '#8ed66a' : '#7cc85c', [x, 0.2, z], [0, 0, 0], 0.09)
    if (ink[c]) k.sign(0.6, 0.6, words(c, ink[c], '#f0dcb0', 210), [x, 0.33, z], [-PI / 2, 0, 0], '#fff', 0.2)
    if (c === 'f') {
      k.tube(0.035, 0.035, 1.15, '#fff6e0', [x - 0.1, 0.5, z], [0, 0, 0], 12)
      const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.62, 0.24); f.lineTo(0, 0.5)
      k.slab(f, 0.05, '#ff5a4a', [x - 0.08, 1.12, z - 0.02], [0, 0, 0], 0.02)
      k.ball(0.065, '#ffd23d', [x - 0.1, 1.68, z])
    }
    if (c === 'm') {
      k.ball(0.27, mat('#3a3f50', { rough: 0.35 }), [x, 0.56, z])
      for (let j = 0; j < 8; j++) k.ball(0.055, '#3a3f50', [x + Math.cos(j * 0.785) * 0.3, 0.56, z + Math.sin(j * 0.785) * 0.3])
      k.ball(0.06, '#ffffff', [x - 0.1, 0.72, z + 0.18])
      k.ball(0.06, mat('#ff6a4a', { glow: '#ff5030', power: 2.5 }), [x, 0.88, z])
    }
  })
  // the hut of the one who tends it
  k.box([1.6, 1.25, 1], CREAM, [-0.75, 0.1, -1.6], [0, 0, 0], 0.12)
  gable(k, 1.95, 1.5, 0.6, 1.3, '#58b058', 0.16)
  for (const c of k.children.slice(-3)) { c.position.x -= 0.75; c.position.z -= 1.6; }
  k.window([-0.4, 0.9, -1.07], 0.42, 0.42)
  k.door([-1.12, 0.08, -1.12], '#8a5a34', 0.46, 0.85)
  bush(k, 0.8, -1.4, 1.35); bush(k, 1.6, -1.35, 1)
}
/** squeezed on the island */
function juice(k: Kit) {
  k.box([3.4, 1.05, 1.2], '#e8b878', [0, 0, 0.2], [0, 0, 0], 0.1)
  for (let i = 0; i < 9; i++) k.box([0.33, 0.86, 0.06], i % 2 ? '#f4d8a0' : '#fff2d0', [(i - 4) * 0.36, 0.08, 0.8], [0, 0, 0], 0.03)
  k.box([3.7, 0.16, 1.5], WOOD, [0, 1.02, 0.2], [0, 0, 0], 0.07)
  for (const x of [-1.6, 1.6]) for (const z of [-0.9, 0.12]) k.tube(0.07, 0.07, 2.85, '#fff6e0', [x, 0, z], [0, 0, 0], 16)
  k.box([3.2, 2.8, 0.16], '#8adac8', [0, 0, -0.95], [0, 0, 0], 0.06)
  for (let i = 0; i < 8; i++) {
    const c = i % 2 ? '#ffffff' : '#ff8a4a'
    const x = (i - 3.5) * 0.49
    k.box([0.49, 0.12, 1.5], c, [x, 2.95, -0.45], [0.3, 0, 0], 0.03)
    k.put(new THREE.CylinderGeometry(0.245, 0.245, 0.1, 24, 1, false, -PI / 2, PI), c, [x, 2.76, 0.3], [PI / 2, 0, 0])
  }
  const bottle = (x: number, z: number, layers: string[], s = 1) => {
    const g = new Kit()
    layers.forEach((c, i) => g.tube(0.265, 0.265, 0.235, mat(c, { rough: 0.25, glow: c, power: 0.45 }), [0, 0.05 + i * 0.235, 0], [0, 0, 0], 32))
    const glass = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.26, roughness: 0.08, depthWrite: false })
    const b = g.lathe([[0.3, 0], [0.31, 0.5], [0.3, 1], [0.15, 1.22], [0.14, 1.4], [0.18, 1.44]], glass); b.castShadow = false
    g.tube(0.12, 0.12, 0.16, WOOD, [0, 1.38, 0], [0, 0, 0], 20)
    k.with(g, [x, 1.16, z], 0, s)
  }
  bottle(-1.2, 0.4, ['#ff6a5a', '#ffb03a', '#ffe05a', '#8ad84a'], 1)
  bottle(-0.45, 0.4, ['#8a6ae0', '#5ab4f0', '#ff8ab0'], 1)
  bottle(0.3, 0.4, ['#ffb03a', '#ffb03a', '#ffb03a', '#ffb03a'], 1)
  k.ball(0.27, '#ff9a2a', [1.08, 1.4, 0.35]); k.ball(0.22, '#ffc83a', [1.42, 1.36, 0.45]); k.ball(0.2, '#ff6a5a', [1.2, 1.36, 0.68])
  // the sign is an orange
  k.ball(0.62, '#ff9a2a', [0, 3.7, -0.2], [1, 0.95, 0.5])
  k.put(new THREE.CircleGeometry(0.48, 40), mat('#ffe0a0', { glow: '#ffb040', power: 0.8 }), [0, 3.7, 0.12])
  for (let i = 0; i < 8; i++) k.box([0.13, 0.3, 0.02], '#ffb03a', [Math.sin(i * 0.785 + 0.39) * 0.13, 3.7 + Math.cos(i * 0.785 + 0.39) * 0.13, 0.125], [0, 0, -(i * 0.785 + 0.39)], 0.01)
  k.ball(0.2, '#58b058', [0.2, 4.33, -0.2], [1.4, 0.5, 0.6])
  bush(k, -2, 0.75, 0.8)
}
/** a gate somebody has to hold */
function gate(k: Kit) {
  k.box([3.6, 1.6, 1.8], '#c9b898', [0, 0, -0.3], [0, 0, 0], 0.1)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) if (Math.abs((i - 3) * 0.52 + (r % 2) * 0.26) > 0.62) k.box([0.48, 0.44, 0.08], (i + r) % 3 ? '#d6c6a6' : '#bfae8c', [Math.max(-1.55, Math.min(1.55, (i - 3) * 0.52 + (r % 2) * 0.26)), 0.08 + r * 0.5, 0.58], [0, 0, 0], 0.04)
  for (let i = 0; i < 7; i++) k.box([0.34, 0.32, 0.3], '#d6c6a6', [(i - 3) * 0.54, 1.55, 0.48], [0, 0, 0], 0.05)
  k.door([0, 0, 0.62], '#a83a2a', 0.95, 1.25, '#7a5a3a')
  k.box([2.5, 0.95, 1.15], '#b8402e', [0, 1.6, -0.35], [0, 0, 0], 0.05)
  for (const x of [-1.1, -0.4, 0.4, 1.1]) k.tube(0.08, 0.08, 0.95, '#e85a3e', [x, 1.6, 0.28], [0, 0, 0], 16)
  for (const x of [-0.75, 0.75]) k.window([x, 2.1, 0.25], 0.42, 0.5, false, '#7a3020')
  // eaves that turn up at the ends
  const eave = (w: number, d: number, rise: number, y: number) => {
    const g = new THREE.PlaneGeometry(w, d, 18, 8)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const [x, z] = [p.getX(i), p.getY(i)]; const [u, v] = [Math.abs(x) / (w / 2), Math.abs(z) / (d / 2)]; const m = Math.max(u * 0.93, v); p.setXYZ(i, x, rise * Math.max(0, 1 - m) ** 1.25 + 0.42 * (u * v) ** 3.2, -z); }
    g.computeVertexNormals()
    k.put(g, mat('#3f6a74', { side: THREE.DoubleSide, rough: 0.7 }), [0, y, -0.35])
    const e = g.clone(); k.put(e, mat('#2c4c56', { side: THREE.DoubleSide }), [0, y - 0.09, -0.35])
  }
  eave(3.6, 2.4, 0.75, 2.5)
  k.box([1.35, 0.5, 0.7], '#b8402e', [0, 2.9, -0.35], [0, 0, 0], 0.05)
  eave(2.35, 1.6, 0.85, 3.3)
  k.put(new THREE.CapsuleGeometry(0.1, 0.9, 8, 16), '#2c4c56', [0, 4.1, -0.35], [0, 0, PI / 2])
  k.box([1.3, 0.62, 0.1], '#ffd23d', [0, 1.5, 0.68], [-0.12, 0, 0], 0.05)
  k.sign(1.16, 0.5, words('阿斗', '#ffe9a0', '#2a3a5a', 118, 290, 128), [0, 1.8, 0.71], [-0.12, 0, 0])
  for (const [s, c] of [[-1, '兵'], [1, '将']] as const) {
    k.tube(0.045, 0.045, 2.5, DARK, [s * 1.95, 0, 0.8], [0, 0, 0], 12)
    k.box([0.66, 1.2, 0.05], '#e0483a', [s * 1.95, 1.2, 0.86], [0, 0, 0], 0.02)
    k.sign(0.54, 0.54, words(c, '#ffe9a0', '#e0483a', 190), [s * 1.95, 1.85, 0.93])
  }
}
/** loops */
function film(k: Kit) {
  k.box([3.2, 1.75, 2.1], '#ffb060', [0, 0, -0.3], [0, 0, 0], 0.18)
  k.box([3.34, 0.26, 2.24], CREAM, [0, 0, -0.3], [0, 0, 0], 0.08)
  // a clapper for a roof
  const clap = (y: number, r: number) => { const g = new Kit(); g.box([3.7, 0.4, 2.4], '#3a3f50', [1.75, 0, 0], [0, 0, 0], 0.08); for (let i = 0; i < 5; i++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.34, 0); s.lineTo(0.6, 0.4); s.lineTo(0.26, 0.4); g.slab(s, 0.02, '#ffffff', [i * 0.7 + 0.06, 0, 1.2], [0, 0, 0], 0); g.put(new THREE.PlaneGeometry(0.34, 2.3), '#ffffff', [i * 0.7 + 0.45, 0.405, 0], [-PI / 2, 0, 0]); } g.rotation.z = r; k.with(g, [-1.75, y, -0.3]); }
  clap(1.75, 0); clap(2.2, 0.2)
  k.door([-0.95, 0, 0.75], '#d86a2a')
  // the same picture, over and over
  const strip = new Kit()
  strip.box([1.85, 0.95, 0.1], '#3a3f50', [0, 0, 0], [0, 0, 0], 0.05)
  for (let i = 0; i < 2; i++) { strip.box([0.72, 0.52, 0.05], mat(i ? '#8adcf0' : '#ffe08a', { glow: i ? '#6ac8f0' : '#ffc84a', power: 1.1 }), [(i - 0.5) * 0.85, 0.215, 0.05], [0, 0, 0], 0.04); strip.ball(0.13, '#ff6a5a', [(i - 0.5) * 0.85 + (i ? 0.12 : -0.12), i ? 0.58 : 0.42, 0.13], [1, 1, 0.4]); }
  for (let i = 0; i < 8; i++) for (const y of [0.06, 0.79]) strip.box([0.11, 0.09, 0.03], '#ffffff', [(i - 3.5) * 0.225, y, 0.045], [0, 0, 0], 0.02)
  k.with(strip, [0.55, 0.5, 0.78])
  // and the reel it comes off
  const reel = new Kit()
  reel.tube(0.78, 0.78, 0.26, '#e85a4a', [0, 0, 0], [PI / 2, 0, 0], 48)
  reel.tube(0.13, 0.13, 0.3, CREAM, [0, 0, 0], [PI / 2, 0, 0], 24)
  for (let i = 0; i < 5; i++) reel.tube(0.18, 0.18, 0.3, '#7a2a28', [Math.sin(i * 1.257) * 0.46, Math.cos(i * 1.257) * 0.46, 0], [PI / 2, 0, 0], 24)
  k.with(reel, [1.85, 0.78, 0.7], -0.35)
  bush(k, -1.95, 0.7, 0.9)
}
/** a phone. People live in it */
function phone(k: Kit) {
  k.slab(roundRect(2.45, 3.95, 0.42), 0.85, '#6aa8f0', [0, 0.12, -0.85], [0, 0, 0], 0.12)
  const wall = paint(440, 740, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fe0f4'); g.addColorStop(0.6, '#c8f4e0'); g.addColorStop(1, '#ffe9b0'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#33506a'; c.font = '900 84px "Arial Rounded MT Bold"'; c.textAlign = 'center'; c.fillText('12:26', w / 2, 150); })
  k.slab(roundRect(2.16, 3.6, 0.28), 0.04, '#2c3a50', [0, 0.3, 0.12], [0, 0, 0], 0.03)
  k.sign(2, 3.36, wall, [0, 2.1, 0.2], [0, 0, 0], '#ffffff', 0.95)
  k.box([0.7, 0.14, 0.05], '#2c3a50', [0, 3.62, 0.2], [0, 0, 0], 0.06)
  ;['#ff7a6a', '#ffc83a', '#6ad07a', '#a88be0', '#ff9ac0', '#4ac0d8'].forEach((c, i) => k.box([0.48, 0.48, 0.12], mat(c, { rough: 0.5, glow: c, power: 0.6 }), [((i % 3) - 1) * 0.63, 2.15 - Math.floor(i / 3) * 0.64, 0.22], [0, 0, 0], 0.13))
  k.door([0, 0, 0.24], '#3a70b8', 0.7, 1.15)
  k.tube(0.05, 0.05, 1, '#4a80c8', [0.85, 4.1, -0.45], [0, 0, 0], 14); k.ball(0.11, mat('#ff6a5a', { glow: '#ff5040', power: 2 }), [0.85, 5.1, -0.45])
  // a balcony with washing
  k.box([1.15, 0.12, 0.8], WOOD, [1.75, 1.25, -0.35], [0, 0, 0], 0.05)
  for (const x of [1.3, 1.75, 2.2]) k.tube(0.035, 0.035, 0.42, '#fff6e0', [x, 1.35, 0], [0, 0, 0], 10)
  k.box([1.05, 0.07, 0.07], '#fff6e0', [1.75, 1.75, 0], [0, 0, 0], 0.03)
  k.box([0.4, 0.42, 0.04], '#ff9ac0', [1.6, 1.4, 0.06], [0, 0, 0.05], 0.02); k.box([0.3, 0.36, 0.04], '#ffe08a', [2.03, 1.45, 0.06], [0, 0, -0.04], 0.02)
  k.box([0.12, 1.3, 0.12], WOOD, [2.1, 0, -0.35], [0, 0, 0], 0.03)
  bush(k, -1.75, 0.35, 1.2); bush(k, 1.6, 0.6, 0.8); flower(k, -1.3, 0.9, '#ffffff')
}
/** on the air */
function recorder(k: Kit) {
  k.box([3.5, 2.55, 1.9], '#e85a4e', [0, 0.35, -0.3], [0, 0, 0], 0.38)
  for (const s of [-1, 1]) for (const z of [-0.9, 0.35]) k.tube(0.13, 0.08, 0.5, DARK, [s * 1.3, 0, z], [0, 0, 0], 16)
  k.slab(roundRect(2.4, 1.85, 0.36), 0.08, CREAM, [-0.4, 0.75, 0.62], [0, 0, 0], 0.05)
  const show = paint(520, 390, (c, w, h) => { c.fillStyle = '#bfeaf4'; c.fillRect(0, 0, w, h); c.fillStyle = '#8ed66a'; c.beginPath(); c.ellipse(w / 2, h + 60, 380, 190, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(130, 110, 34, 0, 7); c.arc(175, 96, 44, 0, 7); c.arc(222, 114, 32, 0, 7); c.fill(); c.fillStyle = '#e0342a'; c.beginPath(); c.arc(360, 62, 24, 0, 7); c.fill(); c.font = '900 56px "Arial Rounded MT Bold"'; c.textBaseline = 'middle'; c.fillText('REC', 394, 66); c.strokeStyle = '#fff'; c.lineWidth = 10; for (const [x, y, a, b] of [[30, 30, 1, 1], [490, 360, -1, -1], [30, 360, 1, -1]]) { c.beginPath(); c.moveTo(x + a * 60, y); c.lineTo(x, y); c.lineTo(x, y + b * 60); c.stroke(); } })
  k.sign(2.12, 1.56, show, [-0.4, 1.68, 0.76], [0, 0, 0], '#ffffff', 1.15)
  k.tube(0.24, 0.26, 0.16, CREAM, [1.25, 2.2, 0.64], [PI / 2, 0, 0], 32); k.box([0.07, 0.36, 0.06], DARK, [1.25, 2.02, 0.79], [0, 0, 0], 0.02)
  k.tube(0.2, 0.22, 0.16, mat('#ffffff', { glow: '#ff4030', power: 1.8 }), [1.25, 1.62, 0.64], [PI / 2, 0, 0], 32)
  k.door([1.22, 0.02, 0.68], '#a8332c', 0.58, 1.05)
  for (const s of [-1, 1]) { k.rope([[s * 0.1, 2.85, -0.3], [s * 0.45, 3.45, -0.3], [s * 0.85, 4.05, -0.3]], 0.045, '#8a8f9c'); k.ball(0.1, '#ffd23d', [s * 0.86, 4.08, -0.3]); }
  k.ball(0.32, '#7a4a3a', [0, 2.88, -0.3], [1, 0.55, 1])
  bush(k, -1.95, 0.75, 0.95); flower(k, 1.95, 0.9, '#ffd84a')
}
/** count to thirty-seven, quickly */
function hive(k: Kit) {
  k.lathe([[1.45, 0], [1.62, 0.35], [1.45, 0.62], [1.6, 0.95], [1.4, 1.28], [1.42, 1.55], [1.15, 1.88], [1.08, 2.15], [0.72, 2.45], [0.58, 2.66], [0, 2.85]], '#f4b83a', [0, 0, -0.35], 64)
  k.ball(0.2, '#d8922a', [0, 3.25, -0.35])
  k.tube(0.05, 0.05, 0.5, '#d8922a', [0, 2.75, -0.35], [0, 0, 0], 12)
  k.door([-0.05, 0, 1.12], '#a8641e', 0.74, 1.1)
  const cell = (n: string, x: number, y: number, z: number, c: string, ry = 0) => { const g = new Kit(); g.slab(hexagon(0.44), 0.16, c, [0, 0, 0], [0, 0, 0], 0.05, { glow: '#ffb030', power: 0.35 }); g.put(new THREE.CircleGeometry(0.31, 6, PI / 6), mat('#ffffff', { map: words(n, '#8a4a14', '#fff0b8', 150), glow: '#ffffff', power: 0.45 }), [0, 0, 0.225]); g.rotation.set(-0.18, ry, 0); k.with(g, [x, y, z]); g.rotation.set(-0.18, ry, 0); }
  cell('7', -0.98, 1.42, 0.92, '#ffd65a', -0.45); cell('3', 0.93, 1.42, 0.95, '#ffc83a', 0.45); cell('1', 0, 1.9, 0.92, '#ffe08a'); cell('12', -0.8, 2.2, 0.55, '#ffc83a', -0.4); cell('5', 0.8, 2.2, 0.55, '#ffd65a', 0.4)
  const bee = (x: number, y: number, z: number, s: number, r: number) => { const g = new Kit(); g.ball(0.26, '#ffd23d', [0, 0, 0], [1.25, 1, 1]); for (const q of [-0.09, 0.13]) g.put(new THREE.TorusGeometry(0.245, 0.045, 5, 12), '#4a3424', [q, 0, 0], [0, PI / 2, 0]); for (const q of [-1, 1]) { g.ball(0.17, '#ffffff', [-0.02, 0.3, q * 0.13], [0.7, 1.1, 0.35]); g.ball(0.035, '#2a2018', [0.29, 0.06, q * 0.1]); } g.ball(0.05, '#4a3424', [-0.34, 0, 0]); k.with(g, [x, y, z], r, s); g.rotation.z = 0.2; }
  bee(1.75, 2.5, 0.5, 1, 2.5); bee(-1.75, 2.9, 0.1, 0.8, -0.3)
  for (const [x, z, c] of [[-1.75, 0.9, '#ff9ac0'], [-1.45, 1.2, '#ffffff'], [1.7, 1, '#ff9ac0'], [1.4, 1.3, '#b89af0'], [1.95, 0.7, '#ffffff']] as const) flower(k, x, z, c)
  // honey on a stump
  k.tube(0.4, 0.46, 0.42, WOOD, [1.75, 0, 0.1], [0, 0, 0], 24); k.lathe([[0.2, 0], [0.26, 0.1], [0.26, 0.34], [0.2, 0.42]], '#ffa82a', [1.75, 0.42, 0.1]); k.tube(0.24, 0.24, 0.08, CREAM, [1.75, 0.84, 0.1], [0, 0, 0], 24)
}
/** marbles go in; sometimes they come out */
function pegs(k: Kit) {
  k.box([3.1, 0.75, 1.9], '#8a5ad0', [0, 0, -0.2], [0, 0, 0], 0.16)
  const g = new Kit()
  g.slab(roundRect(2.9, 3.05, 0.6), 0.32, '#ff9a3a', [0, 0, 0], [0, 0, 0], 0.1)
  g.slab(roundRect(2.45, 2.55, 0.42), 0.05, '#2f6a8a', [0, 0.25, 0.38], [0, 0, 0], 0.03, { glow: '#3a90c0', power: 0.6 })
  for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - (r % 2); i++) g.ball(0.075, mat('#ffe9b0', { rough: 0.3, glow: '#ffd860', power: 1 }), [(i - (r % 2 ? 1.5 : 2)) * 0.46, 1.1 + r * 0.33, 0.52])
  ;['#ff6a7a', '#ffd23d', '#6ad07a', '#ffd23d', '#ff6a7a'].forEach((c, i) => g.box([0.42, 0.4, 0.12], mat(c, { glow: c, power: 0.7 }), [(i - 2) * 0.46, 0.38, 0.42], [0, 0, 0], 0.05))
  for (const [x, y, c] of [[0.24, 1.6, '#ff5a6a'], [-0.66, 2.05, '#6ae0f0'], [0.5, 0.92, '#ffffff']] as const) g.ball(0.135, mat(c, { rough: 0.15 }), [x, y, 0.58])
  g.box([2.1, 0.52, 0.3], '#e0486a', [0, 3.0, 0.1], [0, 0, 0], 0.16)
  for (let i = 0; i < 7; i++) g.ball(0.085, mat('#fff0b0', { glow: '#ffd040', power: 2.4 }), [(i - 3) * 0.28, 3.26, 0.3])
  g.rotation.x = -0.16
  k.with(g, [0, 0.62, -0.25])
  k.door([-0.9, 0, 0.76], '#5a3a9a', 0.5, 0.62)
  k.box([0.9, 0.16, 0.4], '#ffd23d', [0.65, 0.3, 0.8], [0, 0, 0], 0.06)
  for (const [x, c] of [[0.4, '#ff6a7a'], [0.65, '#6ad0f0'], [0.9, '#8ae06a']] as const) k.ball(0.115, mat(c, { rough: 0.15 }), [x, 0.55, 0.85])
  k.ball(0.38, mat('#6ad0f0', { rough: 0.12 }), [-1.95, 0.38, 0.8]); k.ball(0.24, mat('#ff7a8a', { rough: 0.12 }), [-1.5, 0.24, 1.2])
  bush(k, 1.95, 0.7, 0.9)
}
/** somebody has just moved in */
function tent(k: Kit) {
  const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(0, 2.3); s.lineTo(1.5, 0); s.lineTo(0.6, 0); s.lineTo(0, 1.55); s.lineTo(-0.6, 0)
  const f = new THREE.Shape(); f.moveTo(-1.45, 0); f.lineTo(0, 2.22); f.lineTo(1.45, 0)
  k.slab(f, 1.9, '#ffd05a', [0, 0, -1.2], [0, 0, 0], 0.08); k.slab(s, 0.1, '#ffe9a8', [0, 0, 0.82], [0, 0, 0], 0.04)
  k.put(new THREE.PlaneGeometry(1.15, 1.45), mat('#8a5a34', { glow: '#ffb040', power: 0.9 }), [0, 0.72, 0.83])
  k.tube(0.05, 0.05, 0.5, WOOD, [0, 2.25, 0.8]); k.ball(0.09, '#ff7a5a', [0, 2.78, 0.8])
  k.box([0.65, 0.5, 0.5], WOOD, [1.75, 0, 0.6], [0, 0.2, 0], 0.06); bush(k, -1.85, 0.5)
}
/** nothing here yet */
function plot(k: Kit) {
  for (const [x, z, r] of [[-1.3, -0.9, 0], [0, -0.9, 0], [1.3, -0.9, 0], [-1.95, -0.25, PI / 2], [1.95, -0.25, PI / 2]] as const) { const g = new Kit(); for (const q of [-0.55, 0.55]) g.box([0.14, 0.72, 0.14], WOOD, [q, 0, 0], [0, 0, 0], 0.04); for (const y of [0.22, 0.48]) g.box([1.3, 0.12, 0.08], '#d8a468', [0, y, 0], [0, 0, 0], 0.03); k.with(g, [x, 0, z], r); }
  for (const s of [-1, 1]) k.box([0.13, 1.1, 0.12], DARK, [s * 0.55, 0, 0.3], [0, 0, 0], 0.03)
  k.box([1.75, 0.85, 0.14], '#f4dca8', [0, 0.72, 0.36], [0, 0, 0], 0.07)
  k.box([1.95, 0.14, 0.34], '#58b058', [0, 1.55, 0.34], [0.15, 0, 0], 0.05)
  k.put(new THREE.ExtrudeGeometry(heart(0.24), { depth: 0.04, bevelSize: 0.02, bevelThickness: 0.02 }), '#ff7a8a', [0, 1.14, 0.45])
  flower(k, -1.3, 0.35, '#ffffff'); flower(k, 1.25, 0.1, '#ff9ac0'); flower(k, 1.5, 0.45, '#ffd84a')
  k.ball(0.5, '#c89a68', [1.1, 0, -0.35], [1.2, 0.45, 0.8])
}

export const MODELS: Record<string, (k: Kit) => void> = {
  'heart-card-editor': heartCard,
  'power-on-detector': powerButton,
  'qr-file-beam': lighthouse,
  'magic-camera': camera,
  'mini-office-web': office,
  'github-danmaku': danmaku,
  minesweeper: mines,
  'island-juice-sort': juice,
  'adou-duel': gate,
  'gif-editor': film,
  'pocket-phone': phone,
  'screen-recorder': recorder,
  'schulte-hive': hive,
  'peg-marble': pegs,
  tent,
  plot,
}
