import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Sound } from '../life'
import { ELS, type El, LINES, type LineId, type Stage, stageOf } from '../mon'
import type { Fighter, MonWar, Note } from '../monwar'
import { Pet } from '../Pet'
import { bone, type G, prism, put, rock } from '../shape'
import { Solid } from '../areas/shared'

/** The field: nine squares a side, whoever stands on them, and everything that flies between them. */
const { sin, cos, min, max, PI } = Math
export type Ground = 'grass' | 'sea' | 'stone' | 'snow' | 'night' | 'street'
const LOOK: Record<Ground, { sky: [string, string]; floor: string; rim: string; bits: string; light: string }> = {
  grass: { sky: ['#5fb0e8', '#dff2e0'], floor: '#7cbf62', rim: '#4f8f48', bits: '#3f8a45', light: '#fff4d8' },
  sea: { sky: ['#2f8ad0', '#d8f4f0'], floor: '#ead9a8', rim: '#4ab0c8', bits: '#e8806a', light: '#fff8e8' },
  stone: { sky: ['#e8955a', '#ffe2b0'], floor: '#b98f62', rim: '#8a5f42', bits: '#7a5038', light: '#ffe0b0' },
  snow: { sky: ['#7ab4e0', '#eef8ff'], floor: '#e6f0f6', rim: '#a8c8dc', bits: '#8ab8d8', light: '#f4faff' },
  night: { sky: ['#141030', '#4a3a78'], floor: '#4a4a6e', rim: '#2c2a4a', bits: '#8a6ad8', light: '#c8c0ff' },
  street: { sky: ['#4a8ac8', '#ffe8c8'], floor: '#b8b4a8', rim: '#8a8478', bits: '#c86a4a', light: '#fff0d8' },
}
export const spotOf = (side: 0 | 1, at: number): [number, number] => [(side ? 1 : -1) * (1.55 + Math.floor(at / 3) * 1.62 + (at % 3 === 1 ? 0 : 0.28)), ((at % 3) - 1) * 1.85]
const TALL = [0.95, 1.25, 1.55]
type Act = { u: Fighter; x: number; z: number; dx: number; dz: number; /** into its step, 0 … 1 */ go: number; flash: number; jolt: number; gone: number; caught: number; hop: number; hp: number; shield: number; rage: number }
type Puff = { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; T: number; s: number; c: THREE.Color; g: number }
type Bolt = { a: [number, number, number]; b: [number, number, number]; t: number; T: number; c: string; s: number; up: number }
type Ring = { x: number; z: number; t: number; T: number; c: string; r: number }
type Float = { id: number; who: number; x: number; y: number; z: number; t: number; text: string; kind: string }
type Beat = { t: number; T: number; at: number; hit: boolean; move: Extract<Note, { kind: 'move' }> | null; notes: Note[] }
export type Told = { ail: (a: string) => string; up: (a: string) => string; rise: string; slip: string; skip: string }
/** plays back what the rules have already decided */
export class Field {
  acts = new Map<number, Act>()
  puffs: Puff[] = []
  bolts: Bolt[] = []
  rings: Ring[] = []
  floats: Float[] = []
  speed = 1
  shake = 0
  /** a big one is being announced */
  big: { who: number; t: number } | null = null
  /** who can be tapped, and who is meant */
  aims: number[] = []
  on = -1
  turn = -1
  /** the ball, in the air or on the ground */
  ball: { x: number; y: number; z: number; t: number; to: Act; won: boolean } | null = null
  /** what they have become since */
  forms = new Map<number, { line: LineId; stage: Stage }>()
  ding: (s: Sound) => void = () => {}
  idle: () => void = () => {}
  onRound: (n: number) => void = () => {}
  onBig: (f: Fighter) => void = () => {}
  told: Told
  private beats: Beat[] = []
  private beat: Beat | null = null
  private ids = 0
  private quiet = true
  constructor(w: MonWar, told: Told) {
    this.told = told
    for (const u of w.all) { const [x, z] = spotOf(u.side, u.at); this.acts.set(u.n, { u, x, z, dx: 0, dz: 0, go: 0, flash: 0, jolt: 0, gone: 0, caught: 0, hop: 0, hp: u.s.hp, shield: 0, rage: 0 }) }
  }
  get busy() { return !this.quiet }
  /** what has just happened, cut into beats */
  push(notes: Note[]) {
    let b: Beat | null = null
    const open = (move: Beat['move'], T: number, at: number) => { b = { t: 0, T, at, hit: false, move, notes: [] }; this.beats.push(b) }
    for (const n of notes) {
      if (n.kind === 'move') open(n, n.big ? 1.75 : 0.86, n.big ? 1.05 : 0.4)
      else if (n.kind === 'round') open(null, 0.5, 0)
      else if (n.kind === 'caught' || n.kind === 'slipped') open(null, n.kind === 'caught' ? 2.3 : 1.5, 0)
      else if (!b) open(null, 0.55, 0.02)
      b!.notes.push(n)
    }
    this.quiet = false
  }
  float(a: Act, text: string, kind: string) { this.floats.push({ id: ++this.ids, who: a.u.n, x: a.x + (Math.random() - 0.5) * 0.4, y: TALL[stageOf(a.u.lv)], z: a.z, t: 0, text, kind }) }
  burst(x: number, y: number, z: number, c: string, n: number, v = 2.6, s = 0.12, g = 5) {
    const q = new THREE.Color(c)
    for (let i = 0; i < n && this.puffs.length < 260; i++) { const [a, e] = [Math.random() * PI * 2, Math.random() * 1.4 - 0.2]; const k = v * (0.4 + Math.random() * 0.8); this.puffs.push({ x, y, z, vx: cos(a) * cos(e) * k, vy: sin(e) * k + 1, vz: sin(a) * cos(e) * k, t: 0, T: 0.4 + Math.random() * 0.45, s: s * (0.6 + Math.random() * 0.8), c: q.clone().multiplyScalar(1 + Math.random() * 0.9), g }) }
  }
  private colour(a: Act) { return ELS[LINES[a.u.line].el].color }
  private apply(n: Note) {
    if (n.kind === 'round') return this.onRound(n.n)
    if (n.kind === 'over' || n.kind === 'move') return
    const a = this.acts.get(n.who)
    if (!a) return
    if (n.kind === 'hurt') {
      const soak = min(a.shield, n.n)
      a.shield -= soak
      a.hp = max(0, a.hp - (n.n - soak)); a.flash = 1; a.jolt = 1
      this.float(a, String(n.n), n.crit ? 'crit' : n.edge > 1.3 ? 'strong' : n.edge < 0.75 ? 'weak' : 'hurt')
      this.burst(a.x, 0.7, a.z, this.colour(this.acts.get(n.by) ?? a), n.crit ? 22 : 11)
      if (n.crit) this.shake = 1
      this.ding(n.soaked ? 'clang' : n.crit ? 'boom' : 'slap')
    } else if (n.kind === 'heal') { a.hp = min(a.u.s.hp, a.hp + n.n); this.float(a, `+${n.n}`, 'heal'); this.burst(a.x, 0.3, a.z, '#8af09a', 8, 1.2, 0.08, -2) }
    else if (n.kind === 'shield') { a.shield += n.n; this.rings.push({ x: a.x, z: a.z, t: 0, T: 0.6, c: '#a8e0ff', r: 0.9 }) }
    else if (n.kind === 'ail') { this.float(a, this.told.ail(n.ail), 'word') }
    else if (n.kind === 'up') { this.float(a, this.told.up(n.what), 'word up'); a.hop = 1 }
    else if (n.kind === 'skip') this.float(a, this.told.skip, 'word')
    else if (n.kind === 'rise') { this.float(a, this.told.rise, 'word up'); a.hp = 1 }
    else if (n.kind === 'down') { a.hp = 0; a.gone = 0.001; this.burst(a.x, 0.5, a.z, '#ffffff', 16, 2, 0.14, 1); this.ding('pop') }
    else if (n.kind === 'caught' || n.kind === 'slipped') { this.ball = { x: a.x, y: 3, z: a.z, t: 0, to: a, won: n.kind === 'caught' }; this.ding('swing') }
  }
  private launch(b: Beat) {
    const m = b.move!
    const a = this.acts.get(m.who)!
    const [c, big] = [this.colour(a), m.big]
    const aim = (m.big ? LINES[a.u.line].ult : LINES[a.u.line].hit).aim
    const to = m.at.map((n) => this.acts.get(n)!).filter(Boolean)
    if (!to.length) return
    a.hop = 0.6
    if (aim === 'us') { for (const f of to) { this.rings.push({ x: f.x, z: f.z, t: 0, T: 0.9, c, r: 1.1 }); this.burst(f.x, 0.1, f.z, c, 14, 1.4, 0.1, -3) } this.ding('morph'); return }
    if (aim === 'near' && !big) { a.go = 0.001; const f = to[0]; a.dx = f.x - a.x; a.dz = f.z - a.z; this.ding('swing'); return }
    const from: [number, number, number] = [a.x, 0.85, a.z]
    const wait = b.at - b.t
    if (aim === 'all') { for (const f of to) for (let i = 0; i < 4; i++) this.bolts.push({ a: [f.x + (Math.random() - 0.5) * 2, 6 + i * 1.4, f.z + (Math.random() - 0.5) * 2], b: [f.x + (Math.random() - 0.5) * 0.6, 0.3, f.z + (Math.random() - 0.5) * 0.6], t: -i * 0.05, T: wait, c, s: 0.3, up: 0 }); this.ding('beam') }
    else for (const f of to) for (let i = 0; i < (big ? 6 : 1); i++) this.bolts.push({ a: from, b: [f.x, 0.75, f.z], t: -i * 0.05, T: wait, c, s: big ? 0.34 : 0.2, up: aim === 'far' ? 1.5 : 0.25 })
    this.ding(big ? 'beam' : 'whirr')
    if (big) { a.go = 0.001; a.dx = a.u.side ? -1.4 : 1.4; a.dz = 0 }
  }
  step(raw: number) {
    const dt = raw * this.speed
    this.shake = max(0, this.shake - raw * 3)
    const b = this.beat ?? (this.beat = this.beats.shift() ?? null)
    if (b) {
      if (b.t === 0 && b.move) { const a = this.acts.get(b.move.who)!; if (b.move.big) { this.big = { who: b.move.who, t: 0 }; this.onBig(a.u); this.ding('mark'); this.burst(a.x, 0.2, a.z, this.colour(a), 26, 2.2, 0.12, -3) } else { this.launch(b); (b as Beat & { sent?: true }).sent = true } }
      b.t += dt
      if (b.move?.big && b.t > 0.55 && !(b as Beat & { sent?: true }).sent) { (b as Beat & { sent?: true }).sent = true; this.launch(b) }
      if (!b.hit && b.t >= b.at) {
        b.hit = true
        if (b.move?.big) { this.shake = 1; for (const n of b.move.at) { const f = this.acts.get(n); if (f && LINES[this.acts.get(b.move.who)!.u.line].ult.aim !== 'us') this.rings.push({ x: f.x, z: f.z, t: 0, T: 0.5, c: this.colour(this.acts.get(b.move.who)!), r: 1.5 }) } }
        if (b.move) { const a = this.acts.get(b.move.who)!; a.rage = b.move.big ? 0 : min(100, a.rage + 34) }
        for (const n of b.notes) this.apply(n)
      }
      if (b.t >= b.T) { this.beat = null; this.big = null; if (!this.beats.length) this.sync() }
    } else if (!this.quiet) { this.quiet = true; this.idle() }
    for (const a of this.acts.values()) {
      if (a.go > 0) { a.go += dt / 0.62; if (a.go >= 1) a.go = 0 }
      a.flash = max(0, a.flash - dt * 5); a.jolt = max(0, a.jolt - dt * 4); a.hop = max(0, a.hop - dt * 2.4)
      if (a.gone) a.gone = min(1, a.gone + dt * 2)
    }
    if (this.big) this.big.t += dt
    const q = this.ball
    if (q) {
      const was = q.t
      q.t += dt
      if (was < 0.4 && q.t >= 0.4) { this.burst(q.x, 0.7, q.z, '#ffffff', 18, 2.4); this.ding('pop') }
      q.to.caught = q.t < 0.4 ? 0 : q.won || q.t < 1.2 ? min(1, (q.t - 0.4) * 5) : max(0, 1 - (q.t - 1.2) * 6)
      for (const k of [0.8, 1.15, 1.5]) if ((q.won || k < 1) && was < k && q.t >= k) this.ding('clang')
      if (!q.won && was < 1.2 && q.t >= 1.2) { this.burst(q.x, 0.4, q.z, '#ff8a6a', 16); this.float(q.to, this.told.slip, 'word'); this.ding('miss') }
      if (q.won && was < 1.85 && q.t >= 1.85) { this.burst(q.x, 0.3, q.z, '#ffe27a', 30, 3); this.ding('gold') }
      if (q.t > (q.won ? 2.3 : 1.4)) this.ball = null
    }
    for (const p of this.puffs) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y = max(0.03, p.y + p.vy * dt); p.z += p.vz * dt }
    for (const p of this.bolts) { p.t += dt; if (p.t > 0 && Math.random() < 0.5) { const k = min(1, p.t / p.T); this.puffs.push({ x: p.a[0] + (p.b[0] - p.a[0]) * k, y: p.a[1] + (p.b[1] - p.a[1]) * k + sin(k * PI) * p.up, z: p.a[2] + (p.b[2] - p.a[2]) * k, vx: 0, vy: 0, vz: 0, t: 0, T: 0.3, s: p.s * 0.5, c: new THREE.Color(p.c), g: 0 }) } }
    for (const p of this.rings) p.t += dt
    for (const p of this.floats) p.t += raw * (this.speed > 1 ? 1.4 : 1)
    this.puffs = this.puffs.filter((p) => p.t < p.T); this.bolts = this.bolts.filter((p) => p.t < p.T); this.rings = this.rings.filter((p) => p.t < p.T); this.floats = this.floats.filter((p) => p.t < 1)
  }
  /** the picture and the rules agree again */
  private sync() { for (const a of this.acts.values()) Object.assign(a, { hp: a.u.hp, shield: a.u.shield, rage: a.u.rage }) }
}
function One({ field, a, form }: { field: Field; a: Act; form: { line: LineId; stage: Stage } }) {
  const face = a.u.side ? -PI / 2 : PI / 2
  return <Pet whole who={a.u.n} line={form.line} stage={form.stage} hurt={() => a.flash * 0.9} pose={(g, t) => {
    const poke = a.go > 0 ? (a.go < 0.55 ? THREE.MathUtils.smoothstep(a.go, 0, 0.55) : 1 - THREE.MathUtils.smoothstep(a.go, 0.6, 1)) : 0
    const near = Math.hypot(a.dx, a.dz) || 1
    const k = max(0, near - 1.05) / near
    const s = (1 - a.gone) * (1 - a.caught) * [1.12, 1, 0.84][form.stage]
    g.visible = s > 0.02
    g.scale.setScalar(max(0.01, s))
    const back = sin(a.jolt * PI) * 0.22 * (a.u.side ? 1 : -1)
    g.position.set(a.x + a.dx * k * poke + back, 0.06 + sin(poke * PI) * 0.35 + sin(a.hop * PI) * 0.4 + Math.abs(sin(t * 2.1 + a.u.n)) * 0.035 - a.gone * 0.3, a.z + a.dz * k * poke)
    g.rotation.set(poke * 0.18, face + (field.turn === a.u.n ? sin(t * 3) * 0.08 : 0), a.gone * 1.2, 'YXZ')
  }} />
}
function Bits({ field }: { field: Field }) {
  const [dots, orbs, rings, marks, ball] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null)]
  const d = useMemo(() => ({ o: new THREE.Object3D(), c: new THREE.Color() }), [])
  useFrame(({ clock }) => {
    const fill = <T,>(m: THREE.InstancedMesh | null, all: T[], most: number, f: (q: T, o: THREE.Object3D, c: THREE.Color) => void) => {
      if (!m) return
      m.count = min(most, all.length)
      for (let i = 0; i < m.count; i++) { d.o.rotation.set(0, 0, 0); f(all[i], d.o, d.c); d.o.updateMatrix(); m.setMatrixAt(i, d.o.matrix); m.setColorAt(i, d.c) }
      if (!m.count) return
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    fill(dots.current, field.puffs, 300, (q, o, c) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.t * 8, q.x, 0); o.scale.setScalar(max(0.001, q.s * (1 - q.t / q.T))); c.copy(q.c) })
    fill(orbs.current, field.bolts.filter((q) => q.t > 0), 60, (q, o, c) => { const k = min(1, q.t / q.T); o.position.set(q.a[0] + (q.b[0] - q.a[0]) * k, q.a[1] + (q.b[1] - q.a[1]) * k + sin(k * PI) * q.up, q.a[2] + (q.b[2] - q.a[2]) * k); o.rotation.set(q.t * 9, q.t * 7, 0); o.scale.setScalar(q.s); c.set(q.c).multiplyScalar(1.9) })
    fill(rings.current, field.rings, 24, (q, o, c) => { const k = q.t / q.T; o.position.set(q.x, 0.09 + k * 0.3, q.z); o.rotation.set(-PI / 2, 0, 0); o.scale.setScalar(max(0.01, q.r * (0.3 + k))); c.set(q.c).multiplyScalar(2.2 * (1 - k)) })
    const now = [...(field.busy ? [] : field.aims.map((n) => ({ n, c: n === field.on ? '#ff5a3a' : '#ffb08a', s: n === field.on ? 0.82 + sin(clock.elapsedTime * 6) * 0.05 : 0.7 }))), ...(field.turn >= 0 && !field.busy ? [{ n: field.turn, c: '#9af0ff', s: 0.78 }] : [])]
    fill(marks.current, now, 16, (q, o, c) => { const a = field.acts.get(q.n)!; o.position.set(a.x, 0.075, a.z); o.rotation.set(-PI / 2, 0, clock.elapsedTime * 0.8); o.scale.setScalar(q.s); c.set(q.c).multiplyScalar(1.7) })
    const b = field.ball
    if (ball.current) {
      ball.current.visible = !!b
      if (b) { const k = min(1, b.t / 0.4); const fall = b.t < 0.4 ? 0 : min(1, (b.t - 0.4) * 4); ball.current.position.set(b.x - (1 - k) * 4.5, 0.85 * k + sin(k * PI) * 1.6 + (1 - k) * 0.6 - fall * 0.62, b.z); ball.current.rotation.set(0, 0, b.t < 0.4 ? -b.t * 22 : sin(b.t * 18) * 0.5 * (b.t % 0.36 < 0.2 ? 1 : 0)) }
    }
  })
  return (
    <>
      <instancedMesh ref={dots} args={[undefined, undefined, 300]} frustumCulled={false}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={orbs} args={[undefined, undefined, 60]} frustumCulled={false}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={rings} args={[undefined, undefined, 24]} frustumCulled={false}><ringGeometry args={[0.8, 1, 28]} /><meshBasicMaterial transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} blending={THREE.AdditiveBlending} /></instancedMesh>
      <instancedMesh ref={marks} args={[undefined, undefined, 16]} frustumCulled={false}><ringGeometry args={[0.84, 1, 6]} /><meshBasicMaterial transparent opacity={0.9} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></instancedMesh>
      <group ref={ball} visible={false}>
        <Solid rough={0.3} build={() => [put(prism(0.2, 0.2, 0.03, 10), '#17202c'), put(rock, '#f0663a', [0, 0.05, 0], [0.19, 0.16, 0.19]), put(rock, '#f4f8fc', [0, -0.05, 0], [0.19, 0.16, 0.19])]} />
      </group>
    </>
  )
}
export type MonTags = { bars: Map<number, HTMLElement>; air: HTMLElement | null }
function Eye({ field, tags }: { field: Field; tags: MonTags }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  const up = useRef(new Map<number, HTMLElement>())
  const at = useRef({ x: 0, z: 0, k: 1 })
  useEffect(() => { const m = up.current; return () => { m.forEach((e) => e.remove()); m.clear() } }, [])
  useFrame(({ clock }, raw) => {
    const dt = min(raw, 0.05)
    field.step(dt)
    const wide = size.width / size.height
    const tall = wide < 0.85
    // a big one is looked at
    const who = field.big && field.acts.get(field.big.who)
    const close = who && field.big!.t < 0.62
    const [tx, tz, tk] = close ? [who.x * 0.55, who.z * 0.5, 0.72] : [0, 0, 1]
    const k = 1 - Math.exp(-dt * 6)
    const c = at.current
    c.x += (tx - c.x) * k; c.z += (tz - c.z) * k; c.k += (tk - c.k) * k
    const q = field.shake * 0.09
    const t = clock.elapsedTime
    // tall screens look along the field, wide ones across it
    if (tall) camera.position.set((-14.2 * c.k) + c.x + sin(t * 50) * q, 14.2 * c.k, c.z + cos(t * 43) * q)
    else { const far = (wide < 1.35 ? 1.35 / wide : 1) * 1.1 * c.k; camera.position.set(c.x + sin(t * 0.25) * 0.25 + sin(t * 50) * q, 5.7 * far, 10.2 * far + c.z + cos(t * 43) * q) }
    camera.lookAt(c.x + (tall ? -0.9 : 0), tall ? 0 : 0.35, c.z)
    camera.updateMatrixWorld()
    const put2 = (el: HTMLElement) => { el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -100%)` }
    for (const a of field.acts.values()) {
      const el = tags.bars.get(a.u.n)
      if (!el) continue
      el.style.opacity = a.gone || a.caught > 0.5 ? '0' : '1'
      v.set(a.x, TALL[field.forms.get(a.u.n)?.stage ?? stageOf(a.u.lv)] + 0.12, a.z).project(camera)
      put2(el)
      el.style.setProperty('--k', String(a.hp / a.u.s.hp)); el.style.setProperty('--m', String(a.rage / 100)); el.style.setProperty('--s', String(min(1, a.shield / a.u.s.hp)))
      el.classList.toggle('full', a.rage >= 100)
    }
    const all = up.current
    for (const f of field.floats) {
      let el = all.get(f.id)
      if (!el && tags.air) { el = document.createElement('b'); el.className = `fx ${f.kind}`; el.textContent = f.text; tags.air.append(el); all.set(f.id, el) }
      if (!el) continue
      v.set(f.x, f.y + f.t * 0.8, f.z).project(camera)
      put2(el); el.style.opacity = String(min(1, (1 - f.t) * 4))
    }
    for (const [id, el] of all) if (!field.floats.some((f) => f.id === id)) { el.remove(); all.delete(id) }
  })
  return null
}
const rnd = (i: number) => { const s = sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s) }
const scenery = (q: (typeof LOOK)[Ground], kind: Ground) => (): G[] => {
  const out: G[] = [put(prism(8.4, 7.2, 1.4, 14), q.rim, [0, -0.86, 0]), put(prism(8.1, 8.3, 0.2, 14), q.floor, [0, -0.08, 0])]
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * PI * 2
    const r = 7 + rnd(i) * 0.9
    const s = 0.35 + rnd(i + 5) * 0.75
    const [x, z] = [cos(a) * r, sin(a) * r]
    // nothing tall between you and them
    if (z > 3.4 || x < -5.6) { out.push(put(rock, q.bits, [x, 0.08, z], [0.16, 0.12, 0.16])); continue }
    if (kind === 'grass' || kind === 'night' || kind === 'street') out.push(bone('#6a4a30', [x, 0, z], [x, s * 1.3, z], 0.09, 0.06), put(rock, i % 3 ? q.bits : q.rim, [x, s * 1.7, z], [s * 0.8, s, s * 0.8]))
    else out.push(put(prism(s * 0.18, s * 0.55, s * 2.6, 5), i % 3 ? q.bits : q.rim, [x, s * 1.1, z], 1, [rnd(i) * 0.3 - 0.15, i, rnd(i + 2) * 0.3 - 0.15]))
  }
  return out
}
const squares = (): G[] => ([0, 1] as const).flatMap((side) => Array.from({ length: 9 }, (_, at) => { const [x, z] = spotOf(side, at); return put(prism(0.8, 0.86, 0.05, 6), side ? '#e8a48a' : '#a4d4ec', [x, 0.035, z]) }))
export function Stage({ field, ground, tags, onTap, onHover, n }: { field: Field; ground: Ground; tags: MonTags; onTap: (n: number) => void; onHover: (n: number) => void; /** changes when somebody has become somebody else */ n: number }) {
  const q = LOOK[ground]
  const dome = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(q.sky[0]) }, b: { value: new THREE.Color(q.sky[1]) } }, vertexShader: 'varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 a; uniform vec3 b; varying float y; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.35, .5, y)), 1.);\n#include <colorspace_fragment>\n}' }), [q])
  void n
  return (
    <>
      <mesh material={dome} scale={60}><sphereGeometry args={[1, 20, 14]} /></mesh>
      <hemisphereLight args={['#ffffff', q.rim, ground === 'night' ? 1.1 : 1.5]} />
      <directionalLight position={[4, 9, 6]} intensity={ground === 'night' ? 1.4 : 2.4} color={q.light} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-normalBias={0.05} shadow-bias={-0.0006} />
      <Solid whole rough={0.85} build={scenery(q, ground)} />
      <Solid whole rough={0.7} build={squares} />
      {[...field.acts.values()].map((a) => (
        <group key={a.u.n}>
          <One field={field} a={a} form={field.forms.get(a.u.n) ?? { line: a.u.line, stage: stageOf(a.u.lv) }} />
          <mesh position={[a.x, 0.75, a.z]} visible={false} onClick={(e) => { e.stopPropagation(); onTap(a.u.n) }} onPointerOver={() => onHover(a.u.n)}><cylinderGeometry args={[0.8, 0.8, 1.7, 6]} /></mesh>
        </group>
      ))}
      <Bits field={field} />
      <Eye field={field} tags={tags} />
    </>
  )
}
export const tint = (el: El) => ELS[el].color
