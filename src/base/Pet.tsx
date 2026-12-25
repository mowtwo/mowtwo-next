import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { put } from '../zodiac/build'
import type { PetId } from './game'

/** Three small creatures of our own: a sprout, an ember and a drop. About 0.6 tall. */
const ball = new THREE.SphereGeometry(1, 24, 18)
const cone = new THREE.ConeGeometry(1, 1, 18)
const pair = (f: (s: 1 | -1) => THREE.BufferGeometry[]) => [...f(1), ...f(-1)]
const face = (y = 0.3, z = 0.25) => pair((s) => [put(ball, '#1d1a24', [s * 0.1, y, z], [0.035, 0.05, 0.02]), put(ball, '#ffffff', [s * 0.1 + 0.012, y + 0.02, z + 0.017], 0.012), put(ball, '#ff9d9a', [s * 0.17, y - 0.07, z - 0.03], [0.035, 0.02, 0.02])])
const feet = (c: string) => pair((s) => [put(ball, c, [s * 0.12, 0.04, 0.05], [0.08, 0.05, 0.1])])
const BUILD: Record<PetId, () => THREE.BufferGeometry[]> = {
  leaf: () => [put(ball, '#8fd06a', [0, 0.27, 0], [0.28, 0.26, 0.26]), put(ball, '#f3f7cf', [0, 0.2, 0.09], [0.19, 0.17, 0.19]), ...face(), ...feet('#5fa544'), put(new THREE.CylinderGeometry(0.018, 0.024, 0.14, 8), '#5fa544', [0, 0.58, 0]), ...pair((s) => [put(ball, '#4fae4a', [s * 0.14, 0.68, 0], [0.16, 0.035, 0.08], [0, 0, s * 0.45])])],
  ember: () => [put(ball, '#ff8a4a', [0, 0.27, 0], [0.27, 0.27, 0.26]), put(ball, '#ffe7b8', [0, 0.2, 0.09], [0.18, 0.17, 0.19]), ...face(), ...feet('#c94f2a'), ...pair((s) => [put(cone, '#ff8a4a', [s * 0.17, 0.55, 0], [0.08, 0.24, 0.05], [0, 0, -s * 0.3])]), put(cone, '#ffd23d', [0, 0.36, -0.3], [0.1, 0.32, 0.1], [-0.6, 0, 0]), put(cone, '#ff5a2a', [0, 0.27, -0.24], [0.13, 0.24, 0.13], [-0.8, 0, 0])],
  drop: () => [put(ball, '#62b8f0', [0, 0.26, 0], [0.28, 0.25, 0.27]), put(cone, '#62b8f0', [0, 0.54, -0.02], [0.17, 0.3, 0.17], [-0.15, 0, 0]), put(ball, '#e2f6ff', [0, 0.19, 0.09], [0.19, 0.15, 0.2]), ...face(), ...feet('#3a86c8'), ...pair((s) => [put(ball, '#3a86c8', [s * 0.3, 0.28, -0.03], [0.1, 0.05, 0.07], [0, 0, s * 0.6])])],
}
export function Pet({ id, pose }: { id: PetId; pose: (g: THREE.Group, t: number, dt: number) => void }) {
  const g = useRef<THREE.Group>(null)
  const geo = useMemo(() => mergeGeometries(BUILD[id]()), [id])
  useFrame(({ clock }, dt) => void (g.current && pose(g.current, clock.elapsedTime, Math.min(dt, 0.1))))
  return (
    <group ref={g}>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial vertexColors roughness={0.5} clearcoat={0.4} />
      </mesh>
    </group>
  )
}
