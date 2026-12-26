// oxlint-disable react/only-export-components
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { softDot } from '../../eggs/parts'

import { ball, box, cone, cyl, flat, type G, half, put, torus, type V3 } from '../shape'
export { ball, box, cone, cyl, flat, type G, half, put, torus, type V3 }

/** many painted shapes, one draw call */
/** its own function, so that three.js keeps it apart from those that thin out */
const asItIs = () => {}
export function Solid({ build, rough = 0.6, metal = 0, casts = true, matt = false, whole = false }: { build: () => G[]; rough?: number; metal?: number; /** never thinned out, even in front of you */ whole?: boolean; /** stone, sand, coral: nothing shines, and it costs half as much to draw */ matt?: boolean; /** too far off, or too small, for anybody to miss its shadow */ casts?: boolean }) {
  // built once; the scene never changes shape
  // oxlint-disable-next-line react/exhaustive-deps
  const g = useMemo(() => mergeGeometries(build()), [])
  return (
    <mesh geometry={g} castShadow={casts} receiveShadow>
      {matt ? <meshLambertMaterial vertexColors side={THREE.DoubleSide} /> : <meshStandardMaterial vertexColors roughness={rough * 0.8} metalness={0.12 + metal} side={THREE.DoubleSide} {...(whole && { onBeforeCompile: asItIs })} />}
    </mesh>
  )
}
/** lights drawn as shapes: they bloom */
export function Lit({ build, color, whole = false }: { build: () => G[]; color: V3; whole?: boolean }) {
  // oxlint-disable-next-line react/exhaustive-deps
  const g = useMemo(() => mergeGeometries(build().map((q) => put(q, '#fff'))), [])
  return (
    <mesh geometry={g}>
      <meshBasicMaterial color={color} toneMapped={false} side={THREE.DoubleSide} {...(whole && { onBeforeCompile: asItIs })} />
    </mesh>
  )
}
export function Spin({ f, children }: { f: (g: THREE.Group, t: number) => void; children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ clock }) => void (g.current && f(g.current, clock.elapsedTime)))
  return <group ref={g}>{children}</group>
}
/** the one light that throws shadows */
export function Sun({ at, power, color, reach = 13 }: { at: V3; power: number; color: string; reach?: number }) {
  return (
    <directionalLight position={at} intensity={power} color={color} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}>
      <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 0.5, 45]} />
    </directionalLight>
  )
}
/** the pad you travel by: rings, a column of light, motes going up */
export function Gate({ at, color, size = 1 }: { at: V3; color: string; size?: number }) {
  const rise = useRef<THREE.InstancedMesh>(null)
  const { dot, d, column } = useMemo(() => ({ dot: softDot(), d: new THREE.Object3D(), column: fade() }), [])
  useFrame(({ clock }) => {
    const m = rise.current
    if (!m) return
    const t = clock.elapsedTime
    for (let i = 0; i < 26; i++) {
      const u = (t * (0.22 + (i % 5) * 0.035) + i * 0.137) % 1
      const a = i * 2.4 + t * 0.5
      d.position.set(Math.cos(a) * (0.35 + (i % 4) * 0.2), u * 2.6, Math.sin(a) * (0.35 + (i % 4) * 0.2))
      d.scale.setScalar(0.028 * Math.sin(u * Math.PI) + 1e-4)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  const c = new THREE.Color(color)
  const hot: V3 = [c.r * 2.4, c.g * 2.4, c.b * 2.4]
  return (
    <group position={at} scale={size}>
      <Solid rough={0.35} metal={0.4} build={() => [put(cyl, '#d9d2bf', [0, 0.05, 0], [1.42, 0.1, 1.42]), put(cyl, '#2b5f70', [0, 0.11, 0], [1.24, 0.03, 1.24]), ...[0, 1, 2, 3, 4, 5].map((i) => put(box, '#ffb52e', [Math.cos(i * 1.047) * 1.33, 0.1, Math.sin(i * 1.047) * 1.33], [0.09, 0.03, 0.3], [0, -i * 1.047, 0]))]} />
      {[1.3, 0.92, 0.5].map((r, i) => (
        <Spin key={r} f={(g, t) => { g.rotation.y = t * (i % 2 ? -0.5 : 0.35); g.position.y = 0.135 }}>
          <mesh rotation={flat}>
            <ringGeometry args={[r - 0.035, r, i === 1 ? 7 : 8, 1, 0, Math.PI * (i === 1 ? 1.6 : 2)]} />
            <meshBasicMaterial color={hot} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </Spin>
      ))}
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[1.12, 0.95, 2.6, 8, 1, true]} />
        <meshBasicMaterial map={column} color={color} transparent opacity={0.42} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={flat}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial map={dot} color={color} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <instancedMesh ref={rise} args={[ball, undefined, 26]} frustumCulled={false}>
        <meshBasicMaterial color={hot} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}
/** white at the bottom, nothing at the top */
function fade() {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 128
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 0, 128)
  g.addColorStop(0, '#000')
  g.addColorStop(1, '#fff')
  x.fillStyle = g
  x.fillRect(0, 0, 4, 128)
  return new THREE.CanvasTexture(c)
}
/** paint on a canvas, use as a texture */
export function painted(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
