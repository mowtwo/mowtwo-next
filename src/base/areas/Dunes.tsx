import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FIELD, type Kind, KINDS, N, spotOf } from '../dig'
import type { Game } from '../game'
import { block, bone, hull, pair, prism, rock, solid } from '../shape'
import { box, flat, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

/** The soft ground over the bridge: what it looks like dug, what is in it, and the hose. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
/** one colour of earth under another */
const LAYERS: [number, string][] = [[0.1, '#f3b36e'], [0.42, '#e07a56'], [0.8, '#54b8a4'], [1.25, '#a96ab4'], [1.8, '#5b4a9a'], [9, '#332a58']]
const SHADES = LAYERS.map(([, c]) => new THREE.Color(c))
const layer = (d: number) => LAYERS.findIndex(([k]) => d < k)

function Ground({ game }: { game: Game }) {
  const mesh = useRef<THREE.Mesh>(null)
  const { geo, idx } = useMemo(() => {
    // only the squares inside the circle, every triangle on its own, so that layers meet in hard edges
    const idx: number[] = []
    for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) {
      const n = k * (N + 1) + i
      const [x, z] = spotOf(n)
      if (Math.hypot(x + 0.12, z + 0.12) > FIELD.r + 0.1) continue
      if ((i + k) % 2) idx.push(n, n + N + 1, n + 1, n + 1, n + N + 1, n + N + 2)
      else idx.push(n, n + N + 1, n + N + 2, n, n + N + 2, n + 1)
    }
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(idx.length * 3)
    idx.forEach((n, j) => { const [x, z] = spotOf(n); pos[j * 3] = x; pos[j * 3 + 2] = z })
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage))
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(idx.length * 3), 3).setUsage(THREE.DynamicDrawUsage))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9)
    game.trek.dig.dirty = true
    return { geo, idx }
  }, [game])
  useFrame(() => {
    const { dig } = game.trek
    if (!dig.dirty) return
    dig.dirty = false
    const [pos, col] = [geo.getAttribute('position') as THREE.BufferAttribute, geo.getAttribute('color') as THREE.BufferAttribute]
    const [p, c] = [pos.array as Float32Array, col.array as Float32Array]
    for (let j = 0; j < idx.length; j += 3) {
      let d = 0
      for (let q = 0; q < 3; q++) {
        const n = idx[j + q]
        const [x, z] = [p[(j + q) * 3], p[(j + q) * 3 + 2]]
        p[(j + q) * 3 + 1] = Math.hypot(x, z) > FIELD.r - 0.1 ? -0.03 : dig.lie[n] - dig.depth[n] + 0.012
        d += dig.depth[n] / 3
      }
      const s = SHADES[layer(d)]
      const v = 0.94 + rnd(j) * 0.12
      for (let q = 0; q < 9; q += 3) { c[j * 3 + q] = s.r * v; c[j * 3 + q + 1] = s.g * v; c[j * 3 + q + 2] = s.b * v }
    }
    pos.needsUpdate = col.needsUpdate = true
  })
  return <mesh ref={mesh} geometry={geo} position={[FIELD.x, 0, FIELD.z]} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={0.95} /></mesh>
}

const spire = (c: string, x: number, z: number, h: number): G => put(solid([[-0.09, -0.1, 0.06], [0.09, -0.1, 0.06], [0, -0.1, -0.1], [0.07, h * 0.7, 0.02], [-0.06, h * 0.65, 0], [0, h, 0]]), c, [x, 0, z])
const MODEL: Record<Kind, { build: () => G[]; glow?: V3 }> = {
  ore: { build: () => [spire('#fff', 0, 0, 0.42), spire('#fff', 0.13, 0.06, 0.28), spire('#fff', -0.12, 0.05, 0.3)], glow: [0.5, 2.3, 1.6] },
  crystal: { build: () => [spire('#fff', 0, 0, 0.5), spire('#fff', 0.14, -0.05, 0.33), spire('#fff', -0.1, 0.1, 0.24)], glow: [1.7, 0.8, 2.8] },
  resin: { build: () => [put(rock, '#fff', [0, 0.08, 0], [0.2, 0.17, 0.2]), put(rock, '#fff', [0.17, 0.04, 0.09], 0.11), put(rock, '#fff', [-0.13, 0.05, -0.1], 0.1)], glow: [2.6, 1.7, 0.25] },
  scrap: { build: () => [put(prism(0.16, 0.16, 0.07, 8), '#aeb8c6', [0, 0.1, 0], 1, [1.1, 0, 0.3]), ...[0, 1, 2, 3, 4, 5].map((i) => put(box, '#aeb8c6', [0, 0, 0], [0.42, 0.07, 0.07]).rotateY((i * PI) / 6).rotateX(1.1).rotateZ(0.3).translate(0, 0.1, 0)), bone('#d8743a', [-0.2, 0, 0.1], [0.12, 0.2, 0.16], 0.03, 0.03)] },
  fossil: { build: () => [put(torus(0.16, 0.055), '#f0e4cc', [0, 0.12, 0], 1, [0.7, 0, 0]), put(torus(0.075, 0.045), '#dccba8', [0.02, 0.13, 0.02], 1, [0.7, 0, 0]), put(rock, '#f0e4cc', [0.19, 0.05, 0.06], [0.09, 0.08, 0.07])] },
  shell: { build: () => [put(hull([[0.18, 0.02, 0.12], [0.12, 0.02, -0.12], [0.04, 0.02, -0.18], [0.1, 0.16, 0.1], [0, 0.18, 0]]), '#ffc4b4'), ...[-0.1, 0, 0.1].map((x) => bone('#ffe6dc', [x * 1.2, 0.09, 0.14], [x * 0.3, 0.1, -0.14], 0.022, 0.012))] },
  box: { build: () => [put(block(0.4, 0.3, 0.4, 0.03), '#ffb02a', [0, 0.14, 0]), put(box, '#fff4d8', [0, 0.15, 0], [0.42, 0.31, 0.09]), put(box, '#fff4d8', [0, 0.15, 0], [0.09, 0.31, 0.42]), ...pair((s) => [put(torus(0.07, 0.022), '#fff4d8', [s * 0.07, 0.33, 0], 1, [0, 0, s * 0.5])])] },
}
const MANY = 20
function Finds({ game, kind, mouth }: { game: Game; kind: Kind; mouth: THREE.Vector3 }) {
  const m = useRef<THREE.InstancedMesh>(null)
  const { geo, d } = useMemo(() => ({ geo: mergeGeometries(MODEL[kind].build()), d: new THREE.Object3D() }), [kind])
  const glow = MODEL[kind].glow
  useFrame(() => {
    if (!m.current) return
    let n = 0
    for (const f of game.trek.dig.finds) {
      if (f.kind !== kind || f.due || n >= MANY) continue
      const u = f.fly * f.fly
      const [x, y, z] = [FIELD.x + f.x, f.y, FIELD.z + f.z]
      d.position.set(x + (mouth.x - x) * u, y + (mouth.y - y) * u + Math.sin(f.fly * PI) * 0.35, z + (mouth.z - z) * u)
      d.rotation.set(f.fly * 5, f.turn + f.fly * 9, 0)
      d.scale.setScalar(1.15 * (1 - u * 0.75))
      d.updateMatrix()
      m.current.setMatrixAt(n++, d.matrix)
    }
    m.current.count = n
    m.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={m} args={[geo, undefined, MANY]} frustumCulled={false}>{glow ? <meshBasicMaterial color={glow} toneMapped={false} /> : <meshStandardMaterial vertexColors roughness={0.55} />}</instancedMesh>
}

/** a tank, two bottles, a hose; held by a thing with a wide mouth */
const pack = (): G[] => [
  put(block(0.44, 0.5, 0.2, 0.05), '#f4f1ea', [0, 0, 0]), put(block(0.3, 0.14, 0.24, 0.03), '#ff8a3c', [0, 0.1, 0]), ...pair((s) => [put(prism(0.075, 0.075, 0.42, 8), '#59616e', [s * 0.27, -0.02, -0.02]), put(prism(0.05, 0.075, 0.06, 8), '#ffb648', [s * 0.27, 0.22, -0.02])]), bone('#8a93a4', [0.14, 0.25, 0], [0.2, 0.62, -0.04], 0.012, 0.01), put(rock, '#ff8a3c', [0.2, 0.64, -0.04], 0.04),
]
const nozzle = (): G[] => [put(block(0.14, 0.15, 0.34, 0.03), '#f4f1ea', [0, 0, 0]), put(prism(0.075, 0.075, 0.12, 9), '#59616e', [0, 0.01, 0.2], 1, [PI / 2, 0, 0]), put(prism(0.17, 0.075, 0.17, 10), '#ff8a3c', [0, 0.01, 0.33], 1, [PI / 2, 0, 0]), put(prism(0.13, 0.13, 0.02, 10), '#2b3350', [0, 0.01, 0.412], 1, [PI / 2, 0, 0]), bone('#59616e', [0, -0.03, -0.06], [0, -0.2, -0.11], 0.035, 0.03), put(block(0.05, 0.05, 0.16, 0.01), '#ffb648', [0, 0.1, -0.02])]
const GRAINS = 54
function Hose({ game, mouth }: { game: Game; mouth: THREE.Vector3 }) {
  const [back, gun, cone, grains, ring, lamp] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.PointLight>(null)]
  const v = useMemo(() => ({ d: new THREE.Object3D(), to: new THREE.Vector3(), a: new THREE.Vector3(), c: new THREE.Color(), power: 0 }), [])
  const funnel = useMemo(() => new THREE.CylinderGeometry(0.13, 1, 1, 18, 1, true).rotateX(-PI / 2).translate(0, 0, 0.5), [])
  useFrame(({ clock, camera }, dt) => {
    const { dig } = game.trek
    const t = clock.elapsedTime
    const show = dig.geared && !game.hidden && !game.away
    const first = game.view === 'first'
    v.power += ((show && dig.pulling ? 1 : 0) - v.power) * Math.min(1, dt * 9)
    if (back.current) {
      back.current.visible = show && !first
      back.current.position.set(game.x - Math.sin(game.yaw) * 0.42 * game.size, game.height + 0.95 * game.size, game.z - Math.cos(game.yaw) * 0.42 * game.size)
      back.current.scale.setScalar(game.size)
      back.current.rotation.y = game.yaw
    }
    if (!gun.current || !cone.current || !grains.current || !ring.current) return
    gun.current.visible = show && !game.close
    const shake = v.power * 0.012
    if (first) {
      gun.current.position.set(0.27 + Math.sin(t * 61) * shake, -0.25 + Math.sin(t * 53) * shake, -0.62).applyQuaternion(camera.quaternion).add(camera.position)
      gun.current.quaternion.copy(camera.quaternion)
      gun.current.rotateY(PI)
      gun.current.scale.setScalar(0.75)
    } else {
      const [s, c] = [Math.sin(game.yaw) * game.size, Math.cos(game.yaw) * game.size]
      gun.current.position.set(game.x + s * 0.42 - c * 0.44, game.height + 0.68 * game.size + Math.sin(t * 60) * shake, game.z + c * 0.42 + s * 0.44)
      gun.current.rotation.set(0.32, game.yaw, 0, 'YXZ')
      gun.current.scale.setScalar(1.05 * game.size)
    }
    gun.current.updateMatrixWorld()
    mouth.set(0, 0.01, 0.42).applyMatrix4(gun.current.matrixWorld)
    const [ax, az] = dig.aim
    v.to.set(ax, dig.at(ax, az) + 0.05, az)
    cone.current.visible = ring.current.visible = v.power > 0.03
    if (cone.current.visible) {
      cone.current.position.copy(mouth)
      cone.current.lookAt(v.to)
      cone.current.scale.set(0.85 * v.power, 0.85 * v.power, mouth.distanceTo(v.to))
      ;(cone.current.material as THREE.MeshBasicMaterial).opacity = (0.13 + Math.sin(t * 22) * 0.03) * v.power
      ring.current.position.copy(v.to).setY(v.to.y + 0.06)
      ring.current.scale.setScalar((1 - ((t * 1.9) % 1)) * 1.15 + 0.12)
      ;(ring.current.material as THREE.MeshBasicMaterial).opacity = ((t * 1.9) % 1) * 0.55 * v.power
    }
    // earth coming off the ground in lumps, round and round and in
    let n = 0
    const deep = layer(dig.at(ax, az, 'depth'))
    if (v.power > 0.03) for (let i = 0; i < GRAINS * v.power; i++) {
      const u = (t * (1.25 + rnd(i) * 0.8) + rnd(i + 0.5)) % 1
      const k = u * u
      const a = rnd(i + 0.2) * PI * 2 + u * 7
      const r = (0.25 + rnd(i + 0.7) * 0.85) * (1 - k) ** 1.4
      const [gx, gz] = [ax + Math.cos(a) * r, az + Math.sin(a) * r]
      v.a.set(gx, dig.at(gx, gz) + 0.03, gz).lerp(mouth, k)
      v.d.position.copy(v.a)
      v.d.rotation.set(t * 5 + i, t * 7 + i, 0)
      v.d.scale.setScalar((0.05 + rnd(i + 0.9) * 0.085) * Math.min(1, u * 7) * (1 - k * 0.72))
      v.d.updateMatrix()
      grains.current.setMatrixAt(n, v.d.matrix)
      grains.current.setColorAt(n++, v.c.copy(SHADES[Math.min(LAYERS.length - 1, deep + (i % 3 === 0 ? 1 : 0))]).multiplyScalar(1.15))
    }
    grains.current.count = n
    grains.current.instanceMatrix.needsUpdate = true
    if (grains.current.instanceColor) grains.current.instanceColor.needsUpdate = true
    if (lamp.current) { lamp.current.position.copy(v.to).setY(v.to.y + 0.7); lamp.current.intensity = v.power * (5 + Math.sin(t * 30)) }
  })
  return (
    <>
      <group ref={back} visible={false}><Solid rough={0.5} build={pack} /></group>
      <group ref={gun} visible={false}><Solid rough={0.45} build={nozzle} /></group>
      <mesh ref={cone} geometry={funnel} visible={false}><meshBasicMaterial color={[1.1, 2.1, 2.6]} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      <mesh ref={ring} rotation={flat} visible={false}><ringGeometry args={[0.88, 1, 28]} /><meshBasicMaterial color={[0.8, 2.2, 2.8]} transparent depthWrite={false} toneMapped={false} /></mesh>
      <instancedMesh ref={grains} args={[rock, undefined, GRAINS]} frustumCulled={false}><meshStandardMaterial roughness={0.9} /></instancedMesh>
      <pointLight ref={lamp} color="#8fe8ff" distance={4} intensity={0} />
    </>
  )
}

/** the hem of the small island, the bridge, what stands about */
const island = (): G[] => [
  put(prism(9.9, 8.6, 1.3, 26), '#c9785f', [FIELD.x, -2.75, FIELD.z]), put(prism(8.6, 6.4, 2, 22), '#66b9a9', [FIELD.x, -4.4, FIELD.z]), put(prism(6.4, 2.6, 3.4, 18), '#8d5a94', [FIELD.x, -7.1, FIELD.z]), put(prism(2.6, 0.2, 3.6, 12), '#5b4a86', [FIELD.x, -10.6, FIELD.z]),
]
const props = (): G[] => [
  // planks and posts
  ...Array.from({ length: 11 }, (_, i) => put(block(2.5, 0.1, 0.36, 0.02), i % 2 ? '#8a93a4' : '#a8b0be', [0, 0.03, -14.6 - i * 0.4])), ...pair((s) => [bone('#ff8a3c', [s * 1.3, 0.62, -14.1], [s * 1.3, 0.62, -18.9], 0.03, 0.03), ...[-14.2, -16.5, -18.8].map((z) => put(prism(0.05, 0.08, 0.75, 6), '#59616e', [s * 1.3, 0.32, z]))]),
  // stones round the edge of the field
  ...Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * PI * 2 + rnd(i) * 0.08; const r = FIELD.r + 0.16 + rnd(i + 0.4) * 0.3; const z = FIELD.z + Math.sin(a) * r; const x = FIELD.x + Math.cos(a) * r; return Math.abs(x) < 1.5 && z > FIELD.z ? put(rock, '#e8a86a', [x, -0.3, z], 0.1) : put(rock, ['#c9785f', '#66b9a9', '#f0bf7a', '#8d5a94'][i % 4], [x, 0.03, z], [0.2 + rnd(i + 0.1) * 0.2, 0.12 + rnd(i + 0.8) * 0.17, 0.2 + rnd(i + 0.6) * 0.16]) }),
  // two stands with a peg for the backpack
  ...([[-2.7, 10.4], [3.7, -19.4]] as const).flatMap(([x, z]) => [put(prism(0.4, 0.48, 0.14, 8), '#59616e', [x, 0.07, z]), put(prism(0.05, 0.06, 1.05, 6), '#8a93a4', [x, 0.6, z - 0.16]), put(block(0.4, 0.06, 0.1, 0.01), '#ff8a3c', [x, 1.32, z - 0.14])]),
  // the workbench, with a grid of nine on top and tools on a board
  put(block(1.7, 0.12, 0.9, 0.03), '#f4f1ea', [-5.4, 0.86, -20.2]), ...pair((s) => pair((q) => [put(box, '#59616e', [-5.4 + s * 0.72, 0.42, -20.2 + q * 0.34], [0.12, 0.84, 0.12])])), put(block(1.7, 0.85, 0.07, 0.02), '#ff8a3c', [-5.4, 1.5, -20.62]), ...[0, 1, 2].flatMap((i) => [0, 1, 2].map((k) => put(box, (i + k) % 2 ? '#ffcf8a' : '#e8a04a', [-5.4 + (i - 1) * 0.23, 0.93, -20.14 + (k - 1) * 0.23], [0.21, 0.03, 0.21]))),
  bone('#8a93a4', [-5.95, 1.3, -20.55], [-5.95, 1.72, -20.55], 0.03, 0.03), put(block(0.2, 0.1, 0.08, 0.01), '#59616e', [-5.95, 1.74, -20.54]), put(torus(0.1, 0.025), '#59616e', [-4.95, 1.62, -20.55]), bone('#59616e', [-4.95, 1.5, -20.55], [-4.95, 1.25, -20.55], 0.025, 0.025), put(prism(0.09, 0.09, 0.05, 8), '#8a93a4', [-5.45, 1.55, -20.55], 1, [PI / 2, 0, 0]),
  // somebody who went looking for the hole they fell into
  put(prism(0.5, 0.65, 0.18, 9), '#c9785f', [7.7, 0.05, -31]), ...pair((s) => [bone('#f4f1ea', [7.7 + s * 0.14, 0, -31], [7.7 + s * 0.22, 0.85, -31.05], 0.13, 0.11), put(prism(0.125, 0.125, 0.08, 8), '#ff8a3c', [7.7 + s * 0.21, 0.72, -31.04]), put(block(0.2, 0.17, 0.36, 0.04), '#59616e', [7.7 + s * 0.23, 0.93, -30.96])]),
  // ribs of something that did not make it over the bridge, and its neck
  ...[-34.3, -35.3].flatMap((z, i) => pair((s) => [bone('#f0e4cc', [s * 1.9, -0.1, z], [s * (1.55 - i * 0.1), 1.5, z - 0.1], 0.13, 0.1), bone('#f0e4cc', [s * (1.55 - i * 0.1), 1.5, z - 0.1], [s * 0.25, 2.3 - i * 0.2, z - 0.2], 0.1, 0.05)])), ...[0, 1, 2, 3].map((i) => put(rock, '#e2d3b2', [0, 2.35 - i * 0.13, -33.9 - i * 0.55], [0.17, 0.14, 0.2])),
  ...([[5.6, -34, 1.5, 0], [-7.6, -31.6, 2.1, 1], [8.9, -24.6, 1.2, 0]] as const).flatMap(([x, z, h, k]) => [put(prism(0.22, 0.5, h, 7), k ? '#8d5a94' : '#c9785f', [x, h / 2 - 0.05, z]), put(prism(0.3, 0.2, 0.3, 7), k ? '#b678a8' : '#f0bf7a', [x + 0.05, h, z])]),
]
const rimMap = () => painted(1024, 1024, (x) => {
  x.fillStyle = '#eeb074'; x.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < 420; i++) { const a = rnd(i) * PI * 2; const r = 350 + rnd(i + 0.4) * 165; x.fillStyle = i % 3 === 0 ? 'rgba(102,185,169,.5)' : i % 3 === 1 ? 'rgba(201,120,95,.4)' : 'rgba(255,232,190,.4)'; x.beginPath(); x.ellipse(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 6 + rnd(i + 0.2) * 20, 5 + rnd(i + 0.7) * 12, a, 0, 7); x.fill() }
})
export function Dunes({ game }: { game: Game }) {
  const mouth = useMemo(() => new THREE.Vector3(), [])
  const map = useMemo(rimMap, [])
  return (
    <>
      <Ground game={game} />
      <mesh rotation={flat} position={[FIELD.x, 0.004, FIELD.z]} receiveShadow><ringGeometry args={[FIELD.r - 0.12, 10.1, 56]} /><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      <mesh position={[FIELD.x, -1.06, FIELD.z]}><cylinderGeometry args={[10.1, 9.9, 2.1, 40, 1, true]} /><meshStandardMaterial color="#e8a86a" flatShading roughness={0.95} /></mesh>
      <Solid rough={0.95} build={island} />
      <Solid rough={0.6} build={props} />
      {([[-2.7, 10.4], [3.7, -19.4]] as const).map(([x, z]) => <Spin key={x} f={(g, t) => { g.visible = !game.trek.dig.geared; g.position.set(x, 1.02 + Math.sin(t * 2) * 0.03, z); g.rotation.y = Math.sin(t * 0.8) * 0.5 }}><Solid rough={0.5} build={() => [...pack(), ...nozzle().map((q) => q.rotateX(0.9).translate(0, -0.12, 0.27))]} /></Spin>)}
      {KINDS.map((k) => <Finds key={k} game={game} kind={k} mouth={mouth} />)}
      <Hose game={game} mouth={mouth} />
      {/* a light on the far side, so that you go and look */}
      <Lit color={[0.7, 2.2, 2.6]} build={() => [...pair((s) => [put(rock, '#fff', [s * 1.3, 0.8, -18.8], 0.09), put(rock, '#fff', [s * 1.3, 0.8, -14.2], 0.09)]), ...[-2.7, 3.7].map((x) => put(torus(0.44, 0.018), '#fff', [x, 0.16, x < 0 ? 10.4 : -19.4], 1, flat))]} />
      <mesh position={[0, 11, FIELD.z]}><cylinderGeometry args={[0.02, 0.3, 11, 10, 1, true]} /><meshBasicMaterial color={[0.6, 1.8, 2.2]} transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
    </>
  )
}
