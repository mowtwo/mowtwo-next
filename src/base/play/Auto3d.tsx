import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { type Beat, type Fight, type Mob, type Piece, SIZE } from '../chess/auto'
import { HUE, type Troop } from '../chess/troop'
import { maskFor, statue } from '../Hero'
import type { Sound } from '../life'
import { ball, block, type G, prism, put, torus } from '../shape'

/** A raft of sixty-four squares on a pond, the people on it, and the fish, who have seen it all. */
const { sin, cos, min, max, PI } = Math
/** where those who are waiting sit */
export const SIDE = SIZE + 0.85
export type Doll = { key: string; t: Troop; star: number; side: 0 | 1; /** in the fight */ mob?: Mob; piece?: Piece; x: number; z: number }
type Act = { x: number; z: number; yaw: number; hurt: number; lit: number; /** towards whom, and how far into it */ go: number; dx: number; dz: number; gone: number; jump: number }
type Puff = { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; T: number; s: number; c: THREE.Color }
type Shot = { by: Act; to: Act; t: number; T: number; c: string }
type Float = { id: number; x: number; y: number; z: number; t: number; text: string; kind: string }
const REST = 0.3
/** everything that is only for show; the fight itself knows nothing about it */
export class Show {
  acts = new Map<string, Act>()
  puffs: Puff[] = []
  shots: Shot[] = []
  floats: Float[] = []
  fight: Fight | null = null
  speed = 1
  /** in the hand: who, and over what */
  hold: { key: string; x: number; z: number } | null = null
  picked: string | null = null
  cells: { x: number; z: number; t: number; c: string }[] = []
  shake = 0
  ding: (s: Sound) => void = () => {}
  over: () => void = () => {}
  miss = ''
  private seen = 0
  private ids = 0
  private last = new Map<string, number>()
  private told = false
  start(f: Fight) { this.fight = f; this.seen = 0; this.told = false; this.floats = []; this.shots = [] }
  stop() { this.fight = null; this.shots = [] }
  act(key: string, x: number, z: number): Act { let a = this.acts.get(key); if (!a) { a = { x, z, yaw: REST, hurt: 0, lit: 0, go: 1, dx: 0, dz: 0, gone: 0, jump: 0 }; this.acts.set(key, a) } return a }
  float(a: Act, text: string, kind: string) { if (this.floats.length < 26) this.floats.push({ id: ++this.ids, x: a.x + (Math.random() - 0.5) * 0.4, y: 1.35, z: a.z, t: 0, text, kind }) }
  spray(x: number, y: number, z: number, c: string, n: number, v = 2.2) { const col = new THREE.Color(c); for (let i = 0; i < n && this.puffs.length < 180; i++) { const a = Math.random() * 6.28; const s = v * (0.4 + Math.random() * 0.7); this.puffs.push({ x, y, z, vx: cos(a) * s, vy: 1 + Math.random() * 2.4, vz: sin(a) * s, t: 0, T: 0.4 + Math.random() * 0.3, s: 0.05 + Math.random() * 0.06, c: col }) } }
  /** the same noise twenty times a second is not a noise */
  private say(s: Sound, gap: number) { const now = performance.now(); if (now - (this.last.get(s) ?? 0) < gap) return; this.last.set(s, now); this.ding(s) }
  step(dt: number) {
    const f = this.fight
    if (f) {
      if (f.over === undefined) f.step(dt * this.speed)
      for (; this.seen < f.news.length; this.seen++) this.show(f, f.news[this.seen])
    }
    const d = dt * this.speed
    for (const a of this.acts.values()) { a.hurt = max(0, a.hurt - d * 4); a.lit = max(0, a.lit - d * 1.4); a.go = min(1, a.go + d * 4.5); a.jump = max(0, a.jump - d * 1.5) }
    for (const s of this.shots) { s.t += d; if (s.t >= s.T) this.spray(s.to.x, 0.6, s.to.z, s.c, 3, 1.4) }
    this.shots = this.shots.filter((s) => s.t < s.T)
    for (const q of this.puffs) { q.t += d; q.vy -= 7 * d; q.x += q.vx * d; q.y = max(0.04, q.y + q.vy * d); q.z += q.vz * d }
    this.puffs = this.puffs.filter((q) => q.t < q.T)
    for (const q of this.floats) q.t += d
    this.floats = this.floats.filter((q) => q.t < 0.8)
    for (const c of this.cells) c.t += d
    this.cells = this.cells.filter((c) => c.t < 0.7)
    this.shake = max(0, this.shake - dt * 3)
  }
  private show(f: Fight, b: Beat) {
    const of = (n: number) => this.act(`m${n}`, f.mobs[n].x, f.mobs[n].z)
    if (b.k === 'hit') {
      const [a, o, by] = [of(b.by), of(b.to), f.mobs[b.by]]
      const c = HUE[by.t.hue]
      if (!b.big) {
        a.go = 0; a.dx = o.x - a.x; a.dz = o.z - a.z
        if (b.far) { if (this.shots.length < 24) this.shots.push({ by: a, to: o, t: 0, T: 0.16, c }) } else this.spray(o.x, 0.6, o.z, c, 4)
      } else this.spray(o.x, 0.5, o.z, c, 9, 3)
      o.hurt = 1
      if (b.big || b.crit || this.floats.length < 9) this.float(o, String(b.n), b.big || b.crit ? 'crit' : 'hurt')
      this.say(b.big ? 'boom' : b.far ? 'pick' : 'slap', b.big ? 160 : 110)
    } else if (b.k === 'cast') {
      const [a, by] = [of(b.by), f.mobs[b.by]]
      a.lit = 1; a.jump = 1; this.shake = 1
      this.float(a, by.t.ult.name?.zh ? this.word(by.t) : '', 'word')
      for (const [x, z] of b.cells) this.cells.push({ x, z, t: 0, c: HUE[by.t.hue] })
      this.say('launch', 200)
    } else if (b.k === 'down') { const a = of(b.who); a.gone = 0.01; this.spray(a.x, 0.5, a.z, f.mobs[b.who].side ? '#ffd8a0' : '#a8c8ff', 12); this.say('pop', 90) } else if (b.k === 'change') { const a = of(b.who); a.lit = 1.6; a.jump = 1; this.spray(a.x, 0.6, a.z, '#ffffff', 14, 2.6); this.say('morph', 400) } else if (b.k === 'miss') this.float(of(b.to), this.miss, 'miss')
    else if (b.k === 'over' && !this.told) { this.told = true; this.over() }
  }
  word: (t: Troop) => string = (t) => t.name.zh
}
const paint = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })
/** the raft, a rail for those who wait, lily pads, a lantern at each corner */
function raft(): G {
  const list: G[] = []
  for (let z = 0; z < SIZE; z++) for (let x = 0; x < SIZE; x++) list.push(put(block(0.97, 0.3, 0.97, 0.03), z < SIZE / 2 ? ((x + z) % 2 ? '#c98f7c' : '#d6a08c') : (x + z) % 2 ? '#8fb8a0' : '#a0c8b0', [x, -0.15, z]))
  const c = (SIZE - 1) / 2
  list.push(put(block(SIZE + 0.6, 0.3, SIZE + 0.6, 0.06), '#6a4630', [c, -0.36, c]))
  for (let x = 0; x < SIZE; x++) list.push(put(block(0.92, 0.2, 0.92, 0.04), x % 2 ? '#b98a5a' : '#c4965f', [x, -0.1, SIDE]))
  list.push(put(block(SIZE + 0.4, 0.2, 1.2, 0.05), '#6a4630', [c, -0.26, SIDE]))
  for (const [x, z] of [[-0.75, -0.75], [SIZE - 0.25, -0.75], [-0.75, SIZE - 0.25], [SIZE - 0.25, SIZE - 0.25]]) list.push(put(prism(0.09, 0.09, 1, 8), '#5a3a28', [x, 0, z]), put(prism(0.2, 0.2, 0.32, 8), '#ffd890', [x, 0.6, z]), put(prism(0.05, 0.28, 0.16, 8), '#c8402e', [x, 0.84, z]))
  for (let i = 0; i < 16; i++) { const a = i * 2.4; const r = 7 + (i % 5) * 1.3; list.push(put(prism(0.55 + (i % 3) * 0.2, 0.5 + (i % 3) * 0.2, 0.05, 11), i % 2 ? '#4a9a5a' : '#5aae62', [c + cos(a) * r * 1.25, -0.52, c + sin(a) * r])); if (i % 4 === 0) list.push(put(prism(0.05, 0.24, 0.24, 7), '#ff9ac0', [c + cos(a) * r * 1.25, -0.4, c + sin(a) * r])) }
  return mergeGeometries(list)
}
const fish = (): G => mergeGeometries([put(ball, '#fff4e8', [0, 0, 0], [0.16, 0.1, 0.42]), put(ball, '#ff7a2a', [0, 0.035, 0.2], [0.13, 0.085, 0.17]), put(ball, '#ff7a2a', [0.02, 0.04, -0.12], [0.1, 0.075, 0.13]), ...[-1, 1].flatMap((s) => [put(block(0.13, 0.015, 0.22, 0.005), '#ffb070', [s * 0.07, 0, -0.5], 1, [0, s * 0.45, 0]), put(block(0.15, 0.015, 0.09, 0.005), '#ffd8b8', [s * 0.19, -0.01, 0.12], 1, [0, s * 0.5, 0])])])
function Pond() {
  const top = useMemo(raft, [])
  const koi = useMemo(fish, [])
  const ref = useRef<THREE.InstancedMesh>(null)
  const o = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => () => { top.dispose(); koi.dispose() }, [top, koi])
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    // round and round, each at its own idea of a hurry
    for (let i = 0; i < 9; i++) { const v = (0.1 + (i % 4) * 0.035) * (i % 2 ? 1 : -1); const a = clock.elapsedTime * v + i * 0.8; const r = 6.6 + (i % 3) * 1.1; const wob = sin(clock.elapsedTime * 5 + i) * 0.16; o.position.set(3.5 + cos(a) * r * 1.2, -0.6, 3.8 + sin(a) * r); o.rotation.set(0, -a + (v > 0 ? 0 : PI) + wob, 0); o.scale.setScalar(1.1 + (i % 3) * 0.25); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <mesh rotation={[-PI / 2, 0, 0]} position={[3.5, -0.95, 3.5]}><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#17505a" roughness={0.35} metalness={0.1} /></mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[3.5, -0.56, 3.5]} renderOrder={1}><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#2f8a8a" transparent opacity={0.4} roughness={0.12} depthWrite={false} /></mesh>
      <instancedMesh ref={ref} args={[koi, undefined, 9]} frustumCulled={false}><meshStandardMaterial vertexColors roughness={0.5} /></instancedMesh>
      <mesh geometry={top}><meshStandardMaterial vertexColors roughness={0.7} /></mesh>
    </>
  )
}
const shared: { disc?: THREE.BufferGeometry; ring?: THREE.BufferGeometry; mats?: THREE.Material[] } = {}
function One({ show, d }: { show: Show; d: Doll }) {
  const [root, body, small, big, ring] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const look = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.08, side: THREE.DoubleSide, emissive: '#fff', emissiveIntensity: 0 })
    const of = (id: Parameters<typeof statue>[0], mode = 0) => { const s = statue(id, mode); return { ...s, lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(...s.color).multiplyScalar(0.6), side: THREE.DoubleSide }), mask: maskFor(id) } }
    return { mat, small: of(d.t.id), big: d.t.form ? of(d.t.form, d.t.mode) : null }
  }, [d.t])
  useEffect(() => () => { look.mat.dispose(); look.small.lamp.dispose(); look.big?.lamp.dispose() }, [look])
  shared.disc ??= new THREE.CylinderGeometry(0.4, 0.44, 0.07, 18)
  shared.ring ??= torus(0.44, 0.03).rotateX(PI / 2)
  shared.mats ??= [paint('#2f8ae0'), paint('#d8402e')]
  useFrame(({ clock }, raw) => {
    const [g, b] = [root.current, body.current]
    if (!g || !b) return
    const dt = min(0.05, raw)
    const [a, m, held] = [show.act(d.key, d.x, d.z), d.mob, show.hold?.key === d.key ? show.hold : null]
    let [x, z, y] = [d.x, d.z, 0]
    if (m) { const k = m.go * m.go * (3 - 2 * m.go); x = m.fx + (m.x - m.fx) * k; z = m.fz + (m.z - m.fz) * k; y = sin(m.go * PI) * 0.12 } else if (held) { x = held.x; z = held.z; y = 0.45 }
    const near = 1 - Math.exp(-dt * 16)
    if (m) { a.x = x; a.z = z } else { a.x += (x - a.x) * near; a.z += (z - a.z) * near }
    if (a.gone) a.gone = min(1, a.gone + dt * 2.6)
    g.visible = a.gone < 1
    // towards whoever it is about
    const foe = m && show.fight?.mobs[m.foe]
    const want = foe ? Math.atan2(foe.x - m.x, foe.z - m.z) : m ? (d.side ? 0 : PI) : REST
    a.yaw += Math.atan2(sin(want - a.yaw), cos(want - a.yaw)) * (1 - Math.exp(-dt * 9))
    const poke = sin(min(1, a.go) * PI) * (m && m.far > 2 ? -0.1 : 0.34)
    const far = Math.hypot(a.dx, a.dz) || 1
    g.position.set(a.x + (a.dx / far) * poke, 0, a.z + (a.dz / far) * poke)
    b.position.y = 0.07 + y + sin(min(1, a.jump) * PI) * 0.7
    b.rotation.set(sin(min(1, a.go) * PI) * (m && m.far > 2 ? -0.2 : 0.3) + (m && m.stun > 0 ? sin(clock.elapsedTime * 20) * 0.12 : 0), a.yaw, 0, 'YXZ')
    const s = 0.62 * (1 + (d.star - 1) * 0.14) * (m?.changed ? 1.1 : 1) * (1 - a.gone * 0.8)
    const breathe = sin(clock.elapsedTime * 3 + d.x * 2 + d.z) * 0.016
    b.scale.set(s * (1 - breathe), s * (1 + breathe * 2), s * (1 - breathe))
    if (small.current) small.current.visible = !(m?.changed && look.big)
    if (big.current) big.current.visible = !!m?.changed
    look.mat.emissive.set(a.hurt > 0.05 ? '#ff4030' : '#ffffff'); look.mat.emissiveIntensity = a.hurt * 0.55 + min(1, a.lit) * 0.6 + (m && m.stun > 0 ? 0.1 : 0)
    if (ring.current) ring.current.visible = show.picked === d.key || d.star > 1
  })
  return (
    <group ref={root}>
      <mesh geometry={shared.disc} material={shared.mats[d.side]} position={[0, 0.035, 0]} />
      <mesh ref={ring} geometry={shared.ring} position={[0, 0.08, 0]}><meshBasicMaterial color={d.star === 3 ? [2.4, 1.7, 0.4] : d.star === 2 ? [1.3, 1.5, 1.9] : [1.4, 1.4, 1.2]} toneMapped={false} /></mesh>
      <group ref={body}>{([[look.small, small], [look.big, big]] as const).map(([s, ref], i) => s && <group key={i} ref={ref} visible={!i}><mesh geometry={s.solid} material={look.mat} /><mesh geometry={s.glow} material={s.lamp} />{s.mask && <primitive object={s.mask} />}</group>)}</group>
    </group>
  )
}
/** what flies, what sparks, and the squares a big move comes down on */
function Bits({ show, open }: { show: Show; /** your half, while there is something in your hand */ open: boolean }) {
  const [dots, orbs, cells, half] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null)]
  const d = useMemo(() => ({ o: new THREE.Object3D(), c: new THREE.Color() }), [])
  useFrame(() => {
    const fill = <T,>(m: THREE.InstancedMesh | null, all: T[], most: number, f: (q: T, o: THREE.Object3D, c: THREE.Color) => void) => {
      if (!m) return
      m.count = min(most, all.length)
      for (let i = 0; i < m.count; i++) { d.o.rotation.set(0, 0, 0); f(all[i], d.o, d.c); d.o.updateMatrix(); m.setMatrixAt(i, d.o.matrix); m.setColorAt(i, d.c) }
      if (!m.count) return
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    fill(dots.current, show.puffs, 180, (q, o, c) => { o.position.set(q.x, q.y, q.z); o.scale.setScalar(q.s * (1 - q.t / q.T)); c.copy(q.c) })
    fill(orbs.current, show.shots, 24, (q, o, c) => { const k = q.t / q.T; o.position.set(q.by.x + (q.to.x - q.by.x) * k, 0.7 + sin(k * PI) * 0.35, q.by.z + (q.to.z - q.by.z) * k); o.scale.setScalar(0.11); c.set(q.c) })
    fill(cells.current, show.cells, 40, (q, o, c) => { o.position.set(q.x, 0.03, q.z); o.scale.setScalar(max(0.01, sin(min(1, q.t / 0.7) * PI)) * 1.05); c.set(q.c) })
    if (half.current) half.current.visible = open || !!show.hold
  })
  return (
    <>
      <instancedMesh ref={dots} args={[undefined, undefined, 180]} frustumCulled={false}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial /></instancedMesh>
      <instancedMesh ref={orbs} args={[undefined, undefined, 24]} frustumCulled={false}><icosahedronGeometry args={[1, 1]} /><meshBasicMaterial /></instancedMesh>
      <instancedMesh ref={cells} args={[undefined, undefined, 40]} frustumCulled={false}><boxGeometry args={[0.94, 0.04, 0.94]} /><meshBasicMaterial transparent opacity={0.65} depthWrite={false} /></instancedMesh>
      <mesh ref={half} rotation={[-PI / 2, 0, 0]} position={[(SIZE - 1) / 2, 0.015, SIZE * 0.75 - 0.5]} visible={false}><planeGeometry args={[SIZE, SIZE / 2]} /><meshBasicMaterial color="#8af0ff" transparent opacity={0.22} depthWrite={false} /></mesh>
    </>
  )
}
export type Tags = { heads: Map<string, HTMLElement>; air: HTMLElement | null }
function Lens({ show, tags, dolls }: { show: Show; tags: Tags; dolls: Doll[] }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  const up = useRef(new Map<number, HTMLElement>())
  useEffect(() => { const m = up.current; return () => { m.forEach((e) => e.remove()); m.clear() } }, [])
  const at = useRef({ far: 14, z: 4.2 })
  useFrame((_, raw) => {
    show.step(min(raw, 0.05))
    // tall screens stand further back; the shop needs its share at the bottom
    const wide = size.width / size.height
    const want = { far: wide < 0.8 ? 21.5 : wide < 1.2 ? 17 : 15.2, z: wide < 0.8 ? 6.4 : 6.3 }
    if (show.fight) { want.z -= wide < 0.8 ? 1.1 : 1.3; want.far *= 0.9 }
    const k = 1 - Math.exp(-min(raw, 0.05) * 5)
    at.current.far += (want.far - at.current.far) * k; at.current.z += (want.z - at.current.z) * k
    const q = show.shake * 0.05
    camera.position.set(3.5 + sin(show.shake * 40) * q, at.current.far * 0.86, at.current.z + at.current.far * 0.56 + cos(show.shake * 33) * q)
    camera.lookAt(3.5, 0, at.current.z)
    camera.updateMatrixWorld()
    const put2 = (el: HTMLElement, more = '') => { el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -100%)${more}` }
    for (const d of dolls) {
      const [el, a] = [tags.heads.get(d.key), show.acts.get(d.key)]
      if (!el || !a) continue
      el.style.opacity = a.gone ? '0' : '1'
      v.set(a.x, 1.02 + (d.star - 1) * 0.12, a.z).project(camera)
      put2(el)
      if (d.mob) { el.style.setProperty('--k', String(d.mob.hp / d.mob.max)); el.style.setProperty('--m', String(d.mob.mana / d.mob.full)); el.style.setProperty('--s', String(min(1, d.mob.shield / d.mob.max))) }
    }
    const all = up.current
    for (const f of show.floats) {
      let el = all.get(f.id)
      if (!el && tags.air) { el = document.createElement('b'); el.className = `fx ${f.kind}`; el.textContent = f.text; tags.air.append(el); all.set(f.id, el) }
      if (!el) continue
      v.set(f.x, f.y + f.t * 0.9, f.z).project(camera)
      put2(el); el.style.opacity = String(min(1, (0.8 - f.t) * 4))
    }
    for (const [id, el] of all) if (!show.floats.some((f) => f.id === id)) { el.remove(); all.delete(id) }
  })
  return null
}
/** which square a finger is on; the rail counts as z = 8 */
export type Touch = { x: number; z: number; rail: boolean; fx: number; fz: number }
function Fingers({ onDown, onMove, onUp }: { onDown: (q: Touch) => boolean; onMove: (q: Touch) => void; onUp: (q: Touch, moved: boolean) => void }) {
  const { gl, camera } = useThree()
  const act = useRef({ onDown, onMove, onUp })
  useEffect(() => { act.current = { onDown, onMove, onUp } })
  useEffect(() => {
    const el = gl.domElement
    const [ray, plane, at] = [new THREE.Raycaster(), new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3), new THREE.Vector3()]
    const of = (e: PointerEvent): Touch | null => { const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera); if (!ray.ray.intersectPlane(plane, at)) return null; const rail = at.z > SIZE - 0.2; return { x: Math.round(at.x), z: rail ? SIZE : Math.round(at.z), rail, fx: at.x, fz: at.z } }
    let from: { x: number; y: number; id: number; far: boolean } | null = null
    const down = (e: PointerEvent) => { const q = of(e); if (!q || from) return; from = { x: e.clientX, y: e.clientY, id: e.pointerId, far: false }; el.setPointerCapture(e.pointerId); act.current.onDown(q) }
    const move = (e: PointerEvent) => { if (!from || e.pointerId !== from.id) return; if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 9) from.far = true; const q = of(e); if (q && from.far) act.current.onMove(q) }
    const lift = (e: PointerEvent) => { if (!from || e.pointerId !== from.id) return; const { far } = from; from = null; const q = of(e); act.current.onUp(q ?? { x: -9, z: -9, rail: false, fx: 0, fz: 0 }, far) }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', lift)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', lift); el.removeEventListener('pointercancel', lift) }
  }, [gl, camera])
  return null
}
export function Raft({ show, dolls, tags, open, ...on }: { show: Show; dolls: Doll[]; tags: Tags; open: boolean } & Parameters<typeof Fingers>[0]) {
  return (
    <>
      <color attach="background" args={['#123c46']} />
      <fog attach="fog" args={['#123c46', 20, 46]} />
      <hemisphereLight args={['#e8fbff', '#3a6a5a', 1.7]} />
      <directionalLight position={[1, 12, 10]} intensity={2.2} color="#fff4dc" />
      <directionalLight position={[-7, 6, -6]} intensity={0.8} color="#8ad8ff" />
      <Pond />
      {dolls.map((d) => <One key={d.key} show={show} d={d} />)}
      <Bits show={show} open={open} />
      <Lens show={show} tags={tags} dolls={dolls} />
      <Fingers {...on} />
    </>
  )
}
