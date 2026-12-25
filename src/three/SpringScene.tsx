import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { Bloom, EffectComposer, Noise } from '@react-three/postprocessing'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { DRACO_PATH, rng, softDot, type Time, useWarmup, WARM_FRAMES } from '../eggs/parts'
import { clamp01, outBack, outBounce, smooth } from '../eggs/timing'
import { Actor } from '../robot/Actor'
import { Feast } from '../spring/Feast'
import { FRONT, GOLD, GROUND, type Live, QUAY, SEA } from '../spring/set'
import { at, BAR, BEAT, CUE, SHELLS, span } from '../spring/timeline'
import { boatAt } from '../spring/boatAt'
import { Boat, Homes, Seaside } from '../spring/Village'
import { SHOW_YEAR } from '../spring/year'
import { buildCritter, put } from '../zodiac/build'
import { Critter, type Pose } from '../zodiac/Critter'
import { type Animal, animalOf, NAMES } from '../zodiac/years'

/**
 * The Spring Festival short, set on Pingtan island in Fujian: a granite house by the sea, this
 * year's zodiac animal coming home by boat, the nine-dish dinner, firecrackers at midnight.
 * Customs checked against local sources (see docs/spring-festival.md). Lantern, coin and
 * cracker are modelled in Sculta (sculta/spring.sculta → spring.glb); the rest is built in code.
 * There is no moon: the first day of the lunar year is always a new moon.
 */
const PROPS_URL = '/models/spring.glb'
useGLTF.preload(PROPS_URL, DRACO_PATH)

type Geos = Record<string, THREE.BufferGeometry>
const TAU = Math.PI * 2


/* --------------------------------------------------------- lanterns -- */

type Hung = { p: THREE.Vector3; s: number; on: number; phase: number }

/** a pair by the door, then a sagging string from each corner of the house out over the quay */
function lanternLayout(narrow: boolean) {
  const list: Hung[] = []
  const rand = rng(3)
  const wires: THREE.TubeGeometry[] = []
  const pair = (n: number) => at(CUE.lanterns) + n * BEAT * 2
  for (const s of [-1, 1]) {
    list.push({ p: new THREE.Vector3(s * 1.24, GROUND + 2.3, FRONT + 0.3), s: 0.74, on: pair(0), phase: rand() * TAU })
    const far = new THREE.Vector3(s * 2.3, GROUND + 2.75, FRONT)
    const near = narrow ? new THREE.Vector3(s * 2.5, 2.6, 4.2) : new THREE.Vector3(s * 5.6, 2.5, 4.2)
    const curve = new THREE.QuadraticBezierCurve3(far, far.clone().lerp(near, 0.5).add(new THREE.Vector3(0, -0.85, 0)), near)
    wires.push(new THREE.TubeGeometry(curve, 40, 0.012, 5))
    for (let i = 0; i < 6; i++) list.push({ p: curve.getPoint(0.12 + i * 0.15), s: 0.7, on: pair(1 + i * 0.5), phase: rand() * TAU })
  }
  return { list, wires }
}

function Lanterns({ geos, time, live, narrow, dot }: { geos: Geos; time: Time; live: Live; narrow: boolean; dot: THREE.Texture }) {
  const shade = useRef<THREE.InstancedMesh>(null)
  const caps = useRef<THREE.InstancedMesh>(null)
  const tassel = useRef<THREE.InstancedMesh>(null)
  const halos = useRef<(THREE.Sprite | null)[]>([])
  const { list, wires } = useMemo(() => lanternLayout(narrow), [narrow])
  const d = useMemo(() => new THREE.Object3D(), [])
  const c = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    const t = time.current
    const beat = Math.exp(-((t / BEAT) % 1) * 3)
    let sum = 0
    list.forEach((l, i) => {
      const age = t - l.on
      const lit = age < 0 ? 0 : 1 + Math.exp(-age * 4) * 1.6
      const glow = clamp01(age * 5) * lit * (1 + (t > at(CUE.tune) ? beat * 0.12 : 0))
      sum += clamp01(age * 3)
      d.position.copy(l.p)
      d.rotation.set(Math.sin(t * 1.1 + l.phase) * 0.05, l.phase, Math.sin(t * 1.4 + l.phase) * 0.07)
      d.scale.setScalar(l.s)
      d.updateMatrix()
      for (const m of [shade.current, caps.current, tassel.current]) m?.setMatrixAt(i, d.matrix)
      shade.current?.setColorAt(i, c.setRGB(0.05 + glow * 1.5, 0.006 + glow * 0.115, 0.008 + glow * 0.03))
      const h = halos.current[i]
      if (h) (h.material as THREE.SpriteMaterial).opacity = glow * 0.2
    })
    for (const m of [shade.current, caps.current, tassel.current]) if (m) m.instanceMatrix.needsUpdate = true
    if (shade.current?.instanceColor) shade.current.instanceColor.needsUpdate = true
    live.warm.value = (sum / list.length) * (1 + beat * (t > at(CUE.tune) ? 0.14 : 0))
  })
  return (
    <>
      {wires.map((w, i) => (
        <mesh key={i} geometry={w}>
          <meshBasicMaterial color="#1a0d10" />
        </mesh>
      ))}
      <instancedMesh ref={shade} args={[geos.LanternShade, undefined, list.length]} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} onBeforeCompile={paperGlow} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[geos.LanternCaps, undefined, list.length]} frustumCulled={false}>
        <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.32} />
      </instancedMesh>
      <instancedMesh ref={tassel} args={[geos.LanternTassel, undefined, list.length]} frustumCulled={false}>
        <meshStandardMaterial color="#e0a23a" roughness={0.7} emissive="#5a2405" />
      </instancedMesh>
      {list.map((l, i) => (
        <sprite key={i} ref={(s) => void (halos.current[i] = s)} position={[l.p.x, l.p.y - 0.34 * l.s, l.p.z]} scale={2.5 * l.s}>
          <spriteMaterial map={dot} color="#ff5a22" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </>
  )
}

/** candle inside: hottest at the middle of the shade, pleats catch less light */
function paperGlow(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;')
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace(
    '#include <color_fragment>',
    `#include <color_fragment>
    float core = exp(-pow((vL.y + 0.36) / 0.17, 2.0));
    float pleat = 0.62 + 0.38 * smoothstep(0.90, 1.0, length(vL.xz) / max(0.17, 0.38 - 1.55 * pow(abs(vL.y + 0.34), 1.7)));
    diffuseColor.rgb *= pleat * (0.55 + core * 0.75);
    diffuseColor.g += diffuseColor.r * core * 0.13;`,
  )
}

/* ------------------------------------------------------- the animal -- */

/** comes home asleep, wakes with the firecrackers, celebrates, and nods off again */
function Hero({ kind, time, narrow, dot }: { kind: Animal; time: Time; narrow: boolean; dot: THREE.Texture }) {
  const root = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const boat = useMemo(() => new THREE.Vector3(), [])
  const spot = useMemo(() => new THREE.Vector3(narrow ? -1.02 : -1.72, GROUND, narrow ? 1.35 : 1.15), [narrow])
  const size = narrow ? 0.86 : 1.12

  const pose = (p: Pose) => {
    const t = time.current
    const beat = (t / BEAT) % 1
    const awake = t > at(CUE.crackers + 0.12) && t < at(CUE.nap)
    const party = t > at(CUE.finale) && t < at(CUE.nap)
    p.sleep = awake ? 0 : 1
    const fright = Math.exp(-Math.max(0, t - at(CUE.crackers + 0.12)) * 1.1) * (awake ? 1 : 0)
    p.arms = awake ? Math.max(0.12 + 0.1 * Math.sin((t / BEAT) * Math.PI), fright, party ? 0.75 + 0.25 * Math.sin(t * 9) : 0) : 0
    const watch = smooth(span(t, CUE.horns - 0.4, CUE.horns + 0.4)) * (1 - smooth(span(t, CUE.scrolls, CUE.scrolls + 0.8)))
    p.turn = watch * 0.75 + (awake ? Math.sin((t / BEAT / 2) * Math.PI) * 0.06 : 0)
    p.nod = awake ? Math.exp(-beat * 4) * 0.05 - (party ? 0.18 : 0) : 0
    p.squash = awake ? 1 - Math.exp(-beat * 7) * (party ? 0.1 : 0.035) : 1
    return t
  }
  useFrame(() => {
    const t = time.current
    const g = root.current
    if (!g || !shadow.current) return
    g.visible = t > at(CUE.boat)
    boatAt(t, narrow, boat)
    boat.y += 0.08
    // three sleepy hops from the boat to its place
    const k = span(t, CUE.ashore, CUE.settled)
    const step = Math.min(3, Math.floor(k * 3))
    const u = smooth(clamp01(k * 3 - step))
    const from = Math.min(1, step / 3)
    g.position.lerpVectors(boat, spot, k >= 1 ? 1 : from + u / 3)
    let hop = k > 0 && k < 1 ? Math.sin((k * 3 - step) * Math.PI) * (step ? 0.4 : 0.75) : 0
    const jump = clamp01((t - at(CUE.crackers + 0.12)) / 0.75)
    if (jump > 0 && jump < 1) hop = Math.sin(jump * Math.PI) * 0.95
    if (t > at(CUE.finale) && t < at(CUE.nap)) hop = Math.abs(Math.sin((t / BEAT / 2) * Math.PI)) * 0.38
    g.position.y += hop
    const spin = smooth(clamp01((t - at(CUE.finale)) / (BEAT * 2))) * TAU
    const ride = 1 - smooth(span(t, CUE.ashore, CUE.settled))
    g.rotation.y = THREE.MathUtils.lerp(narrow ? 0.28 : 0.4, 0.7, ride) + (spin < TAU ? spin : 0)
    g.scale.setScalar(size * (1 - ride * 0.28))
    shadow.current.visible = k > 0.34
    shadow.current.position.set(g.position.x, GROUND + 0.012, g.position.z)
    shadow.current.scale.setScalar(size * (1.55 - hop * 0.7))
    ;(shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.8 - hop * 0.6
  })
  return (
    <>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <planeGeometry />
        <meshBasicMaterial map={dot} color="#000000" transparent depthWrite={false} />
      </mesh>
      <group ref={root} visible={false}>
        <Critter kind={kind} pose={pose} />
      </group>
    </>
  )
}

/**
 * All four robots come. Phones are narrow, so the crowd stacks upward instead of sideways:
 * M2 at the table, cat and rabbit on the roof, and the tiger, whose house it is, opens the
 * door at midnight.
 */
function Cast({ kind, time, narrow }: { kind: Animal; time: Time; narrow: boolean }) {
  const horns = useRef<THREE.Group>(null)
  const crown = useMemo(() => buildCritter(kind).crown, [kind])
  const ridge = GROUND + 3.36
  const cheer = (t: number, phase: number) => (t > at(CUE.finale) ? Math.abs(Math.sin((t / BEAT / 2 + phase) * Math.PI)) : 0)
  const nod = (t: number) => Math.sin((t / BEAT) * Math.PI)
  const lookUp = (t: number) => smooth(span(t, CUE.finale - 0.5, CUE.finale + 0.5)) * 0.12
  return (
    <>
      <Actor
        id="m2"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          const k = outBack(span(t, CUE.mask, CUE.mask + 1.4))
          g.visible = t > at(CUE.mask)
          const home = narrow ? [1.0, -1.32, 1.2] : [1.75, -1.12, 1.1]
          g.position.set(home[0] + (1 - k) * 5, home[1] + (1 - k) * 2.6 + Math.sin(t * 1.7) * 0.05 + cheer(t, 0.5) * 0.2, home[2])
          g.scale.setScalar(narrow ? 0.4 : 0.55)
          const face = smooth(span(t, CUE.horns - 0.3, CUE.horns + 0.7))
          const landed = t - at(CUE.horns + 0.5)
          const thump = landed > 0 ? Math.exp(-landed * 5) * Math.cos(landed * 16) : 0
          g.rotation.set(thump * 0.16 + nod(t) * 0.03 - lookUp(t), THREE.MathUtils.lerp(-0.75, -0.22, face) + (1 - k) * 3, nod(t) * 0.045)
          if (!horns.current) return
          const drop = span(t, CUE.horns - 0.5, CUE.horns + 0.5)
          horns.current.visible = drop > 0
          horns.current.position.set(0, 0.02 + (1 - outBounce(drop)) * 3, -0.3)
          horns.current.scale.setScalar(1.7 + thump * 0.1)
          const gone = 1 - smooth(span(t, CUE.horns - 0.4, CUE.horns + 0.2)) * 0.999
          for (const n of ['Antenna_C', 'Antenna_L', 'Antenna_R']) g.getObjectByName(n)?.scale.setScalar(gone)
        }}
      >
        <group ref={horns} visible={false}>
          <mesh geometry={crown}>
            <meshPhysicalMaterial vertexColors metalness={0.35} roughness={0.32} clearcoat={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Actor>
      <Actor
        id="cat"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          // walks along the ridge and settles
          const k = smooth(span(t, 1.5, 3.4))
          g.visible = t > at(1.5)
          g.position.set(THREE.MathUtils.lerp(-2.2, narrow ? -0.95 : -1.25, k), ridge + 0.22 + Math.abs(Math.sin(k * 9)) * 0.1 * (1 - k) + cheer(t, 0) * 0.16, FRONT - 1.05)
          g.scale.setScalar(0.36)
          g.rotation.set(0.14 - lookUp(t) * 1.5, THREE.MathUtils.lerp(1.1, 0.16, k) + Math.sin(t * 0.7) * 0.12, nod(t) * 0.05)
        }}
      />
      <Actor
        id="rabbit"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          // pops up from behind the ridge
          const k = outBack(span(t, 5, 5.7))
          g.visible = t > at(5)
          g.position.set(narrow ? 0.95 : 1.25, ridge - 1.1 + 1.32 * k + cheer(t, 0.5) * 0.26, FRONT - 1.15)
          g.scale.setScalar(0.34)
          g.rotation.set(0.14 - lookUp(t) * 1.5, -0.2 + Math.sin(t * 0.8 + 2) * 0.12, -nod(t) * 0.05)
        }}
      />
      <Actor
        id="tiger"
        time={time}
        beat={BEAT}
        move={(g, t) => {
          const k = outBack(span(t, CUE.crackers + 0.3, CUE.crackers + 1.3))
          g.visible = t > at(CUE.crackers + 0.2)
          g.position.set(0, GROUND + 1.0 + k * 0.62 + cheer(t, 0.25) * 0.1 + Math.sin(t * 1.9) * 0.02, FRONT - 0.5 + k * 0.62)
          g.scale.setScalar(0.18 + 0.17 * k)
          g.rotation.set(-lookUp(t), Math.sin(t * 0.9) * 0.16, nod(t) * 0.06)
        }}
      />
    </>
  )
}

/* ----------------------------------------------- crackers and fire -- */

const PER_STRING = 34
const stringPos = () => [-1, 1].map((s) => new THREE.Vector3(s * 2.12, GROUND + 2.4, FRONT + 0.16))
/** burns from the bottom up */
const bangAt = (i: number, side: number) => at(CUE.crackers) + ((PER_STRING - 1 - i + side * 0.5) / PER_STRING) * at(CUE.crackersEnd - CUE.crackers)
const crackerAt = (o: THREE.Vector3, i: number, out = new THREE.Vector3()) => out.set(o.x + (i % 2 ? 0.055 : -0.055), o.y - 0.1 - i * 0.056, o.z)

function Crackers({ geos, time }: { geos: Geos; time: Time }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  const strings = useMemo(() => stringPos(), [])
  useFrame(() => {
    const m = mesh.current
    if (!m) return
    const t = time.current
    const burning = t > at(CUE.crackers) && t < at(CUE.crackersEnd)
    strings.forEach((o, side) => {
      for (let i = 0; i < PER_STRING; i++) {
        crackerAt(o, i, d.position)
        const shake = burning ? Math.sin(t * 60 + i) * 0.015 * (i / PER_STRING) : 0
        d.position.x += shake + Math.sin(t * 1.2 + side) * 0.0015 * i
        d.rotation.set(0, 0, i % 2 ? 0.5 : -0.5)
        d.scale.setScalar(t < bangAt(i, side) ? 0.9 : 1e-4)
        d.updateMatrix()
        m.setMatrixAt(side * PER_STRING + i, d.matrix)
      }
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[geos.Cracker, undefined, PER_STRING * 2]} frustumCulled={false}>
      <meshStandardMaterial color="#d81e26" roughness={0.5} emissive="#5a0508" />
    </instancedMesh>
  )
}

/**
 * Every spark of the film in one draw call. Each point knows its birth, speed and life;
 * the vertex shader places it from the clock alone, so nothing is updated per frame.
 */
function Sparks({ live, narrow }: { live: Live; narrow: boolean }) {
  const dpr = useThree((s) => s.viewport.dpr)
  const height = useThree((s) => s.size.height)
  const geo = useMemo(() => {
    const rand = rng(77)
    const pos: number[] = []
    const vel: number[] = []
    const life: number[] = [] // birth, life, size, gravity
    const col: number[] = []
    const c = new THREE.Color()
    const add = (p: THREE.Vector3, v: THREE.Vector3, born: number, len: number, size: number, gravity: number, color: THREE.ColorRepresentation, power: number) => {
      pos.push(p.x, p.y, p.z)
      vel.push(v.x, v.y, v.z)
      life.push(born, len, size, gravity)
      c.set(color).multiplyScalar(power)
      col.push(c.r, c.g, c.b)
    }
    const o = new THREE.Vector3()
    const v = new THREE.Vector3()
    const sphere = (speed: number) => {
      const z = rand() * 2 - 1
      const a = rand() * TAU
      const r = Math.sqrt(1 - z * z)
      return v.set(Math.cos(a) * r, Math.sin(a) * r, z).multiplyScalar(speed)
    }
    for (const s of SHELLS) {
      const x = s.x * (narrow ? 0.62 : 1.4)
      const y = s.y + (narrow ? 2.2 : 0.4)
      const t0 = at(s.bar)
      const size = s.size * (narrow ? 1.2 : 1.6)
      // the rocket's tail: still points along the climb, born one after another
      for (let i = 0; i < 26; i++) {
        const k = i / 26
        o.set(x + Math.sin(k * 9) * 0.05 + (1 - k) * 0.5, THREE.MathUtils.lerp(-1, y, 1 - (1 - k) * (1 - k)), s.z)
        add(o, v.set(0, -0.4, 0), t0 - 1.05 * (1 - k), 0.45, 0.1, 0.2, '#ffc27a', 1.6)
      }
      o.set(x, y, s.z)
      for (let i = 0; i < 230; i++) add(o, sphere(size * (0.92 + rand() * 0.16)), t0, 1.8 + rand() * 0.9, 0.26, 0.32, s.color, 2.6)
      for (let i = 0; i < 80; i++) add(o, sphere(size * 0.5 * (0.8 + rand() * 0.3)), t0, 1.3 + rand() * 0.6, 0.22, 0.3, s.core, 2.6)
    }
    stringPos().forEach((string, side) => {
      for (let i = 0; i < PER_STRING; i++) {
        crackerAt(string, i, o)
        const t0 = bangAt(i, side)
        add(o, v.set(0, 0, 0), t0, 0.09, 1.1, 0, '#ffd890', 4)
        for (let j = 0; j < 9; j++) add(o, sphere(1.6 + rand() * 2), t0, 0.22 + rand() * 0.25, 0.06, 1.5, '#ffc05a', 3)
        // red paper, drifting down
        for (let j = 0; j < 7; j++) add(o, sphere(0.9 + rand() * 1.1), t0, 1.6 + rand() * 1.4, 0.055, 0.5, j % 3 ? '#d3202a' : '#f0b44c', 0.8)
      }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('aVel', new THREE.Float32BufferAttribute(vel, 3))
    g.setAttribute('aLife', new THREE.Float32BufferAttribute(life, 4))
    g.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3))
    return g
  }, [narrow])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: live.time, uScale: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute vec3 aVel; attribute vec4 aLife; attribute vec3 aColor;
          uniform float uTime; uniform float uScale; varying vec3 vC;
          void main() {
            float age = uTime - aLife.x;
            float k = age / aLife.y;
            if (k < 0.0 || k > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
            float drag = 2.2;
            vec3 p = position + aVel * (1.0 - exp(-drag * age)) / drag * 1.9;
            p.y -= aLife.w * age * age;
            p.y = max(p.y, p.z > ${QUAY.toFixed(2)} || p.z < -7.0 ? ${SEA.toFixed(2)} : ${(GROUND + 0.02).toFixed(2)});
            float fade = 1.0 - k;
            float flicker = k > 0.55 ? 0.45 + 0.55 * sin(uTime * 38.0 + position.x * 9.0 + aVel.y * 91.0) : 1.0;
            vC = aColor * fade * fade * flicker * (1.0 + 2.0 * exp(-age * 9.0));
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = aLife.z * uScale * (0.55 + 0.45 * fade) / -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vC;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float a = pow(max(0.0, 1.0 - d), 1.8);
            gl_FragColor = vec4(vC * a, a);
          }`,
      }),
    [live],
  )
  useFrame(() => {
    // same size rule as THREE.PointsMaterial, for the fov of 40
    mat.uniforms.uScale.value = (height * dpr) / (2 * Math.tan((20 * Math.PI) / 180)) * 1.6
  })
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

/** coins and red packets come down on the terrace and settle flat */
function Rain({ geo, time, narrow, count, seed, size, children }: { geo: THREE.BufferGeometry; time: Time; narrow: boolean; count: number; seed: number; size: number; children: React.ReactNode }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  const list = useMemo(() => {
    const rand = rng(seed)
    return Array.from({ length: count }, () => {
      let x = 0
      let z = 0
      // not through the table
      do {
        x = (rand() - 0.5) * (narrow ? 4 : 9)
        z = rand() * 3.4 - 1.2
      } while (Math.hypot(x, z - 0.4) < 1.3)
      return { x, z, wait: rand() * at(3.2), spin: 3 + rand() * 5, tilt: rand() * TAU, s: size * (0.8 + rand() * 0.5) }
    })
  }, [narrow, count, seed, size])
  useFrame(() => {
    const m = mesh.current
    if (!m) return
    const t = time.current - at(CUE.finale)
    m.visible = t > 0
    if (!m.visible) return
    list.forEach((c, i) => {
      const age = t - c.wait
      d.position.set(c.x, THREE.MathUtils.lerp(5.6, GROUND + 0.025, outBounce(clamp01(age / 1.5))), c.z)
      const rest = smooth(clamp01((age - 0.5) / 1))
      d.rotation.set((1 - rest) * age * c.spin, c.tilt, (1 - rest) * (c.tilt + age * 2))
      d.scale.setScalar(age > 0 ? c.s : 1e-4)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[geo, undefined, count]} frustumCulled={false} visible={false}>
      {children}
    </instancedMesh>
  )
}
const packet = () =>
  mergeGeometries([
    put(new THREE.BoxGeometry(0.3, 0.02, 0.46), '#d9202c'),
    put(new THREE.CylinderGeometry(0.075, 0.075, 0.026, 20), GOLD),
    put(new THREE.BoxGeometry(0.3, 0.024, 0.02), GOLD, [0, 0, -0.13]),
  ])

/* ------------------------------------------------- lights and camera -- */

/** a fixed set of lights for the whole film: changing their number would recompile every material */
function Lights({ time, live }: { time: Time; live: Live }) {
  const warm = useRef<THREE.PointLight>(null)
  const front = useRef<THREE.PointLight>(null)
  const sky = useRef<THREE.DirectionalLight>(null)
  const bang = useRef<THREE.PointLight>(null)
  const c = useMemo(() => new THREE.Color(), [])
  const colors = useMemo(() => SHELLS.map((s) => new THREE.Color(s.color)), [])
  useFrame(() => {
    const t = time.current
    live.time.value = t
    const f = live.flash.value.setRGB(0, 0, 0)
    SHELLS.forEach((s, i) => {
      const age = t - at(s.bar)
      if (age > 0 && age < 3) f.add(c.copy(colors[i]).multiplyScalar(Math.exp(-age * 2.4) * (s.size / 3)))
    })
    if (warm.current) warm.current.intensity = live.warm.value * 17
    if (front.current) front.current.intensity = 5 + live.warm.value * 20
    if (sky.current) {
      const p = Math.max(f.r, f.g, f.b)
      sky.current.intensity = p * 2.2
      if (p > 1e-3) sky.current.color.copy(f).multiplyScalar(1 / p)
    }
    if (bang.current) bang.current.intensity = t > at(CUE.crackers) && t < at(CUE.crackersEnd) ? 5 + 9 * Math.abs(Math.sin(t * 31) * Math.sin(t * 47)) : 0
  })
  return (
    <>
      <hemisphereLight args={['#6a78b8', '#4a2a20', 0.7]} />
      <pointLight ref={warm} position={[0, 0.9, 0.5]} color="#ff8a4a" decay={2} />
      <pointLight ref={front} position={[1.2, 1.4, 4.6]} color="#ffb27a" decay={2} />
      <pointLight ref={bang} position={[0, -0.6, -0.5]} color="#ffcf8a" decay={2} />
      <directionalLight ref={sky} position={[0, 6, -4]} intensity={0} />
    </>
  )
}

type Shot = [number, [number, number, number], [number, number, number]]
const WIDE: Shot[] = [
  [0, [0.6, -1.3, 6.4], [0, -0.3, -1.5]],
  [3.2, [0.4, -0.6, 9.2], [-0.2, -0.3, -1]],
  [5.6, [-0.7, -0.9, 7.8], [-1.6, -1.2, 1.6]],
  [7.6, [-0.4, -0.7, 6.8], [-0.7, -1.1, 0.8]],
  [9, [0.3, 0.9, 6.2], [0, -1.2, 0.5]],
  [11.2, [0.1, 2.1, 5.0], [0, -1.35, 0.4]],
  [12, [0.2, -0.3, 8.0], [0, -0.7, 0]],
  [14, [0.7, -0.8, 6.8], [0.4, -1.0, 0.8]],
  [15.4, [0.5, -0.8, 6.4], [0.3, -1.0, 0.8]],
  [17, [0, -0.6, 6.9], [0, -0.6, -1.4]],
  [CUE.finale, [0.2, -0.3, 10.2], [1.0, 0.6, -1]],
  [21.5, [1.3, -0.2, 11.2], [2.2, 0.6, -1]],
  [CUE.end, [0.9, -0.1, 11.2], [2.2, 0.5, -1]],
]
const NARROW: Shot[] = [
  [0, [0.4, -1.2, 9], [0, -0.1, -1.5]],
  [3.2, [0.2, -0.4, 12.6], [0, -0.1, -1]],
  [5.6, [-0.2, -0.7, 11.4], [-0.35, -0.8, 1.6]],
  [7.6, [-0.1, -0.5, 10.6], [-0.15, -0.8, 0.8]],
  [9, [0.1, 1.6, 10.2], [0, -0.9, 0.5]],
  [11.2, [0, 3.2, 9.4], [0, -1.1, 0.4]],
  [12, [0.1, -0.1, 12.2], [0, -0.4, 0]],
  [14, [0.2, -0.5, 10.6], [0, -0.7, 0.8]],
  [15.4, [0.1, -0.5, 10.4], [0, -0.7, 0.8]],
  [17, [0, -0.3, 10.8], [0, -0.4, -1.4]],
  [CUE.finale, [0, -0.1, 14.4], [0, 1.0, -1]],
  [CUE.end, [0, 0.1, 14.8], [0, 1.1, -1]],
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

export default function SpringScene({ time, onTick }: { time: Time; onTick: (t: number) => void }) {
  const { nodes } = useGLTF(PROPS_URL, DRACO_PATH) as unknown as { nodes: Record<string, THREE.Mesh> }
  const geos = useMemo(() => Object.fromEntries(Object.entries(nodes).filter(([, n]) => n.isMesh).map(([k, n]) => [k, n.geometry])) as Geos, [nodes])
  const dot = useMemo(() => softDot(), [])
  const packets = useMemo(() => packet(), [])
  const kind = useMemo(() => animalOf(SHOW_YEAR), [])
  const live = useMemo<Live>(() => ({ time: { value: 0 }, warm: { value: 0 }, flash: { value: new THREE.Color(0, 0, 0) } }), [])
  const narrow = useThree((s) => s.size.width / s.size.height < 0.8)

  const warm = useWarmup()
  useFrame((_, dt) => {
    if (warm.current < WARM_FRAMES) return
    time.current += Math.min(dt, 0.25)
    onTick(time.current)
  }, -2)

  return (
    <>
      <color attach="background" args={['#050817']} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#ffb27a" position={[3, 3, 4]} scale={[4, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#7f8cff" position={[-5, 0, 1]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.2} color="#ff6a3a" position={[0, 4, -3]} scale={3} target={[0, 0, 0]} />
      </Environment>
      <CameraMove time={time} narrow={narrow} />
      <Lights time={time} live={live} />
      <Seaside live={live} time={time} narrow={narrow} />
      <Homes time={time} narrow={narrow} banner={`${NAMES[kind].zh}年大吉`} />
      <Boat time={time} narrow={narrow} geoLantern={geos.LanternShade} paperGlow={paperGlow} />
      <Feast time={time} narrow={narrow} />
      <Lanterns geos={geos} time={time} live={live} narrow={narrow} dot={dot} />
      <Hero kind={kind} time={time} narrow={narrow} dot={dot} />
      <Cast kind={kind} time={time} narrow={narrow} />
      <Crackers geos={geos} time={time} />
      <Rain geo={geos.Coin} time={time} narrow={narrow} count={26} seed={88} size={0.5}>
        <meshStandardMaterial color="#ffc658" metalness={0.8} roughness={0.28} emissive="#7a4205" emissiveIntensity={0.6} />
      </Rain>
      <Rain geo={packets} time={time} narrow={narrow} count={22} seed={52} size={0.62}>
        <meshStandardMaterial vertexColors roughness={0.45} emissive="#3a0508" />
      </Rain>
      <Sparks live={live} narrow={narrow} />
      <EffectComposer multisampling={narrow ? 2 : 4}>
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.85} radius={0.7} />
        <Noise opacity={0.03} premultiply />
      </EffectComposer>
    </>
  )
}
