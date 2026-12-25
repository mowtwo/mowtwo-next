import * as THREE from 'three'
import { ERAS } from './eraData'

export { ERAS, type Era } from './eraData'

export type EraSample = {
  bg: THREE.Color
  fogNear: number
  fogFar: number
  key: THREE.Color
  keyPower: number
  rim: THREE.Color
  rimPower: number
  shell: THREE.Color
  shellMetal: number
  shellRough: number
  trim: THREE.Color
  eye: THREE.Color
  eyeGlow: number
  particle: THREE.Color
}

const COLOR_KEYS = ['bg', 'key', 'rim', 'shell', 'trim', 'eye', 'particle'] as const
const NUM_KEYS = ['fogNear', 'fogFar', 'keyPower', 'rimPower', 'shellMetal', 'shellRough', 'eyeGlow'] as const

const parsed = ERAS.map((e) => {
  const c = {} as Record<(typeof COLOR_KEYS)[number], THREE.Color>
  for (const k of COLOR_KEYS) c[k] = new THREE.Color(e[k])
  return c
})

export function createEraSample(): EraSample {
  const s = {} as EraSample
  for (const k of COLOR_KEYS) s[k] = new THREE.Color()
  for (const k of NUM_KEYS) s[k] = 0
  return s
}

/** write the blended look for a fractional era (0..ERAS.length-1) into `out` */
export function sampleEra(era: number, out: EraSample): EraSample {
  const max = ERAS.length - 1
  const e = THREE.MathUtils.clamp(era, 0, max)
  const i = Math.min(Math.floor(e), max - 1)
  const t = e - i
  for (const k of COLOR_KEYS) out[k].copy(parsed[i][k]).lerp(parsed[i + 1][k], t)
  for (const k of NUM_KEYS) out[k] = THREE.MathUtils.lerp(ERAS[i][k], ERAS[i + 1][k], t)
  return out
}

/** 0..1 weight of era `i` at fractional era `e` (triangle, so neighbours cross-fade) */
export const eraWeight = (e: number, i: number) => Math.max(0, 1 - Math.abs(e - i))
