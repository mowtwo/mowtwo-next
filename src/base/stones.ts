import type { Block } from './game.ts'

/** The moor south of the card table, and the ring that stands on it. */
export const MOOR = { x: 0, z: 21 }
export const RING = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; return { a, x: MOOR.x + Math.sin(a) * 5.7, z: MOOR.z + Math.cos(a) * 5.7, down: i === 3 || i === 8 } })
export const MOOR_BLOCKS: Block[] = [
  ...RING.map((s) => ({ x: s.x, z: s.z, r: s.down ? 0.9 : 0.55 })), { x: MOOR.x, z: MOOR.z, r: 1.6 },
  // either side of the bridge, either side of the moor, and its corners
  { x: 8.7, z: 9.5, w: 14, d: 4.9 }, { x: -8.7, z: 9.5, w: 14, d: 4.9 }, { x: 13, z: 21, w: 6, d: 19 }, { x: -13, z: 21, w: 6, d: 19 },
  ...[-1, 1].flatMap((a) => [-1, 1].map((b) => ({ x: a * 9.7, z: MOOR.z + b * 8.4, r: 1.7 }))),
]
