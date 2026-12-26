import type { ArmId } from './items'
import { block, bone, type G, hull, pair, plate, prism, put, star, torus, type V3 } from './shape'

/** The nine that come by phone. Built standing on the hand, along +Y, then leant forward. */
const PI = Math.PI
type Model = { solid: G[]; glow?: G[]; color?: V3 }
const lean = (m: Model, a = 0.62): Model => { for (const g of [...m.solid, ...(m.glow ?? [])]) g.rotateX(a); return m }
const pole = (c: string, a = -0.6, b = 1.15, r = 0.024): G => put(prism(r, r, b - a, 7), c, [0, (a + b) / 2, 0])
/** a crescent: the outer arc there, the inner one back */
const moon = (r: number, thick: number, from: number, to: number): [number, number][] => {
  const at = (q: number, k: number): [number, number] => { const a = from + ((to - from) * k) / 10; return [Math.cos(a) * q, Math.sin(a) * q] }
  return [...Array.from({ length: 11 }, (_, k) => at(r, k)), ...Array.from({ length: 9 }, (_, k) => at(r - thick * Math.sin(((9 - k) / 10) * PI), 9 - k))]
}
const tassel = (y: number, c = '#d8322a'): G[] => [put(torus(0.035, 0.014), c, [0, y, 0], 1, [PI / 2, 0, 0]), ...[0, 1, 2, 3, 4].map((i) => bone(c, [Math.sin(i * 1.26) * 0.03, y, Math.cos(i * 1.26) * 0.03], [Math.sin(i * 1.26) * 0.09, y - 0.17, Math.cos(i * 1.26) * 0.09], 0.016, 0.004))]
export const BLADES: Record<ArmId, () => Model> = {
  saber: () => lean({
    solid: [put(prism(0.032, 0.036, 0.26, 10), '#c8ccd4', [0, 0.02, 0]), ...[-0.07, -0.035, 0].map((y) => put(prism(0.041, 0.041, 0.016, 10), '#22242c', [0, y, 0])), put(prism(0.044, 0.036, 0.05, 10), '#8f96a4', [0, 0.15, 0]), put(block(0.022, 0.05, 0.03, 0.004), '#d8322a', [0, 0.06, 0.036])],
    glow: [put(prism(0.021, 0.026, 0.98, 8), '#fff', [0, 0.66, 0])], color: [0.45, 1.7, 3.2],
  }),
  halberd: () => lean({ solid: [
    pole('#7a1f24'), put(prism(0.034, 0.034, 0.16, 8), '#e8b83a', [0, 1.08, 0]), put(prism(0.03, 0.03, 0.08, 8), '#e8b83a', [0, -0.6, 0]), put(plate([[0, 0], [0.06, 0.1], [0.045, 0.2], [0, 0.42], [-0.045, 0.2], [-0.06, 0.1]], 0.024), '#dfe5ec', [0, 1.14, 0]),
    put(plate(moon(0.2, 0.07, -1.25, 1.25), 0.02), '#dfe5ec', [0.02, 1.16, 0]), ...[1.08, 1.24].map((y) => bone('#e8b83a', [0, y, 0], [0.16, y + (y > 1.1 ? 0.01 : -0.01), 0], 0.012, 0.012)), ...tassel(1),
  ] }, 0.4),
  crescent: () => lean({ solid: [
    pole('#2f6a4a'), put(prism(0.042, 0.03, 0.12, 8), '#e8b83a', [0, 0.92, 0]), put(plate([[-0.03, 0], [0.05, 0], [0.13, 0.12], [0.17, 0.3], [0.13, 0.48], [0, 0.62], [0.04, 0.44], [0.02, 0.32], [-0.06, 0.36], [-0.03, 0.24], [-0.08, 0.16]], 0.026), '#dfe5ec', [0, 0.96, 0]), put(plate([[0, 0], [0.05, 0.04], [0.08, 0.18], [0.03, 0.26], [0, 0.12]], 0.04), '#3f9a6a', [0, 0.98, 0]), put(prism(0.008, 0.034, 0.16, 6), '#dfe5ec', [0, -0.66, 0], 1, [PI, 0, 0]), ...tassel(0.88),
  ] }, 0.4),
  relic: () => lean({
    solid: [put(prism(0.026, 0.026, 0.2, 8), '#2f3f9a', [0, 0, 0]), ...[-0.05, 0, 0.05].map((y) => put(prism(0.03, 0.03, 0.012, 8), '#5a7ae0', [0, y, 0])), put(prism(0.042, 0.03, 0.05, 6), '#3f52c0', [0, -0.12, 0]), put(block(0.12, 0.08, 0.06, 0.012), '#3f52c0', [0, 0.14, 0]), ...pair((s) => [put(plate(([[0, -0.03], [0.1, -0.05], [0.24, 0.09], [0.13, 0.05], [0.06, 0.06], [0, 0.04]] as [number, number][]).map(([x, y]) => [x * s, y]), 0.04), '#3f52c0', [s * 0.04, 0.14, 0])]), put(plate([[-0.055, 0], [0.055, 0], [0.045, 0.1], [0.05, 0.66], [0, 0.82], [-0.05, 0.66], [-0.045, 0.1]], 0.022), '#e4ebf4', [0, 0.18, 0]), put(plate([[-0.012, 0], [0.012, 0], [0.008, 0.55], [-0.008, 0.55]], 0.034, 0.004), '#a8b8d0', [0, 0.27, 0])],
    glow: [put(plate([[0, 0.035], [0.024, 0], [0, -0.035], [-0.024, 0]], 0.075, 0.004), '#fff', [0, 0.14, 0])], color: [2.6, 1.9, 0.4],
  }),
  hammer: () => lean({ solid: [put(prism(0.026, 0.026, 0.46, 8), '#6a4028', [0, 0.05, 0]), ...[-0.12, -0.05, 0.02, 0.09, 0.16].map((y) => put(torus(0.028, 0.007), '#4a2a1a', [0, y, 0], 1, [PI / 2, 0, 0])), put(prism(0.036, 0.036, 0.04, 8), '#b8bec8', [0, -0.19, 0]), put(block(0.24, 0.23, 0.42, 0.045), '#a8aeba', [0, 0.38, 0]), ...pair((s) => [put(block(0.2, 0.19, 0.03, 0.03), '#c8ced8', [0, 0.38, s * 0.22])]), put(block(0.07, 0.24, 0.07, 0.01), '#8a909c', [0, 0.38, 0])] }, 0.35),
  shield: () => ({ solid: [...([['#c8322c', 0.4, 0.03], ['#e4e8ee', 0.31, 0.045], ['#c8322c', 0.22, 0.06], ['#2f5ac0', 0.135, 0.075]] as const).map(([c, r, d]) => put(prism(r - 0.015, r, d, 20), c, [0, 0.12, 0.16], 1, [PI / 2, 0, 0])), put(plate(star(0.115, 0.046), 0.02, 0.004), '#ffffff', [0, 0.12, 0.202])] }),
  staff: () => lean({ solid: [pole('#a8322c', -0.6, 1.1, 0.028), ...[-0.62, 1.1].flatMap((y) => [put(prism(0.036, 0.036, 0.22, 10), '#e8b83a', [0, y, 0]), ...[-0.08, 0.08].map((d) => put(torus(0.036, 0.009), '#ffd86a', [0, y + d, 0], 1, [PI / 2, 0, 0]))])] }, 0.4),
  butcher: () => lean({
    solid: [put(prism(0.03, 0.03, 0.26, 8), '#5a1a1a', [0, 0, 0]), put(prism(0.05, 0.05, 0.03, 6), '#e8b83a', [0, -0.14, 0]), put(block(0.3, 0.06, 0.09, 0.02), '#e8b83a', [0.02, 0.15, 0]), put(plate([[-0.06, 0], [0.13, 0], [0.19, 0.3], [0.27, 0.7], [0.16, 0.95], [-0.02, 1.02], [0.02, 0.86], [-0.08, 0.8], [-0.02, 0.62], [-0.1, 0.52], [-0.04, 0.34], [-0.1, 0.2]], 0.045), '#e8a83a', [0, 0.17, 0]), put(plate([[0, 0], [0.05, 0.05], [0.09, 0.4], [0.12, 0.68], [0.04, 0.8], [0.03, 0.4]], 0.062, 0.004), '#b8281f', [0, 0.24, 0]), ...tassel(-0.15)],
    glow: [put(plate([[0.13, 0], [0.19, 0.3], [0.27, 0.7], [0.16, 0.95], [0.15, 0.93], [0.24, 0.7], [0.165, 0.3], [0.11, 0]], 0.05, 0.003), '#fff', [0, 0.17, 0])], color: [3, 1.7, 0.3],
  }, 0.45),
  pan: () => lean({ solid: [put(prism(0.022, 0.026, 0.34, 8), '#2a2a30', [0, 0.06, 0]), put(torus(0.022, 0.008), '#3a3a42', [0, -0.13, 0]), put(prism(0.23, 0.19, 0.07, 16), '#2a2a30', [0, 0.42, 0], 1, [PI / 2, 0, 0]), put(prism(0.195, 0.195, 0.012, 16), '#4a4a54', [0, 0.42, 0.034], 1, [PI / 2, 0, 0]), ...[[0.06, 0.45], [-0.07, 0.37], [0.02, 0.33]].map(([x, y]) => put(prism(0.016, 0.02, 0.012, 7), '#8a8f9a', [x, y, 0.042], 1, [PI / 2, 0, 0])), put(hull([[0.02, 0.24, 0.02], [0.02, 0.2, -0.02], [0.015, 0.16, 0]]), '#2a2a30')] }, 0.3),
}
/** when the last blow was struck, and with what: arms and thrown things follow this clock */
export const struck: { id: ArmId | null; at: number } = { id: null, at: -9999 }
export const THROWN: ArmId[] = ['shield', 'hammer']
/** how long it is out of the hand */
export const FLIGHT = 1.15
export const since = () => (performance.now() - struck.at) / 1000
/** −1 wound up … 1 swung through … 0 */
export const swingOf = (id: string | undefined): number => {
  const t = since()
  if (!id || id !== struck.id || t > 0.62) return 0
  return t < 0.14 ? -(t / 0.14) : t < 0.28 ? -1 + ((t - 0.14) / 0.14) * 2 : Math.max(0, 1 - (t - 0.28) / 0.34)
}
export const isOut = (id: string | undefined) => !!id && id === struck.id && (THROWN as string[]).includes(id) && since() > 0.2 && since() < FLIGHT + 0.2
