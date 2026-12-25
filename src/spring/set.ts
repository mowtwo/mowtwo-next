import type * as THREE from 'three'

/** shared by the pieces of the Spring Festival scene */
export const GROUND = -2.1
export const SEA = GROUND - 0.42
export const QUAY = 2.5 // z of the stone edge where boats tie up
export const FRONT = -1.45 // z of the house front
export const GOLD = '#f0b44c'
export type Live = { time: { value: number }; warm: { value: number }; flash: { value: THREE.Color }; /** 0 night … 1 midday */ day?: { value: number }; /** 0…1 orange at the horizon */ dawn?: { value: number } }
