import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { DIGS, OURS, type Dig } from '../dorm'
import type { Game } from '../game'
import { block, bone, hull, pair, plate, prism } from '../shape'
import { gaming, plain } from './seats'
import { box, flat, type G, painted, put, Solid, torus } from './shared'
import { bunk, hung, Wall } from './Dorm'

/** The other two rooms you can walk into. Same plan as next door, turned round for the far side of the corridor. */
const PI = Math.PI
const W = OURS.w
const [F, B, E] = [OURS.front, OURS.back, OURS.rail]
const glass = (): G[] => [
  ...[-W / 2 + 0.05, -2.4, -0.94, 0.94, 2.4, W / 2 - 0.05].map((x) => put(box, '#c8ccd4', [x, 1.25, B], [0.08, 2.5, 0.1])), put(box, '#c8ccd4', [0, 2.52, B], [W, 0.1, 0.12]), ...pair((s) => [put(box, '#c8ccd4', [s * 2.42, 0.06, B], [2.96, 0.12, 0.1]), put(box, '#c8ccd4', [s * 2.42, 1.05, B], [2.96, 0.05, 0.06])]),
  put(box, '#b8b0a0', [0, -0.03, (B + E) / 2], [W, 0.06, B - E]), put(box, '#e4ddcc', [0, 0.22, E], [W, 0.44, 0.14]), bone('#8f9aa8', [-W / 2, 1.12, E], [W / 2, 1.12, E], 0.045, 0.045), ...Array.from({ length: 27 }, (_, i) => bone('#8f9aa8', [-W / 2 + 0.15 + i * 0.288, 0.4, E], [-W / 2 + 0.15 + i * 0.288, 1.12, E], 0.016, 0.016)),
  bone('#d8dce4', [-W / 2, 2.48, -12.3], [W / 2, 2.48, -12.3], 0.018, 0.018),
]
const racket = (c: string): G[] => [bone('#22262e', [0, 0, 0], [0, 0.2, 0], 0.028, 0.024), bone('#e8ecf2', [0, 0.2, 0], [0, 0.46, 0], 0.013, 0.013), put(torus(0.155, 0.014), c, [0, 0.63, 0], [0.86, 1.12, 1]), ...[-0.08, 0, 0.08].flatMap((d) => [bone('#dfe6ee', [d, 0.48, 0], [d, 0.78, 0], 0.003, 0.003), bone('#dfe6ee', [-0.12, 0.63 + d, 0], [0.12, 0.63 + d, 0], 0.003, 0.003)])]
const cock = (x: number, y: number, z: number, r = 0): G[] => [put(new THREE.ConeGeometry(0.05, 0.1, 8, 1, true), '#ffffff', [x, y + 0.05, z], 1, [PI + r, 0, r]), put(prism(0.022, 0.026, 0.035, 7), '#ff7a3a', [x, y, z], 1, [r, 0, r])]
/** 502 plays; every flat surface has feathers on it */
const sporty = (): G[] => [
  ...bunk(-3.27, -4.2, 1, '#6ac0a0'), ...bunk(-3.27, -7.6, 1, '#f4f0e6'), ...bunk(3.27, -4.2, -1, '#e8a0a8'), ...bunk(3.27, -7.6, -1, '#7a98d0'),
  ...gaming('#3ad0a0', -2.33, -7.6, 1), ...plain('#3a7ac0', -2.45, -4.2, 1), ...plain('#e0a050', 2.45, -4.2, -1), ...plain('#d86a6a', 2.45, -7.6, -1),
  // three on the wall, a bag for the rest, a box of feathers standing in for a waste bin
  ...[-9.6, -9.25, -8.9].flatMap((z, i) => racket(['#3ad0a0', '#ff5a3a', '#ffd23a'][i]).map((g) => g.rotateY(PI / 2).translate(-W / 2 + 0.06, 1.35, z))),
  put(hull([[0.16, 0.12, 0.72], [0.2, 0.34, 0.6], [0.16, 0.12, -0.72], [0.2, 0.34, -0.6], [0.05, 0.46, 0.3], [0.05, 0.46, -0.3]]), '#1f7a68', [-1.5, 0, -9.3], 1, [0, 0.5, 0]), bone('#f4f6f8', [-1.7, 0.36, -8.9], [-1.3, 0.36, -9.6], 0.02, 0.02),
  put(prism(0.045, 0.045, 0.42, 10), '#2a7ac0', [-3.1, 0.99, -8.25]), put(prism(0.05, 0.05, 0.03, 10), '#f4f6f8', [-3.1, 1.21, -8.25]), ...cock(-3.05, 0.8, -7.05, 0.6), ...cock(-0.6, 0.03, -7.2, 1.2), ...cock(0.9, 0.03, -4.6, 0.8), ...cock(1.5, 0.03, -8.7, 2), ...cock(-1.4, 2.83, -5.4, 0.3),
  // a net across the room, at half height, since nobody goes to that end anyway
  bone('#e8ecf2', [1.55, 0, -9.95], [1.55, 1.15, -9.95], 0.03, 0.025), bone('#e8ecf2', [-0.9, 0, -9.95], [-0.9, 1.15, -9.95], 0.03, 0.025), ...Array.from({ length: 5 }, (_, i) => bone('#dfe6ee', [-0.9, 0.7 + i * 0.1, -9.95], [1.55, 0.7 + i * 0.1, -9.95], 0.006, 0.006)), ...Array.from({ length: 20 }, (_, i) => bone('#dfe6ee', [-0.8 + i * 0.12, 0.7, -9.95], [-0.8 + i * 0.12, 1.12, -9.95], 0.005, 0.005)),
  // a car, small enough for a desk
  put(block(0.17, 0.08, 0.42, 0.03), '#8fa4b8', [-3, 0.84, -6.75]), put(block(0.14, 0.07, 0.24, 0.03), '#1f2838', [-3, 0.91, -6.77]), ...pair((s) => [-0.13, 0.13].map((d) => put(prism(0.035, 0.035, 0.03, 8), '#1c1e26', [-3 + s * 0.085, 0.8, -6.75 + d], 1, [0, 0, PI / 2]))),
  ...hung(-2.6, 2.44, -12.3, 1), ...hung(-1.9, 2.44, -12.3, 5), ...hung(0.4, 2.44, -12.3, 3), ...hung(1.2, 2.44, -12.3, 6), ...hung(2.6, 2.44, -12.3, 0),
]
/** 501 games; there is a helmet for the scooter and a helmet for everything else */
const armed = (): G[] => [
  ...bunk(-3.27, -4.2, 1, '#8a9a6a'), ...bunk(-3.27, -7.6, 1, '#c8b890'), ...bunk(3.27, -4.2, -1, '#5a6a4a'), ...bunk(3.27, -7.6, -1, '#d0d4da'),
  ...gaming('#e8a03a', 2.33, -4.2, -1), ...gaming('#d8483a', -2.33, -7.6, 1), ...plain('#5a9a6a', -2.45, -4.2, 1), ...plain('#3a7ac0', 2.45, -7.6, -1),
  // a crate marked with an arrow, sandbags made of pillows, a helmet
  put(block(0.8, 0.5, 0.56, 0.03), '#6a7a4a', [-0.9, 0.25, -9.6]), ...[-0.18, 0.18].map((y) => put(block(0.84, 0.05, 0.6, 0.01), '#4a5836', [-0.9, 0.25 + y, -9.6])), put(plate([[-0.03, -0.12], [0.03, -0.12], [0.03, 0.02], [0.09, 0.02], [0, 0.13], [-0.09, 0.02], [-0.03, 0.02]], 0.01), '#f0c030', [-0.9, 0.25, -9.31]),
  ...[[0.9, 0.13, -9.7], [1.55, 0.13, -9.72], [2.2, 0.13, -9.68], [1.2, 0.36, -9.7], [1.88, 0.36, -9.7], [1.55, 0.59, -9.7]].map(([x, y, z], i) => put(block(0.62, 0.23, 0.36, 0.1), i % 2 ? '#c8b48a' : '#bca878', [x, y, z], 1, [0, (i % 3) * 0.08, 0])),
  put(hull([[0.15, 0.06, 0.18], [0.16, 0.06, -0.18], [0.12, 0.17, 0.1], [0.12, 0.17, -0.12], [0.17, 0, 0.1], [0.17, 0, -0.16]]), '#5a6a3e', [3.05, 0.78, -3.55]), put(new THREE.SphereGeometry(0.17, 10, 7, 0, PI * 2, 0, PI * 0.62), '#ff8ab0', [3.05, 0.86, -4.95]), put(plate([[-0.12, -0.05], [0.12, -0.05], [0.1, 0.06], [-0.1, 0.06]], 0.02), '#2a3040', [2.9, 0.88, -4.95], 1, [0, -PI / 2, 0]),
  // a battery on charge, exactly where the notice says not to
  put(block(0.26, 0.34, 0.2, 0.03), '#2a2d38', [1.2, 0.17, -3.1]), put(block(0.2, 0.04, 0.06, 0.01), '#d8483a', [1.2, 0.36, -3.1]), ...Array.from({ length: 8 }, (_, i) => bone('#e8783a', [1.3 + i * 0.22, 0.03 + Math.sin(i * 1.3) * 0.02, -3.05 + Math.sin(i * 0.9) * 0.14], [1.52 + i * 0.22, 0.03 + Math.sin((i + 1) * 1.3) * 0.02, -3.05 + Math.sin((i + 1) * 0.9) * 0.14], 0.014, 0.014)),
  ...hung(-2.4, 2.44, -12.3, 3), ...hung(-1.6, 2.44, -12.3, 7), ...hung(1.4, 2.44, -12.3, 2), ...hung(2.2, 2.44, -12.3, 4),
]
/** what is on the wall: a sight with nothing in it, or a shuttle on its way down */
const poster = (n: string) => painted(256, 340, (x) => {
  x.fillStyle = n === '501' ? '#20281c' : '#e8f4ee'; x.fillRect(0, 0, 256, 340)
  if (n === '501') { x.strokeStyle = '#e8c04a'; x.lineWidth = 5; x.beginPath(); x.arc(128, 140, 74, 0, 7); x.stroke(); for (const a of [0, 1, 2, 3]) { x.save(); x.translate(128, 140); x.rotate((a * PI) / 2); x.beginPath(); x.moveTo(0, -96); x.lineTo(0, -46); x.stroke(); x.restore() } x.fillStyle = '#d8402e'; x.beginPath(); x.arc(128, 140, 7, 0, 7); x.fill(); x.fillStyle = '#e8c04a'; x.font = '700 34px sans-serif'; x.textAlign = 'center'; x.fillText('先瞄准', 128, 266); x.fillText('再说话', 128, 308) }
  else { x.strokeStyle = '#1f7a68'; x.lineWidth = 6; x.beginPath(); x.moveTo(20, 60); x.quadraticCurveTo(150, 10, 196, 190); x.stroke(); x.fillStyle = '#ff7a3a'; x.beginPath(); x.arc(200, 206, 16, 0, 7); x.fill(); x.fillStyle = '#1f7a68'; x.font = '700 40px sans-serif'; x.textAlign = 'center'; x.fillText('这球', 90, 250); x.fillText('在界内', 100, 300) }
})
const Room = ({ d, map, floor, night }: { d: Dig; map: THREE.Texture; floor: THREE.Texture; night: THREE.Texture }) => {
  const wall = useMemo(() => poster(d.n), [d.n])
  return (
    <>
      <mesh rotation={flat} position={[0, 0, (B + F) / 2]} receiveShadow><planeGeometry args={[W, F - B]} /><meshStandardMaterial map={floor} roughness={0.6} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, 3.1, (B + F) / 2]}><planeGeometry args={[W, F - B]} /><meshStandardMaterial color="#d8d4c8" /></mesh>
      {([1, -1] as const).map((s) => <Wall key={s} map={map} at={[(-s * W) / 2, (E + F) / 2]} w={F - E} turn={(s * PI) / 2} />)}
      {[[-W / 2, -0.62], [0.62, W / 2]].map(([p, q]) => <Wall key={p} map={map} at={[(p + q) / 2, F + 0.02]} w={q - p} turn={PI} />)}
      <Wall map={map} at={[0, F + 0.02]} w={1.3} y={2.64} h={0.92} turn={PI} />
      {[-1, 1].map((s) => <mesh key={s} position={[s * 2.4, 1.3, B]}><planeGeometry args={[2.9, 2.4]} /><meshStandardMaterial color="#a8d0e0" transparent opacity={0.14} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>)}
      <mesh position={[0, 1.7, -21]}><planeGeometry args={[30, 15]} /><meshBasicMaterial map={night} /></mesh>
      <Solid rough={0.7} build={glass} /><Solid rough={0.75} build={d.n === '502' ? sporty : armed} />
      <mesh position={[W / 2 - 0.02, 2.3, -5.9]} rotation={[0, -PI / 2, 0]}><planeGeometry args={[0.75, 1]} /><meshStandardMaterial map={wall} roughness={0.8} /></mesh>
    </>
  )
}
/** drawn while you are in it, and, seen from your own height, while you go past its door */
export function Digs({ game, door, ...maps }: { game: Game; door: (d: Dig) => ReactNode; map: THREE.Texture; floor: THREE.Texture; night: THREE.Texture }) {
  const at = useRef<(THREE.Group | null)[]>([])
  useFrame(() => {
    let south = 3.8
    DIGS.forEach((d, i) => {
      const s = d.back ? 1 : -1
      const inside = Math.abs(game.x - d.x) < W / 2 + 0.2 && game.z * s > 2.35
      const g = at.current[i]
      // on the north side its front wall is low when seen from above; on the south side it would stand in the way
      if (g) g.visible = inside || (!d.back && game.view === 'classic') || (game.view !== 'classic' && Math.abs(game.x - d.x) < 7)
      if (inside && d.back) south = 14.5
    })
    game.area.south = south
  })
  return <>{DIGS.map((d, i) => <group key={d.n}><group ref={(g) => void (at.current[i] = g)} position={[d.x, 0, 0]} rotation={[0, d.back ? PI : 0, 0]}><Room d={d} {...maps} /></group>{door(d)}</group>)}</>
}
