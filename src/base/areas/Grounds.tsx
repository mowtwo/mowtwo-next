// oxlint-disable react/only-export-components
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { softDot } from '../../eggs/parts'
import { useLocale } from '../../i18n/context'
import { air } from '../air'
import { HOUSES, ARCADE, GYMNASIUM, NAMES, WAYS } from '../campus'
import type { Game } from '../game'
import { ball, block, bone, box, cone, flat, type G, hull, pair, prism, put, type V3 } from '../shape'
import { ground, type Piece, PIECES } from './Campus'
import { Lamp, Open, outdoors } from './sky'

/** What makes a campus out of a lot of buildings: they arrive as you come near, the lamps come on, and people walk about. */

/* ---------------- a bit at a time ---------------- */
const CELL = [11.2, 9.4]
/** build it when you are this near its edge, forget it again when you are this far */
const [NEAR, AWAY] = [13, 21]
type Cell = { x0: number; x1: number; z0: number; z1: number; far: THREE.Mesh; near: THREE.Mesh | null; todo: Piece[]; done: number; parts: G[] }
const material = () => outdoors(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.64, metalness: 0.12, side: THREE.DoubleSide }), false)
export function Quarter({ game }: { game: Game }) {
  const { cells, group, mat } = useMemo(() => {
    const [byCell, mat, group] = [new Map<string, Piece[]>(), material(), new THREE.Group()]
    for (const p of PIECES) { const k = `${Math.floor(p.x / CELL[0])},${Math.floor(p.z / CELL[1])}`; byCell.set(k, [...(byCell.get(k) ?? []), p]) }
    const mesh = (g: G[]) => { const m = new THREE.Mesh(g.length ? mergeGeometries(g) : new THREE.BufferGeometry(), mat); m.castShadow = m.receiveShadow = true; return m }
    const cells = [...byCell.values()].map((todo): Cell => {
      const [xs, zs] = [todo.map((p) => p.x), todo.map((p) => p.z)]
      const far = mesh(todo.flatMap((p) => p.far()))
      group.add(far)
      return { x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, z0: Math.min(...zs) - 1, z1: Math.max(...zs) + 1, far, near: null, todo, done: 0, parts: [] }
    })
    return { cells, group, mat }
  }, [])
  useEffect(() => () => { for (const c of cells) { c.far.geometry.dispose(); c.near?.geometry.dispose() } mat.dispose() }, [cells, mat])
  const born = useRef(0)
  useFrame(() => {
    born.current += 1
    let [best, least]: [Cell | null, number] = [null, NEAR]
    for (const c of cells) {
      const d = Math.hypot(Math.max(c.x0 - game.x, 0, game.x - c.x1), Math.max(c.z0 - game.z, 0, game.z - c.z1))
      if (c.near && d > AWAY) { group.remove(c.near); c.near.geometry.dispose(); Object.assign(c, { near: null, done: 0, parts: [] }); c.far.visible = true }
      if (!c.near && d < least) [best, least] = [c, d]
    }
    if (!best) return
    // while the doors are still opening it may take longer; after that, never enough to notice
    const until = performance.now() + (born.current < 30 ? 14 : 3)
    do best.parts.push(...best.todo[best.done++].build()); while (best.done < best.todo.length && performance.now() < until)
    if (best.done < best.todo.length) return
    best.near = new THREE.Mesh(mergeGeometries(best.parts), mat)
    best.near.castShadow = best.near.receiveShadow = true
    best.parts = []
    best.far.visible = false
    group.add(best.near)
  })
  return (
    <>
      <primitive object={group} />
      <Open build={ground} />
      <Lamp build={() => PIECES.flatMap((p) => p.lit?.() ?? [])} day={[0.36, 0.54, 0.64]} night={[2.1, 1.5, 0.7]} />
    </>
  )
}

/* ---------------- street lamps ---------------- */
/** for something about two metres tall in a world of ones; `s` for a smaller one. `at`: x, z, and which way it leans */
export function StreetLamps({ at, s = 1 }: { at: [number, number, number][]; s?: number }) {
  const pools = useRef<THREE.InstancedMesh>(null)
  const m = useMemo(() => {
    const dot = softDot()
    const heads = at.map(([x, z, a]): V3 => [x + Math.sin(a) * 0.62 * s, 3.02 * s, z + Math.cos(a) * 0.62 * s])
    const halo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(heads.flat(), 3))
    return { dot, heads, halo }
  }, [at, s])
  const [glow, spill] = [useRef<THREE.PointsMaterial>(null), useRef<THREE.MeshBasicMaterial>(null)]
  useEffect(() => {
    const d = new THREE.Object3D()
    d.rotation.set(...flat)
    m.heads.forEach(([x, , z], i) => { d.position.set(x, 0.03 + (i % 3) * 0.002, z); d.scale.setScalar(4.6 * s); d.updateMatrix(); pools.current?.setMatrixAt(i, d.matrix) })
    if (pools.current) pools.current.instanceMatrix.needsUpdate = true
  }, [m, s])
  useFrame(() => {
    const on = Math.max(air.night, air.dusk > 0.5 ? (air.dusk - 0.5) * 0.9 : 0, air.grey * 0.45)
    // rain hangs in the light, fog fills it, snow and wet ground throw it back
    if (glow.current) { glow.current.opacity = on * (0.34 + air.fog * 0.4 + air.rain * 0.2 + air.snow * 0.2); glow.current.size = (1.3 + air.fog * 2 + air.rain * 0.6 + air.snow * 0.5) * s }
    if (spill.current) { spill.current.opacity = on * (0.42 + air.wet * 0.2 + air.white * 0.12) * (1 - air.fog * 0.3); spill.current.visible = on > 0.02 }
  })
  return (
    <>
      <Open rough={0.6} build={() => at.flatMap(([x, z, a]) => [put(prism(0.09, 0.15, 0.26, 8), '#39424c', [0, 0.13, 0]), bone('#4a5560', [0, 0.2, 0], [0, 2.9, 0], 0.05, 0.034), bone('#4a5560', [0, 2.86, 0], [0, 3.1, 0.26], 0.032, 0.026), bone('#4a5560', [0, 3.1, 0.26], [0, 3.1, 0.52], 0.026, 0.024), put(block(0.2, 0.07, 0.4, 0.02), '#39424c', [0, 3.09, 0.64])].map((g) => g.scale(s, s, s).rotateY(a).translate(x, 0, z)))} />
      <Lamp build={() => at.map(([x, z, a]) => put(box, '#fff', [0, 3.04, 0.64], [0.15, 0.04, 0.33]).scale(s, s, s).rotateY(a).translate(x, 0, z))} day={[0.72, 0.72, 0.68]} night={[3.4, 2.5, 1.2]} />
      <points geometry={m.halo} frustumCulled={false}><pointsMaterial ref={glow} map={m.dot} color="#ffd08a" size={1.3 * s} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      <instancedMesh ref={pools} args={[undefined, undefined, at.length]} frustumCulled={false}><planeGeometry /><meshBasicMaterial ref={spill} map={m.dot} color="#ffb860" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} polygonOffset polygonOffsetFactor={-3} /></instancedMesh>
    </>
  )
}

/* ---------------- what is written over the doors ---------------- */
export function Names() {
  const { locale } = useLocale()
  const { map, g } = useMemo(() => {
    const [W, H, rows] = [1024, 1536, Math.ceil(NAMES.length / 2)]
    const c = document.createElement('canvas')
    Object.assign(c, { width: W, height: H })
    const x = c.getContext('2d')!
    const [cw, ch] = [W / 2, H / rows]
    const parts = NAMES.map((n, i) => {
      const [u, v] = [(i % 2) * cw, Math.floor(i / 2) * ch]
      x.fillStyle = ['#7a2430', '#2f4a6a', '#3a5a44'][i % 3]; x.fillRect(u, v, cw, ch); x.strokeStyle = 'rgba(255,240,210,.7)'; x.lineWidth = 5; x.strokeRect(u + 9, v + 9, cw - 18, ch - 18)
      x.fillStyle = '#fff0cc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${locale === 'zh' ? 66 : 50}px "Kaiti SC", STKaiti, system-ui, sans-serif`; x.fillText(locale === 'zh' ? n.zh : n.en, u + cw / 2, v + ch / 2 + 3, cw - 50)
      const h = [...HOUSES, { ...GYMNASIUM, turn: 0 }, { ...ARCADE, turn: 0 }].find((q) => q.x === n.at[0] && q.z === n.at[1])!
      const p = new THREE.PlaneGeometry(1.42, 0.355)
      const uv = p.getAttribute('uv')
      for (let k = 0; k < 4; k++) uv.setXY(k, (u + uv.getX(k) * cw) / W, 1 - (v + (1 - uv.getY(k)) * ch) / H)
      const big = h.x === GYMNASIUM.x || h.x === ARCADE.x
      return p.translate(0, big ? 1.66 : 1.3, h.d / 2 + (big ? 0.12 : 0.1)).rotateY(h.turn ?? 0).translate(h.x, 0, h.z)
    })
    const map = new THREE.CanvasTexture(c)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    return { map, g: mergeGeometries(parts) }
  }, [locale])
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  useFrame(() => { if (mat.current) mat.current.emissiveIntensity = Math.max(air.night, air.grey * 0.4) * 0.75 })
  return <mesh geometry={g}><meshStandardMaterial ref={mat} map={map} emissive="#ffffff" emissiveMap={map} roughness={0.7} /></mesh>
}

/* ---------------- people with nowhere particular to be ---------------- */
const TOPS = [['#c8443a', '#2a2420', '#3a6ac8'], ['#e8ecf0', '#4a3020', '#e8a83a'], ['#3a7ac0', '#1c1714', '#8a4a9a'], ['#e8b84a', '#6a3a24', '#4a9a7a'], ['#5a9a6a', '#22201e', '#d8604a'], ['#d8a0c0', '#3a2a24', '#5a6ad0']]
/** from the hips up: the legs walk by themselves */
const upper = ([top, hair, bag]: string[]): G[] => [
  put(hull([[0.25, 1.38, 0.02], [0.23, 1.26, 0.13], [0.22, 1.26, -0.12], [0.18, 0.78, 0.11], [0.18, 0.78, -0.1], [0.1, 1.46, 0]]), top), bone('#e8b890', [0, 1.4, 0], [0, 1.52, 0.01], 0.07, 0.07), put(ball, '#e8b890', [0, 1.64, 0.01], [0.2, 0.24, 0.2]),
  put(ball, hair, [0, 1.74, -0.04], [0.225, 0.2, 0.225]), put(ball, hair, [0, 1.64, -0.11], [0.21, 0.24, 0.14]), ...pair((s) => [put(ball, '#1b1a20', [s * 0.08, 1.66, 0.195], [0.022, 0.03, 0.012]), bone(top, [s * 0.27, 1.32, 0], [s * 0.35, 1.04, 0.03], 0.07, 0.056), bone('#e8b890', [s * 0.35, 1.04, 0.03], [s * 0.33, 0.86, 0.12], 0.05, 0.05)]),
  put(block(0.34, 0.42, 0.18, 0.05), bag, [0, 1.14, -0.21]),
]
const leg = (): G[] => [bone('#ffffff', [0, 0, 0], [0, -0.38, 0.02], 0.095, 0.075), bone('#ffffff', [0, -0.38, 0.02], [0, -0.72, 0], 0.075, 0.06), put(hull([[0.07, 0.1, -0.07], [0.08, 0, -0.08], [0.085, 0, 0.19], [0.06, 0.08, 0.15]]), '#cfd2d8', [0, -0.8, 0])]
const brolly = (): G[] => [put(cone, '#ffffff', [0, 2.16, 0], [0.62, 0.26, 0.62]), bone('#5a5a60', [0, 1.05, 0.14], [0, 2.2, 0], 0.014, 0.014)]
const PANTS = ['#33406a', '#3a3c44', '#6a5a4a', '#4a5a6a']
type Soul = { from: number; to: number; k: number; pace: number; run: boolean; x: number; z: number; yaw: number; step: number; big: number; side: number }
export function Walkers({ game, n = 22, size }: { game: Game; n?: number; size: number }) {
  const group = useRef<THREE.Group>(null)
  const s = useMemo(() => {
    const rnd = (i: number) => { const v = Math.sin(i * 41.3 + 7.7) * 43758.5453; return v - Math.floor(v) }
    const souls = Array.from({ length: n }, (_, i): Soul => { const run = i % 7 === 6; const from = run ? WAYS.roads + Math.floor(rnd(i) * (WAYS.at.length - WAYS.roads)) : Math.floor(rnd(i) * WAYS.roads); return { from, to: WAYS.to[from][0], k: rnd(i + 50) * 0.6, pace: run ? 1.9 : 0.62 + rnd(i + 90) * 0.4, run, x: WAYS.at[from][0], z: WAYS.at[from][1], yaw: 0, step: rnd(i) * 9, big: 0, side: (i % 2 ? 1 : -1) * (0.18 + rnd(i + 20) * 0.22) } })
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })
    const make = (g: G[], count: number) => { const m = new THREE.InstancedMesh(mergeGeometries(g), mat, count); m.castShadow = true; m.frustumCulled = false; return m }
    const bodies = TOPS.map((t, k) => make(upper(t), Math.ceil((n - k) / TOPS.length)))
    const [legs, tops] = [make(leg(), n * 2), make(brolly(), n)]
    const c = new THREE.Color()
    for (let i = 0; i < n; i++) { for (const q of [0, 1]) legs.setColorAt(i * 2 + q, c.set(PANTS[i % 4])); tops.setColorAt(i, c.set(['#e8443a', '#3a8ae0', '#f0c84a', '#22262e', '#8ad0b0'][i % 5])) }
    return { souls, bodies, legs, tops, d: new THREE.Object3D(), e: new THREE.Object3D(), q: new THREE.Matrix4() }
  }, [n])
  useEffect(() => () => { for (const m of [...s.bodies, s.legs, s.tops]) { m.geometry.dispose(); m.dispose() } }, [s])
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05)
    // fewer of them in the small hours, and in the rain they hurry
    const out = n * (0.3 + 0.7 * Math.max(air.day, air.dusk)) * (1 - air.rain * 0.3)
    const wet = Math.max(air.rain, air.snow * 0.8)
    s.tops.visible = wet > 0.25
    s.souls.forEach((o, i) => {
      o.big += ((i < out ? 1 : 0) - o.big) * Math.min(1, dt * 1.5)
      const [a, b] = [WAYS.at[o.from], WAYS.at[o.to]]
      const long = Math.max(0.1, Math.hypot(b[0] - a[0], b[1] - a[1]))
      // you are in the way: they wait, politely
      const near = Math.hypot(game.x - o.x, game.z - o.z) < 0.55 && (game.x - o.x) * (b[0] - a[0]) + (game.z - o.z) * (b[1] - a[1]) > 0
      const v = near ? 0 : o.pace * (1 + air.rain * 0.5)
      o.k += (v * dt) / long
      o.step += v * dt * (o.run ? 7.5 : 11)
      if (o.k >= 1) { const next = WAYS.to[o.to].filter((q) => q !== o.from); const back = o.from; o.from = o.to; o.to = next.length ? next[Math.floor(Math.random() * next.length)] : back; o.k = 0 }
      const [p, q] = [WAYS.at[o.from], WAYS.at[o.to]]
      const yaw = Math.atan2(q[0] - p[0], q[1] - p[1])
      let turn = yaw - o.yaw
      turn = Math.atan2(Math.sin(turn), Math.cos(turn))
      o.yaw += turn * Math.min(1, dt * 6)
      const k = o.run ? 0.15 : 1
      const [wx, wz] = [p[0] + (q[0] - p[0]) * o.k + Math.cos(yaw) * o.side * k, p[1] + (q[1] - p[1]) * o.k - Math.sin(yaw) * o.side * k]
      const ease = Math.min(1, dt * 7)
      o.x += (wx - o.x) * ease; o.z += (wz - o.z) * ease
      const z = size * Math.max(0.001, o.big)
      s.d.position.set(o.x, Math.abs(Math.sin(o.step)) * 0.045 * z, o.z)
      s.d.rotation.set(o.run ? 0.16 : 0.03, o.yaw, Math.sin(o.step) * 0.025, 'YXZ')
      s.d.scale.setScalar(z)
      s.d.updateMatrix()
      s.bodies[i % TOPS.length].setMatrixAt(Math.floor(i / TOPS.length), s.d.matrix)
      s.tops.setMatrixAt(i, s.d.matrix)
      for (const h of [0, 1]) { s.e.position.set(h ? 0.1 : -0.1, 0.82, 0); s.e.rotation.set(Math.sin(o.step + h * Math.PI) * (near ? 0 : o.run ? 0.85 : 0.5), 0, 0); s.e.updateMatrix(); s.legs.setMatrixAt(i * 2 + h, s.q.multiplyMatrices(s.d.matrix, s.e.matrix)) }
    })
    for (const m of [...s.bodies, s.legs, s.tops]) m.instanceMatrix.needsUpdate = true
  })
  return <group ref={group}>{[...s.bodies, s.legs, s.tops].map((m, i) => <primitive key={i} object={m} />)}</group>
}
