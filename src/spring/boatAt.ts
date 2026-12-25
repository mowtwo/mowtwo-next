import * as THREE from 'three'
import { smooth } from '../eggs/timing'
import { QUAY, SEA } from './set'
import { CUE, span } from './timeline'

/** where the boat is; the sleeper rides along until it hops ashore */
export function boatAt(t: number, narrow: boolean, out: THREE.Vector3) {
  const k = 1 - Math.pow(1 - span(t, CUE.boat, CUE.ashore), 2.2)
  const back = smooth(span(t, CUE.ashore + 1, CUE.ashore + 5))
  const dock = narrow ? -0.95 : -2.1
  return out.set(THREE.MathUtils.lerp(narrow ? -5 : -8.5, dock, k) - back * (narrow ? 0.45 : 1.1), SEA + 0.2 + Math.sin(t * 1.5) * 0.035, QUAY + 0.62)
}
