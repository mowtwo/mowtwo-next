import type { L } from '../i18n/types.ts'
import type { Spot } from './game.ts'
import type { Sound } from './life.ts'

/** Somebody who stands about, has lines, and reacts when poked. */
export type Folk = { id: string; x: number; z: number; yaw: number; /** how wide, how tall */ r: number; h: number; name: L; lines: L[]; sound?: Sound; /** where you stand to poke them, if not in front */ from?: [number, number] }
export const l = (zh: string, en: string): L => ({ zh, en })
export const front = (f: Folk): [number, number] => f.from ?? [f.x + Math.sin(f.yaw) * (f.r + 0.95), f.z + Math.cos(f.yaw) * (f.r + 0.95)]
export const spotsOf = (cast: Folk[]): Spot[] => cast.map((f) => { const [x, z] = front(f); return { id: f.id, x, z, r: 0.6, h: f.h, name: f.name, act: { poke: f.id }, at: { x: f.x, z: f.z, w: Math.max(0.6, f.r), d: Math.max(0.6, f.r), h: f.h - 0.3 } } })
