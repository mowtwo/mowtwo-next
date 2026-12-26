import * as THREE from 'three'
import { painted } from './areas/shared'

/**
 * Painted faces, for somebody whose face is a sticker. Each look has two: the one it wears, and what it
 * does now and then. The black half is the kind one and the white half is not; all kind with a printer; not at all with an axe.
 */
const [W, H] = [512, 384]
type C = CanvasRenderingContext2D
const heart = (c: C, x: number, y: number, s: number) => { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.5, y, x - s * 0.7, y - s, x, y - s * 0.3); c.bezierCurveTo(x + s * 0.7, y - s, x + s * 1.5, y, x, y + s); c.fill() }
/** drawn on the left; the other one is the same in a mirror. It is always on black fur, so it is drawn in light */
function kind(c: C, alt: boolean) {
  c.strokeStyle = c.fillStyle = '#fbf6ee'
  c.lineCap = 'round'
  if (alt) { c.lineWidth = 17; c.beginPath(); c.arc(146, 176, 42, Math.PI * 1.1, Math.PI * 1.9); c.stroke() }
  else {
    c.beginPath(); c.ellipse(146, 158, 38, 54, 0, 0, 7); c.fill()
    c.fillStyle = '#1c1a22'; c.beginPath(); c.ellipse(152, 164, 25, 36, 0, 0, 7); c.fill()
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(161, 146, 10, 13, 0, 0, 7); c.fill(); c.beginPath(); c.arc(144, 184, 5, 0, 7); c.fill()
  }
  c.fillStyle = 'rgba(255,130,160,.9)'; c.beginPath(); c.ellipse(88, 232, 36, 20, 0, 0, 7); c.fill()
  c.strokeStyle = '#fbf6ee'; c.lineWidth = 11; c.beginPath(); c.moveTo(256, 262); c.quadraticCurveTo(226, 298, 194, 268); c.stroke()
}
function wicked(c: C, alt: boolean) {
  // an eye torn open, and a row of teeth that goes on too long
  c.fillStyle = '#ff2338'; c.beginPath(); c.moveTo(74, 98); c.lineTo(212, 168); c.lineTo(172, alt ? 178 : 206); c.lineTo(146, alt ? 172 : 184); c.lineTo(112, alt ? 170 : 200); c.closePath(); c.fill()
  c.fillStyle = '#ffd8dc'; c.beginPath(); c.arc(152, 162, alt ? 5 : 10, 0, 7); c.fill()
  c.strokeStyle = '#ff2338'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(62, 62); c.lineTo(150, 98); c.stroke()
  const deep = alt ? 82 : 52
  c.beginPath(); c.moveTo(256, 256); c.quadraticCurveTo(160, 262, 78, 222); c.quadraticCurveTo(130, 256 + deep, 256, 262 + deep); c.closePath(); c.fillStyle = '#fff'; c.fill()
  c.save(); c.clip(); c.strokeStyle = '#14121a'; c.lineWidth = 7; c.beginPath(); c.moveTo(60, 246)
  for (let i = 0; i < 10; i++) c.lineTo(76 + i * 21, i % 2 ? 252 : 254 + deep * 0.62)
  c.stroke(); c.restore()
  c.strokeStyle = '#c0122a'; c.lineWidth = 7; c.beginPath(); c.moveTo(256, 256); c.quadraticCurveTo(160, 262, 78, 222); c.quadraticCurveTo(130, 256 + deep, 256, 262 + deep); c.stroke()
}
const half = (c: C, right: boolean, draw: (c: C) => void) => { c.save(); if (right) { c.translate(W, 0); c.scale(-1, 1) } c.beginPath(); c.rect(0, 0, W / 2, H); c.clip(); draw(c); c.restore() }
const made = new Map<string, THREE.Texture>()
export function sticker(mode: number, alt: boolean) {
  const key = `${mode}${alt}`
  let t = made.get(key)
  if (!t) {
    made.set(key, (t = painted(W, H, (c) => {
      half(c, false, (q) => (mode === 1 ? kind : wicked)(q, alt))
      half(c, true, (q) => (mode === 2 ? wicked : kind)(q, alt))
      // the nose is the only thing both of them agree on
      c.fillStyle = '#ff8aa8'; heart(c, 256, 226, 15)
      if (mode === 1) { c.fillStyle = '#fff'; c.strokeStyle = '#1c1a22'; c.lineWidth = 6; for (const x of [237, 257]) { c.beginPath(); c.rect(x, 266, 19, 30); c.fill(); c.stroke() } }
    })))
  }
  return t
}
/** bent a little, to lie on the front of a head */
export const curved = () => { const g = new THREE.PlaneGeometry(0.6, 0.45, 12, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -(p.getX(i) ** 2) * 0.95); g.computeVertexNormals(); return g }
