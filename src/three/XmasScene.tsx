import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { Bloom, EffectComposer, Noise } from '@react-three/postprocessing'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { DRACO_PATH, rng, softDot, type Time, useWarmup, WARM_FRAMES } from '../eggs/parts'
import { Actor } from '../robot/Actor'
import { Church, StoneHouse } from '../spring/Village'
import { at, BAR, BEAT, clamp01, CUE, outBack, outBounce, smooth, span } from '../xmas/timeline'

/**
 * The Christmas short. Props are modelled in Sculta (sculta/xmas.sculta → xmas.glb),
 * the guests are the site's own robots. It plays on Pingtan island, whose first church
 * goes back to the 1870s; it hardly ever snows there, which is the point of the caption. Everything is a pure function of the
 * scene clock `time.current`, so picture and music share one timeline.
 */

const PROPS_URL = '/models/xmas.glb'
useGLTF.preload(PROPS_URL, DRACO_PATH)

type Geos = Record<string, THREE.BufferGeometry>

const GROUND = -2.1
const TAU = Math.PI * 2
/** tier base height above the ground / tip radius, matching xmas.sculta */
const TIERS = [
  { y: 0.75, r: 1.42, n: 14 },
  { y: 1.35, r: 1.18, n: 13 },
  { y: 1.95, r: 0.94, n: 12 },
  { y: 2.5, r: 0.7, n: 11 },
  { y: 3.0, r: 0.46, n: 10 },
]
const STAR_Y = 4.08
const LIGHT_COLORS = ['#ffb347', '#ff2f3d', '#35ff86', '#38c8ff'].map((c) => new THREE.Color(c))
const FESTIVE = ['#d3202f', '#e9b04a', '#dfe8f0', '#1f7fb8'].map((c) => new THREE.Color(c))

/* ------------------------------------------------------------- tree -- */

/** green in the folds, frosted toward the tips */
function frost(src: THREE.BufferGeometry, r: number) {
  const geo = src.clone()
  const pos = geo.attributes.position
  const col = new Float32Array(pos.count * 3)
  const deep = new THREE.Color('#0b3d2a')
  const mid = new THREE.Color('#1c7a4b')
  const snow = new THREE.Color('#e4f4ff')
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const k = Math.hypot(pos.getX(i), pos.getZ(i)) / r
    c.copy(deep).lerp(mid, clamp01(k * 1.3))
    if (k > 0.88) c.lerp(snow, 0.85)
    c.toArray(col, i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return geo
}

/** radius of the light string at height y (a cone just outside the tier tips) */
function envelope(y: number) {
  for (let i = 0; i < TIERS.length - 1; i++) {
    const a = TIERS[i]
    const b = TIERS[i + 1]
    if (y <= b.y) return THREE.MathUtils.mapLinear(Math.max(y, a.y), a.y, b.y, a.r, b.r) + 0.04
  }
  return THREE.MathUtils.mapLinear(y, 3.0, 3.8, 0.5, 0.1)
}

class Spiral extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super()
  }
  getPoint(u: number, out = new THREE.Vector3()) {
    const y = 0.84 + u * 2.8
    const a = u * TAU * 7
    const r = envelope(y)
    return out.set(Math.cos(a) * r, y + Math.sin(a * 6) * 0.025, Math.sin(a) * r)
  }
}

const BULBS = 170

function Lights({ geos, time }: { geos: Geos; time: Time }) {
  const glass = useRef<THREE.InstancedMesh>(null)
  const socket = useRef<THREE.InstancedMesh>(null)
  const wire = useRef<THREE.Mesh>(null)
  const { tube, bulbs } = useMemo(() => {
    const curve = new Spiral()
    curve.arcLengthDivisions = 1200
    const tube = new THREE.TubeGeometry(curve, 900, 0.009, 4)
    const rand = rng(7)
    const bulbs = Array.from({ length: BULBS }, (_, i) => {
      const u = (i + 0.5) / BULBS
      const bar = CUE.lights + u * (CUE.lightsEnd - CUE.lights)
      return {
        p: curve.getPointAt(u),
        rot: new THREE.Euler((rand() - 0.5) * 0.7, rand() * TAU, (rand() - 0.5) * 0.7),
        on: Math.round((bar * BAR) / (BEAT / 2)) * (BEAT / 2), // lights up exactly on an eighth note
        phase: rand() * TAU,
      }
    })
    return { tube, bulbs }
  }, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const c = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    const t = time.current
    const g = glass.current
    const s = socket.current
    if (!g || !s || !wire.current) return
    const drawn = span(t, CUE.lights - 0.3, CUE.lightsEnd)
    const total = tube.index!.count
    tube.setDrawRange(0, Math.floor((drawn * total) / 6) * 6)
    wire.current.visible = drawn > 0
    const beat = Math.floor(t / BEAT)
    const decay = Math.exp(-((t / BEAT) % 1) * 2.2)
    const finale = t > at(CUE.star)
    bulbs.forEach((b, i) => {
      const age = t - b.on
      const k = outBack(clamp01(age / 0.35)) * 1.15
      dummy.position.copy(b.p)
      dummy.rotation.copy(b.rot)
      dummy.scale.setScalar(Math.max(k, 1e-4))
      dummy.updateMatrix()
      g.setMatrixAt(i, dummy.matrix)
      s.setMatrixAt(i, dummy.matrix)
      // chase: one colour leads each beat; after the star lands they all twinkle
      const lead = finale ? 0.55 + 0.45 * Math.sin(t * 5 + b.phase) : i % 4 === beat % 4 ? decay : 0
      const flash = Math.exp(-Math.max(0, age) * 5) * 3
      c.copy(LIGHT_COLORS[i % 4]).multiplyScalar(1.15 + lead * 2 + flash)
      g.setColorAt(i, c)
    })
    g.instanceMatrix.needsUpdate = s.instanceMatrix.needsUpdate = true
    if (g.instanceColor) g.instanceColor.needsUpdate = true
  })

  return (
    <>
      <mesh ref={wire} geometry={tube} visible={false}>
        <meshStandardMaterial color="#0d2418" roughness={0.6} />
      </mesh>
      <instancedMesh ref={glass} args={[geos.BulbGlass, undefined, BULBS]} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={socket} args={[geos.BulbSocket, undefined, BULBS]} frustumCulled={false}>
        <meshStandardMaterial color="#d8a347" metalness={0.9} roughness={0.3} />
      </instancedMesh>
    </>
  )
}

/** ornaments hang from the pleat tips; every third one is a clockwork gear */
function Ornaments({ geos, time }: { geos: Geos; time: Time }) {
  const balls = useRef<THREE.InstancedMesh>(null)
  const caps = useRef<THREE.InstancedMesh>(null)
  const gears = useRef<THREE.InstancedMesh>(null)
  const list = useMemo(() => {
    const rand = rng(24)
    const out: { x: number; y: number; z: number; a: number; s: number; on: number; phase: number; gear: boolean; color: THREE.Color }[] = []
    TIERS.slice(0, 4).forEach((tier) => {
      for (let i = 0; i < tier.n; i += 1) {
        if (i % 2 && rand() < 0.75) continue
        const a = -(i / tier.n) * TAU
        const n = out.length
        out.push({
          x: Math.cos(a) * tier.r * 0.95,
          y: tier.y - 0.15,
          z: Math.sin(a) * tier.r * 0.95,
          a: -a + Math.PI / 2,
          s: 0.8 + rand() * 0.35,
          on: at(CUE.baubles) + n * (BEAT / 2),
          phase: rand() * TAU,
          gear: n % 3 === 2,
          color: FESTIVE[Math.floor(rand() * FESTIVE.length)],
        })
      }
    })
    return { balls: out.filter((o) => !o.gear), gears: out.filter((o) => o.gear) }
  }, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    list.balls.forEach((o, i) => balls.current?.setColorAt(i, o.color))
    if (balls.current?.instanceColor) balls.current.instanceColor.needsUpdate = true
  }, [list])

  useFrame(() => {
    const t = time.current
    const place = (o: (typeof list.balls)[number], i: number, meshes: (THREE.InstancedMesh | null)[]) => {
      dummy.position.set(o.x, o.y, o.z)
      dummy.rotation.set(0, o.a, Math.sin(t * 1.7 + o.phase) * 0.12)
      if (o.gear) dummy.rotateZ(t * 0.8 + o.phase)
      dummy.scale.setScalar(Math.max(1e-4, o.s * outBack(clamp01((t - o.on) / 0.45))))
      dummy.updateMatrix()
      for (const m of meshes) m?.setMatrixAt(i, dummy.matrix)
    }
    list.balls.forEach((o, i) => place(o, i, [balls.current, caps.current]))
    list.gears.forEach((o, i) => place(o, i, [gears.current]))
    for (const m of [balls.current, caps.current, gears.current]) if (m) m.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh ref={balls} args={[geos.Bauble, undefined, list.balls.length]} frustumCulled={false}>
        <meshPhysicalMaterial metalness={0.55} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[geos.BaubleCap, undefined, list.balls.length]} frustumCulled={false}>
        <meshStandardMaterial color="#e2b65b" metalness={0.95} roughness={0.3} />
      </instancedMesh>
      <instancedMesh ref={gears} args={[geos.GearOrnament, undefined, list.gears.length]} frustumCulled={false}>
        <meshStandardMaterial color="#ffbe55" metalness={0.7} roughness={0.3} emissive="#7a4308" emissiveIntensity={0.6} />
      </instancedMesh>
    </>
  )
}

function Star({ geos, time, dot, levels }: { geos: Geos; time: Time; dot: THREE.Texture; levels: Glow }) {
  const star = useRef<THREE.Group>(null)
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  const glow = useRef<THREE.Sprite>(null)
  const light = useRef<THREE.PointLight>(null)
  const burst = useRef<THREE.Points>(null)
  const { geo, dirs } = useMemo(() => {
    const rand = rng(99)
    const dirs = Array.from({ length: 260 }, () => {
      const a = rand() * TAU
      const z = rand() * 2 - 1
      const r = Math.sqrt(1 - z * z)
      return new THREE.Vector3(Math.cos(a) * r, z, Math.sin(a) * r).multiplyScalar(0.9 + rand() * 2.4)
    })
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dirs.length * 3), 3))
    return { geo, dirs }
  }, [])

  useFrame(() => {
    const t = time.current
    const fall = span(t, CUE.starFall, CUE.star)
    const since = t - at(CUE.star)
    const pulse = since > 0 ? Math.exp(-since * 1.6) : 0
    const g = star.current
    if (!g || !mat.current || !glow.current || !light.current || !burst.current) return
    g.visible = fall > 0
    // spirals in from the sky, lands with a small overshoot
    const k = 1 - smooth(fall)
    g.position.set(Math.cos(fall * 9) * 2.6 * k, STAR_Y + 1.7 * k, Math.sin(fall * 9) * 2.6 * k)
    light.current.position.copy(g.position)
    g.rotation.y = fall < 1 ? fall * 22 : 22 + since * 0.7
    g.scale.setScalar(1.05 + pulse * 0.6)
    mat.current.emissiveIntensity = 1.4 + pulse * 3 + Math.sin(t * 3) * 0.15
    glow.current.scale.setScalar(3 + pulse * 6)
    ;(glow.current.material as THREE.SpriteMaterial).opacity = 0.55
    levels.star.value = light.current.intensity = fall * 10 + pulse * 70

    burst.current.visible = since > 0 && since < 3.2
    if (burst.current.visible) {
      const reach = 1 - Math.exp(-since * 2.2)
      const pos = geo.attributes.position as THREE.BufferAttribute
      dirs.forEach((d, i) => pos.setXYZ(i, d.x * reach, STAR_Y + d.y * reach - since * since * 0.22, d.z * reach))
      pos.needsUpdate = true
      ;(burst.current.material as THREE.PointsMaterial).opacity = clamp01(1 - since / 3.2)
    }
  })

  return (
    <>
      <group ref={star} visible={false}>
        <mesh geometry={geos.Star}>
          <meshStandardMaterial ref={mat} color="#ffd36b" emissive="#ffb52e" metalness={0.3} roughness={0.3} flatShading toneMapped={false} />
        </mesh>
        <sprite ref={glow}>
          <spriteMaterial map={dot} color="#ffc35a" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      </group>
      {/* outside the hidden group: a light that appears mid-film changes the light count,
          which makes three.js recompile every material in that one frame */}
      <pointLight ref={light} color={STAR_COLOR} intensity={0} decay={2} />
      <points ref={burst} geometry={geo} frustumCulled={false} visible={false}>
        <pointsMaterial map={dot} color="#ffd890" size={0.16} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </>
  )
}

function Tree({ geos, time, dot, narrow, levels }: { geos: Geos; time: Time; dot: THREE.Texture; narrow: boolean; levels: Glow }) {
  const root = useRef<THREE.Group>(null)
  const base = useRef<THREE.Group>(null)
  const tiers = useRef<(THREE.Mesh | null)[]>([])
  const glow = useRef<THREE.PointLight>(null)
  const frosted = useMemo(() => TIERS.map((tier, i) => frost(geos[`Tier${i}`], tier.r)), [geos])

  useFrame(() => {
    const t = time.current
    if (root.current) root.current.rotation.y = t * 0.16
    base.current?.scale.setScalar(Math.max(1e-4, outBack(span(t, 0.1, 0.7))))
    tiers.current.forEach((m, i) => {
      if (!m) return
      const k = span(t, CUE.tree + i * 0.6, CUE.tree + i * 0.6 + 1)
      m.visible = k > 0
      m.position.y = TIERS[i].y + (1 - outBounce(k)) * 3.2
      m.rotation.y = (1 - smooth(k)) * 4
      // the whole tree breathes on the beat
      const hop = t > at(CUE.lights) ? Math.exp(-((t / BEAT) % 1) * 5) * 0.012 : 0
      m.scale.set(1 + hop, 1 - hop, 1 + hop)
    })
    if (glow.current) levels.warm.value = glow.current.intensity = span(t, CUE.lights, CUE.lightsEnd) * (16 + Math.exp(-((t / BEAT) % 1) * 3) * 8)
  })

  return (
    <>
    {/* the string's warm spill: in front of the tree, not turning with it */}
    <pointLight ref={glow} position={narrow ? WARM.narrow : WARM.wide} color={WARM.color} decay={2} />
    <group ref={root} position={[0, GROUND, 0]}>
      <group ref={base}>
        <mesh geometry={geos.Pot}>
          <meshStandardMaterial color="#8c2430" metalness={0.4} roughness={0.4} flatShading />
        </mesh>
        <mesh geometry={geos.Trunk} position={[0, 0.35, 0]}>
          <meshStandardMaterial color="#4a2e1d" roughness={0.9} />
        </mesh>
      </group>
      {frosted.map((g, i) => (
        <mesh key={i} ref={(m) => void (tiers.current[i] = m)} geometry={g} visible={false}>
          <meshStandardMaterial vertexColors roughness={0.55} metalness={0.05} flatShading />
        </mesh>
      ))}
      <Lights geos={geos} time={time} />
      <Ornaments geos={geos} time={time} />
      <Star geos={geos} time={time} dot={dot} levels={levels} />
    </group>
    </>
  )
}

/* ------------------------------------------------- gifts and guest -- */

const GIFTS = [
  { x: 1.75, z: 0.75, s: 0.95, r: 0.4, box: '#b71f2e', rib: '#f0c25e' },
  { x: 2.45, z: 0.1, s: 0.75, r: -0.5, box: '#e8eef4', rib: '#c92435' },
  { x: 1.3, z: 1.55, s: 0.62, r: -0.2, box: '#14588a', rib: '#dfe8f0' },
  { x: -1.35, z: 1.1, s: 0.6, r: 0.7, box: '#e0a93f', rib: '#a81c2b' },
  { x: -1.85, z: -0.4, s: 0.9, r: 0.2, box: '#17663f', rib: '#f0c25e' },
]

function Gifts({ geos, time, narrow }: { geos: Geos; time: Time; narrow: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame(() => {
    const t = time.current
    refs.current.forEach((g, i) => {
      if (!g) return
      const k = clamp01((t - at(CUE.gifts) - i * BEAT * 2) / 0.7)
      g.visible = k > 0
      // dropped from above, then a little hop on alternating beats
      const b = t / BEAT + (i % 2)
      const hop = k === 1 && b % 2 < 1 ? Math.sin((b % 1) * Math.PI) * 0.07 : 0
      g.position.y = GROUND + (1 - outBounce(k)) * 3 + hop
    })
  })
  const items = [
    ...GIFTS.map((o) => ({ ...o, cane: false })),
    { x: 2.0, z: 1.5, s: 1.1, r: 0.5, box: '', rib: '', cane: true },
    { x: -1.75, z: 0.55, s: 1.25, r: 2.6, box: '', rib: '', cane: true },
  ]
  return (
    <>
      {items.map((o, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)} position={[o.x * (narrow ? 0.72 : 1), GROUND, o.z]} rotation={[0, o.r, o.cane ? -0.12 : 0]} scale={o.s} visible={false}>
          {o.cane ? (
            <mesh geometry={geos.Cane}>
              <meshPhysicalMaterial onBeforeCompile={stripes} roughness={0.25} clearcoat={1} />
            </mesh>
          ) : (
            <>
              <mesh geometry={geos.GiftBox}>
                <meshStandardMaterial color={o.box} roughness={0.45} />
              </mesh>
              <mesh geometry={geos.GiftLid}>
                <meshStandardMaterial color={o.box} roughness={0.35} />
              </mesh>
              <mesh geometry={geos.GiftRibbon}>
                <meshPhysicalMaterial color={o.rib} metalness={0.3} roughness={0.25} clearcoat={0.6} />
              </mesh>
              <mesh geometry={geos.GiftBow}>
                <meshPhysicalMaterial color={o.rib} metalness={0.3} roughness={0.25} clearcoat={0.6} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </>
  )
}

/** red / white barber stripes, painted by position (Sculta exports no UVs) */
function stripes(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vCane;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCane = position;')
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vCane;')
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float s = sin((vCane.y - vCane.x * 1.1) * 34.0 + vCane.z * 26.0);
      diffuseColor.rgb = mix(vec3(0.93, 0.9, 0.86), vec3(0.62, 0.01, 0.03), smoothstep(-0.12, 0.12, s));`,
    )
}

function SantaHat({ geos }: { geos: Geos }) {
  return (
    <>
      <mesh geometry={geos.HatCone}>
        <meshStandardMaterial color="#c4182a" roughness={0.75} />
      </mesh>
      <mesh geometry={geos.HatBrim}>
        <meshStandardMaterial color="#f4f7fb" roughness={0.95} />
      </mesh>
      <mesh geometry={geos.HatPom}>
        <meshStandardMaterial color="#f4f7fb" roughness={0.95} />
      </mesh>
    </>
  )
}

/** the whole family: M2 gets a hat, cat and tiger take the other side, the rabbit peeks round the tree */
function Cast({ geos, time, narrow }: { geos: Geos; time: Time; narrow: boolean }) {
  const hat = useRef<THREE.Group>(null)
  const beat = (t: number) => Math.sin((t / BEAT) * Math.PI)
  const cheer = (t: number, phase: number) => (t > at(CUE.star) ? Math.abs(Math.sin((t / BEAT / 4 + phase) * Math.PI)) * 0.16 : 0)
  const up = (t: number) => smooth(span(t, CUE.starFall, CUE.star)) * 0.16
  return (
    <>
      <Actor
        id="m2"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          const k = outBack(span(t, CUE.mask, CUE.mask + 1.6))
          g.visible = t > at(CUE.mask)
          const home = narrow ? [-0.55, -1.25, 2.5] : [-2.35, -1.02, 1.25]
          g.position.set(home[0] - (1 - k) * 4, home[1] + (1 - k) * 2.4 + Math.sin(t * 1.6) * 0.05, home[2])
          g.scale.setScalar(narrow ? 0.38 : 0.58)
          // looks up at the tree, turns to the viewer when the hat lands, nods along
          const face = smooth(span(t, CUE.hat - 0.6, CUE.hat + 0.6))
          const landed = t - at(CUE.hat + 0.5)
          const thump = landed > 0 ? Math.exp(-landed * 5) * Math.cos(landed * 16) : 0
          const nod = t > at(CUE.hat + 1) ? beat(t) : 0
          g.rotation.set(-0.12 * (1 - face) + thump * 0.18 + nod * 0.035, THREE.MathUtils.lerp(narrow ? 0.25 : 0.75, narrow ? 0.12 : 0.3, face) - (1 - k) * 3, nod * 0.05)
          const h = hat.current
          if (!h) return
          const drop = span(t, CUE.hat - 0.5, CUE.hat + 0.5)
          h.visible = drop > 0
          h.position.set(0.1, 0.72 + (1 - drop * drop) * 3.2, -0.42)
          h.rotation.set(0.04 + thump * 0.1, (1 - drop) * 5, -0.12 + thump * 0.08)
          h.scale.set(1.5 + thump * 0.08, 1.45 - thump * 0.2, 1.5 + thump * 0.08)
          g.getObjectByName('Antenna_C')?.scale.setScalar(1 - smooth(span(t, CUE.hat - 0.4, CUE.hat + 0.3)) * 0.999)
        }}
      >
        <group ref={hat} visible={false}>
          <SantaHat geos={geos} />
        </group>
      </Actor>
      <Actor
        id="tiger"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          const k = outBack(span(t, 13, 14.4))
          g.visible = t > at(13)
          const home = narrow ? [0.72, -1.42, 2.7] : [2.05, -0.72, 0.1]
          g.position.set(home[0] + (1 - k) * 4, home[1] + (1 - k) * 1.6 + Math.sin(t * 1.5 + 1) * 0.04 + cheer(t, 0.3), home[2])
          g.scale.setScalar(narrow ? 0.32 : 0.46)
          g.rotation.set(beat(t) * 0.03 - up(t), -0.38 + (1 - k) * 3, beat(t) * 0.05)
        }}
      />
      <Actor
        id="cat"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          // sits on the gold present, then the green one
          const k = outBounce(span(t, 14.5, 15.7))
          g.visible = t > at(14.5)
          const home = narrow ? [-0.98, -0.1, 1.0] : [-1.62, -0.98, -0.35]
          g.position.set(home[0], home[1] + (1 - k) * 3.4 + cheer(t, 0.6) * 0.6, home[2])
          g.scale.setScalar(narrow ? 0.3 : 0.33)
          g.rotation.set(-up(t) * 1.4, 0.32 + Math.sin(t * 0.8) * 0.12, -beat(t) * 0.05)
        }}
      />
      <Actor
        id="rabbit"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          // leans out from behind the tree, ducks back, then stays
          const peek = smooth(span(t, 10, 10.8)) * (1 - smooth(span(t, 11.2, 11.8))) * 0.75
          const k = Math.max(peek, outBack(span(t, 16, 17)))
          g.visible = t > at(10)
          const home = narrow ? [1.0, 0.05, 0.9] : [1.2, 0.35, -0.5]
          g.position.set(0.1 + (home[0] - 0.1) * k, home[1] + cheer(t, 0.9), home[2] - (1 - k) * 0.6)
          g.scale.setScalar(narrow ? 0.29 : 0.36)
          g.rotation.set(-up(t), -0.3, -0.3 * k + beat(t) * 0.04)
        }}
      />
    </>
  )
}

/* ------------------------------------------------------------- set --- */

const SNOW = 1100

function Snow({ dot }: { dot: THREE.Texture }) {
  const { geo, flakes } = useMemo(() => {
    const rand = rng(5)
    const flakes = Array.from({ length: SNOW }, () => ({ x: (rand() - 0.5) * 18, y: rand() * 11, z: rand() * 14 - 7, v: 0.35 + rand() * 0.55, p: rand() * TAU }))
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SNOW * 3), 3))
    return { geo, flakes }
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const pos = geo.attributes.position as THREE.BufferAttribute
    flakes.forEach((f, i) => {
      const y = (((f.y - t * f.v) % 11) + 11) % 11
      pos.setXYZ(i, f.x + Math.sin(t * 0.6 + f.p) * 0.35, GROUND + y, f.z + Math.cos(t * 0.5 + f.p) * 0.25)
    })
    pos.needsUpdate = true
  })
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial map={dot} color="#dcecff" size={0.1} transparent opacity={0.85} depthWrite={false} />
    </points>
  )
}

/** the set's fixed lights, shared by the live lights below and the bake */
const SKY = { sky: '#7fa6e8', ground: '#1b2a4a', power: 0.7 }
const MOON = { pos: [-5, 7, 5] as const, color: '#a9c8ff', power: 1.5 }
const LAMP = { pos: [4, 2.5, 5] as const, color: '#ffb678', power: 26 }
const WARM = { color: '#ffb066', wide: [0.7, GROUND + 1.7, 2.7] as const, narrow: [1.6, GROUND + 3.4, 3.2] as const }
const STAR_COLOR = '#ffd08a'
/** light the reflection panels add on top (linear RGB), matched against the live-lit version */
const FILL = { snow: [0.0585, 0.057, 0.062] as const }

/** live strength of the two animated lights, written by Tree / Star each frame */
type Glow = { warm: { value: number }; star: { value: number } }

/**
 * Bake the static set. The scenery fills most of the frame but never moves, so its
 * lighting is computed once per vertex and stored in the geometry. The two lights that
 * change over time get a layer each, and the shader only blends:
 *     color = fixed + warmLayer * warm(t) + starLayer * star(t)
 * Computed on the visitor's machine during load: nothing extra to download.
 */
function bake(geo: THREE.BufferGeometry, albedo: string, fill: readonly [number, number, number], narrow: boolean, contact: boolean) {
  const pos = geo.attributes.position
  const nor = geo.attributes.normal
  const n = pos.count
  const layers = { color: new Float32Array(n * 3), warmLayer: new Float32Array(n * 3), starLayer: new Float32Array(n * 3) }
  const base = new THREE.Color(albedo).multiplyScalar(1 / Math.PI)
  const [sky, ground, moon, lamp, warm, star] = [SKY.sky, SKY.ground, MOON.color, LAMP.color, WARM.color, STAR_COLOR].map((c) => new THREE.Color(c))
  const moonDir = new THREE.Vector3(...MOON.pos).normalize()
  const lampPos = new THREE.Vector3(...LAMP.pos)
  const warmPos = new THREE.Vector3(...(narrow ? WARM.narrow : WARM.wide))
  const starPos = new THREE.Vector3(0, GROUND + STAR_Y, 0)
  const p = new THREE.Vector3()
  const N = new THREE.Vector3()
  const L = new THREE.Vector3()
  const c = new THREE.Color()
  const h = new THREE.Color()
  const point = (at: THREE.Vector3) => {
    L.subVectors(at, p)
    const d2 = L.lengthSq()
    return Math.max(0, N.dot(L) / Math.sqrt(d2)) / Math.max(d2, 0.01)
  }
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i)
    N.fromBufferAttribute(nor, i)
    const up = N.y * 0.5 + 0.5
    h.copy(ground).lerp(sky, up).multiplyScalar(SKY.power)
    c.copy(h).add(h.copy(moon).multiplyScalar(MOON.power * Math.max(0, N.dot(moonDir))))
    c.add(h.copy(lamp).multiplyScalar(LAMP.power * point(lampPos)))
    // soft contact shadow under the tree
    const shade = contact ? 1 - 0.75 * Math.pow(clamp01(1 - Math.hypot(p.x, p.z) / 2.3), 2.4) : 1
    c.multiply(base).add(h.setRGB(...fill)).multiplyScalar(shade).toArray(layers.color, i * 3)
    c.copy(warm).multiplyScalar(point(warmPos)).multiply(base).multiplyScalar(shade).toArray(layers.warmLayer, i * 3)
    c.copy(star).multiplyScalar(point(starPos)).multiply(base).multiplyScalar(shade).toArray(layers.starLayer, i * 3)
  }
  for (const [k, v] of Object.entries(layers)) geo.setAttribute(k, new THREE.BufferAttribute(v, 3))
  geo.deleteAttribute('normal')
  geo.deleteAttribute('uv')
  return geo
}

function snowfield() {
  const g = new THREE.PlaneGeometry(2, 2, 130, 110)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    // vertices crowd toward the stage, where the light pools are
    const x = Math.sign(p.getX(i)) * Math.pow(Math.abs(p.getX(i)), 2) * 30
    const z = Math.sign(p.getZ(i)) * Math.pow(Math.abs(p.getZ(i)), 2) * 20
    const far = clamp01((Math.hypot(x, z) - 3.2) / 8) // flat stage, rolling drifts around it
    p.setXYZ(i, x, GROUND + (Math.sin(x * 0.55 + z * 0.2) * 0.45 + Math.sin(z * 0.7 - x * 0.25) * 0.35 + 0.35) * far * clamp01((z + 13) / 4) - clamp01((-9.5 - z) / 3) * 0.6, z)
  }
  g.computeVertexNormals()
  return g
}

/** Pingtan behind the tree: granite houses, the church, and the sea with its "blue tears" */
function Island({ time, narrow }: { time: Time; narrow: boolean }) {
  const lit = useMemo(() => [0, 1].map(() => new THREE.MeshBasicMaterial({ toneMapped: false })), [])
  const sea = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: /* glsl */ `
          varying vec3 vP; uniform float uTime;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
          void main() {
            vec2 p = vP.xz;
            float n = noise(vec2(p.x * 0.35 + uTime * 0.1, p.y * 1.5 - uTime * 0.35)) + 0.5 * noise(vec2(p.x * 1.3, p.y * 4.0 + uTime * 0.5));
            float wave = smoothstep(0.85, 1.3, n);
            // plankton that glows where the water breaks
            vec3 c = vec3(0.004, 0.014, 0.04) + vec3(0.0, 0.24, 0.62) * wave * smoothstep(-34.0, -14.0, p.y);
            c = mix(c, vec3(0.006, 0.014, 0.036), smoothstep(-24.0, -38.0, p.y));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  )
  const water = useRef(sea)
  useFrame(() => {
    const t = time.current
    water.current.uniforms.uTime.value = t
    // windows light up with the string of lights; the church when the star comes
    const home = span(t, CUE.lights, CUE.lights + 2)
    const church = 0.35 * span(t, 6, 8) + 0.65 * span(t, CUE.starFall, CUE.star)
    lit[0].color.setRGB(0.03 + home * 1.5, 0.03 + home * 0.72, 0.05 + home * 0.22)
    lit[1].color.setRGB(0.03 + church * 1.9, 0.03 + church * 1.05, 0.05 + church * 0.4)
  })
  const houses: [number, number, number, number, number][] = narrow
    ? [[-3.3, -5.6, 0.35, 0.95, 8], [3.9, -8.6, -0.35, 1, 5]]
    : [[-6.6, -4.6, 0.45, 1.15, 8], [-10.4, -8, 0.5, 1.2, 14]] // the right side stays open sea: the title goes there
  return (
    <>
      <mesh material={sea} position={[0, GROUND + 0.02, -30]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 40]} />
      </mesh>
      {houses.map(([x, z, r, s, seed]) => (
        <group key={seed} position={[x, GROUND - 0.06, z]} rotation={[0, r, 0]} scale={s}>
          <StoneHouse glow={lit[0]} seed={seed} cap />
        </group>
      ))}
      <group position={narrow ? [1.75, GROUND - 0.06, -8.2] : [-3.7, GROUND - 0.06, -8.6]} rotation={[0, narrow ? -0.18 : 0.22, 0]} scale={narrow ? 0.86 : 1.2}>
        <Church glow={lit[1]} />
      </group>
    </>
  )
}

function Landscape({ glow, narrow }: { glow: Glow; narrow: boolean }) {
  const baked = useMemo(() => [bake(snowfield(), '#b9cdea', FILL.snow, narrow, true)], [narrow])
  const layered = useMemo(
    () => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uWarm = glow.warm
      shader.uniforms.uStar = glow.star
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 warmLayer;\nattribute vec3 starLayer;\nuniform float uWarm;\nuniform float uStar;')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb += warmLayer * uWarm + starLayer * uStar;')
    },
    [glow],
  )
  return (
    <>
      {baked.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial vertexColors onBeforeCompile={layered} />
        </mesh>
      ))}
    </>
  )
}

/* ---------------------------------------------------------- camera --- */

/** [bar, camera xyz, look-at xyz] — wide screens end with the group on the left, title on the right */
type Shot = [number, [number, number, number], [number, number, number]]
const WIDE: Shot[] = [
  [0, [2.2, -1.5, 5.2], [0, -0.6, 0]],
  [4, [-1.8, -0.3, 7.4], [0, 0.0, 0]],
  [8, [2.6, 1.2, 7.4], [-0.3, 0.0, 0]],
  [11.4, [-1.2, -0.4, 6.6], [-1.3, -0.5, 0.4]],
  [13.5, [-1.7, -0.7, 5.6], [-1.6, -0.6, 0.6]],
  [17.5, [1.4, 0.4, 8.2], [0, 0.3, 0]],
  [20, [0.3, 0.6, 8.8], [0.4, 0.35, 0]],
  [22, [0.9, 0.2, 9.2], [1.35, 0.15, 0]],
  [CUE.end, [0.5, 0.1, 9.0], [1.35, 0.15, 0]],
]
const NARROW: Shot[] = [
  [0, [1.6, -1.4, 7], [0, -0.4, 0]],
  [4, [-1.6, 0, 10.6], [0, 0.2, 0]],
  [8, [2, 0.8, 11], [0, 0.1, 0]],
  [11.4, [0.3, -0.5, 8.4], [0, -0.6, 0.6]],
  [13.5, [-0.2, -0.7, 7.4], [0, -0.7, 0.8]],
  [17.5, [0.8, 0.4, 11.4], [0, 0.4, 0]],
  [20, [0, 0.5, 12], [0, 0.6, 0]],
  [CUE.end, [0, 0.4, 12.2], [0, 0.75, 0]],
]

function CameraMove({ time, narrow }: { time: Time; narrow: boolean }) {
  const { from, to, look } = useMemo(() => ({ from: new THREE.Vector3(), to: new THREE.Vector3(), look: new THREE.Vector3() }), [])
  useFrame(({ camera }) => {
    const shots = narrow ? NARROW : WIDE
    const bar = time.current / BAR
    let i = 0
    while (i < shots.length - 2 && bar >= shots[i + 1][0]) i++
    const [b0, p0, l0] = shots[i]
    const [b1, p1, l1] = shots[i + 1]
    const k = smooth(clamp01((bar - b0) / (b1 - b0)))
    camera.position.lerpVectors(from.set(...p0), to.set(...p1), k)
    look.lerpVectors(from.set(...l0), to.set(...l1), k)
    camera.lookAt(look)
  }, -1)
  return null
}

export default function XmasScene({ time, onTick }: { time: Time; /** runs once per frame after the clock moves */ onTick: (t: number) => void }) {
  const { nodes } = useGLTF(PROPS_URL, DRACO_PATH) as unknown as { nodes: Record<string, THREE.Mesh> }
  const geos = useMemo(() => Object.fromEntries(Object.entries(nodes).filter(([, n]) => n.isMesh).map(([k, n]) => [k, n.geometry])) as Geos, [nodes])
  const dot = useMemo(() => softDot(), [])
  const levels = useMemo<Glow>(() => ({ warm: { value: 0 }, star: { value: 0 } }), [])
  const narrow = useThree((s) => s.size.width / s.size.height < 0.8)

  // the clock starts once the models are in and everything has been drawn once
  const warm = useWarmup()
  useFrame((_, dt) => {
    if (warm.current < WARM_FRAMES) return
    time.current += Math.min(dt, 0.25)
    onTick(time.current)
  }, -2)

  return (
    <>
      <color attach="background" args={['#071226']} />
      <fog attach="fog" args={['#071226', narrow ? 11 : 8, narrow ? 27 : 23]} />
      <hemisphereLight args={[SKY.sky, SKY.ground, SKY.power]} />
      <directionalLight position={MOON.pos} intensity={MOON.power} color={MOON.color} />
      <pointLight position={LAMP.pos} intensity={LAMP.power} color={LAMP.color} decay={2} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[3, 3, 4]} scale={[4, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#9fc8ff" position={[-5, 0, 1]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.4} color="#ffc27a" position={[0, 4, -3]} scale={3} target={[0, 0, 0]} />
      </Environment>
      <CameraMove time={time} narrow={narrow} />
      <Landscape glow={levels} narrow={narrow} />
      <Island time={time} narrow={narrow} />
      <Snow dot={dot} />
      <Tree geos={geos} time={time} dot={dot} narrow={narrow} levels={levels} />
      <Gifts geos={geos} time={time} narrow={narrow} />
      <Cast geos={geos} time={time} narrow={narrow} />
      <EffectComposer multisampling={narrow ? 2 : 4}>
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.8} radius={0.65} />
        <Noise opacity={0.03} premultiply />
      </EffectComposer>
    </>
  )
}
