import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { lookOf } from './beasts'
import type { LineId, Stage } from './mon'

/** One partner, standing on the ground and looking down +z; see beasts.ts for what they look like. */
type Made = { body: THREE.BufferGeometry; glow: THREE.BufferGeometry | null; light: [number, number, number] }
const kept = new Map<string, Made>()
const plain = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g)
export function madeOf(line: LineId, stage: Stage): Made {
  const key = `${line}${stage}`
  const had = kept.get(key)
  if (had) return had
  const l = lookOf(line, stage)
  const m: Made = { body: mergeGeometries(l.body.map(plain)), glow: l.glow.length ? mergeGeometries(l.glow.map(plain)) : null, light: l.light }
  kept.set(key, m)
  return m
}
/** how long the change takes, and when one shape has become the other */
const CHANGE = 1.9
type Form = { who: number | string; line: LineId; stage: Stage }
export function Pet({ who = 0, line, stage, pose, hurt, whole = false }: { /** never thinned out, however near the camera */ whole?: boolean; /** the same one in another shape evolves; somebody else just appears */ who?: number | string; line: LineId; stage: Stage; pose: (g: THREE.Group, t: number, dt: number) => void; /** 0 … 1: how white it flashes */ hurt?: () => number }) {
  const [g, a, b, ring] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const [{ now, was }, set] = useState<{ now: Form; was: Form | null }>({ now: { who, line, stage }, was: null })
  // the shape it had, to turn from
  if (now.who !== who || now.line !== line || now.stage !== stage) set({ now: { who, line, stage }, was: now.who === who ? now : null })
  const skin = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.16, clearcoat: 0.45, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0 }), [])
  // a function of its own keeps it out of the shader that thins things out
  useMemo(() => { if (whole) skin.onBeforeCompile = () => {} }, [skin, whole])
  const st = useRef<{ was: Form | null; since: number }>({ was: null, since: -9 })
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    if (!g.current || !b.current) return
    pose(g.current, t, Math.min(dt, 0.1))
    const s = st.current
    if (s.was !== was) Object.assign(s, { was, since: was ? t : -9 })
    const u = Math.min(1, (t - s.since) / CHANGE)
    b.current.visible = !was || u >= 0.55
    if (a.current) a.current.visible = u < 0.55
    // white from head to foot while the shape changes, as it has always been done
    const white = u < 1 ? THREE.MathUtils.smoothstep(u, 0, 0.35) * (1 - THREE.MathUtils.smoothstep(u, 0.68, 1)) : 0
    skin.emissiveIntensity = Math.max(white * 1.6, hurt?.() ?? 0)
    const swell = u < 1 ? 1 + Math.sin(u * Math.PI) * 0.22 * (0.7 + 0.3 * Math.sin(u * 44)) : 1
    a.current?.scale.setScalar(swell)
    b.current.scale.setScalar(swell)
    if (u < 1) g.current.rotation.y += u * u * (3 - 2 * u) * Math.PI * 4
    if (ring.current) {
      ring.current.visible = u < 1
      ring.current.scale.setScalar(0.4 + u * 2.1)
      ;(ring.current.material as THREE.MeshBasicMaterial).opacity = Math.sin(u * Math.PI)
    }
  })
  const body = (f: Form) => {
    const l = madeOf(f.line, f.stage)
    return (
      <>
        <mesh geometry={l.body} material={skin} castShadow dispose={null} />
        {l.glow && <mesh geometry={l.glow} dispose={null}><meshBasicMaterial color={l.light} toneMapped={false} side={THREE.DoubleSide} /></mesh>}
      </>
    )
  }
  return (
    <group ref={g}>
      {was && <group ref={a}>{body(was)}</group>}
      <group ref={b}>{body(now)}</group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} visible={false}>
        <ringGeometry args={[0.44, 0.5, 6]} />
        <meshBasicMaterial color={[2, 2.4, 3]} toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
