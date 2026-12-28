import { block, bone } from '../shape'
import { b, mop, pair, person } from './person'
import { type G, put } from './shared'

/** the boy in shorts: in the street, and, dressed exactly the same, in the snow */
export const stare = (): G[] => person({ top: '#f0d84a', legs: '#e8b890', boots: '#e8e8ec', arms: ['point', 'hold'], mouth: 'open', brow: '#3a2418', extra: [
  put(block(0.4, 0.26, 0.27, 0.04), '#3a6ac8', [0, 0.76, 0]), ...pair((s) => [bone('#3a6ac8', [s * 0.1, 0.72, 0], [s * 0.125, 0.56, 0.02], 0.115, 0.115)]), ...mop('#5a3a22', 1.67), b('#e0402a', [0, 1.79, 0], [0.225, 0.14, 0.225]), put(block(0.26, 0.03, 0.2, 0.012), '#e0402a', [0, 1.76, 0.27], 1, [0.15, 0, 0]), b('#ffffff', [0, 1.8, 0.19], [0.09, 0.08, 0.05]), bone('#e8e8ec', [0.05, 0.98, -0.2], [0.05, 1.32, -0.2], 0.17, 0.15),
] })
