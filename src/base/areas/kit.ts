import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * The modelling kit of Giggle Lab's own island (scripts/island in that repository), so that the
 * same houses can stand here. There they are photographed; here they are walked round, so the
 * shapes are coarser and `bake` turns each house into one mesh.
 */
export type V3 = [number, number, number]
type Look = { rough?: number; glow?: string; map?: THREE.Texture; metal?: number; side?: THREE.Side; power?: number }

const cache = new Map<string, THREE.MeshStandardMaterial>()
/** `glow`: the colour it shines in at night */
export function mat(color: string, look: Look = {}) {
  const key = look.map ? '' : JSON.stringify([color, look])
  const found = key && cache.get(key)
  if (found) return found
  const made = new THREE.MeshStandardMaterial({ color, roughness: look.rough ?? 0.8, map: look.map ?? null })
  if (look.glow) made.userData.glow = new THREE.Color(look.glow).multiplyScalar(look.power ?? 1)
  if (key) cache.set(key, made)
  return made
}
const few = (n: number, most: number) => Math.max(6, Math.min(most, Math.round(n / 2.6)))

export class Kit extends THREE.Group {
  put(geometry: THREE.BufferGeometry, color: string | THREE.Material, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0], scale: number | V3 = 1, look: Look = {}) {
    const m = new THREE.Mesh(geometry, typeof color === 'string' ? mat(color, look) : color)
    m.position.set(...at)
    m.rotation.set(...turn)
    if (typeof scale === 'number') m.scale.setScalar(scale)
    else m.scale.set(...scale)
    this.add(m)
    return m
  }
  /** a box with soft edges; `at` is the middle of its underside */
  box(size: V3, color: string | THREE.Material, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0], r = 0.12, look: Look = {}) {
    const least = Math.min(...size)
    const g = least < 0.13 ? new THREE.BoxGeometry(...size) : new RoundedBoxGeometry(...size, 1, Math.min(r, least / 2.01))
    g.translate(0, size[1] / 2, 0)
    return this.put(g, color, at, turn, 1, look)
  }
  tube(top: number, bottom: number, h: number, color: string | THREE.Material, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0], sides = 40, look: Look = {}) {
    const g = new THREE.CylinderGeometry(top, bottom, h, few(sides, 20))
    g.translate(0, h / 2, 0)
    return this.put(g, color, at, turn, 1, look)
  }
  ball(r: number, color: string | THREE.Material, at: V3, scale: V3 = [1, 1, 1], look: Look = {}) {
    const [a, b] = r < 0.12 ? [6, 4] : r < 0.4 ? [10, 7] : [16, 11]
    return this.put(new THREE.SphereGeometry(r, a, b), color, at, [0, 0, 0], scale, look)
  }
  /** a profile turned round, from the bottom to the top */
  lathe(profile: [number, number][], color: string | THREE.Material, at: V3 = [0, 0, 0], sides = 48, look: Look = {}) {
    const curve = new THREE.SplineCurve(profile.map((p) => new THREE.Vector2(...p)))
    return this.put(new THREE.LatheGeometry(curve.getPoints(profile.length * 2), few(sides, 22)), color, at, [0, 0, 0], 1, look)
  }
  /** a flat outline with thickness, standing up and facing you; `at` is the back of it */
  slab(shape: THREE.Shape, depth: number, color: string | THREE.Material, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0], bevel = 0.06, look: Look = {}) {
    return this.put(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 6 }), color, at, turn, 1, look)
  }
  /** a picture on a flat square */
  sign(w: number, h: number, map: THREE.Texture, at: V3, turn: V3 = [0, 0, 0], glow = '#ffffff', power = 0.55) {
    return this.put(new THREE.PlaneGeometry(w, h), mat('#ffffff', { map, glow, power, rough: 0.6 }), at, turn)
  }
  rope(points: V3[], r: number, color: string, look: Look = {}) {
    return this.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), points.length * 3, r, 6), color, [0, 0, 0], [0, 0, 0], 1, look)
  }
  with(part: THREE.Object3D, at: V3 = [0, 0, 0], turn = 0, scale = 1) {
    part.position.set(...at)
    part.rotation.y = turn
    part.scale.setScalar(scale)
    this.add(part)
    return part
  }
  /** a small round-topped door with a step and a knob, facing you */
  door(at: V3, color = '#8a5a34', w = 0.8, h = 1.25, frame = '#fff6df') {
    const arch = (ww: number, hh: number) => {
      const s = new THREE.Shape()
      s.moveTo(-ww / 2, 0)
      s.lineTo(-ww / 2, hh - ww / 2)
      s.absarc(0, hh - ww / 2, ww / 2, Math.PI, 0, true)
      s.lineTo(ww / 2, 0)
      return s
    }
    const [x, y, z] = at
    this.slab(arch(w + 0.2, h + 0.1), 0.06, frame, at, [0, 0, 0], 0.03)
    this.slab(arch(w, h), 0.05, color, [x, y, z + 0.07], [0, 0, 0], 0.02)
    this.put(new THREE.CircleGeometry(w * 0.2, 12), mat('#ffe9a8', { glow: '#ffc860', power: 1.5 }), [x, y + h * 0.68, z + 0.145])
    this.ball(0.055, '#ffd23d', [x + w * 0.32, y + h * 0.42, z + 0.17])
    this.box([w + 0.5, 0.12, 0.55], '#e6d3ad', [x, y - 0.02, z + 0.34], [0, 0, 0], 0.05)
  }
  /** a window that is lit in the evening */
  window(at: V3, w = 0.6, h = 0.6, round = false, frame = '#fff6df', turn: V3 = [0, 0, 0]) {
    const g = new Kit()
    const glass = mat('#a9dcea', { glow: '#ffb84a', power: 1.6 })
    if (round) {
      g.put(new THREE.TorusGeometry(w / 2, 0.075, 6, 18), frame)
      g.put(new THREE.CircleGeometry(w / 2, 16), glass, [0, 0, 0.01])
    } else {
      g.box([w + 0.16, h + 0.16, 0.1], frame, [0, -h / 2 - 0.08, 0], [0, 0, 0], 0.05)
      g.box([w, h, 0.06], glass, [0, -h / 2, 0.035], [0, 0, 0], 0.04)
    }
    g.box([w, 0.05, 0.05], frame, [0, -0.025, 0.06], [0, 0, 0], 0.02)
    g.box([0.05, h, 0.05], frame, [0, -h / 2, 0.06], [0, 0, 0], 0.02)
    g.position.set(...at)
    g.rotation.set(...turn)
    this.add(g)
  }
}

/** something drawn on a square of paper */
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!, w, h)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export const words = (text: string, color: string, back: string, size = 150, w = 256, h = 256) =>
  paint(w, h, (c) => {
    c.fillStyle = back
    c.fillRect(0, 0, w, h)
    c.fillStyle = color
    c.font = `900 ${size}px "Arial Rounded MT Bold", "Yuanti SC", "PingFang SC", sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, w / 2, h / 2 + size * 0.05)
  })
export const roundRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape()
  const [x, y] = [-w / 2, 0]
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}
export const heart = (k = 1) => {
  const s = new THREE.Shape()
  s.moveTo(0, -0.9 * k)
  s.bezierCurveTo(-0.5 * k, -0.45 * k, -1.05 * k, -0.05 * k, -1 * k, 0.42 * k)
  s.bezierCurveTo(-0.95 * k, 0.95 * k, -0.25 * k, 1.05 * k, 0, 0.48 * k)
  s.bezierCurveTo(0.25 * k, 1.05 * k, 0.95 * k, 0.95 * k, 1 * k, 0.42 * k)
  s.bezierCurveTo(1.05 * k, -0.05 * k, 0.5 * k, -0.45 * k, 0, -0.9 * k)
  return s
}
export const hexagon = (r: number) => new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.sin((i * Math.PI) / 3) * r, Math.cos((i * Math.PI) / 3) * r)))
/** a roof with two slopes; the ridge runs from left to right */
export function gable(kit: Kit, w: number, d: number, rise: number, y: number, color: string, thick = 0.2) {
  const run = d / 2
  const slope = Math.hypot(run, rise)
  const angle = Math.atan2(rise, run)
  for (const s of [1, -1]) kit.box([w, thick, slope + 0.1], color, [0, y + rise / 2, (s * run) / 2], [s * angle, 0, 0], 0.09)
  kit.put(new THREE.CapsuleGeometry(0.13, w - 0.2, 3, 8), color, [0, y + rise + thick * 0.75, 0], [0, 0, Math.PI / 2])
}
export function seeded(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

export type Baked = { solid: THREE.BufferGeometry; pictures: { geometry: THREE.BufferGeometry; map: THREE.Texture; glow: THREE.Color }[] }
/** everything painted in one, with what shines at night written into the points; pictures stay by themselves */
export function bake(kit: THREE.Object3D): Baked {
  kit.updateMatrixWorld(true)
  const parts: THREE.BufferGeometry[] = []
  const pictures: Baked['pictures'] = []
  kit.traverse((q) => {
    if (!(q instanceof THREE.Mesh)) return
    const m = q.material as THREE.MeshStandardMaterial
    if (m.transparent) return
    const from = q.geometry as THREE.BufferGeometry
    const g = (from.index ? from.toNonIndexed() : from.clone()).applyMatrix4(q.matrixWorld)
    const glow = (m.userData.glow as THREE.Color | undefined) ?? new THREE.Color(0, 0, 0)
    if (m.map) return void pictures.push({ geometry: g, map: m.map, glow })
    const n = g.getAttribute('position').count
    const flat = (c: THREE.Color) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); return new THREE.BufferAttribute(a, 3) }
    g.deleteAttribute('uv')
    g.setAttribute('color', flat(m.color))
    g.setAttribute('aGlow', flat(glow))
    parts.push(g)
  })
  return { solid: mergeGeometries(parts), pictures }
}
