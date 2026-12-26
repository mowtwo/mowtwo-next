import { block, bone, hull, pair, prism } from '../shape'
import { box, type G, put } from './shared'

const PI = Math.PI
/** Chairs that face a desk; `s` is which way the desk is: 1 for a desk on the left. */
const place = (gs: G[], x: number, z: number, s: number, turn = 0) => gs.map((g) => g.rotateY(-s * PI / 2 + turn).translate(x, 0, z))
/** a racing seat that has never been in a race */
export const gaming = (c: string, x: number, z: number, s: number, turn = 0): G[] => place([
  ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * PI * 2; return bone('#23262e', [0, 0.12, 0], [Math.sin(a) * 0.27, 0.06, Math.cos(a) * 0.27], 0.028, 0.02) }), bone('#8a929c', [0, 0.1, 0], [0, 0.42, 0], 0.03, 0.03),
  put(block(0.46, 0.1, 0.46, 0.04), '#23262e', [0, 0.46, 0]), ...pair((k) => [put(block(0.09, 0.13, 0.44, 0.03), c, [k * 0.22, 0.49, 0]), put(box, '#23262e', [k * 0.31, 0.68, 0.02], [0.07, 0.03, 0.26]), bone('#23262e', [k * 0.31, 0.46, 0], [k * 0.31, 0.67, 0], 0.016, 0.016)]),
  // the back: shoulders, two slots, a cushion for the neck
  put(hull([[0.2, 0.52, -0.22], [0.27, 0.95, -0.28], [0.2, 1.3, -0.33], [0.14, 1.36, -0.34], [0.2, 0.52, -0.3], [0.25, 0.95, -0.36], [0.16, 1.34, -0.4]]), '#23262e'), ...pair((k) => [bone(c, [k * 0.21, 0.55, -0.2], [k * 0.26, 0.95, -0.27], 0.035, 0.04), bone(c, [k * 0.26, 0.95, -0.27], [k * 0.17, 1.3, -0.33], 0.04, 0.03)]), put(hull([[0.13, 0.56, -0.31], [0.19, 0.95, -0.375], [0.11, 1.28, -0.41], [0.13, 0.56, -0.26], [0.19, 0.95, -0.3], [0.11, 1.28, -0.35]]), c), put(box, '#23262e', [0, 1.12, -0.4], [0.16, 0.04, 0.02]), put(block(0.24, 0.12, 0.07, 0.03), c, [0, 1.2, -0.28]), put(block(0.28, 0.16, 0.07, 0.03), c, [0, 0.66, -0.2]),
], x, z, s, turn)
/** the kind every classroom has */
export const plain = (c: string, x: number, z: number, s: number, turn = 0): G[] => place([
  put(block(0.42, 0.05, 0.42, 0.02), c, [0, 0.46, 0]), put(block(0.4, 0.36, 0.04, 0.015), c, [0, 0.8, -0.2]), ...pair((k) => [bone('#9aa4ae', [k * 0.18, 0, 0.18], [k * 0.16, 0.45, 0.16], 0.016, 0.016), bone('#9aa4ae', [k * 0.18, 0, -0.2], [k * 0.16, 0.9, -0.2], 0.016, 0.016)]),
], x, z, s, turn)
/** pink, soft, and nobody else is allowed on it */
export const sofa = (x: number, z: number, s: number): G[] => place([
  put(block(0.86, 0.3, 0.72, 0.1), '#f090b0', [0, 0.2, 0]), put(block(0.58, 0.16, 0.56, 0.07), '#ffb4cc', [0, 0.4, 0.05]), put(block(0.84, 0.62, 0.22, 0.1), '#f090b0', [0, 0.6, -0.28], 1, [-0.12, 0, 0]), ...pair((k) => [put(block(0.18, 0.36, 0.66, 0.08), '#f7a2be', [k * 0.38, 0.45, 0.02]), ...[-0.25, 0.25].map((q) => put(prism(0.03, 0.025, 0.07, 6), '#8a5a34', [k * 0.34, 0.03, q]))]), put(block(0.3, 0.28, 0.1, 0.05), '#fff0f4', [0.1, 0.6, -0.1], 1, [-0.2, 0, 0.25]),
], x, z, s)
