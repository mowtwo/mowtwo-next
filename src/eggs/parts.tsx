import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

/** Pieces every festival scene uses: seeded layout, glow sprite, shader warm-up. */

export const DRACO_PATH = '/draco/'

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
