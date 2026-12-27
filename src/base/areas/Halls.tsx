import { useFrame } from '@react-three/fiber'
import { type ReactNode, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import type { Game } from '../game'
import { BEDS, BENCHES, GYM, type HallId, ROOM, SHOPS, STAFF, WINDOWS } from '../halls'
import { BadCourt, HoopCourt, PongTable } from '../play/courts'
import { ball, block, bone, cone, pair, plate, prism, star } from '../shape'
import { Chatter, hop, type Move, One, shake } from './cast'
import { tiles, words } from './Dorm'
import { b, person, spikes } from './person'
import { kid, sat, stripes } from './pupils'
import { box, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

/** Six more doors on the campus, and what is behind them. One shell; everything else is furniture. */
const PI = Math.PI
const steel = '#c8ccd4'
/* ---------------- the shell ---------------- */
type Look = { up: string; low: string; line: string; floor: 'tile' | 'wood' | 'rubber'; view: string }
const LOOKS: Record<HallId, Look> = {
  gym: { up: '#e8ecf0', low: '#2f6a9a', line: '#f0a02a', floor: 'rubber', view: '#9ac4b0' }, club: { up: '#f4ead8', low: '#a8543a', line: '#5a2a24', floor: 'wood', view: '#c8a8c0' }, bench: { up: '#eef2f0', low: '#a8c8c0', line: '#3a8a7a', floor: 'tile', view: '#9ac4b0' },
  mall: { up: '#f6efe0', low: '#e0d0b4', line: '#d8642a', floor: 'tile', view: '#a8c8d8' }, desk: { up: '#efeade', low: '#8a6a4a', line: '#5a4430', floor: 'tile', view: '#9ab4a0' }, clinic: { up: '#f8fbfa', low: '#a8dcd0', line: '#4ab0a0', floor: 'tile', view: '#a8d0c0' },
}
/** eight metres of wall: a dado, a line, two windows with the hills in them */
const wall = (q: Look, view: boolean) => painted(1024, 512, (x) => {
  x.fillStyle = q.up; x.fillRect(0, 0, 1024, 512); x.fillStyle = q.low; x.fillRect(0, 340, 1024, 172); x.fillStyle = q.line; x.fillRect(0, 332, 1024, 10); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, 498, 1024, 14)
  if (view) for (const p of [90, 602]) {
    x.save(); x.beginPath(); x.rect(p, 70, 332, 220); x.clip(); const g = x.createLinearGradient(0, 70, 0, 290); g.addColorStop(0, '#8ac8f0'); g.addColorStop(1, '#f2f8f8'); x.fillStyle = g; x.fillRect(p, 70, 332, 220)
    x.fillStyle = q.view; x.beginPath(); x.moveTo(p, 290); for (let k = 0; k <= 332; k += 8) x.lineTo(p + k, 224 - Math.sin((k + p) * 0.016) * 26); x.lineTo(p + 332, 290); x.fill(); x.restore()
    x.strokeStyle = '#fbfaf4'; x.lineWidth = 12; x.strokeRect(p, 70, 332, 220); x.lineWidth = 7; for (const k of [111, 221]) { x.beginPath(); x.moveTo(p + k, 70); x.lineTo(p + k, 290); x.stroke() }
  }
})
const planks = () => painted(512, 512, (x) => { x.fillStyle = '#8a6038'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.fillStyle = ['#b98a5a', '#b08050', '#c49666', '#a87848'][(i * 5 + j * 3) % 4]; x.fillRect(i * 64 + 1, j * 200 - ((i * 67) % 200), 62, 198) } })
const rubber = () => painted(256, 256, (x) => { x.fillStyle = '#5a7a72'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,20,20,.07)'; x.fillRect((i * 97) % 256, (i * 61) % 256, 4, 3) } })
function Shell({ id, plain }: { id: HallId; /** no windows at the back */ plain?: boolean }) {
  const [hx, hz, h] = ROOM[id]
  const m = useMemo(() => {
    const q = LOOKS[id]
    const floor = q.floor === 'wood' ? planks() : q.floor === 'rubber' ? rubber() : tiles()
    floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(hx / 2, hz / 2)
    const lay = (view: boolean, w: number) => { const t = wall(q, view); t.wrapS = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 8)), 1); return t }
    return { floor, back: lay(!plain, hx * 2), front: lay(true, hx * 2), side: lay(true, hz * 2) }
  }, [id, plain, hx, hz])
  return (
    <>
      <color attach="background" args={['#16181c']} />
      <mesh rotation={flat} receiveShadow><planeGeometry args={[hx * 2, hz * 2]} /><meshStandardMaterial map={m.floor} roughness={0.55} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, h, 0]}><planeGeometry args={[hx * 2, hz * 2]} /><meshStandardMaterial color="#eeeae0" /></mesh>
      <mesh position={[0, h / 2, -hz]} receiveShadow><planeGeometry args={[hx * 2, h]} /><meshStandardMaterial map={m.back} roughness={0.75} /></mesh>
      <mesh position={[0, h / 2, hz]} rotation={[0, PI, 0]}><planeGeometry args={[hx * 2, h]} /><meshStandardMaterial map={m.front} roughness={0.8} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[s * hx, h / 2, 0]} rotation={[0, (-s * PI) / 2, 0]} receiveShadow><planeGeometry args={[hz * 2, h]} /><meshStandardMaterial map={m.side} roughness={0.8} /></mesh>)}
      <Above h={h}><Lit color={[1.6, 1.58, 1.46]} build={() => { const n = Math.round(hx / 3.4); return Array.from({ length: n * 2 }, (_, i) => put(box, '#fff', [((i % n) + 0.5 - n / 2) * ((hx * 2) / n), h - 0.05, i < n ? -hz * 0.45 : hz * 0.4], [2, 0.05, 0.18])) }} /></Above>
      <Gate at={[0, 0, hz - 0.7]} color="#ffb86a" size={0.6} />
    </>
  )
}
/** hung from the ceiling, and out of the way when you look down through it */
function Above({ h, children }: { h: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ camera }) => { if (g.current) g.current.visible = camera.position.y < h })
  return <group ref={g}>{children}</group>
}
/** something flat with writing on it */
function Board({ t, at, w, h, bg, fg, px, turn = 0, glow = 0 }: { t: string; at: V3; w: number; h: number; bg: string; fg: string; px: number; turn?: number; glow?: number }) {
  const map = useMemo(() => words(t, Math.round((w / h) * 128), 128, bg, fg, px), [t, w, h, bg, fg, px])
  return <mesh position={at} rotation={[0, turn, 0]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={map} emissive="#ffffff" emissiveMap={map} emissiveIntensity={glow} roughness={0.7} /></mesh>
}
/* ---------------- who is in ---------------- */
const nod: Move = (g, t, p) => { g.rotation.y = Math.sin(t * 0.6) * 0.18; g.position.y = Math.abs(Math.sin(p * 9)) * 0.12 * shake(p) }
const pump: Move = (g, t, p) => { g.position.y = -Math.abs(Math.sin(t * 1.5)) * 0.1 + Math.abs(Math.sin(p * 9)) * 0.1 * shake(p); g.rotation.x = Math.sin(t * 3) * 0.03 }
const pant: Move = (g, t) => { g.rotation.x = 0.3 + Math.sin(t * 5) * 0.04 }
const groove: Move = (g, t, p) => { const k = p < 4 ? 11 : 6; g.position.set(Math.sin(t * k * 0.5) * 0.22, Math.abs(Math.sin(t * k)) * 0.09, 0); g.rotation.set(0, Math.sin(t * k * 0.25) * 0.7, Math.sin(t * k * 0.5) * 0.13) }
const strum: Move = (g, t, p) => { g.rotation.z = Math.sin(t * 2.4) * 0.04; g.rotation.x = Math.sin(t * 4.8) * (p < 3 ? 0.09 : 0.03) }
const jolt: Move = (g, t, p) => { g.position.x = p < 1.2 ? Math.sin(p * 70) * 0.05 : 0; g.position.y = Math.abs(Math.sin(p * 10)) * 0.25 * shake(p, 1); g.rotation.y = Math.sin(t * 0.8) * 0.2 }
const lean: Move = (g, t) => { g.rotation.x = 0.12 + Math.sin(t * 1.1) * 0.03 }
const coat = (c = '#f6f8fa'): G[] => pair((s) => [put(block(0.17, 0.7, 0.03, 0.01), c, [s * 0.11, 0.86, 0.15], 1, [0.05, 0, s * 0.05])])
const specs = (c = '#22242a'): G[] => pair((s) => [put(torus(0.066, 0.012), c, [s * 0.086, 1.67, 0.21])])
const DOLLS: Record<string, [() => G[], Move]> = {
  coach: [() => kid('#33302c', { top: '#d8382e', legs: '#22283a', wide: 1.1, arms: [[[0.42, 1.18, 0.16], [0.24, 1.3, 0.4]], 'hips'], mouth: 'open', extra: [...stripes(), bone('#1c1c22', [-0.12, 1.42, 0.12], [0, 1.18, 0.19], 0.012, 0.012), put(prism(0.035, 0.035, 0.06, 8), '#f0c030', [0, 1.16, 0.2]), put(block(0.24, 0.32, 0.02), '#f4efe0', [0.24, 1.34, 0.46], 1, [-0.5, 0, 0])] }), nod],
  lifter: [() => person({ top: '#2a2d38', legs: '#3a4254', boots: '#e8e4da', wide: 1.34, arms: [[[0.62, 1.22, 0.06], [0.5, 1.5, 0.24]], [[0.62, 1.22, 0.06], [0.5, 1.5, 0.24]]], mouth: 'grim', brow: '#241c18', skin: '#dca878', extra: [...spikes('#241c18', 1.78, 0.15, [[0, 0.9, 0.08], [1.4, 0.8, 0.07], [-1.4, 0.8, 0.07], [0, 1.4, 0.09]], 0.09), ...pair((s) => [bone(steel, [s * 0.36, 1.52, 0.26], [s * 0.66, 1.52, 0.26], 0.025, 0.025), ...pair((q) => [put(prism(0.12, 0.12, 0.09, 10), '#33363e', [s * 0.51 + q * 0.15, 1.52, 0.26], 1, [0, 0, PI / 2])])])] }), pump],
  climb: [() => kid('#6a4a34', { top: '#f0b84a', legs: '#33406a', arms: [[[0.4, 1.06, 0.2], [0.18, 0.76, 0.24]], [[0.4, 1.06, 0.2], [0.18, 0.76, 0.24]]], mouth: 'open', extra: [...stripes(), b('#c8ecff', [0.17, 1.76, 0.16], [0.025, 0.04, 0.02])] }), pant],
  strum: [() => kid('#c8a04a', { top: '#3a2a4a', legs: '#2a3448', arms: [[[0.42, 1.12, 0.2], [0.5, 1.24, 0.38]], [[0.42, 1.08, 0.12], [0.06, 1.02, 0.36]]], mouth: 'open', extra: [put(block(0.4, 0.3, 0.09, 0.05), '#d8742a', [-0.06, 1, 0.27], 1, [0, 0, 0.3]), put(prism(0.075, 0.075, 0.02, 12), '#2a1a12', [-0.02, 1.02, 0.32], 1, [PI / 2, 0, 0]), bone('#6a4326', [0.08, 1.05, 0.3], [0.62, 1.3, 0.38], 0.028, 0.022), put(block(0.12, 0.07, 0.03), '#2a1a12', [0.68, 1.33, 0.39], 1, [0, 0, 0.4])] }), strum],
  conjure: [() => kid('#1c1714', { top: '#22202c', legs: '#22202c', boots: '#17171c', cape: '#7a2a9a', arms: [[[0.46, 1.22, 0.16], [0.42, 1.46, 0.36]], 'hold'], mouth: 'smile', extra: [put(prism(0.17, 0.16, 0.3, 14), '#17171c', [0, 2.02, 0]), put(prism(0.28, 0.28, 0.03, 16), '#17171c', [0, 1.88, 0]), put(prism(0.173, 0.173, 0.06, 14), '#d8302a', [0, 1.92, 0]), bone('#17171c', [0.42, 1.46, 0.36], [0.5, 1.76, 0.5], 0.014, 0.012), b('#fff', [0.5, 1.77, 0.505], 0.02), ...[-1, 0, 1].map((i) => put(block(0.1, 0.15, 0.006), '#fffaf0', [-0.31 + i * 0.06, 1.14 + Math.abs(i) * -0.01, 0.4], 1, [0, 0, -i * 0.3]))] }), nod],
  dancer: [() => kid('#e85a8a', { top: '#f4f4f0', legs: '#4a4a5a', arms: ['up', 'hips'], mouth: 'smile', extra: [put(torus(0.235, 0.024, PI), '#23262e', [0, 1.68, 0]), ...pair((s) => [put(prism(0.08, 0.08, 0.07, 10), '#4ad0c0', [s * 0.235, 1.65, 0], 1, [0, 0, PI / 2])])] }), groove],
  elder2: [() => sat(kid('#c8ccd0', { top: '#6a7a5a', arms: [[[0.42, 1.14, 0.18], [0.2, 1.32, 0.34]], 'hold'], mouth: 'line', extra: [...specs('#8a6a3a'), put(ball, '#f4e8c8', [0.18, 1.36, 0.4], [0.05, 0.02, 0.05])] })), lean],
  boom: [() => person({ top: '#f6f8fa', legs: '#3a4254', boots: '#22222a', arms: ['up', 'hold'], mouth: 'open', brow: '#3a2a20', extra: [...coat(), ...spikes('#3a2a20', 1.76, 0.17, [[0, 0.9, 0.2], [0.8, 0.7, 0.2], [-0.8, 0.7, 0.2], [1.6, 0.6, 0.22], [-1.6, 0.6, 0.22], [2.6, 0.7, 0.2], [-2.6, 0.7, 0.2], [0.4, 1.3, 0.22], [-0.4, 1.3, 0.22]], 0.07), ...pair((s) => [put(prism(0.075, 0.075, 0.05, 10), '#7ad0b0', [s * 0.086, 1.67, 0.21], 1, [PI / 2, 0, 0])]), b('#4a4440', [0.1, 1.55, 0.18], [0.06, 0.03, 0.02]), put(cone, '#c8f0f4', [-0.3, 1.18, 0.4], [0.09, 0.2, 0.09]), put(prism(0.08, 0.09, 0.05, 10), '#8a3ac0', [-0.3, 1.1, 0.4])] }), jolt],
  volts: [() => person({ top: '#3a6ac8', legs: '#3a4254', boots: '#e8e4da', arms: [[[0.46, 1.2, 0.22], [0.42, 1.36, 0.6]], 'down'], mouth: 'smile', brow: '#e8c04a', extra: [...spikes('#e8c04a', 1.76, 0.17, Array.from({ length: 11 }, (_, i): [number, number, number] => [i * 0.571, 0.55 + (i % 3) * 0.4, 0.3]), 0.035), ...specs()] }), jolt],
  sprout: [() => sat(kid('#4a3a2a', { top: '#7ab05a', arms: [[[0.4, 1.06, 0.24], [0.24, 0.96, 0.52]], [[0.4, 1.06, 0.24], [0.24, 0.96, 0.52]]], mouth: 'smile', extra: [put(prism(0.12, 0.3, 0.12, 12), '#e0c070', [0, 1.9, 0]), put(prism(0.38, 0.38, 0.025, 14), '#e0c070', [0, 1.84, 0])] })), lean],
  teacup: [() => kid('#7a4a34', { top: '#f0a0a8', arms: ['hold', [[0.44, 1.2, 0.12], [0.44, 1.5, 0.3]]], mouth: 'smile', extra: [put(block(0.4, 0.5, 0.03), '#6a3a2a', [0, 1.02, 0.17]), put(prism(0.24, 0.215, 0.12, 12), '#6a3a2a', [0, 1.87, 0]), put(prism(0.07, 0.055, 0.2, 10), '#d8a878', [-0.44, 1.58, 0.32]), bone('#e8283a', [-0.44, 1.6, 0.32], [-0.42, 1.8, 0.34], 0.012, 0.012)] }), pump],
  barber: [() => person({ top: '#17171c', legs: '#22222a', boots: '#e8e4da', arms: [[[0.44, 1.2, 0.14], [0.36, 1.44, 0.36]], 'hips'], mouth: 'smile', brow: '#d8a02a', extra: [put(block(0.38, 0.2, 0.34, 0.1), '#e8b83a', [0.03, 1.92, 0.05], 1, [0.25, 0, 0.2]), ...pair((s) => [b('#6a4a2a', [s * 0.19, 1.72, -0.02], [0.03, 0.12, 0.13]), put(torus(0.05, 0.012), steel, [0.36 + s * 0.05, 1.4, 0.4]), bone(steel, [0.36 + s * 0.02, 1.46, 0.4], [0.36 - s * 0.04, 1.68, 0.44], 0.012, 0.006)])] }), groove],
  parcel: [() => kid('#3a2a24', { top: '#5a8ac0', arms: ['hold', 'hold'], mouth: 'none', extra: [0, 1, 2, 3].map((i) => put(block(0.52 - i * 0.05, 0.2, 0.36, 0.01), i % 2 ? '#c8985a' : '#b8854a', [(i % 2) * 0.05, 1.06 + i * 0.2, 0.42], 1, [0, i * 0.3, 0])) }), nod],
  mover: [() => kid('#2a2420', { top: '#22202c', legs: '#22202c', arms: ['up', 'hold'], mouth: 'open', extra: [put(prism(0.2, 0.22, 0.09, 12), '#17171c', [0, 1.89, 0]), put(block(0.52, 0.03, 0.52, 0.005), '#17171c', [0, 1.95, 0], 1, [0, PI / 4, 0]), bone('#f0c030', [0, 1.96, 0], [0.3, 1.8, 0.1], 0.012, 0.012), put(block(0.6, 0.4, 0.02), '#c8985a', [0.42, 2.1, 0.08])] }), hop],
  stamp1: [() => kid('#4a3a34', { top: '#6a7a9a', arms: ['hold', 'cross'], mouth: 'line', extra: specs('#8a3a3a') }), lean], stamp2: [() => kid('#8a8c90', { top: '#7a6a8a', arms: ['cross', 'cross'], mouth: 'line', wide: 1.1, belly: 0.4 }), lean], stamp3: [() => kid('#2a2420', { top: '#8a7a5a', arms: [[[0.42, 1.18, 0.2], [0.24, 1.4, 0.4]], 'hold'], mouth: 'grim', extra: [put(prism(0.05, 0.08, 0.14, 10), '#c8302a', [0.24, 1.42, 0.44])] }), lean],
  folder: [() => kid('#5a3a28', { top: '#c86a4a', arms: ['hold', 'hold'], mouth: 'grim', extra: Array.from({ length: 7 }, (_, i) => put(block(0.4, 0.045, 0.3, 0.005), ['#f4efe0', '#e8c25a', '#8ac0d8'][i % 3], [0, 1.08 + i * 0.05, 0.4], 1, [0, Math.sin(i * 2) * 0.2, 0])) }), nod],
  nurse: [() => kid('#2a2624', { top: '#f6f8fa', legs: '#c8dcd8', arms: ['hold', [[0.42, 1.16, 0.16], [0.28, 1.3, 0.4]]], mouth: 'smile', extra: [...coat(), ...specs(), put(torus(0.13, 0.014, PI), '#3a4a5a', [0, 1.38, 0.12], 1, [0.2, 0, PI]), put(prism(0.04, 0.04, 0.02, 10), steel, [0.02, 1.2, 0.2], 1, [PI / 2, 0, 0]), put(prism(0.06, 0.05, 0.14, 10), '#e85a6a', [-0.28, 1.36, 0.42])] }), nod],
  faker: [() => sat(kid('#5a4434', { top: '#a8c8e0', arms: [[[0.4, 1.14, 0.2], [0.08, 1.46, 0.28]], 'hold'], mouth: 'smile', extra: [bone('#f4f8fa', [0.02, 1.58, 0.2], [0.2, 1.62, 0.34], 0.012, 0.012), put(block(0.3, 0.08, 0.02, 0.01), '#f8fbfc', [0, 1.78, 0.2])] })), lean],
}
function Cast({ id, game }: { id: HallId; game: Game }) {
  return <>{STAFF[id].map((f) => <One key={f.id} who={f} game={game} move={DOLLS[f.id][1]}><Solid rough={0.8} build={DOLLS[f.id][0]} /></One>)}<Chatter game={game} cast={STAFF[id]} /></>
}
/* ---------------- furniture ---------------- */
const stool = (x: number, z: number, c: string): G[] => [put(prism(0.2, 0.2, 0.06, 12), c, [x, 0.46, z]), ...[0, 1, 2].map((k) => bone('#8a929c', [x, 0.44, z], [x + Math.sin(k * 2.1) * 0.2, 0, z + Math.cos(k * 2.1) * 0.2], 0.02, 0.02))]
const plant = (x: number, z: number, s = 1): G[] => [put(prism(0.24 * s, 0.17 * s, 0.36 * s, 10), '#c8643a', [x, 0.18 * s, z]), ...Array.from({ length: 9 }, (_, i) => bone(i % 2 ? '#4a9a4a' : '#3a8042', [x, 0.34 * s, z], [x + Math.sin(i * 0.7) * 0.34 * s, (0.8 + (i % 3) * 0.16) * s, z + Math.cos(i * 0.7) * 0.34 * s], 0.03 * s, 0.05 * s))]
const machine = (x: number, z: number, c: string): G[] => [put(block(1, 1.9, 0.9, 0.05), c, [x, 0.95, z]), put(block(0.66, 1.1, 0.04), '#1c2430', [x - 0.12, 1.2, z + 0.45]), ...Array.from({ length: 12 }, (_, i) => put(prism(0.055, 0.055, 0.2, 8), ['#e8432a', '#4ac0e8', '#f0d04a', '#6ab85a'][(i * 5) % 4], [x - 0.34 + (i % 4) * 0.15, 0.9 + Math.floor(i / 4) * 0.33, z + 0.48])), put(block(0.6, 0.16, 0.05), '#12161e', [x - 0.12, 0.38, z + 0.45]), put(block(0.13, 0.3, 0.04), '#e8ecf0', [x + 0.36, 1.2, z + 0.46])]
const board = (x: number, z: number): G[] => [put(block(1, 0.12, 1, 0.03), '#a8a298', [x, 0.72, z]), put(prism(0.2, 0.3, 0.68, 8), '#8f8a7e', [x, 0.34, z]), put(block(0.8, 0.02, 0.8), '#e0b878', [x, 0.79, z]), ...Array.from({ length: 12 }, (_, i) => put(prism(0.045, 0.045, 0.03, 10), i % 2 ? '#c8322a' : '#22262e', [x - 0.3 + ((i * 7) % 5) * 0.15, 0.81, z - 0.3 + ((i * 3) % 5) * 0.15])), ...stool(x, z + 1.05, '#8f8a7e'), ...stool(x - 1.05, z, '#8f8a7e')]

function Gym({ game, zh }: { game: Game; zh: boolean }) {
  return (
    <>
      <Shell id="gym" />
      <group position={[...GYM.hoops]}><HoopCourt /></group><group position={[...GYM.badminton]}><BadCourt /></group><group position={[...GYM.pong]}><PongTable /></group><group position={[11.6, 0, GYM.pong[2] - 1.6]} rotation={[0, 0.02, 0]} scale={0.98}><PongTable /></group>
      <Above h={5.1}><Solid rough={0.6} casts={false} build={() => [-5, 0, 5].flatMap((z) => [bone('#d8402e', [-14, 5.1, z], [14, 5.1, z], 0.06, 0.06), ...Array.from({ length: 14 }, (_, i) => bone('#d8402e', [-14 + i * 2, 5.1, z], [-13 + i * 2, 5.55, z], 0.03, 0.03))])} /></Above>
      <Solid rough={0.6} build={() => [
        // the climbing wall
        put(block(3.4, 4.6, 0.3, 0.04), '#8a97a8', [4.7, 2.3, -7.8]), ...Array.from({ length: 34 }, (_, i) => put(ball, ['#e8432a', '#f0c84a', '#4ac0a0', '#5a8ae0', '#e87ab0'][i % 5], [3.3 + ((i * 37) % 29) * 0.1, 0.4 + ((i * 23) % 41) * 0.1, -7.62], [0.1, 0.07, 0.07], [0, 0, i])),
        // weights: a rack, a bench, a bar with nothing on it
        put(block(1.3, 0.9, 0.6, 0.04), '#33363e', [10.2, 0.45, 3.4]), bone(steel, [9.2, 1.05, 3.5], [11.2, 1.05, 3.5], 0.025, 0.025), ...pair((s) => [put(prism(0.24, 0.24, 0.07, 14), '#22262e', [10.2 + s * 0.86, 1.05, 3.5], 1, [0, 0, PI / 2])]),
        ...Array.from({ length: 6 }, (_, i) => [put(prism(0.1 + (i % 3) * 0.02, 0.1 + (i % 3) * 0.02, 0.32, 8), '#33363e', [9.8 + (i % 3) * 0.4, 0.95, 3.2], 1, [PI / 2, 0, 0])]).flat(),
        // wall bars, a jacket
        ...[2.2, 4, 5.8].map((z) => put(block(0.1, 3, 0.12), '#c89a5a', [13.6, 1.5, z])), ...Array.from({ length: 12 }, (_, i) => bone('#d8aa6a', [13.6, 0.3 + i * 0.23, 2.2], [13.6, 0.3 + i * 0.23, 5.8], 0.028, 0.028)), put(block(0.1, 0.7, 0.5, 0.04), '#2f5fa8', [13.46, 2.4, 3.1], 1, [0, 0, 0.08]), put(block(1.4, 0.2, 3.4, 0.05), '#2f6a9a', [12.8, 0.1, 4]),
        // the scales
        put(block(0.5, 0.1, 0.5, 0.02), '#22262e', [6.6, 0.05, 1.9]), bone(steel, [6.6, 0.1, 1.65], [6.6, 1.2, 1.62], 0.035, 0.035), put(block(0.4, 0.28, 0.1), '#e8ecf0', [6.6, 1.28, 1.62], 1, [-0.3, 0, 0]),
        // a bin of balls, benches
        ...pair((s) => [put(box, '#8a929c', [-2.9 + s * 0.4, 0.4, 5.4], [0.04, 0.8, 0.8])]), ...pair((s) => [put(box, '#8a929c', [-2.9, 0.4, 5.4 + s * 0.4], [0.8, 0.8, 0.04])]), ...Array.from({ length: 9 }, (_, i) => put(ball, i % 3 ? '#e8782a' : '#f4f4f0', [-3.1 + (i % 3) * 0.2, 0.75 + Math.floor(i / 6) * 0.14, 5.2 + (Math.floor(i / 3) % 2) * 0.3], 0.14)),
        ...[-9.6, -6].map((x) => put(block(2.8, 0.08, 0.4, 0.02), '#c89a5a', [x, 0.44, 6.9])), ...[-10.8, -8.4, -7.2, -4.8].map((x) => put(box, '#5a6474', [x, 0.2, 6.9], [0.08, 0.4, 0.36])),
      ]} />
      <Board t={zh ? '重在参与' : 'TAKING PART'} at={[-8.6, 4.3, -7.97]} w={4.4} h={0.9} bg="#c8322c" fg="#fff0c8" px={zh ? 92 : 70} />
      <Board t={zh ? '测完八百米再走' : 'EIGHT HUNDRED METRES FIRST'} at={[0.4, 4.5, -7.97]} w={4.4} h={0.6} bg="#2f6a9a" fg="#ffffff" px={zh ? 74 : 50} />
      <Cast id="gym" game={game} />
    </>
  )
}
function Club({ game, zh }: { game: Game; zh: boolean }) {
  const posters = useMemo(() => painted(1024, 512, (x) => { x.fillStyle = '#8a5a3a'; x.fillRect(0, 0, 1024, 512); const t = zh ? ['寻人', '合租', '电影社\n缺演员', '失物招领', '夜跑', '二手吉他', '通知', '猫丢了', '猫找到了', '招新'] : ['WANTED', 'ROOM', 'ACTORS\nNEEDED', 'LOST', 'NIGHT RUN', 'GUITAR', 'NOTICE', 'CAT LOST', 'CAT FOUND', 'JOIN US']; t.forEach((s, i) => { const [a, c] = [110 + (i % 5) * 200, 130 + Math.floor(i / 5) * 250]; x.save(); x.translate(a, c); x.rotate(Math.sin(i * 3) * 0.12); x.fillStyle = ['#fffdf4', '#ffe06a', '#ff9ab0', '#a8e08a', '#8ad0ff'][(i * 3) % 5]; x.fillRect(-84, -108, 168, 216); x.fillStyle = '#2a2624'; x.font = `700 ${zh ? 42 : 26}px system-ui, sans-serif`; x.textAlign = 'center'; s.split('\n').forEach((q, k) => x.fillText(q, 0, -40 + k * 46)); for (let k = 0; k < 4; k++) x.fillRect(-60, 44 + k * 15, 120 - ((k * 37) % 50), 5); x.fillStyle = '#d8302a'; x.beginPath(); x.arc(0, -96, 8, 0, 7); x.fill(); x.restore() }) }), [zh])
  return (
    <>
      <Shell id="club" plain />
      <Solid rough={0.65} build={() => [
        // the stage: curtains, speakers, a drum kit, a piano somebody painted
        put(block(9.4, 0.5, 2.7, 0.04), '#7a4a30', [0, 0.25, -5.6]), put(box, '#e8c25a', [0, 0.46, -4.24], [9.4, 0.06, 0.03]), ...pair((s) => Array.from({ length: 7 }, (_, i) => put(prism(0.16, 0.2, 3.6, 8), i % 2 ? '#a8242c' : '#8a1a24', [s * (3.3 + i * 0.23), 2.3, -6.7]))), put(block(9.6, 0.5, 0.3, 0.04), '#8a1a24', [0, 4, -6.6]),
        ...pair((s) => [put(block(0.8, 1.5, 0.6, 0.04), '#22242c', [s * 4.1, 1.25, -4.9]), ...[0.95, 1.55].map((y) => put(prism(0.24, 0.24, 0.04, 14), '#5a6070', [s * 4.1, y, -4.58], 1, [PI / 2, 0, 0]))]),
        put(prism(0.42, 0.42, 0.5, 18), '#d8382e', [0, 0.95, -5.7], 1, [PI / 2, 0, 0]), put(prism(0.38, 0.38, 0.52, 18), '#fbf6e8', [0, 0.95, -5.7], 1, [PI / 2, 0, 0]), ...pair((s) => [put(prism(0.2, 0.2, 0.22, 14), '#d8382e', [s * 0.26, 1.5, -5.7]), put(prism(0.26, 0.26, 0.34, 14), '#d8382e', [s * 0.72, 0.95, -5.5]), bone(steel, [s * 0.95, 0.5, -5.8], [s * 0.85, 1.8, -5.8], 0.015, 0.015), put(prism(0.32, 0.32, 0.02, 18), '#e8b83a', [s * 0.85, 1.82, -5.8], 1, [0.12, 0, s * 0.12])]),
        put(prism(0.12, 0.16, 0.03, 12), '#22242c', [1.2, 0.52, -4.7]), bone('#22242c', [1.2, 0.52, -4.7], [1.2, 1.75, -4.7], 0.014, 0.014), put(ball, '#33363e', [1.2, 1.8, -4.66], 0.06),
        // the club tables
        ...board(-8, -1), ...board(-8, 3), put(block(1.9, 0.08, 1.4, 0.03), '#c8985a', [8.4, 0.74, -1]), ...pair((s) => pair((q) => [bone('#8a6a4a', [8.4 + s * 0.8, 0.72, -1 + q * 0.55], [8.4 + s * 0.84, 0, -1 + q * 0.6], 0.04, 0.03)])), put(block(1.2, 0.03, 0.9), '#2f5a7a', [8.4, 0.8, -1]), ...Array.from({ length: 14 }, (_, i) => put(i % 3 ? prism(0.02, 0.05, 0.12, 6) : ball, ['#e8432a', '#f0c84a', '#4ac0a0', '#8a6ae0'][i % 4], [7.95 + ((i * 5) % 7) * 0.15, 0.87, -1.3 + ((i * 3) % 5) * 0.15], i % 3 ? 1 : 0.05)), ...stool(8.4, 0.05, '#e8a04a'),
        // the craft club: a bench nobody has ever seen the top of
        put(block(1.4, 0.1, 2.6, 0.03), '#a8794a', [9, 0.8, 3.2]), ...pair((s) => [put(box, '#7a5a3a', [9, 0.4, 3.2 + s * 1.1], [1.2, 0.8, 0.1])]), put(block(0.3, 0.24, 0.4), '#d8382e', [9.2, 0.97, 2.3]), bone('#8a6a4a', [8.7, 0.88, 3.1], [9.2, 0.88, 3.4], 0.02, 0.02), put(block(0.16, 0.1, 0.08), '#8a929c', [9.22, 0.9, 3.42]), ...Array.from({ length: 9 }, (_, i) => put(box, ['#ffd84a', '#ff9ab0', '#8ad0ff'][i % 3], [8.6 + ((i * 7) % 5) * 0.18, 0.86 + i * 0.002, 3.6 + ((i * 3) % 4) * 0.16], [0.16, 0.005, 0.12], [0, i, 0])),
        // beanbags, plants, a mirror to dance at
        ...[[3.4, 5.2, '#e8782a'], [4.6, 5.7, '#4aa8c8'], [2.2, 5.8, '#8ab84a']].map(([x, z, c]) => put(ball, c as string, [x as number, 0.24, z as number], [0.6, 0.36, 0.56])), ...plant(-10.2, 5.9, 1.3), ...plant(10.2, -5.9, 1.3), put(block(0.1, 2.2, 3.4), '#c89a5a', [10.9, 1.3, 1]),
      ]} />
      <mesh position={[-7.6, 2, -6.97]}><planeGeometry args={[5, 2.5]} /><meshStandardMaterial map={posters} roughness={0.9} /></mesh>
      <Board t={zh ? '下周再练 · 巡回演出第一站' : 'PRACTICE NEXT WEEK: THE TOUR'} at={[0, 3.35, -6.5]} w={4.6} h={0.6} bg="#2a1a3a" fg="#ffd86a" px={zh ? 62 : 44} glow={0.5} />
      <Board t={zh ? '桌游社' : 'BOARD GAMES'} at={[8.2, 2.7, -6.97]} w={2.2} h={0.6} bg="#2f5a7a" fg="#fff4e0" px={zh ? 80 : 46} />
      {/* four spots over the stage, each with its own idea of the tempo */}
      {[-3, -1, 1, 3].map((x, i) => <group key={x} position={[x, 4.2, -5.4]}><Spin f={(g, t) => { g.rotation.z = Math.sin(t * (0.7 + i * 0.13) + i) * 0.35 }}><mesh position={[0, -1.7, 0]}><coneGeometry args={[0.55, 3.2, 16, 1, true]} /><meshBasicMaterial color={(['#ff5a8a', '#ffd84a', '#5ad8ff', '#a87aff'] as const)[i]} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh></Spin></group>)}
      <Cast id="club" game={game} />
    </>
  )
}
const LIQUID = ['#8a3ac0', '#3ac08a', '#e8432a', '#3a8ae0', '#f0c030']
const flask = (x: number, y: number, z: number, i: number): G[] => [put(i % 2 ? cone : ball, '#d8f0f4', [x, y + 0.12, z], i % 2 ? [0.12, 0.26, 0.12] : 0.12), put(prism(0.035, 0.035, 0.16, 8), '#d8f0f4', [x, y + 0.26, z]), put(prism(0.09, 0.105, 0.08, 12), LIQUID[i % 5], [x, y + 0.07, z], 1.06)]
function Bench({ game, zh }: { game: Game; zh: boolean }) {
  const chart = useMemo(() => painted(1024, 576, (x) => {
    x.fillStyle = '#f4f8f6'; x.fillRect(0, 0, 1024, 576); const c = ['#f0a0a0', '#f0d090', '#a8d8a0', '#a0c8f0', '#d0b0f0']
    const cell = (i: number, j: number, k: number) => { x.fillStyle = c[k]; x.fillRect(32 + i * 54, 90 + j * 62, 50, 58); x.fillStyle = '#33404a'; x.font = '700 22px system-ui'; x.fillText('ABCDEFGHKLMNPRSTUVXYZ'[(i * 7 + j * 5) % 21] + 'aeioun'[(i + j * 3) % 6], 42 + i * 54, 128 + j * 62) }
    for (let j = 0; j < 6; j++) for (let i = 0; i < 18; i++) if (j > 3 || (j === 0 ? i === 0 || i === 17 : j < 3 ? i < 2 || i > 11 : true)) cell(i, j, i < 2 ? 0 : i < 12 ? 1 : i < 16 ? 2 : i === 16 ? 3 : 4)
    x.fillStyle = '#22303a'; x.font = '700 46px system-ui'; x.fillText(zh ? '元素周期表（不考）' : 'THE ELEMENTS (NOT IN THE EXAM)', 32, 60); x.fillStyle = '#3a3a5a'; x.fillRect(898, 476, 92, 78); x.fillStyle = '#ffe06a'; x.fillText(zh ? '困' : 'Zz', 920, 532)
  }), [zh])
  return (
    <>
      <Shell id="bench" plain />
      <Solid rough={0.5} build={() => [
        ...BENCHES.flatMap(([x, z], k) => [put(block(3.6, 0.1, 1.3, 0.02), '#2f3a40', [x, 0.9, z]), put(block(3.4, 0.84, 1.1, 0.02), '#e8ece8', [x, 0.43, z]), ...[-1.1, 0, 1.1].map((d) => put(box, '#a8c8c0', [x + d, 0.5, z + 0.56], [0.9, 0.6, 0.02])), ...stool(x - 0.9, z + 1.15, '#3a8a7a'), ...stool(x + 1.2, z + 1.15, '#3a8a7a'), ...(k < 2 ? Array.from({ length: 5 }, (_, i) => flask(x - 1.3 + i * 0.6, 0.95, z - 0.28 + (i % 2) * 0.3, i + k)).flat() : []), bone(steel, [x + 1.5, 0.95, z - 0.4], [x + 1.5, 1.3, z - 0.4], 0.025, 0.025), bone(steel, [x + 1.5, 1.3, z - 0.4], [x + 1.35, 1.26, z - 0.25], 0.025, 0.02)]),
        // the microscope, twice life size because it matters
        put(block(0.3, 0.06, 0.4), '#33363e', [5.6, 0.98, -1.2]), bone('#e8ecf0', [5.6, 1, -1.36], [5.6, 1.4, -1.3], 0.05, 0.05), bone('#33363e', [5.6, 1.18, -1.1], [5.6, 1.56, -1.2], 0.05, 0.06), put(block(0.2, 0.02, 0.2), '#8a929c', [5.6, 1.12, -1.1]),
        // shelves of glass along the back
        put(block(8.4, 0.9, 0.7, 0.03), '#d8dcd8', [0, 0.45, -6]), put(block(8.4, 0.05, 0.8), '#2f3a40', [0, 0.92, -6]), ...Array.from({ length: 11 }, (_, i) => flask(-3.9 + i * 0.78, 0.95, -6, i)).flat(),
        // the coil
        put(prism(0.5, 0.6, 0.3, 16), '#33363e', [7.6, 0.15, -5.3]), put(prism(0.16, 0.16, 1.5, 14), '#c8743a', [7.6, 1.05, -5.3]), ...Array.from({ length: 12 }, (_, i) => put(torus(0.175, 0.012), '#8a4a24', [7.6, 0.4 + i * 0.115, -5.3], 1, flat)), put(torus(0.38, 0.13), '#d8dce4', [7.6, 1.95, -5.3], 1, flat),
        // Mr Bones, in a hat
        put(prism(0.3, 0.34, 0.06, 12), '#33363e', [-8.6, 0.03, -4.6]), bone(steel, [-8.6, 0, -4.7], [-8.6, 1.5, -4.7], 0.02, 0.02), put(ball, '#f4efe0', [-8.6, 1.74, -4.6], [0.15, 0.18, 0.16]), ...pair((s) => [put(ball, '#22201e', [-8.6 + s * 0.06, 1.75, -4.46], [0.038, 0.045, 0.03])]), put(block(0.14, 0.03, 0.02), '#22201e', [-8.6, 1.63, -4.46]), bone('#f4efe0', [-8.6, 1.56, -4.62], [-8.6, 0.92, -4.62], 0.035, 0.035), ...[0, 1, 2, 3, 4].map((i) => put(torus(0.17 - Math.abs(i - 2) * 0.018, 0.016), '#f4efe0', [-8.6, 1.42 - i * 0.085, -4.58], [1, 0.8, 1], flat)), put(block(0.3, 0.12, 0.14, 0.05), '#f4efe0', [-8.6, 0.88, -4.6]), ...pair((s) => [bone('#f4efe0', [-8.6 + s * 0.2, 1.46, -4.6], [-8.6 + s * 0.3, 1.1, -4.6], 0.025, 0.02), bone('#f4efe0', [-8.6 + s * 0.3, 1.1, -4.6], [-8.6 + s * 0.34, 0.76, -4.5], 0.022, 0.018), bone('#f4efe0', [-8.6 + s * 0.1, 0.84, -4.6], [-8.6 + s * 0.12, 0.45, -4.58], 0.03, 0.025), bone('#f4efe0', [-8.6 + s * 0.12, 0.45, -4.58], [-8.6 + s * 0.12, 0.08, -4.6], 0.025, 0.02)]), put(prism(0.2, 0.2, 0.1, 12), '#d8382e', [-8.6, 1.92, -4.6], 1, [0, 0, 0.12]),
        // the cabbages
        put(block(3, 0.5, 1, 0.04), '#8a6a4a', [-7.8, 0.25, 3.4]), put(block(2.8, 0.06, 0.8), '#4a3424', [-7.8, 0.5, 3.4]), ...[-1.1, -0.4, 0.3, 1].flatMap((d, i) => Array.from({ length: 6 }, (_, k) => put(ball, k % 2 ? '#8ad05a' : '#5fae44', [-7.8 + d + Math.sin(k * 1.05) * 0.1, 0.62 + (k % 2) * 0.05, 3.4 + Math.cos(k * 1.05) * 0.1], [0.1, 0.12 + i * 0.012, 0.05], [0.4, k * 1.05, 0]))),
        // the telescope
        ...[0, 1, 2].map((k) => bone('#8a6a4a', [8.2, 1.15, 2.8], [8.2 + Math.sin(k * 2.1) * 0.5, 0, 2.8 + Math.cos(k * 2.1) * 0.5], 0.03, 0.025)), bone('#f4f6f8', [8.1, 1, 3.3], [8.3, 1.75, 2.1], 0.1, 0.15), bone('#22262e', [8.06, 0.92, 3.42], [8.1, 1, 3.3], 0.05, 0.06), ...plant(9.3, 5.4, 1.1), ...plant(-9.3, -1.5, 1.1),
      ]} />
      <mesh position={[0, 2.05, -6.36]}><planeGeometry args={[4.2, 2.1]} /><meshStandardMaterial map={chart} roughness={0.8} /></mesh>
      <Board t={zh ? '禁止饮食（包括试剂）' : 'NO EATING. THAT INCLUDES THE SAMPLES'} at={[-5.6, 2.3, -6.37]} w={3.4} h={0.6} bg="#c8322c" fg="#ffffff" px={zh ? 56 : 34} />
      {/* what the coil does when it is left alone */}
      {[0, 1, 2].map((i) => <group key={i} position={[7.6, 1.95, -5.3]}><Spin f={(g, t) => { const u = Math.floor(t * 9 + i * 3.7); g.visible = Math.sin(u * 12.9) > (game.poked.id === 'volts' ? -0.6 : 0.35); g.rotation.set(0, u * 2.4, 0) }}><Lit color={[1.4, 1.6, 3.4]} build={() => { const p: V3[] = [[0.4, 0, 0], [0.62, 0.16, 0.06], [0.74, 0.02, -0.05], [1, 0.2, 0.02]]; return p.slice(1).map((q, k) => bone('#fff', p[k], q, 0.012, 0.008)) }} /></Spin></group>)}
      {Array.from({ length: 6 }, (_, i) => <Spin key={i} f={(g, t) => { const u = (t * 0.5 + i / 6) % 1; g.position.set(-6.9 + (i % 3) * 1.2, 1.3 + u * 0.6, -1.3 + (i % 2) * 0.2); g.scale.setScalar(0.06 * Math.sin(u * PI) + 1e-3) }}><mesh><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={LIQUID[i % 5]} transparent opacity={0.7} /></mesh></Spin>)}
      <Cast id="bench" game={game} />
    </>
  )
}
const SHOP_LOOK = [['#e87a8a', '#fff4e8'], ['#3a6ac8', '#f4f8ff'], ['#e8a02a', '#3a2a1a'], ['#22242c', '#ffd84a'], ['#2f9a5a', '#f8fff4']]
function Mall({ game, zh }: { game: Game; zh: boolean }) {
  const names = zh ? ['三分糖奶茶', '终稿打印店', '快递驿站', '托尼造型', '校园超市'] : ['THIRTY PER CENT', 'FINAL DRAFT PRINT', 'PARCELS', 'TONY', 'THE SHOP']
  return (
    <>
      <Shell id="mall" plain />
      <Solid rough={0.6} build={() => [
        // five fronts, an awning each, a wall between two
        ...SHOPS.flatMap((x, i) => [put(block(4.9, 0.95, 0.7, 0.03), i % 2 ? '#e8e4da' : '#c89a6a', [x, 0.47, -3.6]), put(block(5, 0.07, 0.9, 0.02), '#f8f6f0', [x, 0.98, -3.6]), ...Array.from({ length: 10 }, (_, k) => put(box, k % 2 ? SHOP_LOOK[i][1] : SHOP_LOOK[i][0], [x - 2.25 + k * 0.5, 2.5, -3], [0.5, 0.05, 1], [0.32, 0, 0])), ...(i ? [put(block(0.2, 3.8, 1.6, 0.02), '#e0d8c8', [x - 2.65, 1.9, -3.9])] : [])]),
        // milk tea: cups, a shaker, tubs of everything
        ...Array.from({ length: 8 }, (_, i) => put(prism(0.08, 0.06, 0.2, 10), ['#d8a878', '#c8e0a8', '#e8a8b8'][i % 3], [SHOPS[0] - 2 + i * 0.2, 1.12, -3.4 - (i % 2) * 0.2])), ...[0, 1, 2, 3].map((i) => put(prism(0.16, 0.14, 0.2, 10), ['#3a2a24', '#f0e4b0', '#8ac85a', '#f0a030'][i], [SHOPS[0] + 0.9 + i * 0.36, 1.1, -3.6])),
        // print: two machines and a tower of paper
        ...pair((s) => [put(block(1.1, 0.7, 0.7, 0.04), '#d8dce0', [SHOPS[1] + s * 1.2, 1.36, -3.8]), put(block(0.8, 0.05, 0.5), '#33404a', [SHOPS[1] + s * 1.2, 1.73, -3.8]), put(block(0.7, 0.04, 0.4), '#ffffff', [SHOPS[1] + s * 1.2, 1.12, -3.3], 1, [0.2, 0, 0])]), ...Array.from({ length: 12 }, (_, i) => put(block(0.42, 0.04, 0.3, 0.004), '#fbfaf4', [SHOPS[1], 1.04 + i * 0.045, -3.6], 1, [0, Math.sin(i * 3) * 0.16, 0])),
        // parcels: shelves full, floor fuller
        ...[1.5, 2.1].map((y) => put(box, '#8a929c', [SHOPS[2], y, -4.2], [4.6, 0.05, 0.6])), ...Array.from({ length: 22 }, (_, i) => put(block(0.34 + (i % 3) * 0.08, 0.26 + (i % 2) * 0.12, 0.4, 0.01), ['#c8985a', '#b8854a', '#d8ac70', '#8ac0d8'][i % 4], [SHOPS[2] - 2.1 + (i % 11) * 0.42, (i < 11 ? 1.5 : 2.1) + 0.18, -4.2])), ...[[0, 0.3, 0], [0.7, 0.26, 0.1], [-0.5, 0.2, 0.35], [0.2, 0.75, 0.05], [0.55, 0.68, 0.1]].map(([x, y, z], i) => put(block(0.6 - i * 0.05, 0.5 - (i % 2) * 0.1, 0.5, 0.01), i % 2 ? '#c8985a' : '#b8854a', [SHOPS[2] - 1.4 + x, y, -2.7 + z], 1, [0, i * 0.4, 0])),
        // the barber’s: a chair, a mirror, a pole
        put(block(1.6, 1.2, 0.06), '#c8dce8', [SHOPS[3] - 1.3, 1.9, -4.5]), put(prism(0.12, 0.12, 0.9, 12), '#f4f6f8', [SHOPS[3] + 2.2, 2, -2.9]), ...Array.from({ length: 5 }, (_, i) => put(torus(0.125, 0.03), i % 2 ? '#d8302a' : '#2f5fc8', [SHOPS[3] + 2.2, 1.65 + i * 0.18, -2.9], 1, [PI / 2 + 0.35, 0, 0])), put(block(0.6, 0.12, 0.6, 0.04), '#a8242c', [SHOPS[3] - 1.5, 1.12, -3.7]),
        // the shop: shelves in colours
        ...[1.35, 1.85, 2.3].flatMap((y, k) => [put(box, '#d8dce0', [SHOPS[4], y, -4.3], [4.6, 0.04, 0.5]), ...Array.from({ length: 14 }, (_, i) => put(i % 2 ? prism(0.08, 0.08, 0.24, 8) : block(0.18, 0.26, 0.16), ['#e8432a', '#f0c84a', '#4ac0a0', '#5a8ae0', '#e87ab0', '#f4f6f8'][(i * 5 + k) % 6], [SHOPS[4] - 2.1 + i * 0.32, y + 0.15, -4.25]))]),
        ...machine(12.6, 1.6, '#d8382e'),
        // second-hand: a blanket of books and a lamp; a table to sit at; plants
        put(block(2, 0.05, 0.9, 0.01), '#6a4a7a', [-2.6, 0.03, 3.6]), ...Array.from({ length: 11 }, (_, i) => put(block(0.26, 0.07, 0.34, 0.01), ['#d8483a', '#3a6ac8', '#e8b83a', '#4a9a6a'][i % 4], [-3.4 + (i % 6) * 0.3, 0.1 + Math.floor(i / 6) * 0.07, 3.55 + (i % 2) * 0.1], 1, [0, Math.sin(i * 4) * 0.5, 0])), put(prism(0.1, 0.12, 0.03, 10), '#22242c', [-1.85, 0.08, 3.6]), bone('#22242c', [-1.85, 0.08, 3.6], [-1.75, 0.5, 3.55], 0.015, 0.015), put(prism(0.05, 0.13, 0.13, 10), '#f0c84a', [-1.72, 0.52, 3.56], 1, [0, 0, -0.5]),
        put(prism(0.6, 0.6, 0.05, 18), '#f4efe0', [9, 0.74, 2.4]), bone(steel, [9, 0, 2.4], [9, 0.72, 2.4], 0.05, 0.04), ...stool(9, 3.4, '#e87a8a'), ...stool(8, 2, '#4ac0a0'), ...stool(10, 2, '#f0c84a'), put(prism(0.07, 0.055, 0.18, 10), '#d8a878', [8.8, 0.86, 2.3]), ...plant(-12.4, 3.6, 1.2), ...plant(-7.9, 3.9), ...plant(4.4, -2.7, 0.8),
      ]} />
      {SHOPS.map((x, i) => <Board key={x} t={names[i]} at={[x, 3.15, -3.75]} w={4.4} h={0.74} bg={SHOP_LOOK[i][0]} fg={SHOP_LOOK[i][1]} px={zh ? 84 : 50} glow={0.55} />)}
      <Board t={zh ? '社团招新 请往左 →' : 'CLUBS: LEFT →'} at={[5.3, 0.02, 3]} w={2.4} h={0.6} bg="#d8cfb8" fg="#c8322c" px={zh ? 62 : 56} />
      <Cast id="mall" game={game} />
    </>
  )
}
function Desk({ game, zh }: { game: Game; zh: boolean }) {
  const label = zh ? ['先去 3 号', '先去 1 号', '先去 2 号', '暂停服务'] : ['TRY 3', 'TRY 1', 'TRY 2', 'CLOSED']
  return (
    <>
      <Shell id="desk" plain />
      <Solid rough={0.6} build={() => [
        put(block(19.8, 1.05, 0.7, 0.03), '#8a6a4a', [0, 0.52, -3]), put(block(19.8, 0.07, 0.9, 0.02), '#d8cbb4', [0, 1.08, -2.95]), put(block(19.8, 0.7, 0.16, 0.03), '#8a6a4a', [0, 2.75, -3]),
        ...[-9.6, -4.8, 0, 4.8, 9.6].map((x) => put(block(0.5, 1.4, 0.16, 0.02), '#8a6a4a', [x, 1.75, -3])), ...WINDOWS.flatMap((x) => pair((s) => [put(block(0.06, 1.3, 0.05), '#c8d8e0', [x + s * 0.8, 1.75, -3])])),
        // the last one has its shutter down
        ...Array.from({ length: 9 }, (_, i) => put(block(4.1, 0.14, 0.05, 0.02), i % 2 ? '#b8bec6' : '#a8aeb6', [WINDOWS[3], 1.18 + i * 0.15, -2.94])),
        // files, floor to ceiling
        ...Array.from({ length: 60 }, (_, i) => put(block(0.26, 0.5, 0.34, 0.01), ['#c8583a', '#3a6a9a', '#d8b04a', '#5a8a5a', '#8a8c90'][(i * 7) % 5], [-9.2 + (i % 30) * 0.63, 2.2 + Math.floor(i / 30) * 0.55, -4.9], 1, [0, 0, (i * 13) % 11 === 0 ? 0.2 : 0])),
        ...WINDOWS.slice(0, 3).flatMap((x) => [put(prism(0.05, 0.08, 0.16, 10), '#c8302a', [x + 0.5, 1.2, -2.9]), put(prism(0.12, 0.12, 0.03, 12), '#22242c', [x + 0.5, 1.13, -2.9]), ...[0, 1, 2, 3, 4].map((k) => put(block(0.3, 0.02, 0.22, 0.003), '#fbfaf4', [x - 0.4, 1.13 + k * 0.022, -2.9], 1, [0, k * 0.2, 0]))]),
        // rows of seats, bolted down
        ...[1.6, 3.2].flatMap((z) => [-1, 0, 1].flatMap((k) => [put(block(0.8, 0.06, 0.6, 0.03), '#4a7aa8', [-7.6 + k * 0.88, 0.46, z]), put(block(0.8, 0.6, 0.06, 0.03), '#4a7aa8', [-7.6 + k * 0.88, 0.82, z - 0.32], 1, [-0.15, 0, 0]), bone(steel, [-7.6 + k * 0.88, 0, z], [-7.6 + k * 0.88, 0.44, z], 0.04, 0.03)])),
        // the clock, the ticket machine, a plant that has been here longest
        put(block(0.7, 1.5, 0.6, 0.04), '#d8dce0', [8.8, 0.75, 1]), put(block(0.5, 0.34, 0.04), '#1c3a2a', [8.8, 1.2, 1.31]), put(block(0.3, 0.05, 0.1), '#22242c', [8.8, 0.9, 1.32]), put(block(0.36, 0.9, 0.3, 0.03), '#e8782a', [2, 0.45, 2.6]), put(block(0.3, 0.24, 0.05), '#1c2430', [2, 0.94, 2.68], 1, [-0.5, 0, 0]), put(box, '#fbfaf4', [2, 0.62, 2.78], [0.1, 0.16, 0.01], [0.2, 0, 0]), ...plant(-9.2, -1.5, 1.3), ...plant(9.2, 3.8, 1.5),
        // ropes, for a queue
        ...[-1.4, 0, 1.4].flatMap((x, i) => [put(prism(0.14, 0.16, 0.04, 12), '#c89a2a', [x - 1.8, 0.02, 0.2]), bone('#d8b04a', [x - 1.8, 0, 0.2], [x - 1.8, 0.95, 0.2], 0.025, 0.025), put(ball, '#d8b04a', [x - 1.8, 1, 0.2], 0.05), ...(i ? [0, 1, 2, 3].map((k) => { const y = (u: number) => 0.9 - Math.sin(u * PI) * 0.2; return bone('#a8242c', [x - 3.2 + k * 0.35, y(k / 4), 0.2], [x - 3.2 + (k + 1) * 0.35, y((k + 1) / 4), 0.2], 0.022, 0.022) }) : [])]),
      ]} />
      {WINDOWS.map((x, i) => <Board key={x} t={`${i + 1}  ${label[i]}`} at={[x, 2.75, -2.9]} w={2.6} h={0.5} bg={i === 3 ? '#3a3a40' : '#1c3a2a'} fg={i === 3 ? '#8a8c90' : '#7affa0'} px={zh ? 72 : 66} glow={i === 3 ? 0 : 0.7} />)}
      <Board t={zh ? '最多跑一次（一次跑一天）' : 'ONE VISIT IS ENOUGH (IT TAKES ALL DAY)'} at={[-9.96, 2.5, 0]} w={4.4} h={0.6} turn={PI / 2} bg="#c8322c" fg="#fff0c8" px={zh ? 56 : 38} />
      <Cast id="desk" game={game} />
    </>
  )
}
function Clinic({ game, zh }: { game: Game; zh: boolean }) {
  const chart = useMemo(() => painted(320, 512, (x) => { x.fillStyle = '#fbfcfa'; x.fillRect(0, 0, 320, 512); x.fillStyle = '#1c1e24'; x.textAlign = 'center'; [['E', 120], ['Ш E', 76], ['E Ш Ǝ', 54], ['M E Ш E', 38]].forEach(([t, p], i) => { x.font = `900 ${p}px system-ui`; x.fillText(t as string, 160, [124, 226, 306, 366][i]) }); x.font = '700 21px system-ui'; x.fillText(zh ? '看不清就去睡觉' : 'CANNOT READ THIS? GO TO BED', 160, 420, 290); x.fillStyle = '#d8302a'; x.fillRect(30, 450, 260, 5) }), [zh])
  return (
    <>
      <Shell id="clinic" plain />
      <Solid rough={0.7} build={() => [
        ...BEDS.flatMap((x, i) => [put(block(1.2, 0.12, 2.4, 0.03), '#d8dce0', [x, 0.42, -3.3]), put(block(1.1, 0.16, 2.2, 0.06), '#fbfcfa', [x, 0.56, -3.3]), put(block(0.8, 0.14, 0.42, 0.06), '#f0f6f8', [x, 0.7, -4.15]), put(block(1.14, 0.08, 1.3, 0.04), ['#8ad0c0', '#a8c8e8', '#f0c0c8'][i], [x, 0.66, -2.8]), ...pair((s) => pair((q) => [bone(steel, [x + s * 0.55, 0, -3.3 + q * 1.1], [x + s * 0.55, q < 0 ? 1 : 0.6, -3.3 + q * 1.1], 0.025, 0.025)])), put(box, '#a8dcd0', [x + 1.35, 1.35, -4], [0.03, 1.9, 2.2]), bone(steel, [x + 0.8, 0, -4.6], [x + 0.8, 1.7, -4.6], 0.018, 0.018), put(block(0.16, 0.24, 0.06, 0.02), '#d8f0f8', [x + 0.8, 1.55, -4.56])]),
        // the desk, a cabinet, the machine everybody is sent to
        put(block(3.2, 0.9, 0.8, 0.03), '#fbfcfa', [4.6, 0.45, -2.3]), put(block(3.3, 0.06, 0.9, 0.02), '#8ad0c0', [4.6, 0.92, -2.3]), put(block(0.5, 0.34, 0.04), '#22262e', [5.6, 1.2, -2.4]), ...[0, 1, 2].map((i) => put(prism(0.05, 0.05, 0.14, 8), ['#e8a04a', '#f4f6f8', '#e87a8a'][i], [3.6 + i * 0.16, 1.02, -2.3])),
        put(block(1.4, 2.1, 0.6, 0.03), '#e8ecee', [8, 1.05, -4]), ...[0.6, 1.1, 1.6].flatMap((y) => [put(box, '#c8d8dc', [8, y, -3.72], [1.2, 0.03, 0.06]), ...Array.from({ length: 6 }, (_, i) => put(prism(0.06, 0.06, 0.2, 8), ['#e8a04a', '#8ad0c0', '#f4f6f8', '#a87ae0'][(i + Math.round(y * 5)) % 4], [7.5 + i * 0.2, y + 0.12, -3.74]))]),
        put(block(0.8, 1.7, 0.7, 0.05), '#f4f8fa', [8, 0.85, 1.4]), put(prism(0.26, 0.26, 0.4, 14), '#a8dcf4', [8, 1.9, 1.4]), ...pair((s) => [put(block(0.08, 0.1, 0.1), s > 0 ? '#e8302a' : '#3a8ae0', [8 + s * 0.16, 1.2, 1.78])]), put(block(0.5, 0.03, 0.2), '#8a929c', [8, 0.95, 1.82]),
        // a bench to wait on, a big red cross
        put(block(0.7, 0.08, 2.6, 0.03), '#c89a6a', [-7.6, 0.45, 2.6]), ...[1.6, 3.6].map((z) => put(box, '#8a929c', [-7.6, 0.2, z], [0.5, 0.4, 0.08])), put(plate(star(0.01, 0.01), 0.01), '#fff', [0, -5, 0]), put(block(0.7, 0.2, 0.06, 0.01), '#e8443a', [4.6, 2.5, -5.14]), put(block(0.2, 0.7, 0.06, 0.01), '#e8443a', [4.6, 2.5, -5.14]), ...plant(-8.3, 4.3, 1.1), ...plant(8.2, 4.2, 1.2),
      ]} />
      <mesh position={[1.4, 1.75, -5.17]}><planeGeometry args={[1, 1.6]} /><meshStandardMaterial map={chart} roughness={0.8} /></mesh>
      <Board t={zh ? '妙手回春' : 'BACK FROM THE DEAD'} at={[-8.96, 1.9, 1.8]} w={1.7} h={0.5} turn={PI / 2} bg="#b8242c" fg="#ffd86a" px={zh ? 76 : 32} /><Board t={zh ? '热水真好喝' : 'LOVELY WATER'} at={[-8.96, 1.9, 3.6]} w={1.7} h={0.5} turn={PI / 2} bg="#b8242c" fg="#ffd86a" px={zh ? 66 : 44} />
      <Board t={zh ? '热水' : 'HOT WATER'} at={[8, 2.45, 1.76]} w={0.9} h={0.34} bg="#e8443a" fg="#ffffff" px={zh ? 90 : 58} glow={0.5} />
      <Cast id="clinic" game={game} />
    </>
  )
}
const EACH = { gym: Gym, club: Club, bench: Bench, mall: Mall, desk: Desk, clinic: Clinic }
export default function Halls({ game, id }: { game: Game; id: HallId }) {
  const { locale } = useLocale()
  const One = EACH[id]
  return <One key={id} game={game} zh={locale === 'zh'} />
}
