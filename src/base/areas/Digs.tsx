import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { DIGS, OURS, type Dig } from '../dorm'
import type { Game } from '../game'
import { block, bone, hull, pair, plate, prism } from '../shape'
import { gaming, plain } from './seats'
import { box, flat, type G, painted, put, Solid, torus } from './shared'
import { bunk, hung, Wall } from './Dorm'

/** The other three rooms you can walk into. Same plan as next door, turned round for the far side of the corridor. */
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
const tin = (x: number, y: number, z: number, blue: boolean, turn = 0): G[] => [put(prism(0.062, 0.062, 0.19, 10), blue ? '#2f6ad8' : '#e8b83a', [x, y + 0.1, z], 1, [0, turn, 0]), put(prism(0.05, 0.062, 0.02, 10), '#d8dce4', [x, y + 0.2, z]), put(prism(0.064, 0.064, 0.055, 10), blue ? '#c8ccd8' : '#c8242c', [x, y + 0.1, z], 1, [0, turn, 0])]
/** 503: blue as far as it goes, and what keeps it awake */
const blues = (): G[] => [
  ...bunk(-3.27, -4.2, 1, '#8ac0e8'), ...bunk(-3.27, -7.6, 1, '#2a4a9a'), ...bunk(3.27, -4.2, -1, '#e8c46a'), ...bunk(3.27, -7.6, -1, '#b0b8c8'),
  ...gaming('#3a6ae8', -2.33, -7.6, 1), ...gaming('#e8b83a', 2.33, -4.2, -1), ...plain('#5a8ac0', -2.45, -4.2, 1), ...plain('#c85a4a', 2.45, -7.6, -1),
  // gold one side, blue the other, one on top of that nobody will own up to
  put(block(2, 0.34, 0.42, 0.03), '#c89a62', [0.75, 0.17, -9.8]), ...[5, 4, 3, 2, 1].flatMap((n, row) => Array.from({ length: n }, (_, i) => tin(0.75 + (i - (n - 1) / 2) * 0.34, 0.34 + row * 0.205, -9.8, n > 1 ? i >= n / 2 : true, i)).flat()), ...tin(-0.45, 0, -8.2, true), put(prism(0.062, 0.062, 0.19, 10), '#e8b83a', [2.1, 0.062, -9], 1, [PI / 2, 0, 0.7]),
  // the car, desk size: long bonnet, a back that never stops sloping, one red line across it
  put(hull([[0.085, 0.79, 0.22], [0.09, 0.79, -0.22], [0.085, 0.86, 0.2], [0.09, 0.88, -0.2], [0.06, 0.95, 0.02], [0.06, 0.94, -0.1]]), '#1f4ac8', [-3, 0, -6.8], 1.15), put(hull([[0.066, 0.9, 0.1], [0.064, 0.955, 0], [0.062, 0.945, -0.1], [0.07, 0.9, -0.17]]), '#101828', [-3, 0.006, -6.8], 1.15), put(box, '#ff4a4a', [-3, 1, -7.06], [0.17, 0.012, 0.012]), ...pair((s) => [-0.15, 0.15].map((d) => put(prism(0.042, 0.042, 0.03, 10), '#1c1e26', [-3 + s * 0.1, 0.905, -6.8 + d], 1, [0, 0, PI / 2]))),
  // a key on a hook, and the frog that lives in the car park
  put(prism(0.02, 0.02, 0.05, 6), '#c8ccd4', [-W / 2 + 0.05, 1.66, -8.95], 1, [0, 0, PI / 2]), put(block(0.03, 0.16, 0.09, 0.012), '#1c2438', [-W / 2 + 0.05, 1.52, -8.95]), put(box, '#5a8aff', [-W / 2 + 0.068, 1.54, -8.95], [0.006, 0.03, 0.03]),
  put(hull([[0.2, 0.02, 0.18], [0.24, 0.02, -0.18], [0.16, 0.28, 0.1], [0.17, 0.26, -0.14], [0.1, 0.02, 0.27]]), '#4fae4a', [-1.1, 0, -9.7]), put(hull([[0.17, 0.27, 0.2], [0.19, 0.27, -0.1], [0.12, 0.44, 0.1], [0.12, 0.42, -0.1], [0.15, 0.36, 0.21]]), '#5fc25a', [-1.1, 0, -9.7]), ...pair((s) => [put(new THREE.SphereGeometry(0.075, 8, 6), '#5fc25a', [-1.1 + s * 0.1, 0.45, -9.6]), put(new THREE.SphereGeometry(0.045, 8, 6), '#ffffff', [-1.1 + s * 0.1, 0.46, -9.55]), put(new THREE.SphereGeometry(0.022, 6, 5), '#14161e', [-1.1 + s * 0.1, 0.46, -9.508]), put(hull([[0.05, 0, 0.12], [0.06, 0, -0.08], [0.03, 0.07, 0.02]]), '#3d8a3a', [-1.1 + s * 0.2, 0, -9.46])]), bone('#2a5a2a', [-1.22, 0.34, -9.488], [-0.98, 0.34, -9.488], 0.01, 0.01),
  // a microphone stand by the door, where the acoustics are worst
  put(prism(0.16, 0.18, 0.03, 10), '#2a2d38', [1.35, 0.015, -3.2]), bone('#5a6070', [1.35, 0, -3.2], [1.35, 1.2, -3.2], 0.016, 0.014), bone('#2a2d38', [1.35, 1.2, -3.2], [1.24, 1.32, -3.32], 0.02, 0.024), put(new THREE.SphereGeometry(0.052, 8, 6), '#c8ccd4', [1.22, 1.35, -3.345]),
  ...hung(-2.5, 2.44, -12.3, 6), ...hung(-1.7, 2.44, -12.3, 2), ...hung(0.9, 2.44, -12.3, 0), ...hung(2.1, 2.44, -12.3, 5),
]
/** what is on the wall: two gears, or a sight with nothing in it, or a shuttle on its way down */
const poster = (n: string) => painted(256, 340, (x) => {
  if (n === '503') {
    x.fillStyle = '#101c48'; x.fillRect(0, 0, 256, 340); x.strokeStyle = '#5a8aff'; x.lineWidth = 9; x.beginPath(); x.arc(128, 150, 82, Math.PI * 0.8, Math.PI * 2.2); x.stroke(); x.strokeStyle = '#ff5a4a'; x.beginPath(); x.arc(128, 150, 82, Math.PI * 1.95, Math.PI * 2.2); x.stroke()
    x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 150); x.lineTo(80, 178); x.stroke(); x.fillStyle = '#e8f0ff'; x.textAlign = 'center'; x.font = '700 36px sans-serif'; x.fillText('怠速', 128, 262); x.fillText('也是一种速', 128, 308)
    return
  }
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
      <Solid rough={0.7} build={glass} /><Solid rough={0.75} build={d.n === '502' ? sporty : d.n === '503' ? blues : armed} />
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
