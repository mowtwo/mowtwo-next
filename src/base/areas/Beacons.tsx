import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Game } from '../game'
import { block, prism, rock } from '../shape'
import { goldOf, LEGS, litUp } from '../tale'
import { BEACON_R, REGIONS } from '../wildland'
import { type G, put, Solid } from './shared'

/** a squat tower of stone rings, a gallery, and a glass room with somebody else's fire in it */
const tower = (): G[] => REGIONS.flatMap(({ x, z }) => [
  put(prism(BEACON_R - 0.08, BEACON_R, 0.36, 8), '#6d7688', [x, 0.18, z]),
  ...[0, 1, 2, 3].map((k) => put(prism(0.4 - k * 0.045, 0.45 - k * 0.045, 0.6, 8), k % 2 ? '#d9584a' : '#efe8da', [x, 0.66 + k * 0.6, z])),
  put(prism(0.46, 0.36, 0.14, 8), '#4a5264', [x, 2.83, z]),
  ...Array.from({ length: 8 }, (_, k) => { const a = (k * Math.PI) / 4; return put(block(0.04, 0.5, 0.04), '#4a5264', [x + Math.cos(a) * 0.29, 3.15, z + Math.sin(a) * 0.29]) }),
  put(prism(0.04, 0.42, 0.32, 8), '#b8443a', [x, 3.56, z]), put(rock, '#ffd27a', [x, 3.78, z], 0.07),
])
const DIM = new THREE.Color(0.3, 0.33, 0.5)
const FULL = new THREE.Color(1, 1, 1)
/** the towers, their fires, and the halo each throws; `ground` is the stretch itself, dull until its beacon burns */
export function Beacons({ game, ground }: { game: Game; ground: React.RefObject<(THREE.Group | null)[]> }) {
  const fires = useRef<(THREE.Group | null)[]>([])
  const glow = useRef<number[]>([])
  const halo = useMemo(() => {
    // brightest at the lamp, nothing at all by the far end, and soft along the edges
    return new THREE.ShaderMaterial({
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide,
      vertexShader: 'varying float h; varying float e; void main(){ h = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.0); e = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float h; varying float e; void main(){ gl_FragColor = vec4(1.0, 0.72, 0.36, 1.0) * h * h * smoothstep(0.0, 0.9, e) * 0.32; }',
    })
  }, [])
  useFrame(({ clock }, dt) => {
    REGIONS.forEach((g, i) => {
      const on = litUp(g.id, game.life.wins) ? 1 : 0
      const was = glow.current[i] ?? on
      const now = glow.current[i] = was + Math.sign(on - was) * Math.min(Math.abs(on - was), dt / 3)
      const f = fires.current[i]
      if (f) { f.visible = now > 0.02; f.scale.setScalar(Math.max(0.01, now) * (1 + Math.sin(clock.elapsedTime * 5 + i * 2) * 0.05) * (game.life.wins[goldOf(LEGS.find((q) => q.region === g.id)!.rival)] ? 1.45 : 1)); f.rotation.y = clock.elapsedTime * 0.5 }
      if (now === was && glow.current.length === REGIONS.length && f?.userData.done === now) return
      if (f) f.userData.done = now
      ground.current?.[i]?.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; m?.color?.lerpColors(DIM, FULL, now) })
    })
  })
  return (
    <>
      <Solid rough={0.7} build={tower} />
      {REGIONS.map((g, i) => (
        <group key={g.id} position={[g.x, 3.14, g.z]}>
          <group ref={(o) => void (fires.current[i] = o)}>
            <mesh scale={[0.15, 0.22, 0.15]}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial color={[3.2, 1.7, 0.5]} toneMapped={false} /></mesh>
            {[1, -1].map((s) => <mesh key={s} material={halo} position={[s * 2.1, 0, 0]} rotation={[0, 0, s * Math.PI / 2]}><coneGeometry args={[0.6, 4.2, 12, 1, true]} /></mesh>)}
          </group>
        </group>
      ))}
    </>
  )
}
/** where the next step is: a thin column of light you can see from far off, gone once you stand in it */
export function Aim({ game }: { game: Game }) {
  const ref = useRef<THREE.Mesh>(null)
  const material = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } },
    vertexShader: 'varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float h; uniform float k; void main(){ gl_FragColor = vec4(1.0, 0.72, 0.3, 1.0) * pow(1.0 - h, 2.0) * 0.5 * k; }',
  }), [])
  useFrame(({ clock }, dt) => {
    const m = ref.current
    if (!m) return
    const a = game.aim
    const far = a ? Math.hypot(a.x - game.x, a.z - game.z) : 0
    const want = a && !game.busy ? Math.min(1, Math.max(0, (far - 1.6) / 2)) * (0.85 + Math.sin(clock.elapsedTime * 2.4) * 0.15) : 0
    const u = material.uniforms.k
    u.value += (want - u.value) * Math.min(1, dt * 5)
    m.visible = u.value > 0.01
    if (a) m.position.set(a.x, 3.5, a.z)
  })
  return <mesh ref={ref} material={material} visible={false}><cylinderGeometry args={[0.28, 0.4, 7, 16, 1, true]} /></mesh>
}
