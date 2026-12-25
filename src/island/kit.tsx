// oxlint-disable react/only-export-components
import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Noise } from '@react-three/postprocessing'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { softDot, type Time, useWarmup, WARM_FRAMES } from '../eggs/parts'
import { clamp01, smooth } from '../eggs/timing'
import { GROUND, type Live, SEA } from '../spring/set'
import { Seaside, StoneHouse } from '../spring/Village'

/** What the shorter eggs share: a stage on the island's quay, a camera, and small moving things. */
export { GROUND, SEA }
export const TAU = Math.PI * 2
export type SceneProps = { time: Time; onTick: (t: number) => void }

/** every cue is a bar of the tune */
export function clock(bpm: number) {
  const beat = 60 / bpm
  const bar = beat * 4
  const at = (b: number) => b * bar
  return { beat, bar, at, span: (t: number, from: number, to: number) => clamp01((t - at(from)) / at(to - from)) }
}
export type Clock = ReturnType<typeof clock>
type V3 = [number, number, number]
/** [bar, camera, looks at] */
export type Shot = [number, V3, V3]
export const useNarrow = () => useThree((s) => s.size.width / s.size.height < 0.8)

export const newLive = (): Live & { day: { value: number }; dawn: { value: number } } => ({ time: { value: 0 }, warm: { value: 0 }, flash: { value: new THREE.Color(0, 0, 0) }, day: { value: 0 }, dawn: { value: 0 } })

type StageProps = SceneProps & {
  c: Clock
  wide: Shot[]
  narrow: Shot[]
  bg: string
  /** the sea, the quay and what stands on the horizon; leave out for an empty stage */
  live?: Live
  /** warm: lantern light on the quay 0…1; day / dawn: time of day */
  light?: (t: number) => { warm?: number; day?: number; dawn?: number }
  children: ReactNode
}
export function Stage({ time, onTick, c, wide, narrow: slim, bg, live, light, children }: StageProps) {
  const narrow = useNarrow()
  const v = useMemo(() => ({ from: new THREE.Vector3(), to: new THREE.Vector3(), look: new THREE.Vector3() }), [])
  const world = useRef(live)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const warm = useWarmup()
  useFrame((_, dt) => {
    if (warm.current < WARM_FRAMES) return
    // the film's clock: this is its one writer
    // oxlint-disable-next-line react/immutability
    time.current += Math.min(dt, 0.25)
    onTick(time.current)
  }, -2)
  useFrame(({ camera }) => {
    const t = time.current
    const shots = narrow ? slim : wide
    let i = 0
    while (i < shots.length - 2 && t >= c.at(shots[i + 1][0])) i++
    const [b0, p0, l0] = shots[i]
    const [b1, p1, l1] = shots[i + 1]
    const k = smooth(c.span(t, b0, b1))
    camera.position.lerpVectors(v.from.set(...p0), v.to.set(...p1), k)
    v.look.lerpVectors(v.from.set(...l0), v.to.set(...l1), k)
    camera.lookAt(v.look)
    const { warm: w = 0, day = 0, dawn = 0 } = light?.(t) ?? {}
    const l = world.current
    if (l) {
      l.time.value = t
      l.warm.value = w
      if (l.day) l.day.value = day
      if (l.dawn) l.dawn.value = dawn
    }
    if (hemi.current) hemi.current.intensity = 0.75 + day * 1.7 + dawn * 0.5
    if (sun.current) {
      sun.current.intensity = 0.7 + day * 2 + dawn
      sun.current.color.set('#9db4ff').lerp(DAYLIGHT, Math.max(day, dawn))
    }
  }, -1)
  return (
    <>
      <color attach="background" args={[bg]} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.7} color="#ffe0c0" position={[3, 3, 4]} scale={[4, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1} color="#8fa4ff" position={[-5, 0, 1]} scale={[2, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.1} color="#ffd0a0" position={[0, 4, -3]} scale={3} target={[0, 0, 0]} />
      </Environment>
      <hemisphereLight ref={hemi} args={['#8a96d0', '#4a3a34', 0.75]} />
      <directionalLight ref={sun} position={[4, 6, 6]} intensity={0.7} />
      {live && <Seaside live={live} time={time} narrow={narrow} />}
      {children}
      <EffectComposer multisampling={narrow ? 2 : 4}>
        <Bloom mipmapBlur luminanceThreshold={0.9} luminanceSmoothing={0.2} intensity={0.8} radius={0.68} />
        <Noise opacity={0.03} premultiply />
      </EffectComposer>
    </>
  )
}
const DAYLIGHT = new THREE.Color('#ffe9c8')

/** a group driven by the scene clock */
export function Move({ time, f, children }: { time: Time; f: (g: THREE.Group, t: number) => void; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => void (g.current && f(g.current, time.current)))
  return <group ref={g}>{children}</group>
}

/** a light whose strength follows the clock; the number of lights never changes */
export function Lamp({ time, at, color, power }: { time: Time; at: V3; color: string; power: (t: number) => number }) {
  const l = useRef<THREE.PointLight>(null)
  useFrame(() => void (l.current && (l.current.intensity = Math.max(0, power(time.current)))))
  return <pointLight ref={l} position={at} color={color} intensity={0} decay={2} />
}

/** many copies of one shape; `place` poses copy i at time t (scale 0 hides it) and may colour it */
export function Swarm({ time, geo, count, place, colors, children }: { time: Time; geo: THREE.BufferGeometry; count: number; place: (d: THREE.Object3D, i: number, t: number, color: THREE.Color) => void; colors?: boolean; children: ReactNode }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])
  // filled in before the first draw, so the material compiles with instance colours
  const tint = useMemo(() => new Float32Array(count * 3).fill(1), [count])
  useFrame(() => {
    const m = mesh.current
    if (!m) return
    for (let i = 0; i < count; i++) {
      d.position.set(0, 0, 0)
      d.rotation.set(0, 0, 0)
      d.scale.setScalar(1)
      place(d, i, time.current, col)
      if (d.scale.x === 0) d.scale.setScalar(1e-4)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
      if (colors) m.setColorAt(i, col)
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[geo, undefined, count]} frustumCulled={false}>
      {colors && <instancedBufferAttribute attach="instanceColor" args={[tint, 3]} />}
      {children}
    </instancedMesh>
  )
}
export const speck = new THREE.IcosahedronGeometry(1, 1)
export const sphere = new THREE.SphereGeometry(1, 24, 18)
export const Glow = ({ color }: { color: V3 }) => <meshBasicMaterial color={color} toneMapped={false} />
/** merged, vertex-coloured shapes */
export const Clay = ({ rough = 0.6 }: { rough?: number }) => <meshPhysicalMaterial vertexColors roughness={rough} clearcoat={0.3} side={THREE.DoubleSide} />

/** the village behind the quay; windows light up with `on` */
export function Cottages({ time, on, spots }: { time: Time; on: (t: number) => number; spots: { x: number; z: number; r: number; s?: number; y?: number }[] }) {
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])
  const mat = useRef(glow)
  useFrame(() => {
    const k = on(time.current)
    mat.current.color.setRGB(0.03 + k * 1.5, 0.03 + k * 0.72, 0.05 + k * 0.22)
  })
  return spots.map((o, i) => (
    <group key={i} position={[o.x, o.y ?? GROUND, o.z]} rotation={[0, o.r, 0]} scale={o.s ?? 1}>
      <StoneHouse glow={glow} seed={5 + i * 3} />
    </group>
  ))
}
/** the right side stays open: titles go there */
export const SIDES = [{ x: -6.2, z: -2.9, r: 0.45 }, { x: 15.5, z: -7, r: -0.6 }]
export const SIDES_NARROW = [{ x: -3.1, z: -4, r: 0.35, s: 0.95 }, { x: 3.2, z: -4.3, r: -0.35, s: 0.95 }]

/** soft vapour, drawn as facing puffs */
export function Steam({ time, count, place, opacity = 0.1 }: { time: Time; count: number; place: (d: THREE.Object3D, i: number, t: number) => void; opacity?: number }) {
  const { geo, map } = useMemo(() => ({ geo: new THREE.PlaneGeometry(2, 2), map: softDot() }), [])
  return (
    <Swarm time={time} geo={geo} count={count} place={place}>
      <meshBasicMaterial map={map} color="#ffe8d0" transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </Swarm>
  )
}

/** full moon with its maria, and a halo */
export function Moon({ time, f, size = 3 }: { time: Time; f: (g: THREE.Group, t: number) => void; size?: number }) {
  const { face, dot } = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')!
    x.fillStyle = '#fff3d2'
    x.fillRect(0, 0, 256, 256)
    x.filter = 'blur(9px)'
    x.fillStyle = 'rgba(190,160,110,0.55)'
    for (const [a, b, r, q] of [[96, 84, 34, 28], [150, 70, 26, 20], [170, 112, 24, 26], [84, 140, 30, 36], [128, 176, 26, 16], [186, 168, 16, 14]]) {
      x.beginPath()
      x.ellipse(a, b, r, q, 0.4, 0, TAU)
      x.fill()
    }
    const face = new THREE.CanvasTexture(c)
    face.colorSpace = THREE.SRGBColorSpace
    return { face, dot: softDot() }
  }, [])
  return (
    <Move time={time} f={f}>
      {/* well behind the face: it turns to the camera and would cut through */}
      <sprite position={[0, 0, -size * 0.6]} scale={size * 4.6} renderOrder={-1}>
        <spriteMaterial map={dot} color="#ffdf9a" transparent opacity={0.34} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <mesh>
        <circleGeometry args={[size, 48]} />
        <meshBasicMaterial map={face} />
      </mesh>
    </Move>
  )
}
