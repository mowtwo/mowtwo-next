import type { AreaId } from './game.ts'

/** The seaplane between the quay and the island of toys: where it is moored, and the way it goes. */
export type Dock = { x: number; z: number; /** which way the nose points, out to open water */ yaw: number; /** how high the water stands */ water: number; /** where you get in and out */ step: [number, number]; /** which side it is watched from */ side: 1 | -1; /** and from how far ahead */ ahead: number }
export const DOCKS: Partial<Record<AreaId, Dock>> = {
  quay: { x: 4.9, z: 7.7, yaw: Math.PI / 2, water: -0.42, step: [1.05, 7.7], side: 1, ahead: 4.2 },
  toys: { x: -23.6, z: 15, yaw: -Math.PI / 2, water: -1.1, step: [-19.7, 14.9], side: -1, ahead: 1.6 },
}
/** seconds from sitting down to being in the clouds, and from the clouds to the pier */
export const OUT = 4.8
export const IN = 5.6
/** where the seat for the passenger is, on the plane */
export const SEAT = { y: 0.5, z: -0.72 }
export type Flight = { way: 'out' | 'in'; dock: Dock; t: number; /** still behind the clouds */ held?: boolean }
export type Aloft = { x: number; y: number; z: number; yaw: number; pitch: number; /** 0 … 1, for the propeller and the spray */ quick: number; /** touching the water */ wet: boolean }

const ease = (a: number) => a * a * (3 - 2 * a)
/** along the water, faster and faster, and up */
const run = (u: number) => ({ far: 2.2 * Math.max(0, u) ** 2, up: 1.15 * Math.max(0, u - 1.35) ** 2 })
export function aloft({ way, dock, t }: Flight): Aloft {
  const out = way === 'out'
  // coming in is going out backwards, with a turn on the water at the end
  const u = out ? t - 0.8 : IN - t - 1.4
  const { far, up } = run(u)
  const turn = out ? 0 : Math.PI * (1 - ease(Math.min(1, Math.max(0, 1 - (IN - t) / 1.4))))
  const yaw = dock.yaw + turn
  return {
    x: dock.x + Math.sin(dock.yaw) * far, z: dock.z + Math.cos(dock.yaw) * far, y: dock.water + up,
    yaw, pitch: out ? Math.min(0.34, up * 0.16 + Math.max(0, Math.min(1, u)) * 0.07) : up > 0 ? Math.max(-0.16, 0.08 - up * 0.07) : 0,
    quick: out ? Math.min(1, t / 0.8) : Math.min(1, 0.25 + Math.max(0, u)), wet: up < 0.02 && u > 0.15,
  }
}
/** from beside the pier, turning after it */
export function watch(f: Flight, a: Aloft): { look: [number, number, number]; eye: [number, number, number] } {
  const { dock } = f
  const [s, c] = [Math.sin(dock.yaw), Math.cos(dock.yaw)]
  const far = Math.hypot(a.x - dock.x, a.z - dock.z)
  const on = dock.ahead + far * 0.3
  const off = 6.4 * dock.side
  return { look: [a.x, a.y + 0.8, a.z], eye: [dock.x + s * on - c * off, dock.water + 3 + a.y * 0.12, dock.z + c * on + s * off] }
}
