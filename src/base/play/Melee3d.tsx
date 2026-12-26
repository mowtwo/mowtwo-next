import { useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FOODS, type FoodId } from '../chess/emblem'
import { FOOD3D, TILE3D } from '../chess/foods3d'
import { type Beat, type Build, type Melee, toneOf, type Unit } from '../chess/melee'
import type { Troop } from '../chess/troop'
import { maskFor, statue } from '../Hero'
import type { Sound } from '../life'
import type { L } from '../../i18n/types'
import { ball, block, cone, flat, type G, prism, put, torus } from '../shape'

/** What all three of the big fights look like. A crowd is one drawing for each kind of thing in it, however many there are. */
const { sin, cos, min, max, PI, hypot } = Math
export type Look = { sky: string; floor: [string, string]; path: string; wall: 'counter' | 'ice' | 'leek'; sun: string; fill: string }
export const LOOKS = {
  valley: { sky: '#16302c', floor: ['#5f9a5a', '#588f56'], path: '#c8a878', wall: 'leek', sun: '#fff2d0', fill: '#8ad8ff' },
  kitchen: { sky: '#241a18', floor: ['#d8cfc0', '#c6bbaa'], path: '#e0a870', wall: 'counter', sun: '#ffe2b8', fill: '#a8c8ff' },
  cellar: { sky: '#081622', floor: ['#5c7c94', '#547289'], path: '#6a8aa0', wall: 'ice', sun: '#d8f0ff', fill: '#6aa8ff' },
  deep: { sky: '#180c1c', floor: ['#6e5470', '#644c68'], path: '#7a6080', wall: 'ice', sun: '#ffd8e8', fill: '#c87aff' },
} satisfies Record<string, Look>
type Puff = { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; T: number; s: number; c: THREE.Color }
type Ring = { x: number; z: number; r: number; t: number; T: number; c: string }
type Float = { id: number; x: number; y: number; z: number; t: number; text: string; kind: string }
export type Bit = { x: number; z: number; kind: 'coin' | 'cola' | 'item' | 'chest' | 'open' | 'stairs' | 'shut'; c?: string }
/** the show of it: the rules know nothing about any of this */
export class Scene {
  puffs: Puff[] = []
  rings: Ring[] = []
  floats: Float[] = []
  shake = 0
  /** where the eye is, over the floor, and how far off */
  eye = { x: 0, z: 0, far: 17, want: { x: 0, z: 0, far: 17 }, jump: true }
  /** where the finger or the mouse is, on the floor */
  aim = { x: 0, z: 0, has: false }
  me: Unit | null = null
  picked = new Set<Unit>()
  /** something about to be put down, and whether it may */
  ghost: { x: number; z: number; r: number; ok: boolean } | null = null
  mark: { x: number; z: number; t: number; c: string } | null = null
  bits: Bit[] = []
  ding: (s: Sound) => void = () => {}
  word: (w: L) => string = (w) => w.zh
  private ids = 0
  private last = new Map<string, number>()
  private say(s: Sound, gap: number) { const now = performance.now(); if (now - (this.last.get(s) ?? 0) < gap) return; this.last.set(s, now); this.ding(s) }
  float(x: number, z: number, text: string, kind: string, y = 1.5) { if (this.floats.length < 24) this.floats.push({ id: ++this.ids, x: x + (Math.random() - 0.5) * 0.5, y, z, t: 0, text, kind }) }
  spray(x: number, y: number, z: number, c: string, n: number, v = 2.4) { const col = new THREE.Color(c); for (let i = 0; i < n && this.puffs.length < 200; i++) { const a = Math.random() * 6.28; const s = v * (0.4 + Math.random() * 0.7); this.puffs.push({ x, y, z, vx: cos(a) * s, vy: 1 + Math.random() * 2.6, vz: sin(a) * s, t: 0, T: 0.45 + Math.random() * 0.3, s: 0.07 + Math.random() * 0.07, c: col }) } }
  private seen(x: number, z: number) { return Math.abs(x - this.eye.x) < this.eye.far * 0.95 && Math.abs(z - this.eye.z) < this.eye.far * 0.8 }
  step(dt: number) {
    for (const q of this.puffs) { q.t += dt; q.vy -= 8 * dt; q.x += q.vx * dt; q.y = max(0.04, q.y + q.vy * dt); q.z += q.vz * dt }
    this.puffs = this.puffs.filter((q) => q.t < q.T)
    for (const r of this.rings) r.t += dt
    this.rings = this.rings.filter((r) => r.t < r.T)
    for (const f of this.floats) f.t += dt
    this.floats = this.floats.filter((f) => f.t < 0.85)
    this.shake = max(0, this.shake - dt * 3)
    if (this.mark && (this.mark.t += dt) > 0.6) this.mark = null
  }
  take(news: Beat[]) {
    for (const b of news) {
      if (b.k === 'hit') {
        if (!this.seen(b.to.x, b.to.z)) continue
        const mine = b.to === this.me; const by = b.by === this.me
        if (mine || by) this.float(b.to.x, b.to.z, String(b.n), mine ? 'ouch' : b.crit ? 'crit' : 'hurt', 1 + b.to.size * 0.5)
        this.spray(b.to.x, 0.6, b.to.z, toneOf(b.by), b.crit ? 6 : 2)
        this.say(mine ? 'slap' : 'pick', by || mine ? 90 : 260)
      } else if (b.k === 'die') { if (this.seen(b.who.x, b.who.z)) { this.spray(b.who.x, 0.6, b.who.z, b.who.side === 1 ? '#ffc890' : '#a8d0ff', b.who.fixed ? 34 : b.who.boss ? 40 : 9, b.who.fixed || b.who.boss ? 5 : 2.6); if (b.who.fixed) { this.shake = 1; this.say('boom', 200) } else this.say('pop', 110) } } else if (b.k === 'cast') { if (!this.seen(b.by.x, b.by.z)) continue; if (b.say) { this.float(b.by.x, b.by.z, this.word(b.say), 'word', 2.1); this.shake = 0.7 } this.say('launch', 180) }
      else if (b.k === 'burst') { if (this.seen(b.x, b.z) && this.rings.length < 40) { this.rings.push({ x: b.x, z: b.z, r: b.r, t: 0, T: 0.42, c: b.c }); if (b.r > 1.5) { this.spray(b.x, 0.3, b.z, b.c, 10, 3.4); this.say('boom', 160) } if (b.r > 3) this.shake = 1 } } else if (b.k === 'heal') { if (this.seen(b.who.x, b.who.z) && b.who === this.me) this.float(b.who.x, b.who.z, `+${b.n}`, 'heal') } else if (b.k === 'word' && this.seen(b.x, b.z)) this.float(b.x, b.z, b.say, b.tone, 2)
    }
    news.length = 0
  }
}
const steel = '#b8c4cc'
const BUILD3D: Record<Build | 'shell', (side: number) => G[]> = {
  // the big pot everything is about
  core: (s) => { const c = s ? '#c8402e' : '#2f78c8'; return [put(prism(1.5, 1.62, 0.3, 20), '#6a5648', [0, 0.15, 0]), put(prism(1.3, 1.05, 0.95, 20), '#d08840', [0, 0.75, 0]), put(torus(1.3, 0.09), '#f0b868', [0, 1.22, 0], 1, flat), put(prism(1.2, 1.2, 0.04, 20), s ? '#e8482a' : '#f4e4c4', [0, 1.18, 0]), ...[0, 1, 2, 3, 4, 5].map((i) => put(ball, i % 2 ? '#fff2dc' : '#8ac46a', [cos(i * 1.05) * 0.75, 1.24, sin(i * 1.05) * 0.75], 0.16)), ...[-1, 1].map((k) => put(torus(0.26, 0.07), '#f0b868', [k * 1.45, 1, 0], 1, [0, PI / 2, 0])), put(prism(0.05, 0.05, 2.1, 6), '#5a4638', [0, 1.9, -1.2]), put(block(1, 0.6, 0.05, 0.02), c, [0.5, 2.6, -1.2])] },
  tower: (s) => [put(prism(0.72, 0.85, 0.35, 12), '#6a5648', [0, 0.17, 0]), put(prism(0.36, 0.54, 1.5, 12), s ? '#8a3a2a' : '#4a6a8a', [0, 1.05, 0]), put(prism(0.62, 0.42, 0.3, 12), steel, [0, 1.9, 0]), ...[0, 1, 2, 3, 4].map((i) => put(cone, i % 2 ? '#ff4a2a' : '#e8302a', [cos(i * 1.257) * 0.32, 2.3, sin(i * 1.257) * 0.32], [0.13, 0.42, 0.13])), put(cone, '#ffb03a', [0, 2.4, 0], [0.16, 0.6, 0.16])],
  stove: (s) => [put(block(2, 0.9, 1.7, 0.08), s ? '#8a4a40' : '#4a6284', [0, 0.45, 0]), put(block(2.1, 0.1, 1.8, 0.03), steel, [0, 0.94, 0]), ...[-0.5, 0.5].flatMap((x) => [put(torus(0.34, 0.05), '#2a2c34', [x, 1.02, 0], 1, flat), put(prism(0.36, 0.28, 0.32, 14), '#d08840', [x, 1.18, 0]), put(prism(0.32, 0.32, 0.03, 14), '#e8a048', [x, 1.35, 0])]), put(block(1.3, 0.42, 0.06, 0.02), '#2a2c34', [0, 0.42, 0.86]), put(block(1.1, 0.07, 0.07, 0.02), steel, [0, 0.72, 0.9])],
  fridge: (s) => [put(block(1.3, 2, 1.1, 0.1), '#e4eef4', [0, 1, 0]), put(block(1.32, 0.05, 1.12, 0.01), s ? '#c8402e' : '#2f78c8', [0, 1.28, 0]), ...[1.55, 0.7].map((y) => put(block(0.07, 0.4, 0.07, 0.02), '#7a8894', [0.48, y, 0.58])), put(block(0.24, 0.24, 0.03, 0.01), '#ffd23a', [-0.3, 1.6, 0.56], 1, [0, 0, 0.2]), put(block(0.2, 0.28, 0.03, 0.01), '#ff8aa8', [0, 0.85, 0.56], 1, [0, 0, -0.15])],
  pond: () => [put(prism(0.95, 0.75, 0.5, 16), '#5a6270', [0, 0.25, 0]), put(torus(0.94, 0.07), '#8a94a4', [0, 0.5, 0], 1, flat), put(prism(0.86, 0.86, 0.06, 16), '#f0c060', [0, 0.51, 0]), ...[0, 1, 2, 3].map((i) => put(ball, i % 2 ? '#8ac46a' : '#ffe8b0', [cos(i * 1.6) * 0.5, 0.56, sin(i * 1.6) * 0.5], [0.14, 0.06, 0.14]))],
  chest: () => TILE3D.C(0),
  shell: () => [put(block(1.9, 0.12, 1.7, 0.03), '#8a7258', [0, 0.06, 0]), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => put(prism(0.05, 0.05, 1.5, 6), '#d8a860', [a * 0.85, 0.75, b * 0.75]))), ...[0.6, 1.3].flatMap((y) => [-1, 1].map((b) => put(block(1.8, 0.07, 0.07, 0.01), '#e8bc78', [0, y, b * 0.75])))],
}
const BIT3D: Record<Bit['kind'], () => G[]> = {
  coin: () => [put(prism(0.17, 0.17, 0.05, 12), '#ffd23a', [0, 0.2, 0], 1, [PI / 2, 0, 0]), put(prism(0.1, 0.1, 0.06, 4), '#c88a1a', [0, 0.2, 0], 1, [PI / 2, 0, 0])],
  cola: () => [put(prism(0.13, 0.13, 0.36, 12), '#e8302a', [0, 0.22, 0]), put(prism(0.11, 0.13, 0.04, 12), '#d8e0e8', [0, 0.42, 0]), put(prism(0.132, 0.132, 0.08, 12), '#ffffff', [0, 0.24, 0])],
  item: () => [put(block(0.42, 0.34, 0.34, 0.05), '#ffffff', [0, 0.25, 0]), put(block(0.44, 0.08, 0.36, 0.02), '#b8b8b8', [0, 0.44, 0])],
  chest: () => [put(block(0.8, 0.5, 0.56, 0.05), '#a86a34', [0, 0.27, 0]), put(block(0.84, 0.2, 0.6, 0.06), '#c88a4c', [0, 0.6, 0]), put(block(0.16, 0.2, 0.06, 0.02), '#ffd23a', [0, 0.46, 0.3])],
  open: () => [put(block(0.8, 0.5, 0.56, 0.05), '#6a4a30', [0, 0.27, 0]), put(block(0.84, 0.2, 0.6, 0.06), '#8a6040', [0, 0.72, -0.34], 1, [-1.1, 0, 0])],
  stairs: () => [put(block(1.9, 0.14, 1.9, 0.04), '#dfeaf4', [0, 0.02, 0]), put(block(1.5, 0.04, 1.5, 0.01), '#04070c', [0, 0.1, 0]), ...[0, 1, 2, 3].map((i) => put(block(1.3, 0.04, 0.2, 0.01), ['#5a7488', '#3f5566', '#283844', '#16202a'][i], [0, 0.12, 0.5 - i * 0.3])), put(block(1.5, 0.12, 1.5, 0.05), '#b8d0e0', [0, 0.72, -1.25], 1, [1.25, 0, 0])],
  shut: () => [put(block(1.9, 0.14, 1.9, 0.04), '#dfeaf4', [0, 0.02, 0]), put(block(1.6, 0.14, 1.6, 0.05), '#8aa4b8', [0, 0.12, 0]), put(block(0.5, 0.1, 0.12, 0.03), '#ffb03a', [0, 0.24, 0.3])],
}
const made = new Map<string, THREE.BufferGeometry>()
const geo = (key: string, build: () => G[]) => { let g = made.get(key); if (!g) { g = mergeGeometries(build()); made.set(key, g) } return g }
const dyed = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })
const o = new THREE.Object3D()
const tint = new THREE.Color()
const white = new THREE.Color('#ffffff')
const sore = new THREE.Color('#ff7a6a')
function Ground({ rows, look }: { rows: string[]; look: Look }) {
  const [tiles, walls, bush] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const sets = useMemo(() => {
    const [f, w, t]: [number, number, string][][] = [[], [], []]
    rows.forEach((r, z) => [...r].forEach((c, x) => {
      if (c === '#') { let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = rows[z + a]?.[x + b]; if (q && q !== '#') near = true } if (near) w.push([x, z, c]) } else { f.push([x, z, c]); if (c === 'T') t.push([x, z, c]) }
    }))
    return { f, w, t }
  }, [rows])
  const parts = useMemo(() => ({
    tile: new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2),
    wall: look.wall === 'counter' ? mergeGeometries([put(block(1, 0.85, 1, 0.03), '#8a5e42', [0, 0.42, 0]), put(block(1.02, 0.1, 1.02, 0.02), '#c4ccd4', [0, 0.9, 0])]) : look.wall === 'ice' ? mergeGeometries([put(block(1.02, 0.72, 1.02, 0.06), '#7ba6c2', [0, 0.36, 0]), put(block(0.94, 0.1, 0.94, 0.04), '#c4deec', [0, 0.75, 0])]) : mergeGeometries([put(block(1.02, 0.5, 1.02, 0.08), '#6a7a5a', [0, 0.22, 0]), ...[[-0.25, -0.2, 1], [0.26, 0.05, 1.25], [-0.05, 0.28, 0.85]].flatMap(([x, z, h]) => [put(prism(0.09, 0.11, h, 7), '#e4f0c8', [x, 0.4 + h / 2, z]), put(cone, '#3f8a48', [x, 0.85 + h, z], [0.2, 0.7, 0.2])])]),
    bush: mergeGeometries(look.wall === 'ice' ? TILE3D.C(0) : TILE3D.T(1)), mat: new THREE.MeshStandardMaterial({ roughness: 0.85 }),
  }), [look])
  useEffect(() => () => { parts.tile.dispose(); parts.wall.dispose(); parts.bush.dispose(); parts.mat.dispose() }, [parts])
  useEffect(() => {
    const fill = (m: THREE.InstancedMesh | null, all: [number, number, string][], y: number, c?: (x: number, z: number, s: string) => string) => {
      if (!m) return
      all.forEach(([x, z, s], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.setScalar(s === 'T' && look.wall === 'ice' && y === 0 ? 1.5 : 1); if (s === '#') o.scale.y = 0.9 + ((x * 7 + z * 13) % 5) * 0.06; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c) m.setColorAt(i, tint.set(c(x, z, s))) })
      m.count = all.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    fill(tiles.current, sets.f, 0.001, (x, z, s) => (s === ',' ? look.path : look.floor[(x + z) % 2])); fill(walls.current, sets.w, 0); fill(bush.current, sets.t, 0)
  }, [sets, look, parts])
  return (
    <>
      <instancedMesh key={`f${sets.f.length}`} ref={tiles} args={[parts.tile, parts.mat, max(1, sets.f.length)]} frustumCulled={false} />
      <instancedMesh key={`w${sets.w.length}`} ref={walls} args={[parts.wall, dyed, max(1, sets.w.length)]} frustumCulled={false} />
      <instancedMesh key={`t${sets.t.length}`} ref={bush} args={[parts.bush, dyed, max(1, sets.t.length)]} frustumCulled={false} />
    </>
  )
}
const MOST = 64
/** every one of a kind, wherever they are */
function Pool({ geometry, all, scale = 1 }: { geometry: THREE.BufferGeometry; all: () => Unit[]; scale?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useFrame(() => {
    const m = ref.current; if (!m) return
    const us = all(); let n = 0
    for (const u of us) {
      if (n >= MOST) break
      const gone = u.dead ? max(0, 1 - u.dead * 2.6) : 1
      if (!gone) continue
      const hop = u.fixed ? 0 : Math.abs(sin(u.n + (u.x + u.z) * 3.4)) * 0.11 * u.pace; const poke = u.fixed ? 0 : sin(min(1, u.go) * PI)
      o.position.set(u.x + sin(u.yaw) * poke * (u.range > 2 ? -0.1 : 0.3), hop, u.z + cos(u.yaw) * poke * (u.range > 2 ? -0.1 : 0.3)); o.rotation.set(poke * 0.3, u.fixed ? 0 : u.yaw, u.stun > 0 ? sin(u.n + performance.now() * 0.02) * 0.12 : 0, 'YXZ')
      const s = scale * u.size * gone; const grow = u.tag.todo ? 0.35 + 0.65 * (1 - u.tag.todo / u.tag.T) : 1; o.scale.set(s, s * grow * (1 - u.hurt * 0.07), s); o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n, tint.copy(white).lerp(u.slow > 0 ? tint.set('#8ac8ff').clone() : white, 0.7).lerp(sore, u.hurt * 0.8)); n++
    }
    m.count = n; m.visible = n > 0
    if (n) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
  })
  return <instancedMesh ref={ref} args={[geometry, dyed, MOST]} frustumCulled={false} visible={false} />
}
function Body({ t, unit }: { t: Troop; unit: () => Unit | null }) {
  const root = useRef<THREE.Group>(null)
  const look = useMemo(() => { const s = statue(t.id); return { ...s, mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.08, side: THREE.DoubleSide, emissive: '#fff', emissiveIntensity: 0 }), lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(...s.color).multiplyScalar(0.6), side: THREE.DoubleSide }), mask: maskFor(t.id) } }, [t])
  useEffect(() => () => { look.mat.dispose(); look.lamp.dispose() }, [look])
  useFrame((_, dt) => {
    const [g, u] = [root.current, unit()]; if (!g) return
    g.visible = !!u && u.dead < 0.4
    if (!u || !g.visible) return
    const poke = sin(min(1, u.go) * PI); const far = u.range > 2
    g.position.set(u.x + sin(u.yaw) * poke * (far ? -0.12 : 0.34), Math.abs(sin((u.x + u.z) * 2.8)) * 0.1 * u.pace + sin(min(1, u.lit) * PI) * 0.5, u.z + cos(u.yaw) * poke * (far ? -0.12 : 0.34))
    const k = 1 - Math.exp(-min(0.05, dt) * 14); g.rotation.y += Math.atan2(sin(u.yaw - g.rotation.y), cos(u.yaw - g.rotation.y)) * k; g.rotation.x = u.dead ? -1.4 : poke * (far ? -0.15 : 0.32) + u.pace * 0.08; g.rotation.order = 'YXZ'
    g.scale.setScalar(0.74 * u.size); look.mat.emissive.set(u.hurt > 0.05 ? '#ff4030' : '#ffffff'); look.mat.emissiveIntensity = u.hurt * 0.4 + min(1, u.lit) * 0.5
  })
  return <group ref={root} visible={false}><mesh geometry={look.solid} material={look.mat} /><mesh geometry={look.glow} material={look.lamp} />{look.mask && <primitive object={look.mask} />}</group>
}
const plain = new THREE.MeshBasicMaterial({ toneMapped: false })
const glass = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
const overlay = new THREE.MeshBasicMaterial({ toneMapped: false, depthTest: false, transparent: true })
/** rings under feet, bars over heads, whatever flies, whatever is about to land */
function Marks({ m, scene }: { m: () => Melee; scene: Scene }) {
  const refs = useRef<Record<string, THREE.InstancedMesh | null>>({})
  const g = useMemo(() => ({ disc: new THREE.RingGeometry(0.34, 0.44, 20).rotateX(-PI / 2), full: new THREE.CircleGeometry(1, 28).rotateX(-PI / 2), ring: new THREE.RingGeometry(0.9, 1, 32).rotateX(-PI / 2), bar: new THREE.PlaneGeometry(1, 1), dot: new THREE.IcosahedronGeometry(1, 0) }), [])
  useEffect(() => () => Object.values(g).forEach((q) => q.dispose()), [g])
  const sent = useMemo(() => new Map<string, THREE.BufferGeometry>((Object.keys(BIT3D) as Bit['kind'][]).map((k) => [k, geo(`bit-${k}`, BIT3D[k])])), [])
  useFrame(({ camera, clock }) => {
    const fill = <T,>(key: string, all: readonly T[], most: number, f: (q: T, c: THREE.Color, i: number) => boolean | void) => { const q = refs.current[key]; if (!q) return; let n = 0; for (let i = 0; i < all.length && n < most; i++) { o.rotation.set(0, 0, 0); o.scale.setScalar(1); if (f(all[i], tint, i) === false) continue; o.updateMatrix(); q.setMatrixAt(n, o.matrix); q.setColorAt(n, tint); n++ } q.count = n; q.visible = n > 0; if (n) { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true } }
    const w = m(); const us = w.units.filter((u) => !u.dead)
    fill('disc', us, 128, (u, c) => { if (u.fixed) return false; o.position.set(u.x, 0.03, u.z); o.scale.setScalar(u.size * (scene.picked.has(u) || u === scene.me ? 1.25 : 1)); c.set(scene.picked.has(u) || u === scene.me ? '#fff6a0' : u.side === 0 ? '#4aa8ff' : u.side === 1 ? '#ff5a44' : '#c8c8a0') })
    // facing you, whichever way that is
    const bars = us.filter((u) => u.hp < u.max && u.kind !== 'pond' || u.kind === 'hero' || u === scene.me || u.boss)
    const at = (u: Unit) => { o.position.set(u.x, u.fixed ? (u.kind === 'tower' ? 3.2 : 2.6) : 1.35 * u.size + 0.2, u.z); o.quaternion.copy(camera.quaternion) }
    const wide = (u: Unit) => (u.fixed ? 1.9 : u.boss ? 1.6 : u.kind === 'hero' || u === scene.me ? 1.25 : 0.8)
    fill('back', bars, 128, (u, c) => { at(u); o.scale.set(wide(u) + 0.08, 0.2, 1); c.set('#0a0e14') })
    fill('bar', bars, 128, (u, c) => { at(u); const k = max(0.01, u.hp / u.max); o.translateX((-wide(u) * (1 - k)) / 2); o.scale.set(wide(u) * k, 0.12, 1); c.set(u.shield > 0 ? '#e8f4ff' : u.side === 0 ? '#5ad88a' : u.side === 1 ? '#ff6a4a' : '#e8d07a') })
    fill('dot', [...w.shots.map((s) => { const k = s.t / s.T; return { x: s.x + (s.to.x - s.x) * k, y: 0.8 + sin(k * PI) * (s.splash ? 2 : 0.3), z: s.z + (s.to.z - s.z) * k, s: s.splash ? 0.2 : 0.12, c: s.c } }), ...scene.puffs.map((q) => ({ x: q.x, y: q.y, z: q.z, s: q.s * (1 - q.t / q.T), c: q.c }))], 260, (q, c) => { o.position.set(q.x, q.y, q.z); o.scale.setScalar(q.s); c.set(q.c) })
    fill('ring', [...scene.rings.map((r) => ({ x: r.x, z: r.z, r: r.r * (0.35 + 0.65 * min(1, (r.t / r.T) * 1.6)), c: r.c })), ...w.zones.map((z) => ({ x: z.x, z: z.z, r: z.r, c: z.c })), ...(scene.ghost ? [{ x: scene.ghost.x, z: scene.ghost.z, r: scene.ghost.r, c: scene.ghost.ok ? '#7affa0' : '#ff5a44' }] : []), ...(scene.mark ? [{ x: scene.mark.x, z: scene.mark.z, r: 0.7 * (1 - scene.mark.t), c: scene.mark.c }] : [])], 72, (q, c) => { o.position.set(q.x, 0.06, q.z); o.scale.set(q.r, 1, q.r); c.set(q.c) })
    fill('full', [...w.zones.map((z) => ({ x: z.x, z: z.z, r: z.r * (z.every ? 1 : z.t / z.T), c: z.c })), ...scene.rings.map((r) => ({ x: r.x, z: r.z, r: r.r * (1 - r.t / r.T), c: r.c })), ...(scene.ghost ? [{ x: scene.ghost.x, z: scene.ghost.z, r: scene.ghost.r, c: scene.ghost.ok ? '#7affa0' : '#ff5a44' }] : [])], 72, (q, c) => { o.position.set(q.x, 0.045, q.z); o.scale.set(q.r, 1, q.r); c.set(q.c) })
    for (const k of sent.keys()) fill(k, scene.bits.filter((b) => b.kind === k), 40, (b, c, i) => { const still = b.kind === 'chest' || b.kind === 'open' || b.kind === 'stairs' || b.kind === 'shut'; o.position.set(b.x, still ? 0 : 0.08 + sin(clock.elapsedTime * 3 + i) * 0.06, b.z); if (!still) o.rotation.y = clock.elapsedTime * 1.6 + i; c.set(b.c ?? '#ffffff') })
  })
  const mesh = (key: string, geometry: THREE.BufferGeometry, mat: THREE.Material, n: number, order = 0) => <instancedMesh key={key} ref={(e) => { refs.current[key] = e }} args={[geometry, mat, n]} frustumCulled={false} renderOrder={order} visible={false} />
  return <>{mesh('disc', g.disc, plain, 128)}{mesh('full', g.full, glass, 72, 1)}{mesh('ring', g.ring, glass, 72, 2)}{mesh('dot', g.dot, plain, 260)}{mesh('back', g.bar, overlay, 128, 8)}{mesh('bar', g.bar, overlay, 128, 9)}{[...sent].map(([k, q]) => mesh(k, q, dyed, 40))}</>
}
function Lens({ scene, tick, air }: { scene: Scene; tick: (dt: number) => void; air: RefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  const up = useRef(new Map<number, HTMLElement>())
  useEffect(() => { const m = up.current; return () => { m.forEach((e) => e.remove()); m.clear() } }, [])
  useFrame((_, raw) => {
    const dt = min(raw, 0.05); tick(dt); scene.step(dt)
    const e = scene.eye; const k = e.jump ? 1 : 1 - Math.exp(-dt * 9); e.jump = false
    e.x += (e.want.x - e.x) * k; e.z += (e.want.z - e.z) * k; e.far += (e.want.far - e.far) * k
    const far = e.far * (size.width < size.height ? 1.35 : 1); const q = scene.shake * 0.07; const t = performance.now() / 1000
    camera.position.set(e.x + sin(t * 47) * q, far * 0.82, e.z + far * 0.57 + cos(t * 41) * q); camera.lookAt(e.x, 0, e.z); camera.updateMatrixWorld()
    const all = up.current
    for (const f of scene.floats) { let el = all.get(f.id); if (!el && air.current) { el = document.createElement('b'); el.className = `mf ${f.kind}`; el.textContent = f.text; air.current.append(el); all.set(f.id, el) } if (!el) continue; v.set(f.x, f.y + f.t * 0.9, f.z).project(camera); el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -100%)`; el.style.opacity = String(min(1, (0.85 - f.t) * 4)) }
    for (const [id, el] of all) if (!scene.floats.some((f) => f.id === id)) { el.remove(); all.delete(id) }
  }, -1)
  return null
}
export type Touch = { x: number; z: number; sx: number; sy: number; button: number; far: boolean; shift: boolean; type: string }
/** what the pointer does, in squares */
function Fingers({ scene, onDown, onMove, onUp, onWheel }: { scene: Scene; onDown?: (q: Touch) => void; onMove?: (q: Touch, down: boolean) => void; onUp?: (q: Touch) => void; onWheel?: (dy: number) => void }) {
  const { gl, camera } = useThree()
  const act = useRef({ onDown, onMove, onUp, onWheel })
  useEffect(() => { act.current = { onDown, onMove, onUp, onWheel } })
  useEffect(() => {
    const el = gl.domElement; const [ray, plane, at, n] = [new THREE.Raycaster(), new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3(), new THREE.Vector2()]
    let from: { id: number; x: number; y: number; far: boolean; button: number } | null = null
    const of = (e: PointerEvent): Touch => { const r = el.getBoundingClientRect(); ray.setFromCamera(n.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera); ray.ray.intersectPlane(plane, at); return { x: at.x, z: at.z, sx: e.clientX - r.left, sy: e.clientY - r.top, button: from?.button ?? e.button, far: !!from?.far, shift: e.shiftKey, type: e.pointerType } }
    const down = (e: PointerEvent) => { if (from) return; from = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false, button: e.button }; try { el.setPointerCapture(e.pointerId) } catch { /* gone already */ } act.current.onDown?.(of(e)) }
    const move = (e: PointerEvent) => { if (from && e.pointerId !== from.id) return; if (from && hypot(e.clientX - from.x, e.clientY - from.y) > 8) from.far = true; const q = of(e); scene.aim.x = q.x; scene.aim.z = q.z; scene.aim.has = e.pointerType === 'mouse'; act.current.onMove?.(q, !!from) }
    const lift = (e: PointerEvent) => { if (!from || e.pointerId !== from.id) return; const q = of(e); from = null; act.current.onUp?.(q) }
    const wheel = (e: WheelEvent) => { e.preventDefault(); act.current.onWheel?.(e.deltaY) }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', lift); el.addEventListener('wheel', wheel, { passive: false })
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', lift); el.removeEventListener('pointercancel', lift); el.removeEventListener('wheel', wheel) }
  }, [gl, camera, scene])
  return null
}
export function Arena({ m, rows, look, scene, heroes, tick, air, ...on }: { m: () => Melee; rows: string[]; look: Look; scene: Scene; /** those who are somebody */ heroes: { key: string; t: Troop; unit: () => Unit | null }[]; tick: (dt: number) => void; air: RefObject<HTMLDivElement | null> } & Omit<Parameters<typeof Fingers>[0], 'scene'>) {
  const foods = useMemo(() => FOODS.map((id: FoodId) => ({ id, g: geo(`food-${id}`, FOOD3D[id]) })), [])
  const builds = useMemo(() => (['core', 'tower', 'stove', 'fridge', 'pond'] as const).flatMap((b) => [0, 1].map((s) => ({ b, s, g: geo(`build-${b}-${s}`, () => BUILD3D[b](s)) }))), [])
  return (
    <>
      <color attach="background" args={[look.sky]} />
      <fog attach="fog" args={[look.sky, 26, 58]} />
      <hemisphereLight args={['#eef6ff', '#6a6058', 1.7]} />
      <directionalLight position={[6, 13, 8]} intensity={2.3} color={look.sun} />
      <directionalLight position={[-8, 6, -7]} intensity={0.8} color={look.fill} />
      <Ground rows={rows} look={look} />
      {foods.map((f) => <Pool key={f.id} geometry={f.g} scale={0.82} all={() => m().units.filter((u) => 'food' in u.skin && u.skin.food === f.id)} />)}
      {builds.map((q) => <Pool key={q.b + q.s} geometry={q.g} all={() => m().units.filter((u) => 'build' in u.skin && u.skin.build === q.b && (u.side === 1 ? 1 : 0) === q.s)} />)}
      {heroes.map((h) => <Body key={h.key} t={h.t} unit={h.unit} />)}
      <Marks m={m} scene={scene} />
      <Lens scene={scene} tick={tick} air={air} />
      <Fingers scene={scene} {...on} />
    </>
  )
}
