import * as THREE from 'three'
import { useMemo } from 'react'
import { painted, Solid } from '../areas/shared'
import { block, bone, flat, type G, pair, prism, put, torus } from '../shape'
import { BAD, HOOP, PITCH, PONG } from './sports'

/** The places the four games are played on, each round its own middle. */
const PI = Math.PI
/** a floor with lines on it: 64 pixels to the metre, or fewer */
const floor = (w: number, l: number, px: number, draw: (x: CanvasRenderingContext2D, at: (a: number, b: number) => [number, number], m: number) => void) => painted(Math.round(w * px), Math.round(l * px), (x) => draw(x, (a, b) => [(a + w / 2) * px, (b + l / 2) * px], px))
const lay = (map: THREE.Texture, w: number, l: number, y = 0.012) => <mesh rotation={flat} position={[0, y, 0]} receiveShadow><planeGeometry args={[w, l]} /><meshStandardMaterial map={map} roughness={0.7} /></mesh>
const line = (x: CanvasRenderingContext2D, ...p: [number, number][]) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke() }
const net = (w: number, h: number, c = 'rgba(245,250,255,.8)') => painted(Math.round(w * 90), Math.round(h * 90), (x) => { const [W, H] = [x.canvas.width, x.canvas.height]; x.strokeStyle = c; x.lineWidth = 1.4; for (let i = 0; i <= W; i += 7) line(x, [i, 0], [i, H]); for (let i = 0; i <= H; i += 7) line(x, [0, i], [W, i]); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, 6) })
const Net = ({ map, w, h, at, turn = 0 }: { map: THREE.Texture; w: number; h: number; at: [number, number, number]; turn?: number }) => <mesh position={at} rotation={[0, turn, 0]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={map} transparent side={THREE.DoubleSide} depthWrite={false} /></mesh>

export function BadCourt() {
  const [w, l] = [BAD.w * 2 + 1.6, BAD.l * 2 + 1.8]
  const m = useMemo(() => ({
    floor: floor(w, l, 64, (x, at, k) => {
      x.fillStyle = '#2b6f8f'; x.fillRect(0, 0, 9999, 9999); x.fillStyle = '#2f9a72'; x.fillRect(...at(-BAD.w, -BAD.l), BAD.w * 2 * k, BAD.l * 2 * k)
      x.strokeStyle = '#f6fbff'; x.lineWidth = 4; x.strokeRect(...at(-BAD.w, -BAD.l), BAD.w * 2 * k, BAD.l * 2 * k); x.strokeRect(...at(-BAD.w + 0.32, -BAD.l), (BAD.w * 2 - 0.64) * k, BAD.l * 2 * k)
      for (const s of [-1, 1]) { line(x, at(-BAD.w, s * 1.4), at(BAD.w, s * 1.4)); line(x, at(-BAD.w, s * (BAD.l - 0.5)), at(BAD.w, s * (BAD.l - 0.5))); line(x, at(0, s * 1.4), at(0, s * BAD.l)) }
    }), net: net(BAD.w * 2, 0.62),
  }), [w, l])
  return (
    <>
      {lay(m.floor, w, l)}
      <Solid build={() => pair((s) => [put(prism(0.035, 0.045, BAD.net + 0.06, 8), '#e8ecf2', [s * (BAD.w + 0.04), BAD.net / 2, 0]), put(prism(0.16, 0.22, 0.1, 8), '#3a4656', [s * (BAD.w + 0.04), 0.05, 0])])} />
      <Net map={m.net} w={BAD.w * 2} h={0.62} at={[0, BAD.net - 0.31, 0]} />
    </>
  )
}
export function PongTable() {
  const m = useMemo(() => ({
    top: floor(PONG.w * 2, PONG.l * 2, 220, (x, at, k) => { x.fillStyle = '#1f5fa8'; x.fillRect(0, 0, 9999, 9999); x.strokeStyle = '#f6fbff'; x.lineWidth = 9; x.strokeRect(...at(-PONG.w, -PONG.l), PONG.w * 2 * k, PONG.l * 2 * k); x.lineWidth = 3; line(x, at(0, -PONG.l), at(0, PONG.l)) }),
    floor: floor(4.4, 6.4, 50, (x) => { x.fillStyle = '#a8403a'; x.fillRect(0, 0, 9999, 9999); x.strokeStyle = 'rgba(255,240,230,.7)'; x.lineWidth = 3; x.strokeRect(5, 5, x.canvas.width - 10, x.canvas.height - 10) }), net: net(PONG.w * 2 + 0.24, PONG.net),
  }), [])
  return (
    <>
      {lay(m.floor, 4.4, 6.4)}
      <Solid rough={0.5} build={() => [put(block(PONG.w * 2, 0.05, PONG.l * 2, 0.012), '#184a86', [0, PONG.h - 0.027, 0]), ...pair((s) => pair((q) => [bone('#2a3442', [s * 0.6, PONG.h - 0.05, q * 1.05], [s * 0.62, 0, q * 1.1], 0.045, 0.04)])), ...pair((q) => [bone('#2a3442', [-0.6, 0.3, q * 1.08], [0.6, 0.3, q * 1.08], 0.025, 0.025)]), ...pair((s) => [put(block(0.05, PONG.net + 0.08, 0.05, 0.01), '#2a3442', [s * (PONG.w + 0.12), PONG.h + PONG.net / 2 - 0.03, 0])])]} />
      <mesh rotation={flat} position={[0, PONG.h + 0.001, 0]} receiveShadow><planeGeometry args={[PONG.w * 2, PONG.l * 2]} /><meshStandardMaterial map={m.top} roughness={0.45} /></mesh>
      <Net map={m.net} w={PONG.w * 2 + 0.24} h={PONG.net} at={[0, PONG.h + PONG.net / 2, 0]} />
    </>
  )
}
export function HoopCourt() {
  const [w, l] = [HOOP.w * 2 + 0.6, HOOP.front - HOOP.back + 0.6]
  const mid = (HOOP.front + HOOP.back) / 2
  const m = useMemo(() => ({
    floor: floor(w, l, 60, (x, _, k) => {
      const at = (a: number, b: number): [number, number] => [(a + w / 2) * k, (b - mid + l / 2) * k]
      for (let i = 0; i < 30; i++) for (let j = 0; j < 10; j++) { x.fillStyle = ['#d8a05a', '#cf954f', '#e0aa66', '#d39a55'][(i * 7 + j * 3) % 4]; x.fillRect((i * w * k) / 30, ((j + (i % 2) * 0.5 - 0.5) * l * k) / 9, (w * k) / 30 - 1, (l * k) / 9 - 1) }
      x.fillStyle = 'rgba(190,60,40,.82)'; x.fillRect(...at(-1.35, HOOP.back), 2.7 * k, 3.7 * k)
      x.strokeStyle = '#fffaf0'; x.lineWidth = 5; x.strokeRect(...at(-HOOP.w, HOOP.back), HOOP.w * 2 * k, (HOOP.front - HOOP.back) * k); x.strokeRect(...at(-1.35, HOOP.back), 2.7 * k, 3.7 * k)
      x.beginPath(); x.arc(...at(0, HOOP.back + 3.7), 1.35 * k, 0, PI * 2); x.stroke()
      const a = Math.asin(Math.min(1, (HOOP.z - HOOP.back) / HOOP.arc)); x.beginPath(); x.arc(...at(HOOP.x, HOOP.z), HOOP.arc * k, -a, PI + a); x.stroke()
    }), net: net(0.5, 0.4),
  }), [w, l, mid])
  return (
    <>
      <group position={[0, 0, mid]}>{lay(m.floor, w, l)}</group>
      <Solid rough={0.5} build={(): G[] => [
        put(prism(0.35, 0.45, 0.2, 8), '#2a3442', [0, 0.1, HOOP.back - 0.75]), bone('#3a4a62', [0, 0, HOOP.back - 0.7], [0, 2.7, HOOP.back - 0.5], 0.1, 0.08), bone('#3a4a62', [0, 2.6, HOOP.back - 0.52], [0, 2.75, HOOP.z - 0.5], 0.07, 0.06),
        put(block(1.7, 1.05, 0.06, 0.015), '#f2f6fa', [0, 2.82, HOOP.z - 0.42]), ...pair((s) => [put(block(0.04, 0.42, 0.02, 0.005), '#e0402a', [s * 0.3, 2.68, HOOP.z - 0.38])]), ...[2.48, 2.88].map((y) => put(block(0.62, 0.04, 0.02, 0.005), '#e0402a', [0, y, HOOP.z - 0.38])),
        put(torus(0.27, 0.025), '#ff5a2a', [0, HOOP.y, HOOP.z], 1, flat), put(block(0.1, 0.05, 0.18, 0.01), '#ff5a2a', [0, HOOP.y, HOOP.z - 0.33]),
      ]} />
      <mesh position={[0, HOOP.y - 0.2, HOOP.z]}><cylinderGeometry args={[0.26, 0.17, 0.4, 10, 1, true]} /><meshBasicMaterial map={m.net} transparent side={THREE.DoubleSide} depthWrite={false} /></mesh>
    </>
  )
}
export function Pitch() {
  const [w, l] = [PITCH.w * 2 + 0.6, PITCH.l * 2 + 0.6]
  const m = useMemo(() => ({
    floor: floor(w, l, 56, (x, at, k) => {
      for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#4a9a44' : '#56aa4c'; x.fillRect(0, (i * l * k) / 12, 9999, (l * k) / 12 + 1) }
      x.strokeStyle = '#f8fff4'; x.lineWidth = 5; x.strokeRect(...at(-PITCH.w, -PITCH.l), PITCH.w * 2 * k, PITCH.l * 2 * k); line(x, at(-PITCH.w, 0), at(PITCH.w, 0)); x.beginPath(); x.arc(...at(0, 0), 1.3 * k, 0, 7); x.stroke()
      for (const s of [-1, 1]) x.strokeRect(...at(-2.3, s > 0 ? PITCH.l - 1.9 : -PITCH.l), 4.6 * k, 1.9 * k)
    }), net: net(PITCH.goal * 2, PITCH.high), side: net(0.7, PITCH.high),
  }), [w, l])
  return (
    <>
      {lay(m.floor, w, l)}
      <Solid rough={0.5} build={(): G[] => pair((s) => [
        ...pair((q) => [put(prism(0.05, 0.05, PITCH.high + 0.05, 8), '#ffffff', [q * (PITCH.goal + 0.05), PITCH.high / 2, s * PITCH.l]), bone('#c8d0d8', [q * (PITCH.goal + 0.05), PITCH.high, s * PITCH.l], [q * (PITCH.goal + 0.05), 0, s * (PITCH.l + 0.75)], 0.03, 0.03)]),
        bone('#ffffff', [-PITCH.goal - 0.05, PITCH.high + 0.05, s * PITCH.l], [PITCH.goal + 0.05, PITCH.high + 0.05, s * PITCH.l], 0.05, 0.05),
        // boards along both sides, in four colours
        ...Array.from({ length: 6 }, (_, i) => put(block(0.07, 0.34, 2.1, 0.02), ['#e8503a', '#f4f6f8', '#3a7ad0', '#ffc93a'][(i + (s > 0 ? 1 : 0)) % 4], [s * (PITCH.w + 0.2), 0.17, -5.4 + i * 2.16])),
      ])} />
      {[-1, 1].map((s) => <group key={s}><mesh position={[0, PITCH.high / 2, s * (PITCH.l + 0.38)]} rotation={[s * -0.58, 0, 0]}><planeGeometry args={[PITCH.goal * 2, PITCH.high * 1.2]} /><meshBasicMaterial map={m.net} transparent side={THREE.DoubleSide} depthWrite={false} /></mesh></group>)}
    </>
  )
}
