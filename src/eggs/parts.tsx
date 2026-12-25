import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

/** Pieces every festival scene uses: seeded layout, glow sprite, the site's mask, shader warm-up. */

const MASK_URL = '/models/m2-mask.glb'
export const DRACO_PATH = '/draco/'
useGLTF.preload(MASK_URL, DRACO_PATH)

/** the scene clock in seconds; music and picture both follow it */
export type Time = React.RefObject<number>

/** small seeded random so every visit gets the same, composed layout */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export function softDot() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, `rgba(255,255,255,${Math.pow(1 - i / 16, 2.4)})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

/** rest pose of each mask part, as exported in m2-mask.glb */
const HOME: Record<string, [number, number, number]> = {
  Antenna_C: [0.0015, 0.7569, 0.008],
  Antenna_L: [-0.8963, 0.8937, -0.2984],
  Antenna_R: [0.8939, 0.892, -0.2969],
  Cheek_L: [-0.9523, -0.2275, -0.3333],
  Cheek_R: [0.9506, -0.2317, -0.3321],
  Eye_L: [-0.4286, -0.2863, -0.0336],
  Eye_R: [0.4242, -0.2309, -0.0302],
  Helmet: [0.0008, -0.1824, -0.1047],
  Skull: [-0.0089, -0.0616, -0.7258],
  Visor: [0.0576, -0.3541, -0.0898],
}

/** the mask, assembled, in its own materials — a copy, so the main World keeps its original */
export function useMask() {
  const { scene } = useGLTF(MASK_URL, DRACO_PATH)
  return useMemo(() => {
    const shell = new THREE.MeshPhysicalMaterial({ color: '#dcebf2', metalness: 0.35, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.22 })
    const trim = new THREE.MeshPhysicalMaterial({ color: '#8ea5b1', metalness: 0.75, roughness: 0.28 })
    const back = new THREE.MeshStandardMaterial({ color: '#0a0f17', metalness: 0.85, roughness: 0.34 })
    const visor = new THREE.MeshPhysicalMaterial({ color: '#020409', metalness: 0.9, roughness: 0.07, clearcoat: 1 })
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#5fe6ff', emissive: '#5fe6ff', emissiveIntensity: 1.6, toneMapped: false })
    const model = scene.clone(true) // the original belongs to the main World
    const eyes: THREE.Object3D[] = []
    let antenna: THREE.Object3D | null = null
    model.traverse((o) => {
      const m = o as THREE.Mesh
      // the main World may be animating the shared original: start from the assembled pose
      if (m.isMesh) {
        m.material = o.name.startsWith('Eye') ? eyeMat : o.name === 'Visor' ? visor : o.name === 'Skull' ? back : o.name.startsWith('Cheek') ? trim : shell
        const home = HOME[o.name]
        if (home) o.position.set(...home)
        o.rotation.set(0, 0, 0)
        o.scale.setScalar(1)
      }
      if (o.name.startsWith('Eye')) eyes.push(o)
      if (o.name === 'Antenna_C') antenna = o
    })
    return { model, eyes, eyeMat, antenna: antenna as THREE.Object3D | null }
  }, [scene])
}

export const WARM_FRAMES = 4

/**
 * Draw every prop once, hidden ones included, while the canvas is still transparent.
 * Shader compiles and GPU uploads happen here instead of when a prop first appears.
 */
export function useWarmup() {
  const frame = useRef(0)
  const hidden = useRef<THREE.Object3D[]>([])
  const culled = useRef<THREE.Object3D[]>([])
  useFrame(() => {
    for (const o of hidden.current) o.visible = false
    for (const o of culled.current) o.frustumCulled = true
    hidden.current = []
    culled.current = []
  }, -3)
  // after every prop has set its own visibility, before the composer (priority 1) draws
  useFrame(({ scene }) => {
    if (frame.current >= WARM_FRAMES) return
    frame.current++
    scene.traverse((o) => {
      if (!o.visible) {
        o.visible = true
        hidden.current.push(o)
      }
      if (o.frustumCulled) {
        o.frustumCulled = false
        culled.current.push(o)
      }
    })
  }, 0.5)
  return frame
}
