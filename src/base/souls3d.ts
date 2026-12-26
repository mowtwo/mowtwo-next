import { block, bone, type G, plate, prism, put, torus } from './shape'

/** Swords for the people in black robes. Built from the hand up, along +Y, flat to the front. */
const PI = Math.PI
/** no guard, no scabbard, no manners: a kitchen knife as long as its owner */
export const ZAN = (): G[] => [
  put(plate([[-0.08, 0], [0.1, 0], [0.16, 0.22], [0.17, 0.82], [0.02, 1.16], [-0.08, 0.98]], 0.03), '#e4eaf2'), put(plate([[-0.085, 0], [0.035, 0], [0.07, 0.24], [0.07, 0.86], [0, 1.02], [-0.085, 0.97]], 0.042), '#20222c'),
  put(prism(0.028, 0.032, 0.34, 7), '#f4f2ee', [-0.01, -0.17, 0]), ...[-0.06, -0.13, -0.2, -0.27].map((y) => put(torus(0.032, 0.007), '#c8c4ba', [-0.01, y, 0], 1, [PI / 2 + 0.3, 0, 0])), bone('#f4f2ee', [-0.01, -0.34, 0], [-0.1, -0.52, -0.03], 0.024, 0.008),
]
/** let all the way out it is black, thin, and has a chain nobody needs */
export const KURO = (): G[] => [
  put(plate([[-0.025, 0.02], [0.025, 0.02], [0.05, 0.6], [0.11, 1.12], [0.03, 0.98], [0, 0.6]], 0.022), '#14141c'), put(plate([[0.018, 0.04], [0.032, 0.04], [0.058, 0.6], [0.112, 1.12], [0.046, 0.62]], 0.026, 0.003), '#c82434'),
  put(prism(0.022, 0.024, 0.3, 7), '#14141c', [0, -0.15, 0]), ...[-0.05, -0.13, -0.21].map((y) => put(torus(0.026, 0.006), '#c82434', [0, y, 0], 1, [PI / 2, 0, 0])),
  ...[[0.075, 0.075], [-0.075, -0.075]].flatMap(([x, y]) => [put(block(0.15, 0.022, 0.03, 0.005), '#14141c', [x * 0.9, 0, 0]), put(block(0.022, 0.09, 0.03, 0.005), '#14141c', [x * 1.9, y * 0.55, 0])]), ...[0, 1, 2, 3].map((i) => put(torus(0.02, 0.006), '#5a5f6c', [0.01 * i, -0.33 - i * 0.045, 0], 1, [0, i % 2 ? PI / 2 : 0, 0])),
]
/** a proper one, with a star of a guard */
export const FROSTED = (): G[] => [
  put(plate([[-0.024, 0.02], [0.024, 0.02], [0.034, 0.7], [0.05, 1.1], [-0.012, 0.98]], 0.02), '#dcecf8'), put(plate([[0, 0.1], [0.1, 0.03], [0.03, 0], [0.1, -0.03], [0, -0.1], [-0.1, -0.03], [-0.03, 0], [-0.1, 0.03]], 0.03), '#b89a5a'),
  put(prism(0.022, 0.025, 0.32, 7), '#4fb8c8', [0, -0.18, 0]), ...[-0.08, -0.16, -0.24].map((y) => put(torus(0.027, 0.006), '#f4f2ee', [0, y, 0], 1, [PI / 2, 0, 0])),
]
/** down across the back, the grip over the right shoulder */
export const slung = (gs: G[], size = 1, z = -0.27): G[] => gs.map((g) => g.scale(size, size, size).rotateZ(2.52).translate(0.25, 0.98, z))
/** lying along +X, the way things in a fight are held */
export const level = (gs: G[]): G[] => gs.map((g) => g.rotateZ(-PI / 2).translate(-0.3, 0, 0))
/** what comes off the edge: a crescent, the round side first */
export const CREST = (r = 0.62, thick = 0.27): [number, number][] => [
  ...Array.from({ length: 13 }, (_, i): [number, number] => { const a = -1.35 + (i * 2.7) / 12; return [Math.cos(a) * r - r * 0.6, Math.sin(a) * r * 1.2] }),
  ...Array.from({ length: 11 }, (_, i): [number, number] => { const a = 1.35 - ((i + 1) * 2.7) / 12; return [Math.cos(a) * r - r * 0.6 - thick * Math.sin(((i + 1) / 12) * PI), Math.sin(a) * r * 1.2] }),
]
