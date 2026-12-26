// oxlint-disable react/only-export-components
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { seeThrough } from '../seethrough'
import { type Baked, bake } from './kit'

/** Paint and a mount for everything made with the kit. `lit` says how much of the glow there is. */
export type Lit = { value: number }
export const coat = (lit: Lit) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => {
    seeThrough(s)
    s.uniforms.uDusk = lit
    s.vertexShader = 'attribute vec3 aGlow; varying vec3 vGlow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGlow = aGlow;')
    s.fragmentShader = 'uniform float uDusk; varying vec3 vGlow;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vGlow * uDusk;')
  }
  m.customProgramCacheKey = () => 'baked'
  return m
}
export function Model({ make, paintwork, lit, at = [0, 0, 0], casts = true }: { make: () => THREE.Object3D; paintwork: THREE.Material; lit: Lit; at?: [number, number, number]; casts?: boolean }) {
  // oxlint-disable-next-line react/exhaustive-deps
  const { solid, pictures } = useMemo((): Baked => bake(make()), [])
  const looks = useMemo(() => pictures.map(({ map, glow }) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, emissive: glow, emissiveMap: map, emissiveIntensity: 0 })), [pictures])
  // oxlint-disable-next-line react/immutability
  useFrame(() => looks.forEach((m) => void (m.emissiveIntensity = lit.value)))
  return (
    <group position={at}>
      <mesh geometry={solid} material={paintwork} castShadow={casts} receiveShadow />
      {pictures.map((p, i) => <mesh key={i} geometry={p.geometry} material={looks[i]} receiveShadow />)}
    </group>
  )
}
