import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { SHOAL } from './rules'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { air } from '../air'
import type { Game } from '../game'
import { grownBy } from '../life'
import { ball, box, cone, cyl, type G, half, Lit, put, Solid, Spin, torus, type V3 } from './shared'
import { hull, plate } from '../shape'
import { Open, outdoors } from './sky'

/** What you leave behind on the island: crops, a line in the water, things from the shop, moons. */
const PI = Math.PI
export const BEDS: V3[] = [[-5.6, 0.12, 5.4], [-4.6, 0.12, 5.4], [-3.6, 0.12, 5.4]]
const leaf = (c: string, a: number, r: number, h: number, w = 0.05): G => put(cone, c, [Math.cos(a) * r, h / 2, Math.sin(a) * r], [w, h, w * 0.5], [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55])
const PLANTS: (() => G[])[] = [
  () => [put(ball, '#f4eef0', [0, 0.05, 0], [0.12, 0.13, 0.12]), put(ball, '#e2487c', [0, 0.1, 0], [0.11, 0.08, 0.11]), ...[0, 1.26, 2.5, 3.8, 5].map((a, i) => leaf(i % 2 ? '#4fae4a' : '#6bc85a', a, 0.07, 0.36, 0.06))],
  () => [...[0, 1.05, 2.1, 3.14, 4.2, 5.2].map((a, i) => leaf(i % 2 ? '#3d9a48' : '#58b850', a, 0.12, 0.24, 0.09)), ...[0.5, 2.6, 4.7].map((a) => put(cone, '#e5283b', [Math.cos(a) * 0.17, 0.09, Math.sin(a) * 0.17], [0.065, 0.13, 0.065], [PI, 0, 0])), put(ball, '#ffffff', [0.03, 0.25, 0.04], [0.04, 0.03, 0.04])],
  () => [...[0, 1.05, 2.1, 3.14, 4.2, 5.24].map((a, i) => put(ball, i % 2 ? '#f58a24' : '#e9731a', [Math.cos(a) * 0.09, 0.14, Math.sin(a) * 0.09], [0.12, 0.15, 0.12])), put(cyl, '#5a7a34', [0, 0.32, 0], [0.03, 0.12, 0.03], [0.2, 0, 0.2]), leaf('#4a9a3c', 0.6, 0.2, 0.2, 0.12), leaf('#5cae48', 3.6, 0.2, 0.22, 0.12)],
]
/** six plants to a bed, as tall as they have had time for */
function Crop({ game, i }: { game: Game; i: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const { geo, mat, d } = useMemo(() => {
    const g = mergeGeometries(PLANTS[i]())
    const p = g.getAttribute('position')
    g.setAttribute('aSway', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, k) => Math.max(0, p.getY(k) - 0.12) * 0.25), 1))
    return { geo: g, mat: outdoors(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }), true), d: new THREE.Object3D() }
  }, [i])
  useFrame(() => {
    const m = ref.current
    const b = game.life.beds[i]
    if (!m) return
    m.visible = !!b
    if (!b) return
    const now = Date.now()
    const u = grownBy(b, i, now)
    const ripe = now >= b.due
    for (let k = 0; k < 6; k++) {
      d.position.set(BEDS[i][0] + (k % 2 ? 0.22 : -0.22), BEDS[i][1], BEDS[i][2] + (Math.floor(k / 2) - 1) * 0.52)
      d.rotation.y = k * 1.9
      const s = (0.22 + u * 0.95) * (0.92 + (k % 3) * 0.08) * (ripe ? 1 + Math.sin(air.t * 3 + k) * 0.03 : 1)
      d.scale.setScalar(s)
      d.updateMatrix()
      m.setMatrixAt(k, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geo, mat, 6]} castShadow receiveShadow frustumCulled={false} />
}
const DRY = new THREE.Color('#8a5c36')
const WET = new THREE.Color('#4a2f1e')
function Soil({ game, i }: { game: Game; i: number }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  const g = useMemo(() => mergeGeometries([-0.52, 0, 0.52].map((z) => put(box, '#fff', [BEDS[i][0], 0.12, BEDS[i][2] + z], [0.86, 0.1, 0.36]))), [i])
  useFrame((_, dt) => void mat.current?.color.lerp(game.life.beds[i]?.wet || air.wet > 0.4 ? WET : DRY, Math.min(1, dt * 4)))
  return (
    <mesh geometry={g} receiveShadow>
      <meshStandardMaterial ref={mat} color="#8a5c36" roughness={1} />
    </mesh>
  )
}

/* ------------------------------------------------------ the landing stage */
const PIER: V3 = [-3.4, 0, 10.4]
const pier = (): G[] => [
  ...Array.from({ length: 6 }, (_, i) => put(box, i % 2 ? '#b98352' : '#a87242', [PIER[0], 0.1, 9.85 + i * 0.33], [1.3, 0.08, 0.29], [0, (i % 3) * 0.02 - 0.02, 0])),
  ...[-1, 1].flatMap((s) => [put(cyl, '#7a4e2c', [PIER[0] + s * 0.66, 0.1, 9.9], [0.08, 0.7, 0.08]), put(cyl, '#7a4e2c', [PIER[0] + s * 0.66, 0.05, 11.4], [0.08, 0.9, 0.08])]),
  // the rod, resting in a fork, and a bucket
  put(cyl, '#8a5a35', [PIER[0] + 0.45, 0.75, 11.35], [0.022, 1.9, 0.022], [0.95, 0, 0]), put(cyl, '#7fa8b8', [PIER[0] - 0.42, 0.28, 10.3], [0.15, 0.28, 0.15]), put(torus(0.15, 0.012), '#dfe8ea', [PIER[0] - 0.42, 0.42, 10.3], 1, [PI / 2, 0, 0]),
]
/** tip of the rod and where the float lies, for each place to fish from */
const LINES: Record<string, [V3, V3]> = {
  pier: [[PIER[0] + 0.45, 1.3, 12.12], [PIER[0] + 0.35, -0.22, 13.1]],
  cast: [[SHOAL.x + 1.1, 1.35, SHOAL.z + 5.4], [SHOAL.x + 1, -0.22, SHOAL.z + 7]],
}
function Line({ game, from }: { game: Game; from: string }) {
  const [TIP, FLOAT] = LINES[from]
  const float = useRef<THREE.Group>(null)
  const line = useMemo(() => new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...TIP), new THREE.Vector3(...FLOAT)]), new THREE.LineBasicMaterial({ color: '#e8f2f4', transparent: true, opacity: 0.6 })), [TIP, FLOAT])
  useFrame(({ clock }) => {
    const f = float.current
    if (!f) return
    const t = clock.elapsedTime
    const p = game.rod.phase
    f.visible = line.visible = p !== 'idle' && game.near?.id === from
    const pull = p === 'reel'
    f.position.set(FLOAT[0] + (pull ? Math.sin(t * 3.1) * 0.5 : 0), FLOAT[1] + (p === 'bite' || pull ? -0.17 + Math.sin(t * 26) * 0.05 : Math.sin(t * 2.2) * 0.03), FLOAT[2])
    const a = line.geometry.getAttribute('position') as THREE.BufferAttribute
    a.setXYZ(1, f.position.x, f.position.y + 0.1, f.position.z)
    a.needsUpdate = true
  })
  return (
    <>
      <primitive object={line} />
      <group ref={float}>
        <Solid rough={0.4} build={() => [put(ball, '#ffffff', [0, 0, 0], [0.11, 0.1, 0.11]), put(half, '#e5383b', [0, 0.02, 0], [0.115, 0.13, 0.115]), put(cyl, '#2a2430', [0, 0.18, 0], [0.012, 0.14, 0.012])]} />
        <Spin f={(g, t) => { const k = game.rod.phase === 'bite' ? 3 : 1; const u = (t * k * 0.6) % 1; g.scale.setScalar(0.4 + u * 1.3); g.position.y = 0.02 }}>
          <mesh rotation={[-PI / 2, 0, 0]}>
            <ringGeometry args={[0.24, 0.27, 20]} />
            <meshBasicMaterial color="#eafcff" transparent opacity={0.5} depthWrite={false} />
          </mesh>
        </Spin>
      </group>
    </>
  )
}

/* ------------------------------------------------------------- from the shop */
const horse = (): G[] => {
  const [x, z] = [4.2, -4.7]
  return [
    ...[-1, 1].map((s) => put(torus(0.62, 0.045, PI * 0.62), '#c9622a', [x + 0, 0.68, z + s * 0.2], 1, [0, 0, PI * 1.19])),
    put(box, '#f6e9c6', [x, 0.62, z], [0.78, 0.3, 0.3]), ...[-1, 1].flatMap((s) => [-0.26, 0.26].map((a) => put(cyl, '#f6e9c6', [x + a, 0.32, z + s * 0.16], [0.045, 0.42, 0.045], [0, 0, a * 0.5]))),
    put(box, '#f6e9c6', [x + 0.42, 0.92, z], [0.24, 0.5, 0.2], [0, 0, -0.35]), put(box, '#f6e9c6', [x + 0.6, 1.14, z], [0.38, 0.2, 0.19], [0, 0, -0.25]), put(box, '#7a4fd0', [x - 0.02, 0.8, z], [0.32, 0.09, 0.36]), ...[0, 1, 2].map((i) => put(box, '#d8453c', [x + 0.3 - i * 0.02, 1.16 - i * 0.16, z], [0.09, 0.14, 0.1], [0, 0, -0.35])),
    put(cone, '#d8453c', [x - 0.46, 0.6, z], [0.07, 0.36, 0.07], [0, 0, 2.5]), ...[-1, 1].map((s) => put(box, '#2a2430', [x + 0.62, 1.18, z + s * 0.1], [0.07, 0.03, 0.015])),
  ]
}
const POSTS: [number, number][] = [[-2.6, 3.1], [2.6, 3.1], [2.6, -2.7], [-2.6, -2.7]]
const bulbs = (which: number): G[] =>
  POSTS.flatMap(([x, z], i) => {
    const [a, b] = POSTS[(i + 1) % 4]
    return Array.from({ length: 9 }, (_, k) => k).filter((k) => k % 3 === which).map((k) => { const u = (k + 0.5) / 9; return put(ball, '#fff', [x + (a - x) * u, 2.02 - Math.sin(u * PI) * 0.42, z + (b - z) * u], [0.07, 0.09, 0.07]) })
  })
const wires = (): G[] =>
  POSTS.flatMap(([x, z], i) => {
    const [a, b] = POSTS[(i + 1) % 4]
    const at = (u: number) => new THREE.Vector3(x + (a - x) * u, 2.1 - Math.sin(u * PI) * 0.42, z + (b - z) * u)
    return Array.from({ length: 9 }, (_, k) => { const [p, q] = [at(k / 9), at((k + 1) / 9)]; const g = new THREE.CylinderGeometry(0.012, 0.012, p.distanceTo(q), 4); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize())); return put(g, '#3a3450', p.add(q).multiplyScalar(0.5).toArray()) })
  })
const tent = (): G[] => {
  const [x, z] = [-4.1, -5.2]
  return [
    put(hull([[0.8, 0, 0.75], [0.8, 0, -0.75], [0, 1.35, 0.6], [0, 1.35, -0.75]]), '#f0a53a', [x, 0.02, z]), ...[-0.5, 0.05].map((k) => put(hull([[0.83, 0, k + 0.12], [0.83, 0, k - 0.12], [0, 1.4, k + 0.12], [0, 1.4, k - 0.12]]), '#fff1d8', [x, 0.02, z])),
    put(plate([[-0.34, 0], [0.34, 0], [0, 1]], 0.03), '#4e3424', [x, 0.03, z + 0.7], 1, [-0.13, 0, 0]), put(cyl, '#8a5a35', [x, 1.5, z + 0.6], [0.02, 0.36, 0.02]), put(cone, '#e5383b', [x + 0.13, 1.6, z + 0.6], [0.07, 0.24, 0.02], [0, 0, -PI / 2]),
    ...[-1, 1].map((s) => put(cyl, '#c98a5a', [x + s * 0.55, 0.12, z + 1.05], [0.13, 0.2, 0.13])),
  ]
}
const arch = (): G[] => {
  const c = ['#ff7d9c', '#ffd23d', '#6fd0f0', '#b48aff', '#8be08a']
  return [
    ...Array.from({ length: 23 }, (_, i) => { const a = (i / 22) * PI; const w = i % 2 ? 0.1 : -0.1; return put(ball, c[i % 5], [Math.cos(a) * 1.35, 0.6 + Math.sin(a) * 1.75, 4.3 + w], [0.2, 0.22, 0.2]) }),
    ...[-1, 1].flatMap((s) => [0, 1].map((i) => put(ball, c[(i + (s > 0 ? 1 : 3)) % 5], [s * 1.35, 0.18 + i * 0.26, 4.3], [0.2, 0.2, 0.2]))),
  ]
}
const HUES: V3[] = [[2.6, 0.9, 0.7], [2.4, 1.9, 0.6], [0.7, 1.8, 2.5]]
function Decor({ n }: { n: number }) {
  return (
    <>
      {n > 0 && <Spin f={(g) => { g.position.set(4.2, 0, 0); g.rotation.z = Math.sin(air.t * 2) * 0.05 * (0.3 + air.wind) }}><group position={[-4.2, 0, 0]}><Open rough={0.6} build={horse} /></group></Spin>}
      {n > 1 && (
        <>
          <Solid build={wires} />
          {HUES.map((c, i) => <Lit key={i} color={c} build={() => bulbs(i)} />)}
        </>
      )}
      {n > 2 && <Open rough={0.8} build={tent} />}
      {n > 3 && <Open rough={0.35} build={arch} most={0.4} sway={(_, y) => Math.max(0, y - 0.6) * 0.05} />}
    </>
  )
}

/* ------------------------------------------------- moons, and a cap that turns by itself */
const crescent = (): [number, number][] => {
  const out: [number, number][] = []
  for (let i = 0; i <= 10; i++) { const a = -1.9 + (i / 10) * 3.8 + PI; out.push([Math.cos(a) * 0.3, Math.sin(a) * 0.3]) }
  for (let i = 10; i >= 0; i--) { const a = -1.25 + (i / 10) * 2.5 + PI; out.push([0.12 + Math.cos(a) * 0.27, Math.sin(a) * 0.27]) }
  return out
}
function Moon({ game, id }: { game: Game; id: string }) {
  const s = game.area.spots.find((q) => 'moon' in q.act && q.act.moon === id)
  if (!s) return null
  return (
    <Spin f={(g, t) => { g.visible = !game.gone.has(s.id); g.position.set(s.x, 0.62 + Math.sin(t * 1.7) * 0.07, s.z); g.rotation.y = t * 1.1 }}>
      <Lit color={[2.3, 1.75, 0.55]} build={() => [put(plate(crescent(), 0.09), '#fff')]} />
    </Spin>
  )
}
/** the toadstool with a cap on. The cap has eyes; that is all anybody knows about it */
export function Capped({ hop = false }: { hop?: boolean }) {
  return (
    <>
      <Solid rough={0.7} build={() => [put(cyl, '#fff1d8', [0, 0.26, 0], [0.2, 0.5, 0.2]), put(half, '#3f9be0', [0, 0.46, 0], [0.5, 0.42, 0.5]), ...[0, 1.26, 2.5, 3.8, 5].map((a) => put(ball, '#ffffff', [Math.cos(a) * 0.36, 0.66, Math.sin(a) * 0.36], 0.08)), ...[-1, 1].map((q) => put(box, '#2a2430', [q * 0.08, 0.34, 0.19], [0.04, 0.1, 0.03])), ...(hop ? [-1, 1].map((q) => put(ball, '#c98a5a', [q * 0.13, 0.03, 0.05], [0.09, 0.06, 0.13])) : [])]} />
      <Spin f={(g, t) => { g.position.y = 0.93 + (hop ? 0 : Math.abs(Math.sin(t * 2)) * 0.12); g.rotation.set(0.1, hop ? 0 : t * 1.4, 0.06) }}>
        <Solid rough={0.6} build={() => [put(cyl, '#e8692c', [0, 0.1, 0], [0.27, 0.2, 0.27]), put(half, '#f07a38', [0, 0.18, 0], [0.31, 0.2, 0.31]), put(cyl, '#fff1d8', [0, 0.04, 0], [0.29, 0.07, 0.29]), put(plate([[-0.2, 0], [0.2, 0], [0.15, 0.22], [-0.15, 0.22]], 0.03), '#c9501c', [0, 0.02, 0.22], 1, [1.4, 0, 0])]} />
        <Lit color={[2.4, 2.2, 1.6]} build={() => [-1, 1].map((q) => put(box, '#fff', [q * 0.1, 0.16, 0.275], [0.09, 0.04, 0.02], [0, 0, q * 0.3]))} />
      </Spin>
    </>
  )
}
export default function IslandLife({ game, decor }: { game: Game; decor: number }) {
  // what was bought has to be walked round
  useEffect(() => {
    // oxlint-disable-next-line react/immutability
    game.extra = [...(decor > 0 ? [{ x: 4.2, z: -4.7, r: 0.5 }] : []), ...(decor > 2 ? [{ x: -4.1, z: -5.2, r: 0.75 }] : []), ...(decor > 3 ? [{ x: -1.35, z: 4.3, r: 0.18 }, { x: 1.35, z: 4.3, r: 0.18 }] : [])]
    return () => void (game.extra = [])
  }, [game, decor])
  return (
    <>
      {BEDS.map((_, i) => <Soil key={i} game={game} i={i} />)}
      {BEDS.map((_, i) => <Crop key={i} game={game} i={i} />)}
      <Open rough={0.8} build={pier} />
      <Line game={game} from="pier" /><Line game={game} from="cast" />
      <Decor n={decor} />
      <Moon game={game} id="mill" />
      <Moon game={game} id="tree" />
      <Moon game={game} id="night" />
      <Spin f={(g) => { g.visible = !game.shroom; g.position.set(3.5, 0, 8) }}><Capped /></Spin>
    </>
  )
}
