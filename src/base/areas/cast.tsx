// oxlint-disable react/only-export-components
import { useFrame } from '@react-three/fiber'
import { type ReactNode, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import type { Folk } from '../cast'
import type { Game } from '../game'
import { pair } from '../shape'
import { type G, put, type V3 } from './shared'

/** What the maps full of characters have in common: soft shapes, people who react, one speech bubble. */
export const orb = new THREE.SphereGeometry(1, 20, 14)
export const o = (c: string, p: V3, s: V3 | number, r?: V3) => put(orb, c, p, s, r)
/** a soft limb */
export const limb = (c: string, a: V3, b: V3, r: number): G => {
  const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)]
  const d = q.clone().sub(p)
  const g = new THREE.CapsuleGeometry(r, d.length(), 5, 12).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))
  return put(g, c, p.add(q).multiplyScalar(0.5).toArray() as V3)
}
/** like the base's own Solid, but plush: no metal in it, and the light goes a little way in */
export function Soft({ build, rough = 0.7 }: { build: () => G[]; rough?: number }) {
  // oxlint-disable-next-line react/exhaustive-deps
  const g = useMemo(() => mergeGeometries(build()), [])
  return <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={Math.max(0.42, rough)} metalness={0} envMapIntensity={1.5} side={THREE.DoubleSide} /></mesh>
}
export const INK = '#1d1614'
/** a wide open laugh: dark inside, teeth above, tongue below */
export const laugh = (p: V3, w: number, h: number, d: number, tilt = 0): G[] => {
  const g = [o('#4a1518', [0, 0, 0], [w, h, d]), o('#fffaf0', [0, h * 0.62, d * 0.3], [w * 0.72, h * 0.2, d * 0.6]), o('#ee6a78', [0, -h * 0.5, d * 0.35], [w * 0.6, h * 0.36, d * 0.62])]
  return g.map((q) => q.rotateX(tilt).translate(...p))
}
export const dot = (x: number, y: number, z: number, r: number, gleam = true): G[] => pair((s) => [o(INK, [s * x, y, z], [r, r * 1.15, r * 0.5]), ...(gleam ? [o('#ffffff', [s * x + r * 0.3, y + r * 0.4, z + r * 0.4], r * 0.3)] : [])])

/** t: the clock; p: seconds since somebody poked them (99 if long ago); near: how close you are, 1 … 0 */
export type Move = (g: THREE.Group, t: number, p: number, near: number, game: Game) => void
export const shake = (p: number, long = 1.4) => (p < long ? 1 - p / long : 0)
export const wobble: Move = (g, t, p) => { const k = shake(p, 2.2); g.scale.set(1 + Math.sin(p * 17) * 0.09 * k + Math.sin(t * 1.6) * 0.008, 1 - Math.sin(p * 17) * 0.11 * k, 1 + Math.sin(p * 17) * 0.09 * k) }
export const hop: Move = (g, t, p) => { const k = shake(p, 1.5); g.position.y = Math.abs(Math.sin(p * 8)) * 0.6 * k + Math.abs(Math.sin(t * 2)) * 0.02; g.rotation.z = Math.sin(t * 1.7) * 0.03 }
/** one of the cast in their place, moving in their own way */
export function One({ who, game, move = hop, children }: { who: Folk; game: Game; move?: Move; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  const f = who
  useFrame(() => {
    if (!g.current) return
    const p = game.poked.id === f.id ? air.t - game.poked.t : 99
    move(g.current, air.t + f.x, p, Math.max(0, 1 - Math.hypot(game.x - f.x, game.z - f.z) / 6), game)
  })
  return <group position={[f.x, 0, f.z]} rotation={[0, f.yaw, 0]} scale={game.area.folk ?? 1}><group ref={g}>{children}</group></group>
}

const bubble = (text: string) => {
  const c = document.createElement('canvas')
  c.width = 768
  c.height = 150
  const x = c.getContext('2d')!
  let size = 52
  do x.font = `500 ${size--}px system-ui, sans-serif`
  while (x.measureText(text).width > 680)
  const w = Math.min(760, x.measureText(text).width + 72)
  x.fillStyle = 'rgba(48,30,70,0.86)'
  x.beginPath(); x.roundRect(384 - w / 2, 4, w, 112, 34); x.fill()
  x.beginPath(); x.moveTo(362, 114); x.lineTo(406, 114); x.lineTo(384, 144); x.fill()
  x.fillStyle = '#ffe680'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(text, 384, 62)
  const t = new THREE.CanvasTexture(c)
  t.userData.w = w / 768
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
/** one bubble for the whole place: whoever was poked has it, otherwise whoever you are nearest to */
export function Chatter({ game, cast }: { game: Game; cast: Folk[] }) {
  const { t: tr } = useLocale()
  const words = useRef<THREE.Sprite>(null)
  const maps = useMemo(() => new Map<string, THREE.CanvasTexture>(), [])
  const s = useRef({ id: '', since: -99, poke: 0, said: {} as Record<string, number> })
  useFrame(({ camera }) => {
    const [q, w] = [s.current, words.current]
    if (!w) return
    const t = air.t
    const start = (id: string) => { q.id = id; q.since = t; q.said[id] = (q.said[id] ?? -1) + 1 }
    if (game.poked.n !== q.poke) { q.poke = game.poked.n; if (cast.some((f) => f.id === game.poked.id)) start(game.poked.id) }
    else if (t - q.since > (q.id ? 5.5 : 0)) {
      let [best, far] = ['', 4.2]
      for (const f of cast) { const d = Math.hypot(game.x - f.x, game.z - f.z) - f.r; if (d < far) [best, far] = [f.id, d] }
      if (best) start(best)
      else q.id = ''
    }
    const f = cast.find((a) => a.id === q.id)
    const age = t - q.since
    const show = f && age < 3.8 ? Math.min(1, age * 7, (3.8 - age) * 4) : 0
    w.visible = show > 0.01 && !game.close
    if (!f || !w.visible) return
    const text = tr(f.lines[q.said[f.id] % f.lines.length])
    let m = maps.get(text)
    if (!m) maps.set(text, (m = bubble(text)))
    if (w.material.map !== m) { w.material.map = m; w.material.needsUpdate = true }
    w.material.opacity = show
    // big ones say it from where you can read it
    const k = f.r > 2 && game.view !== 'classic' ? 0.75 : 0
    w.position.set(f.x + (game.x - f.x) * k, f.h + 0.55 - k * 1.4, f.z + (game.z - f.z) * k)
    let size = THREE.MathUtils.clamp(camera.position.distanceTo(w.position) * 0.32, 2.6, 7.5) * (0.8 + 0.2 * show)
    // a tall phone is narrow: keep the whole line on it, smaller and moved over if need be
    const cam = camera as THREE.PerspectiveCamera
    const eye = w.position.clone().applyMatrix4(cam.matrixWorldInverse)
    const half = -eye.z * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect * 0.95
    if (half > 0 && Math.abs(eye.x) < half * 1.3) {
      size = Math.min(size, (half * 2) / m.userData.w)
      const room = half - (size * m.userData.w) / 2
      eye.x = THREE.MathUtils.clamp(eye.x, -room, room)
      w.position.copy(eye.applyMatrix4(cam.matrixWorld))
    }
    w.scale.set(size, size * (150 / 768), 1)
  })
  return <sprite ref={words} visible={false} renderOrder={9}><spriteMaterial transparent depthTest={false} toneMapped={false} /></sprite>
}
