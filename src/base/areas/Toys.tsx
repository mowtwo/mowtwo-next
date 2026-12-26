import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { air } from '../air'
import { DOCKS } from '../flight'
import type { Game } from '../game'
import { seeThrough } from '../seethrough'
import { block, bone, pair } from '../shape'
import { BRIDGES, COAST, FOLK, LAMPS, LOTS, PIER, RIVER, SIZE, TREES } from '../toys'
import { Chatter, dot, hop, INK, limb, type Move, o, One, shake, Soft, wobble } from './cast'
import { MODELS } from './homes'
import { type Baked, bake, Kit, mat, paint, seeded } from './kit'
import Plane, { dodo } from './Plane'
import { box, type G, Gate, painted, put } from './shared'
import { dim, Fireflies, Sky } from './sky'

/**
 * Giggle Lab's island, life size. The ground is drawn the way it is on that home page: triangles in
 * the lawn, soft sand, paths of trodden earth. The neighbours are the kind who lend you a house.
 */
const PI = Math.PI
type P = [number, number]
const SEA = DOCKS.toys!.water

/* ------------------------------------------------------------- the ground -- */

/** a closed line through some points, softened, then pushed in or out */
function outline(points: P[], grow = 0, wavy = 0, seed = 7) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'catmullrom', 0.6)
  const rand = seeded(seed)
  const [a, b] = [rand() * 6, rand() * 6]
  const n = 150
  const pts = curve.getSpacedPoints(n).slice(0, n)
  return pts.map((p, i) => {
    const [q, r] = [pts[(i + n - 1) % n], pts[(i + 1) % n]]
    const t = new THREE.Vector2(r.x - q.x, r.z - q.z).normalize()
    const u = (i / n) * PI * 2
    const g = grow + wavy * (Math.sin(u * 9 + a) + 0.6 * Math.sin(u * 17 + b))
    // shapes are drawn with y going up, the ground with z coming towards you
    return new THREE.Vector2(p.x + t.y * g, -(p.z - t.x * g))
  })
}
function land(k: Kit, line: THREE.Vector2[], top: number, thick: number, look: THREE.Material, bevel = 0.18) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(line), { depth: thick, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, bevelOffset: -bevel })
  g.rotateX(-PI / 2)
  k.put(g, look, [0, top - thick - bevel, 0])
}
/** a strip along a line, lying flat */
function strip(k: Kit, points: P[], width: number, y: number, look: THREE.Material, wavy = 0) {
  const c = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)))
  const n = points.length * 9
  const [pos, uv, index]: number[][] = [[], [], []]
  for (let i = 0; i <= n; i++) {
    const [p, t] = [c.getPointAt(i / n), c.getTangentAt(i / n)]
    const w = width / 2 + wavy * Math.sin(i * 0.9)
    for (const s of [1, -1]) { pos.push(p.x + s * t.z * w, y, p.z - s * t.x * w); uv.push(p.x + s * t.z * w, -(p.z - s * t.x * w)) }
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  k.put(g, look)
}
const tile = (size: number, draw: (c: CanvasRenderingContext2D, r: () => number) => void) => {
  const t = paint(512, 512, (c) => draw(c, seeded(5)))
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(1 / size, 1 / size)
  return mat('#ffffff', { map: t })
}
/** the lawn everybody remembers: small triangles, hardly there */
const lawn = () => tile(3.2, (c) => {
  c.fillStyle = '#8fd26c'
  c.fillRect(0, 0, 512, 512)
  c.fillStyle = '#84c863'
  c.lineJoin = 'round'
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const [x, y, up] = [(i + 0.5 + (j % 2) * 0.5) * 128, (j + 0.5) * 128, (i + j) % 2 ? 1 : -1]
    for (const q of [0, -512]) { c.beginPath(); c.moveTo(x + q, y - 27 * up); c.lineTo(x + q + 30, y + 23 * up); c.lineTo(x + q - 30, y + 23 * up); c.closePath(); c.fill() }
  }
})
const speckled = (size: number, base: string, spots: string[], n: number, big: number) => tile(size, (c, r) => {
  c.fillStyle = base
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < n; i++) { c.fillStyle = spots[i % spots.length]; c.beginPath(); c.ellipse(r() * 512, r() * 512, 1.5 + r() * big, 1.5 + r() * big * 0.7, r() * 3, 0, 7); c.fill() }
})
function ground() {
  const k = new Kit()
  const water = mat('#6fd0dc')
  land(k, outline(COAST, 0.75), -0.12, 0.9, speckled(5, '#f6e3b0', ['#ecd49a', '#ecd49a', '#fff2cc'], 260, 2.6), 0.36)
  land(k, outline(COAST, -0.6, 0.05), 0, 0.3, lawn(), 0.12)
  const path = speckled(4, '#e2c48a', ['#d6b478', '#ecd3a0'], 90, 12)
  const rim = mat('#79bd58')
  const lane = (points: P[], w: number) => { const wavy = points.length > 2 ? 0.05 : 0; strip(k, points, w + 0.22, 0.012, rim, wavy); strip(k, points, w, 0.02, path, wavy) }
  // a river from the hill to the sea; the paths go over it
  const river = (w: number, y: number, look: THREE.Material) => strip(k, RIVER, w, y, look, 0.03)
  river(1.8, 0.006, mat('#6fae54')); river(1.52, 0.01, mat('#e9d6a2')); river(1.3, 0.016, water)
  strip(k, RIVER.map(([x, z], i): P => [x + (i % 2 ? 0.25 : -0.2), z]), 0.09, 0.02, mat('#c9f2f0'))
  const mouth = (w: number, y: number, look: THREE.Material) => strip(k, [[4.15, 11], [4.25, 12.2], [4.3, 13.2]], w, y, look)
  mouth(1.62, -0.09, mat('#dcc48c')); mouth(1.34, -0.08, water)
  lane([[-16, -4.6], [-10, -5], [-4, -4.7], [2, -4.8], [8, -4.7], [15.6, -4.9]], 1.15)
  lane([[-15.8, 3.6], [-10.5, 3.3], [-4, 3.6], [1.2, 3.4], [6, 3.5], [11, 3.3], [15.8, 3.7]], 1.25)
  lane([[-3.9, -4.7], [-4.5, -0.6], [-4.4, 3.5]], 1.1); lane([[10.8, -4.7], [11, 0], [10.8, 3.4]], 1.1)
  lane([[-8.8, 3.5], [-8.8, 7], [-8.6, 10.6]], 1.05); lane([[PIER.x, 3.6], [PIER.x - 0.3, 6.6], [PIER.x, 9.8]], 1.1)
  for (const p of LOTS) {
    const g = new THREE.CircleGeometry(1, 28).rotateX(-PI / 2)
    const [u, q] = [g.getAttribute('uv'), g.getAttribute('position')]
    for (let i = 0; i < q.count; i++) u.setXY(i, p.x + q.getX(i) * 2, -(p.z + q.getZ(i) * 1.5))
    k.put(g, path, [p.x, 0.024, p.z], [0, 0, 0], [2, 1, 1.5])
    if (p.z < 5) lane([[p.x, p.z + 1.4], [p.x + 0.1, p.z + 3]], 0.95)
  }
  return k
}
function growth() {
  const k = new Kit()
  const LEAVES = ['#4fae5c', '#5cba5e', '#45a35c']
  TREES.forEach(([x, z, s, kind, fruit], i) => {
    const g = new Kit()
    const c = LEAVES[i % 3]
    if (kind === 'round') {
      g.lathe([[0.3, 0], [0.2, 0.25], [0.17, 0.8], [0.22, 1.1]], '#9a6a42', [0, 0, 0], 20)
      g.ball(0.92, c, [0, 1.75, 0], [1.05, 0.86, 1.05]); g.ball(0.6, c, [-0.56, 1.4, 0.22]); g.ball(0.62, c, [0.55, 1.45, 0.16]); g.ball(0.56, '#72cb68', [0.08, 2.24, 0.1], [1.15, 0.8, 1.1])
      if (fruit) for (const [a, b, d] of [[-0.62, 1.42, 0.8], [0.12, 1.62, 1], [0.68, 1.38, 0.74]]) g.ball(0.17, fruit, [a, b, d])
    } else if (kind === 'cedar') {
      g.tube(0.15, 0.22, 0.6, '#8a5a3a', [0, 0, 0], [0, 0, 0], 20)
      for (let q = 0; q < 4; q++) { const r = 1 - q * 0.21; g.lathe([[r * 0.72, 0], [r, 0.07], [r * 0.85, 0.24], [r * 0.34, 0.8], [0.02, 1.02]], q % 2 ? '#3f9a62' : '#368a58', [0, 0.42 + q * 0.58, 0], 28) }
    } else {
      const lean = x < 0 ? -0.5 : 0.5
      g.rope([[0, -0.2, 0], [lean * 0.25, 0.9, 0], [lean * 0.7, 1.75, 0], [lean * 1.25, 2.5, 0]], 0.14, '#c09058')
      for (let q = 0; q < 7; q++) {
        const leaf = new THREE.SphereGeometry(1, 10, 6).scale(0.85, 0.06, 0.26).translate(0.8, 0, 0)
        const p = leaf.getAttribute('position')
        for (let j = 0; j < p.count; j++) p.setY(j, p.getY(j) - (p.getX(j) / 1.65) ** 2 * 0.75 + p.getX(j) * 0.16)
        leaf.computeVertexNormals()
        g.put(leaf, q % 2 ? '#58b45a' : '#46a254', [lean * 1.25, 2.5, 0], [0, q * 0.9, 0])
      }
      for (const [a, b] of [[0.14, 0.16], [-0.16, 0.1]]) g.ball(0.17, '#8a5a34', [lean * 1.25 + a, 2.36, b])
    }
    k.with(g, [x, 0, z], kind === 'palm' ? 0 : i, s)
  })
  for (const [x, z] of LAMPS) {
    k.tube(0.06, 0.09, 1.55, '#7a5a3e', [x, 0, z], [0, 0, 0], 16)
    k.ball(0.27, mat('#fff0b8', { glow: '#ffcf60', power: 2.6 }), [x, 1.72, z])
    k.tube(0.2, 0.16, 0.12, '#7a5a3e', [x, 1.46, z], [0, 0, 0], 20); k.ball(0.07, '#7a5a3e', [x, 2, z])
  }
  // bridges, level with the path, and the pier
  for (const [x, z] of BRIDGES) {
    for (let i = 0; i < 8; i++) k.box([0.3, 0.09, 1.6], i % 2 ? '#c8925a' : '#d49e64', [x + (i - 3.5) * 0.32, -0.04, z], [0, 0, 0], 0.04)
    for (const s of [-1, 1]) { k.box([2.6, 0.1, 0.1], '#a8703e', [x, 0.5, z + s * 0.86], [0, 0, 0], 0.04); for (const u of [-1.2, -0.4, 0.4, 1.2]) k.box([0.14, 0.6, 0.14], '#a8703e', [x + u, 0, z + s * 0.86], [0, 0, 0], 0.04) }
  }
  const n = Math.round((PIER.to - 9.4) / 0.38)
  for (let i = 0; i < n; i++) k.box([PIER.w * 2, 0.1, 0.35], i % 2 ? '#c8925a' : '#d49e64', [PIER.x, -0.085, 9.6 + i * 0.38], [0, 0, 0], 0.04)
  for (const s of [-1, 1]) for (const z of [10.6, 12.2, PIER.to - 0.1]) k.tube(0.12, 0.12, 1.5, '#a8703e', [PIER.x + s * (PIER.w + 0.02), -1.15, z], [0, 0, 0], 20)
  // flowers in the corners, rocks in the shallows
  const F = ['#ff8fae', '#ffffff', '#ffb84a', '#b89af0']
  const beds: P[] = [[-9.9, 1.7], [-4.9, 1.6], [1.4, 2.1], [5.4, 0.9], [10.1, 1.9], [-13.9, 5.6], [15.6, 5.6], [-10, 8.8], [-2.4, 9.6], [5.2, 9.3], [10.6, 6.2], [16.6, 1.6], [-14.7, -5.7], [-2.9, -8.6], [9.9, -7.4], [15.6, -5.9]]
  beds.forEach(([x, z], i) => {
    for (let q = 0; q < 5; q++) {
      const [a, b] = [x + Math.cos(q * 2.4 + i) * (0.14 + q * 0.09), z + Math.sin(q * 2.4 + i) * (0.14 + q * 0.08)]
      k.tube(0.02, 0.025, 0.2, '#4d9a4a', [a, 0, b], [0, 0, 0], 6)
      for (let j = 0; j < 5; j++) k.ball(0.07, F[i % 4], [a + Math.cos(j * 1.257) * 0.08, 0.23, b + Math.sin(j * 1.257) * 0.08], [1, 0.6, 1])
      k.ball(0.05, '#ffd84a', [a, 0.26, b])
    }
  })
  for (const [i, [x, z, s]] of ([[18.6, 6.2, 1], [-18.8, 1.6, 0.9], [6.8, 12.9, 0.8], [-8.2, 13.3, 0.75], [18.9, -4.4, 1.1], [-3, -13.4, 1.2]] as const).entries()) k.put(new THREE.IcosahedronGeometry(0.6, 1), i % 2 ? '#a9adb4' : '#b9bcc0', [x, -0.75 + 0.18 * s, z], [i, i * 2, 0], [s * 1.2, s * 0.9, s])
  return k
}

/** paint for everything baked: what shines, shines after dark */
const dusk = { value: 0 }
const coat = () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => {
    seeThrough(s)
    s.uniforms.uDusk = dusk
    s.vertexShader = 'attribute vec3 aGlow; varying vec3 vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGlow = aGlow;')
    s.fragmentShader = 'uniform float uDusk; varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vGlow * uDusk;')
  }
  m.customProgramCacheKey = () => 'toys'
  return m
}
function Model({ make, paintwork, at = [0, 0, 0], casts = true }: { make: () => THREE.Object3D; paintwork: THREE.Material; at?: [number, number, number]; casts?: boolean }) {
  // oxlint-disable-next-line react/exhaustive-deps
  const { solid, pictures } = useMemo((): Baked => bake(make()), [])
  const looks = useMemo(() => pictures.map(({ map, glow }) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, emissive: glow, emissiveMap: map, emissiveIntensity: 0 })), [pictures])
  // oxlint-disable-next-line react/immutability
  useFrame(() => looks.forEach((m) => void (m.emissiveIntensity = dusk.value)))
  return (
    <group position={at}>
      <mesh geometry={solid} material={paintwork} castShadow={casts} receiveShadow />
      {pictures.map((p, i) => <mesh key={i} geometry={p.geometry} material={looks[i]} receiveShadow />)}
    </group>
  )
}
function Water() {
  const sea = useRef<THREE.MeshBasicMaterial>(null)
  const shore = useRef<THREE.Group>(null)
  const map = useMemo(() => {
    const t = painted(256, 256, (x) => {
      x.fillStyle = '#5ccfd6'
      x.fillRect(0, 0, 256, 256)
      x.strokeStyle = 'rgba(255,255,255,0.42)'
      x.lineWidth = 3
      x.lineCap = 'round'
      for (let i = 0; i < 9; i++) { const [a, b] = [(i * 83) % 220 + 6, (i * 61) % 240 + 8]; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 8, b + 8, a + 16, b); x.quadraticCurveTo(a + 24, b + 8, a + 32, b); x.stroke() }
    })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(20, 20)
    return t
  }, [])
  const rings = useMemo(() => ([[1.9, 3, '#8fe3dc', 0.55], [1.3, 11, '#c4f3e6', 0.7], [1.0, 5, '#ffffff', 0.85]] as const).map(([grow, seed, color, opacity], i) => ({ g: new THREE.ShapeGeometry(new THREE.Shape(outline(COAST, grow, 0.1, seed))).rotateX(-PI / 2), color, opacity, y: 0.012 + i * 0.012, base: new THREE.Color(color) })), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    dim(sea.current, [1, 1, 1], 0.2)
    // oxlint-disable-next-line react/immutability
    map.offset.y = Math.sin(t * 0.3) * 0.05
    shore.current?.children.forEach((q, i) => {
      const m = (q as THREE.Mesh).material as THREE.MeshBasicMaterial
      const { r, g, b } = rings[i].base
      dim(m, [r, g, b], 0.2)
      q.scale.setScalar(1 + Math.sin(t * 0.9 - i * 0.7) * 0.005)
    })
  })
  return (
    <group position={[0, SEA, 0]}>
      <mesh rotation={[-PI / 2, 0, 0]}><circleGeometry args={[95, 40]} /><meshBasicMaterial ref={sea} map={map} /></mesh>
      <group ref={shore} scale={SIZE}>{rings.map((q) => <mesh key={q.y} geometry={q.g} position={[0, q.y, 0]}><meshBasicMaterial color={q.color} transparent opacity={q.opacity} depthWrite={false} /></mesh>)}</group>
    </group>
  )
}

/* --------------------------------------------------------- the neighbours -- */

/** the build they all share: a big head on a small body */
const small = (skin: string, coatColor: string, belly?: string): G[] => [
  o(coatColor, [0, 0.52, 0], [0.33, 0.38, 0.3]), o(skin, [0, 1.12, 0.02], [0.44, 0.39, 0.4]), ...(belly ? [o(belly, [0, 0.5, 0.1], [0.25, 0.3, 0.23])] : []),
  ...pair((s) => [limb(skin, [s * 0.14, 0.24, 0], [s * 0.15, 0.08, 0.02], 0.1), o(skin, [s * 0.15, 0.06, 0.07], [0.12, 0.06, 0.16])]),
]
const arms = (c: string, out = 0.2): G[] => pair((s) => [limb(c, [s * 0.28, 0.72, 0.02], [s * (0.3 + out), 0.46, 0.12], 0.085)])
/** round ears, a dark mask, a leaf on the belly */
const tanuki = (coatColor: string, mark: string): G[] => [
  ...small('#c98a55', coatColor), ...arms('#c98a55', 0.14), o('#f6e2bf', [0, 1.02, 0.24], [0.27, 0.2, 0.22]), o('#5a3a2a', [0, 1.12, 0.44], [0.085, 0.065, 0.06]), ...pair((s) => [o('#6a4632', [s * 0.19, 1.19, 0.3], [0.15, 0.1, 0.12], [0, s * 0.3, -s * 0.35]), o('#c98a55', [s * 0.33, 1.46, 0], [0.13, 0.13, 0.08]), o('#6a4632', [s * 0.33, 1.46, 0.045], [0.08, 0.08, 0.05])]),
  ...dot(0.17, 1.2, 0.41, 0.045), o('#b87846', [0, 0.5, -0.4], [0.18, 0.2, 0.26], [0.5, 0, 0]), o('#6a4632', [0, 0.66, -0.6], [0.14, 0.14, 0.14]),
  o(mark, [0, 0.6, 0.28], [0.12, 0.13, 0.04], [0, 0, 0.6]),
]
const boss = (): G[] => [
  ...tanuki('#4a86c8', '#ffffff'), put(block(0.5, 0.44, 0.06, 0.02), '#fff6e0', [0, 0.44, 0.3], 1, [-0.12, 0, 0]), o('#58b058', [0, 0.47, 0.345], [0.12, 0.13, 0.03], [0, 0, 0.6]),
  // the papers, already filled in
  put(block(0.34, 0.44, 0.03, 0.01), '#a8703e', [0.5, 0.6, 0.26], 1, [-0.3, 0.2, 0]), put(block(0.28, 0.36, 0.03, 0.005), '#ffffff', [0.5, 0.6, 0.285], 1, [-0.3, 0.2, 0]),
]
const clerk = (): G[] => [
  ...small('#f2cf62', '#f4a0a8'), ...arms('#f2cf62', 0.08), o('#fbeec0', [0, 1.02, 0.26], [0.22, 0.17, 0.2]), o(INK, [0, 1.1, 0.45], [0.06, 0.045, 0.04]), ...dot(0.17, 1.17, 0.39, 0.045),
  // ears that hang, hair tied up with a bell
  ...pair((s) => [o('#e0b544', [s * 0.43, 1.04, 0.02], [0.12, 0.26, 0.15], [0, 0, s * 0.15]), o('#f8a8a0', [s * 0.27, 1.02, 0.34], [0.06, 0.04, 0.03]), o('#5fbf6a', [s * 0.1, 0.72, 0.28], [0.1, 0.06, 0.06], [0, 0, s * 0.4])]),
  o('#f2cf62', [0, 1.5, 0.02], [0.2, 0.12, 0.18]), o('#e8503e', [0, 1.6, 0.02], [0.13, 0.05, 0.12]), o('#f2cf62', [0, 1.74, 0.02], [0.15, 0.15, 0.13]), o('#ffd23d', [0, 1.6, 0.15], 0.05),
  put(block(0.3, 0.38, 0.03, 0.01), '#ffffff', [-0.36, 0.6, 0.3], 1, [-0.3, -0.2, 0]),
]
const singer = (): G[] => [
  // sitting on a crate
  put(block(0.8, 0.46, 0.7, 0.05), '#b98350', [0, 0.23, 0]), put(box, '#8a5a34', [0, 0.23, 0.36], [0.7, 0.07, 0.02]), o('#ffffff', [0, 0.86, 0], [0.32, 0.4, 0.29]), o('#ffffff', [0, 1.45, 0.04], [0.3, 0.32, 0.31]), o('#ffffff', [0, 1.36, 0.3], [0.17, 0.13, 0.2]), o(INK, [0, 1.42, 0.48], [0.06, 0.045, 0.045]),
  // brows and closed eyes: he is somewhere else
  ...pair((s) => [o(INK, [s * 0.13, 1.6, 0.29], [0.08, 0.03, 0.03], [0, 0, -s * 0.25]), o(INK, [s * 0.13, 1.5, 0.31], [0.055, 0.014, 0.03]), o('#f4f0ea', [s * 0.31, 1.36, 0], [0.08, 0.26, 0.14], [0, 0, s * 0.18]), limb('#ffffff', [s * 0.15, 0.6, 0.12], [s * 0.2, 0.42, 0.46], 0.1), limb('#ffffff', [s * 0.2, 0.42, 0.46], [s * 0.2, 0.1, 0.48], 0.09)]),
  // the guitar
  ...[[-0.2, 0.74, 0.19], [0.04, 0.82, 0.15]].map(([x, y, r]) => o('#d8893a', [x, y, 0.36], [r, r, 0.07])), o('#4a2a18', [-0.08, 0.78, 0.425], [0.06, 0.06, 0.02]), bone('#6a4226', [0.08, 0.84, 0.38], [0.62, 1.05, 0.36], 0.035, 0.03), put(block(0.14, 0.09, 0.05, 0.01), '#4a2a18', [0.66, 1.07, 0.36], 1, [0, 0, 0.38]),
  limb('#ffffff', [-0.28, 1.02, 0.06], [-0.4, 0.8, 0.34], 0.075), limb('#ffffff', [-0.4, 0.8, 0.34], [-0.12, 0.76, 0.46], 0.065), limb('#ffffff', [0.28, 1.02, 0.06], [0.44, 0.96, 0.42], 0.075),
]
const owl = (): G[] => [
  o('#8a5a3c', [0, 0.72, 0], [0.42, 0.56, 0.36]), o('#f3e0bd', [0, 0.62, 0.14], [0.3, 0.42, 0.26]), ...[0, 1, 2].flatMap((r) => [-1, 0, 1].map((i) => o('#b98a5c', [(i + (r % 2) * 0.5 - 0.25) * 0.17, 0.42 + r * 0.17, 0.385 - Math.abs(r - 1) * 0.03], [0.045, 0.03, 0.02]))),
  o('#8a5a3c', [0, 1.32, 0.02], [0.44, 0.36, 0.37]), ...pair((s) => [o('#f3e0bd', [s * 0.17, 1.32, 0.24], [0.2, 0.2, 0.14]), o(INK, [s * 0.17, 1.31, 0.372], [0.1, 0.014, 0.02], [0, 0, s * 0.1]), o('#6a4028', [s * 0.18, 1.5, 0.29], [0.17, 0.045, 0.08], [0, 0, s * 0.35]), bone('#8a5a3c', [s * 0.28, 1.55, 0], [s * 0.4, 1.84, -0.02], 0.1, 0.02), o('#74492e', [s * 0.42, 0.78, 0], [0.1, 0.42, 0.24], [0, 0, s * 0.12]), o('#e8a040', [s * 0.15, 0.13, 0.14], [0.11, 0.05, 0.16])]),
  bone('#f0b040', [0, 1.27, 0.36], [0, 1.16, 0.46], 0.06, 0.015), ...pair((s) => [o('#3f8a5a', [s * 0.1, 0.99, 0.32], [0.11, 0.07, 0.05], [0, 0, s * 0.35])]), o('#2f6a46', [0, 0.99, 0.35], 0.045),
]
const nod: Move = (g, t, p) => { const k = shake(p, 2); g.rotation.x = k ? -0.1 * k : Math.max(0, Math.sin(t * 0.8)) * 0.14; g.position.y = k ? Math.abs(Math.sin(p * 9)) * 0.25 * k : 0 }
const play: Move = (g, t, p) => { g.rotation.z = Math.sin(t * 1.9) * 0.05; g.rotation.y = Math.sin(t * 0.95) * 0.08; g.position.y = shake(p) * Math.abs(Math.sin(p * 9)) * 0.12 }
const who = (id: string) => FOLK.find((f) => f.id === id)!

export default function Toys({ game }: { game: Game }) {
  const paintwork = useMemo(coat, [])
  useFrame(() => void (dusk.value = Math.min(1, air.night + air.dusk * 0.35)))
  return (
    <>
      <Sky r={92} />
      <Water />
      <group scale={SIZE}>
        <Model make={ground} paintwork={paintwork} casts={false} />
        <Model make={growth} paintwork={paintwork} />
        {LOTS.map(({ id, x, z }) => <Model key={id} make={() => { const k = new Kit(); MODELS[id](k); return k }} paintwork={paintwork} at={[x, 0.02, z]} />)}
      </group>
      <Plane game={game} dock={DOCKS.toys!} />
      <Gate at={[-20, 0, 8.6]} color="#4ad2ff" size={0.8} />
      <One who={who('dodo')} game={game}><Soft build={dodo} /></One>
      <One who={who('boss')} game={game} move={wobble}><Soft build={boss} /></One>
      <One who={who('twins')} game={game} move={() => {}}>
        {[-1, 1].map((s) => <Twin key={s} game={game} s={s} />)}
      </One>
      <One who={who('clerk')} game={game}><Soft build={clerk} /></One>
      <One who={who('singer')} game={game} move={play}><Soft build={singer} /></One>
      <One who={who('owl')} game={game} move={nod}><Soft build={owl} /></One>
      <Fireflies at={[[-9, 0, -1], [1.5, 0, -4], [6.8, 0, 6], [-5, 0, 8], [15, 0, -8]]} />
      <Chatter game={game} cast={FOLK} />
    </>
  )
}
/** the second says it half a beat after the first */
function Twin({ game, s }: { game: Game; s: number }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => { if (g.current) hop(g.current, air.t + s, Math.max(0, (game.poked.id === 'twins' ? air.t - game.poked.t : 99) - (s > 0 ? 0.35 : 0)), 0, game) })
  return <group position={[s * 0.42, 0, 0]} scale={0.72}><group ref={g}><Soft build={() => tanuki(s > 0 ? '#5fbf6a' : '#e8705a', '#fff6e0')} /></group></group>
}
