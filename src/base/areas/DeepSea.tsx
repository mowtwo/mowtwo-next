import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CORAL, FISHES, GATE, JELLIES, MEADOW, SCALES } from '../deep'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Game } from '../game'
import { rock, solid, star } from '../shape'
import { Chatter, dot, laugh, limb, type Move, o, One, shake, Soft } from './cast'
import { block, bone, hull, INK, pair, plate, prism, put, torus } from './person'
import { box, flat, type G, Lit, painted, Solid, Spin, type V3 } from './shared'

/** Blue all the way up. On the left a lake with a gate in it, on the right a street of fruit. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
/** a turned shape: radius and height, from the bottom up */
const lathe = (pts: [number, number][], c: string, p: V3, s: V3 | number = 1, r?: V3) => put(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 26), c, p, s, r)
/** a chain of soft beads along a line */
const chain = (c: string, pts: V3[], r0: number, r1: number) => pts.slice(1).map((p, i) => limb(c, pts[i], p, r0 + ((r1 - r0) * i) / (pts.length - 1)))
const fin = (pts: V3[], c: string, p: V3 = [0, 0, 0], s: V3 | number = 1, r?: V3) => put(solid(pts), c, p, s, r)

/* ---------- who lives here ---------- */
const eyes = (x: number, y: number, z: number, r: number, iris: string, white = '#ffffff'): G[] => pair((s) => [o(white, [s * x, y, z], [r, r * 1.1, r * 0.6]), o(iris, [s * x * 0.94, y, z + r * 0.42], [r * 0.6, r * 0.66, r * 0.3]), o(INK, [s * x * 0.94, y, z + r * 0.6], [r * 0.34, r * 0.38, r * 0.2]), o('#ffffff', [s * x * 0.94 + r * 0.16, y + r * 0.24, z + r * 0.74], r * 0.12)])
const carp = (): G[] => [
  o('#f0452e', [0, 1.12, 0], [0.56, 0.6, 0.62]), o('#fff0d4', [0, 0.98, 0.16], [0.44, 0.42, 0.5]), ...eyes(0.24, 1.32, 0.5, 0.17, '#5a2c14'), ...laugh([0, 0.95, 0.6], 0.13, 0.09, 0.08), ...pair((s) => [o('#ff9a8a', [s * 0.38, 1.05, 0.5], [0.09, 0.06, 0.04]), fin([[s * 0.5, 1.12, 0.08], [s * 0.5, 0.9, 0.02], [s * 1.0, 1.26, -0.14], [s * 0.96, 0.82, -0.16], [s * 0.6, 1, -0.08]], '#ffb03a'), limb('#f0452e', [s * 0.2, 0.6, 0.04], [s * 0.22, 0.24, 0.06], 0.11), o('#ffb03a', [s * 0.22, 0.12, 0.14], [0.14, 0.1, 0.22]), bone('#ffb03a', [s * 0.12, 0.98, 0.62], [s * 0.42, 0.84, 0.72], 0.018, 0.01)]),
  // the tuft, the tail, three rows of scales
  ...[-0.35, 0, 0.35].map((a, i) => limb('#ffb03a', [a * 0.3, 1.66, 0.04], [a * 0.8, 2.0 + (i === 1 ? 0.1 : 0), -0.12], 0.075)), fin([[0, 1.1, -0.5], [0, 0.96, -0.5], [0.42, 1.7, -1.05], [-0.42, 1.7, -1.05], [0, 1.2, -0.92]], '#ffb03a'), fin([[0, 1.06, -0.5], [0, 0.92, -0.5], [0.4, 0.5, -1.05], [-0.4, 0.5, -1.05], [0, 0.98, -0.92]], '#ff8a2a'), ...[0, 1, 2].flatMap((j) => [-1.1, -0.4, 0.3, 1].map((a) => o('#ff7a5a', [Math.sin(PI + a) * 0.52, 0.94 + j * 0.24, Math.cos(PI + a) * 0.56], [0.1, 0.09, 0.05], [0, PI + a, 0]))),
]
const horse = (): G[] => [
  // an S from the crown to the curl of the tail
  ...chain('#3ab0c8', [[0, 2.0, -0.02], [0, 1.6, -0.14], [0, 1.25, -0.02], [0, 0.95, 0.06]], 0.24, 0.3), ...chain('#3ab0c8', [[0, 0.95, 0.06], [0, 0.6, -0.08], [0, 0.34, -0.26], [0, 0.2, -0.08], [0, 0.3, 0.1], [0, 0.42, 0]], 0.24, 0.07), ...[0, 1, 2, 3, 4].map((i) => put(torus(0.25 + (i === 2 ? 0.03 : 0), 0.03), '#ffe08a', [0, 1.55 - i * 0.17, -0.06 + i * 0.03], [1, 1, 1], [PI / 2, 0, 0])),
  o('#3ab0c8', [0, 2.02, 0.06], [0.27, 0.27, 0.3]), bone('#3ab0c8', [0, 1.94, 0.26], [0, 1.88, 0.66], 0.11, 0.08), o('#2a90a8', [0, 1.88, 0.67], [0.09, 0.09, 0.04]), ...pair((s) => [o('#ffffff', [s * 0.17, 2.08, 0.26], [0.11, 0.12, 0.07]), o(INK, [s * 0.17, 2.06, 0.32], [0.05, 0.06, 0.03]), put(block(0.24, 0.07, 0.1, 0.02), '#2a90a8', [s * 0.17, 2.17, 0.3], 1, [0, 0, s * -0.2]), limb('#3ab0c8', [s * 0.26, 1.35, 0.02], [s * 0.5, 1.16, 0.2], 0.06), o('#ffffff', [s * 0.52, 1.14, 0.24], 0.09)]),
  fin([[0, 1.6, -0.3], [0.05, 1.0, -0.18], [-0.05, 1.0, -0.18], [0, 1.72, -0.62], [0, 1.1, -0.56]], '#ffe08a'),
  // a magician: top hat, bow tie, wand
  put(prism(0.34, 0.34, 0.04, 20), '#22242e', [0, 2.26, 0], 1, [-0.12, 0, 0.12]), put(prism(0.24, 0.21, 0.4, 20), '#22242e', [0.03, 2.46, -0.02], 1, [-0.12, 0, 0.12]), put(prism(0.235, 0.225, 0.09, 20), '#e0304a', [0.02, 2.33, -0.01], 1, [-0.12, 0, 0.12]), ...pair((s) => [fin([[0, 1.74, 0.16], [s * 0.2, 1.84, 0.14], [s * 0.2, 1.64, 0.14], [0, 1.74, 0.22]], '#e0304a')]), bone(INK, [0.52, 1.12, 0.26], [0.66, 1.5, 0.5], 0.022, 0.022), o('#ffffff', [0.67, 1.53, 0.52], 0.035),
]
const diva = (): G[] => [
  lathe([[0, 0.62], [0.3, 0.6], [0.52, 0.46], [0.64, 0.22], [0.62, 0.02], [0.5, -0.06], [0, 0.04]], '#ff8ac0', [0, 1.5, 0]), ...Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * PI * 2; return o('#ffc0de', [Math.cos(a) * 0.58, 1.48, Math.sin(a) * 0.58], [0.13, 0.08, 0.13]) }), ...eyes(0.2, 1.72, 0.53, 0.14, '#a04ad8'), ...laugh([0, 1.52, 0.6], 0.09, 0.07, 0.05), ...pair((s) => [o('#ff5a9a', [s * 0.36, 1.58, 0.5], [0.08, 0.05, 0.03]), fin([[0, 2.14, 0.06], [s * 0.3, 2.3, 0.04], [s * 0.3, 2.02, 0.04], [0, 2.14, 0.14]], '#ffe05a'), limb('#ffa8d0', [s * 0.4, 1.42, 0.2], [s * 0.6, 1.2, 0.42], 0.05)]),
  ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * PI * 2; const [x, z] = [Math.cos(a) * 0.34, Math.sin(a) * 0.34]; return chain(i % 2 ? '#ffa8d0' : '#ffd0e6', [[x, 1.46, z], [x * 1.2, 1.1, z * 1.1], [x * 0.9, 0.78, z * 1.2], [x * 1.25, 0.46, z]], 0.06, 0.03) }).flat(),
  // the microphone, naturally
  bone('#3a3e48', [0.6, 1.2, 0.46], [0.4, 1.42, 0.68], 0.03, 0.04), o('#e8ecf4', [0.37, 1.46, 0.71], 0.085),
]
const face = (z: number, mouth: 'up' | 'down', c: string): G[] => [o(c, [0, 1.3, z * 0.62], [0.27, 0.26, 0.24]), ...pair((s) => [o('#ffffff', [s * 0.11, 1.38, z * 0.82], [0.085, 0.1, 0.05]), o(INK, [s * 0.11, 1.37, z * 0.87], [0.04, 0.05, 0.025]), bone(INK, [s * 0.05, 1.5 + (mouth === 'up' ? 0.03 : 0), z * 0.84], [s * 0.18, 1.5 + (mouth === 'up' ? 0 : 0.05), z * 0.8], 0.014, 0.014), bone('#6a3a2a', [0, 1.19, z * 0.86], [s * 0.09, 1.19 + (mouth === 'up' ? 0.05 : -0.05), z * 0.83], 0.014, 0.014)])]
const turtle = (): G[] => [
  // both ends of him are the front
  o('#4a8a4a', [0, 0.72, 0], [0.6, 0.44, 0.52]), o('#e8d8a0', [0, 0.54, 0], [0.54, 0.3, 0.46]), put(torus(0.55, 0.06), '#c8b070', [0, 0.62, 0], [1.05, 0.92, 1], flat), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.047; return put(prism(0.15, 0.18, 0.05, 6), '#6ab05a', [Math.cos(a) * 0.36, 1.0, Math.sin(a) * 0.3], 1, [Math.sin(a) * 0.62, 0, -Math.cos(a) * 0.62]) }), put(prism(0.17, 0.2, 0.05, 6), '#6ab05a', [0, 1.15, 0]),
  ...face(1, 'up', '#9ad07a'), ...face(-1, 'down', '#7ab0a0'), bone('#9ad07a', [0, 0.9, 0.36], [0, 1.2, 0.58], 0.13, 0.12), bone('#7ab0a0', [0, 0.9, -0.36], [0, 1.2, -0.58], 0.13, 0.12), ...pair((s) => [limb('#9ad07a', [s * 0.36, 0.42, 0.24], [s * 0.44, 0.12, 0.3], 0.12), limb('#7ab0a0', [s * 0.36, 0.42, -0.24], [s * 0.44, 0.12, -0.3], 0.12)]),
]
const snake = (): G[] => [
  put(torus(0.52, 0.2), '#5a8a3a', [0, 0.2, 0], 1, flat), put(torus(0.4, 0.19), '#669a44', [0, 0.5, 0], 1, flat), ...chain('#5a8a3a', [[0.32, 0.62, -0.1], [0.12, 1.0, -0.22], [0, 1.5, -0.12], [0, 1.95, 0.02]], 0.2, 0.2), ...[0, 1, 2, 3].map((i) => o('#e8dc9a', [0.02 + (3 - i) * 0.03, 1.1 + i * 0.24, 0.0 + i * 0.035], [0.13, 0.1, 0.1])), bone('#5a8a3a', [-0.5, 0.24, 0.1], [-0.95, 0.5, 0.26], 0.14, 0.02),
  o('#5a8a3a', [0, 2.12, 0.12], [0.32, 0.25, 0.36]), o('#e8dc9a', [0, 2.0, 0.22], [0.25, 0.13, 0.28]), ...pair((s) => [o('#ffe04a', [s * 0.17, 2.22, 0.38], [0.1, 0.1, 0.06]), put(box, INK, [s * 0.17, 2.21, 0.44], [0.025, 0.13, 0.03]), bone('#2a3a1c', [s * 0.05, 2.32, 0.42], [s * 0.3, 2.42, 0.32], 0.035, 0.025), o('#2a3a1c', [s * 0.06, 2.08, 0.48], 0.02), fin([[s * 0.06, 1.94, 0.46], [s * 0.11, 1.94, 0.45], [s * 0.085, 1.8, 0.47], [s * 0.085, 1.94, 0.42]], '#ffffff'),
    // bought horns, glued whiskers, and the string that keeps them on
    bone('#e8b04a', [s * 0.14, 2.32, 0.0], [s * 0.3, 2.66, -0.12], 0.05, 0.035), bone('#e8b04a', [s * 0.24, 2.52, -0.06], [s * 0.42, 2.62, 0.0], 0.03, 0.015), bone('#e8504a', [s * 0.12, 2.04, 0.46], [s * 0.5, 2.0, 0.56], 0.02, 0.015), bone('#e8504a', [s * 0.5, 2.0, 0.56], [s * 0.62, 1.76, 0.5], 0.015, 0.006), bone('#e8e0d0', [s * 0.2, 2.3, 0.02], [s * 0.26, 1.96, 0.1], 0.012, 0.012)]),
  // a cape he found
  fin([[-0.3, 1.82, -0.14], [0.3, 1.82, -0.14], [-0.6, 0.72, -0.66], [0.6, 0.72, -0.66], [0, 0.72, -0.76], [0, 1.8, -0.22]], '#a02a4a'), put(torus(0.23, 0.06), '#ffd24a', [0, 1.8, -0.02], 1, flat),
]
const catfish = (): G[] => [
  o('#6a7088', [0, 0.95, 0], [0.74, 0.76, 0.68]), o('#d0d4dc', [0, 0.78, 0.2], [0.6, 0.54, 0.54]), ...pair((s) => [o('#ffffff', [s * 0.3, 1.38, 0.46], 0.13), o(INK, [s * 0.26 + 0.03, 1.36, 0.57], 0.05), bone('#4a5068', [s * 0.32, 1.1, 0.6], [s * 0.86, 1.3, 0.74], 0.035, 0.02), bone('#4a5068', [s * 0.86, 1.3, 0.74], [s * 1.12, 1.02, 0.7], 0.02, 0.008), bone('#4a5068', [s * 0.2, 0.98, 0.7], [s * 0.4, 0.68, 0.86], 0.03, 0.008), fin([[s * 0.68, 1.02, 0], [s * 0.68, 0.82, 0], [s * 1.12, 1.0, -0.12], [s * 1.06, 0.68, -0.12], [s * 0.8, 0.86, -0.1]], '#565c74'), o('#565c74', [s * 0.28, 0.12, 0.16], [0.2, 0.12, 0.3])]),
  o('#8a4a54', [0, 1.05, 0.6], [0.4, 0.045, 0.12]), o('#4a5068', [0, 1.12, 0.6], [0.44, 0.05, 0.14]), put(block(0.12, 0.13, 0.05, 0.01), '#fffaf0', [0.12, 1.0, 0.7]), fin([[0, 1.0, -0.6], [0, 0.8, -0.6], [0, 1.5, -1.2], [0, 0.4, -1.15], [0.06, 0.9, -0.8], [-0.06, 0.9, -0.8]], '#565c74'), fin([[0, 1.66, 0.12], [0, 1.6, -0.3], [0, 2.02, -0.22], [0.05, 1.66, -0.1], [-0.05, 1.66, -0.1]], '#565c74'),
]
const cook = (): G[] => [
  // a sponge in short trousers
  put(block(1.0, 1.02, 0.4, 0.07), '#ffe23a', [0, 1.36, 0]), ...[[-0.36, 1.72, 0.09], [0.38, 1.1, 0.08], [0.32, 1.76, 0.07], [-0.4, 1.12, 0.06], [-0.3, 0.98, 0.05], [0.42, 1.44, 0.05], [-0.43, 1.42, 0.05]].map(([x, y, r]) => o('#c8b01e', [x, y, 0.2], [r, r * 1.15, 0.02])), put(block(1.01, 0.2, 0.41, 0.04), '#ffffff', [0, 0.82, 0]), put(block(1.02, 0.24, 0.42, 0.04), '#a8642a', [0, 0.63, 0]), ...[-0.36, -0.12, 0.12, 0.36].map((x) => put(box, INK, [x, 0.69, 0.21], [0.13, 0.035, 0.02])),
  ...pair((s) => [o('#ffffff', [s * 0.17, 1.5, 0.2], [0.18, 0.19, 0.08]), o('#4ab0f0', [s * 0.14, 1.5, 0.265], [0.09, 0.1, 0.035]), o(INK, [s * 0.14, 1.5, 0.295], [0.045, 0.05, 0.02]), ...[-0.5, 0, 0.5].map((a) => bone(INK, [s * 0.17 + Math.sin(a) * 0.17, 1.5 + Math.cos(a) * 0.18, 0.22], [s * 0.17 + Math.sin(a) * 0.24, 1.5 + Math.cos(a) * 0.26, 0.24], 0.013, 0.011)), o('#ff9a6a', [s * 0.36, 1.28, 0.2], [0.08, 0.07, 0.03]), put(block(0.085, 0.13, 0.03, 0.008), '#ffffff', [s * 0.055, 1.105, 0.225]), limb('#ffe23a', [s * 0.52, 1.24, 0], [s * 0.72, s > 0 ? 1.56 : 0.9, 0.1], 0.045), o('#ffffff', [s * 0.52, 1.28, 0], [0.1, 0.12, 0.12]), o('#ffe23a', [s * 0.73, s > 0 ? 1.6 : 0.86, 0.12], 0.08), limb('#ffe23a', [s * 0.2, 0.52, 0], [s * 0.2, 0.36, 0], 0.045), limb('#ffffff', [s * 0.2, 0.34, 0], [s * 0.2, 0.14, 0], 0.052), put(torus(0.055, 0.012), '#e0402a', [s * 0.2, 0.3, 0], 1, flat), put(torus(0.055, 0.012), '#3a7ad8', [s * 0.2, 0.25, 0], 1, flat), o(INK, [s * 0.2, 0.08, 0.07], [0.1, 0.08, 0.17])]),
  ...[-2, -1, 0, 1].map((i) => bone('#8a2a1c', [i * 0.12, 1.2 - (1 - (i / 2) ** 2) * 0.06, 0.225], [(i + 1) * 0.12, 1.2 - (1 - ((i + 1) / 2) ** 2) * 0.06, 0.225], 0.016, 0.016)), bone('#f4d42e', [0, 1.36, 0.24], [0, 1.38, 0.42], 0.05, 0.05), ...pair((s) => [fin([[0, 0.9, 0.22], [s * 0.13, 0.95, 0.21], [s * 0.1, 0.84, 0.21], [0, 0.86, 0.24]], '#ffffff')]), fin([[-0.05, 0.88, 0.22], [0.05, 0.88, 0.22], [0.06, 0.7, 0.225], [-0.06, 0.7, 0.225], [0, 0.62, 0.23], [0, 0.8, 0.25]], '#e0302a'),
  // the hat that comes with the job, and the spatula
  put(prism(0.2, 0.18, 0.14, 16), '#ffffff', [0.1, 1.94, 0]), put(prism(0.185, 0.185, 0.05, 16), '#4a8ae0', [0.1, 1.9, 0]), bone('#c8ccd4', [0.75, 1.62, 0.14], [0.86, 2.0, 0.2], 0.018, 0.018), put(block(0.16, 0.2, 0.02, 0.01), '#c8ccd4', [0.89, 2.1, 0.215], 1, [0.1, 0, -0.25]),
]
const snail = (): G[] => [
  o('#8ad0c0', [0, 0.14, 0.1], [0.2, 0.13, 0.52]), limb('#8ad0c0', [0, 0.18, 0.46], [0, 0.34, 0.52], 0.12), put(new THREE.SphereGeometry(0.36, 18, 14), '#e88ab8', [0, 0.52, -0.08], [0.72, 1, 1]), ...pair((s) => [put(torus(0.2, 0.045), '#b05a9a', [s * 0.22, 0.52, -0.08], 1, [0, PI / 2, 0]), o('#b05a9a', [s * 0.25, 0.52, -0.08], [0.03, 0.08, 0.08]), bone('#8ad0c0', [s * 0.06, 0.4, 0.5], [s * 0.13, 0.76, 0.54], 0.028, 0.025), o('#ffe89a', [s * 0.14, 0.84, 0.55], 0.1), o('#d0402a', [s * 0.14, 0.84, 0.63], 0.045), o(INK, [s * 0.14, 0.84, 0.665], 0.022)]), bone('#3a6a60', [-0.07, 0.3, 0.63], [0.07, 0.3, 0.63], 0.012, 0.012),
]
const squid = (): G[] => [
  o('#8ac8bc', [0, 1.98, 0], [0.31, 0.42, 0.29]), o('#8ac8bc', [0, 1.66, 0.06], [0.25, 0.2, 0.24]), ...pair((s) => [o('#fff0b8', [s * 0.11, 1.9, 0.24], [0.12, 0.13, 0.08]), put(box, '#a02a2a', [s * 0.1, 1.86, 0.315], [0.09, 0.05, 0.03]), o('#7ab8ac', [s * 0.11, 1.97, 0.26], [0.125, 0.085, 0.085]), ...chain('#8ac8bc', [[s * 0.18, 1.36, 0.02], [s * 0.42, 1.14, 0.14], [s * 0.12, 1.1 + s * 0.08, 0.46]], 0.055, 0.06), ...chain('#8ac8bc', [[s * 0.1, 0.74, 0], [s * 0.16, 0.4, 0.04], [s * 0.24, 0.1, 0.12]], 0.07, 0.06), o('#7ab8ac', [s * 0.27, 0.06, 0.18], [0.11, 0.06, 0.16]), ...chain('#8ac8bc', [[s * 0.06, 0.74, -0.08], [s * 0.08, 0.4, -0.12], [s * 0.16, 0.08, -0.2]], 0.065, 0.05)]),
  limb('#8ac8bc', [0, 1.8, 0.28], [0, 1.6, 0.4], 0.075), o('#8ac8bc', [0, 1.56, 0.41], [0.09, 0.09, 0.08]), bone('#4a7a70', [-0.12, 1.49, 0.29], [0.1, 1.46, 0.29], 0.013, 0.013), limb('#8ac8bc', [0, 1.5, 0], [0, 1.3, 0], 0.08), put(hull([[0.16, 1.4, 0.1], [0.16, 1.4, -0.1], [0.24, 0.86, 0.15], [0.24, 0.86, -0.15]]), '#c88a5a'),
  bone('#1c1a20', [0, 1.47, 0.38], [0, 0.86, 0.72], 0.03, 0.04), put(prism(0.09, 0.05, 0.12, 12), '#1c1a20', [0, 0.8, 0.75], 1, [2.65, 0, 0]), ...[0.3, 0.5, 0.7].map((k) => o('#e8d08a', [0, 1.47 - 0.61 * k + 0.02, 0.38 + 0.34 * k + 0.04], 0.018)),
]
const pink = (): G[] => [
  lathe([[0, 0.5], [0.36, 0.5], [0.54, 0.62], [0.6, 0.86], [0.48, 1.24], [0.3, 1.66], [0.14, 2.02], [0, 2.12]], '#ff9aa0', [0, 0, 0], [1, 1, 0.78]), ...pair((s) => [bone('#ff9aa0', [s * 0.4, 1.2, 0.02], [s * 0.88, s > 0 ? 1.46 : 0.86, 0.14], 0.17, 0.08), bone('#8ad05a', [s * 0.24, 0.62, 0], [s * 0.3, 0.28, 0], 0.23, 0.2), limb('#ff9aa0', [s * 0.3, 0.28, 0], [s * 0.32, 0.12, 0.02], 0.13), o('#ffffff', [s * 0.095, 1.74, 0.17], [0.1, 0.13, 0.07]), o(INK, [s * 0.07, 1.73, 0.225], [0.035, 0.045, 0.02]), bone(INK, [s * 0.03, 1.94, 0.16], [s * 0.17, 1.9 + s * 0.03, 0.14], 0.03, 0.02), bone('#c8606a', [s * 0.16, 1.24, 0.37], [s * 0.28, 1.2, 0.34], 0.012, 0.01)]),
  put(torus(0.53, 0.09), '#8ad05a', [0, 0.66, 0], [1.06, 0.82, 1.6], flat), ...[-1, 0, 1, 2].map((i) => put(plate(star(0.09, 0.45, 5), 0.02, 0.004), '#a86ad0', [Math.sin(i * 0.62 - 0.3) * 0.52, 0.66, Math.cos(i * 0.62 - 0.3) * 0.42 + 0.03], 1, [0, i * 0.62 - 0.3, 0])), ...laugh([0, 1.5, 0.25], 0.12, 0.09, 0.04, -0.2), ...[[-0.3, 1.0], [0.34, 0.92], [0.12, 1.02]].map(([x, y]) => o('#e8707a', [x, y, 0.42], [0.03, 0.03, 0.01])),
]
const crab = (): G[] => [
  o('#e0402e', [0, 0.98, 0], [0.66, 0.56, 0.46]), put(hull([[0.6, 0.86, 0.2], [0.6, 0.86, -0.2], [0.44, 0.44, 0.24], [0.44, 0.44, -0.24], [0.2, 0.86, 0.45]]), '#4a7ac8'), put(block(0.96, 0.1, 0.8, 0.03), '#2a2a34', [0, 0.72, 0.02]), put(block(0.16, 0.13, 0.05, 0.02), '#ffd24a', [0, 0.72, 0.44]), ...pair((s) => [bone('#e0402e', [s * 0.13, 1.42, 0.14], [s * 0.15, 1.9, 0.16], 0.055, 0.05), o('#fff8d8', [s * 0.15, 1.98, 0.17], [0.12, 0.19, 0.11]), o(INK, [s * 0.14, 1.96, 0.27], [0.045, 0.08, 0.02]), limb('#e0402e', [s * 0.58, 1.02, 0.08], [s * 0.82, 1.14, 0.3], 0.08), o('#e0402e', [s * 0.86, 1.34, 0.36], [0.2, 0.22, 0.13]), fin([[s * 0.74, 1.46, 0.36], [s * 0.86, 1.5, 0.3], [s * 0.86, 1.5, 0.42], [s * 0.74, 1.84, 0.38], [s * 0.82, 1.56, 0.36]], '#e0402e'), fin([[s * 0.88, 1.5, 0.3], [s * 0.88, 1.5, 0.42], [s * 1.04, 1.42, 0.36], [s * 1.0, 1.84, 0.38], [s * 0.94, 1.54, 0.36]], '#e0402e'), ...[0, 1].map((i) => bone('#c0301e', [s * (0.3 + i * 0.14), 0.48, 0.1 - i * 0.2], [s * (0.42 + i * 0.2), 0.02, 0.14 - i * 0.24], 0.07, 0.03))]),
  o('#c0301e', [0, 1.12, 0.46], [0.13, 0.08, 0.06]), ...laugh([0, 0.94, 0.45], 0.17, 0.06, 0.04), ...[0, 1, 2, 3].map((i) => put(block(0.34, 0.03, 0.18, 0.008), i % 2 ? '#7ac87a' : '#5ab060', [0.86 + (i % 2) * 0.02, 1.68 + i * 0.045, 0.4], 1, [0, i * 0.1, 0])),
]
const speck = (): G[] => [
  o('#3a7a4a', [0, 0.42, 0], [0.16, 0.34, 0.15]), o('#ffffff', [0, 0.5, 0.1], [0.11, 0.12, 0.07]), o('#d8302a', [0, 0.5, 0.155], [0.055, 0.06, 0.025]), o(INK, [0, 0.5, 0.178], [0.022, 0.026, 0.01]), bone(INK, [-0.13, 0.63, 0.12], [0.13, 0.65, 0.12], 0.025, 0.025), ...laugh([0, 0.29, 0.13], 0.06, 0.035, 0.025), ...pair((s) => [bone('#3a7a4a', [s * 0.06, 0.72, 0], [s * 0.16, 1.02, -0.02], 0.02, 0.012), bone('#3a7a4a', [s * 0.14, 0.4, 0], [s * 0.26, 0.52, 0.12], 0.025, 0.02), o('#3a7a4a', [s * 0.07, 0.05, 0.04], [0.05, 0.04, 0.07])]),
]
const squirrel = (): G[] => [
  o('#f4f4f0', [0, 0.95, 0], [0.32, 0.42, 0.28]), put(block(0.36, 0.22, 0.06, 0.02), '#c8ccd4', [0, 1.02, 0.27]), put(plate(star(0.075, 0.45, 5), 0.02, 0.005), '#ffd24a', [-0.09, 1.03, 0.31]), o('#e0402a', [0.08, 1.03, 0.31], 0.03), ...pair((s) => [limb('#f4f4f0', [s * 0.28, 1.14, 0], [s * 0.5, s > 0 ? 1.34 : 0.92, 0.26], 0.09), o('#e0402a', [s * 0.53, s > 0 ? 1.4 : 0.88, 0.3], 0.13), limb('#f4f4f0', [s * 0.14, 0.6, 0], [s * 0.18, 0.22, 0.02], 0.11), o('#8a94a4', [s * 0.18, 0.1, 0.07], [0.13, 0.1, 0.2]), fin([[s * 0.1, 1.82, 0.02], [s * 0.24, 1.76, 0.02], [s * 0.2, 1.98, 0], [s * 0.16, 1.8, -0.06], [s * 0.16, 1.8, 0.08]], '#a8703c'), o('#ffffff', [s * 0.095, 1.66, 0.2], [0.07, 0.085, 0.04]), o(INK, [s * 0.09, 1.65, 0.235], [0.032, 0.045, 0.02])]),
  o('#a8703c', [0, 1.6, 0], [0.24, 0.24, 0.22]), o('#e8c89a', [0, 1.53, 0.16], [0.14, 0.1, 0.1]), o(INK, [0, 1.57, 0.25], [0.035, 0.025, 0.02]), put(block(0.07, 0.07, 0.03, 0.01), '#ffffff', [0, 1.45, 0.24]), put(plate(star(0.12, 0.7, 6), 0.03, 0.01), '#ff8ac0', [0.2, 1.86, 0.1]), put(torus(0.27, 0.05), '#c8ccd4', [0, 1.34, 0], 1, flat), ...chain('#a8703c', [[0, 0.7, -0.26], [0, 0.9, -0.56], [0, 1.36, -0.66], [0, 1.72, -0.48]], 0.13, 0.22),
]
const float = (h: number, k = 1): Move => (g, t, p) => { g.position.y = h + Math.sin(t * 1.6) * 0.1 * k; g.rotation.set(Math.sin(t * 1.1) * 0.05, Math.sin(p * 9) * shake(p, 1.6) * 0.9, Math.sin(t * 1.4) * 0.06) }
const DOES: Record<string, [() => G[], Move]> = {
  carp: [carp, (g, t, p, n, q) => { float(0.35)(g, t, p, n, q); g.scale.setScalar(1 + Math.sin(p * 14) * 0.08 * shake(p)) }], horse: [horse, float(0.3)], diva: [diva, (g, t, p, n, q) => { float(0.4, 1.8)(g, t, p, n, q); const k = Math.sin(t * 2.6) * 0.05; g.scale.set(1 + k, 1 - k, 1 + k) }],
  // whichever way you come from, you get the other face
  turtle: [turtle, (g, t, p) => { g.rotation.y = p < 99 ? THREE.MathUtils.smoothstep(p, 0, 0.7) * PI + (p > 2.6 ? THREE.MathUtils.smoothstep(p, 2.6, 3.3) * PI : 0) : 0; g.position.y = Math.abs(Math.sin(t * 1.4)) * 0.03 }],
  snake: [snake, (g, t, p) => { g.rotation.y = Math.sin(t * 0.9) * 0.3; const k = shake(p, 1.8); g.scale.set(1 - k * 0.12, 1 + k * 0.3 * Math.abs(Math.sin(p * 6)), 1 - k * 0.12) }], catfish: [catfish, (g, t, p) => { g.rotation.z = Math.sin(t * 1.3) * 0.07 + Math.sin(p * 13) * 0.2 * shake(p); g.position.y = 0.12 + Math.sin(t * 1.5) * 0.06 }],
  cook: [cook, (g, t, p) => { const k = shake(p, 2.4); g.position.y = Math.abs(Math.sin(t * 3.4)) * 0.07 + Math.abs(Math.sin(p * 11)) * 0.34 * k; g.rotation.z = Math.sin(t * 3.4) * 0.05; g.scale.set(1 + Math.sin(p * 22) * 0.05 * k, 1 - Math.sin(p * 22) * 0.05 * k, 1) }], snail: [snail, (g, t, p) => { g.position.z = Math.sin(t * 0.3) * 0.5; g.scale.y = 1 + Math.sin(p * 12) * 0.12 * shake(p) }],
  squid: [squid, (g, t, p) => { g.rotation.z = Math.sin(t * 2.1) * 0.05; g.rotation.x = -0.12 * shake(p) }], star: [pink, (g, t, p) => { g.rotation.z = Math.sin(t * 0.8) * 0.08 + Math.sin(p * 5) * 0.2 * shake(p, 2) }], boss: [crab, (g, t, p) => { g.position.x = Math.sin(t * 1.2) * 0.22; g.position.y = Math.abs(Math.sin(t * 5)) * 0.04 + Math.abs(Math.sin(p * 9)) * 0.3 * shake(p) }],
  speck: [speck, (g, t, p) => { g.position.y = Math.abs(Math.sin(t * 6)) * 0.12; g.rotation.y = Math.sin(t * 2) * 0.4; g.scale.setScalar(1 - 0.3 * shake(p, 0.6)) }], squirrel: [squirrel, (g, t, p) => { g.rotation.y = p < 0.9 ? p * 14 : Math.sin(t * 1.1) * 0.2; g.position.y = Math.abs(Math.sin(p * 8)) * 0.5 * shake(p) + Math.abs(Math.sin(t * 2.4)) * 0.03 }],
}

/* ---------- where they live ---------- */
const door = (x: number, z: number, y = 0.85, c = '#8a94a4'): G[] => [put(prism(0.72, 0.72, 0.12, 22), c, [x, y, z], 1, [PI / 2, 0, 0]), put(torus(0.72, 0.09), '#5a6474', [x, y, z + 0.04]), put(torus(0.3, 0.045), '#5a6474', [x, y, z + 0.12]), ...[0, 1, 2, 3].map((i) => put(box, '#5a6474', [x, y, z + 0.12], [0.62, 0.05, 0.04], [0, 0, (i * PI) / 4])), put(box, '#6a5a44', [x, 0.05, z + 0.3], [1.5, 0.1, 0.7])]
const port = (x: number, y: number, z: number, r: number, ry = 0): G[] => [put(prism(r, r, 0.08, 18), '#9ae0f4', [x, y, z], 1, [PI / 2, ry, 0]), put(torus(r, r * 0.17), '#7a8494', [x, y, z], 1, [0, ry, 0])]
const town = (): G[] => {
  const pine: G[] = [lathe([[0, 0], [1.75, 0], [2.4, 0.9], [2.6, 2.1], [2.35, 3.4], [1.6, 4.4], [0.7, 4.75], [0, 4.8]], '#f29a2e', [10, 0, -11.5])]
  for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) { const y = 0.5 + j * 0.6; const r = [2.15, 2.5, 2.62, 2.6, 2.44, 2.1, 1.6][j]; const a = ((i + (j % 2) / 2) / 14) * PI * 2; if (Math.cos(a) > 0.72 && j < 3) continue; pine.push(put(rock, (i + j) % 3 ? '#ffb648' : '#d87a20', [10 + Math.sin(a) * r, y, -11.5 + Math.cos(a) * r], [0.2, 0.2, 0.12], [0, a, 0.78])) }
  for (let i = 0; i < 15; i++) { const a = i * 2.4; const k = i / 15; pine.push(bone(i % 2 ? '#3a9a4a' : '#56b85a', [10 + Math.sin(a) * 0.4, 4.6, -11.5 + Math.cos(a) * 0.4], [10 + Math.sin(a) * (1.7 - k * 1.3), 5.7 + k * 1.7, -11.5 + Math.cos(a) * (1.7 - k * 1.3)], 0.24, 0.02)) }
  return [
    ...pine, ...door(10, -8.98), ...port(8.4, 2.5, -9.42, 0.42, -0.65), ...port(11.5, 3.2, -9.62, 0.38, 0.6), bone('#7a8494', [12.4, 2.9, -11.2], [13.2, 3.3, -11], 0.17, 0.17), bone('#7a8494', [13.2, 3.3, -11], [13.2, 4.1, -11], 0.17, 0.17),
    // the stone face next door, which does not look pleased
    put(hull([[1.7, 0, 1.4], [1.7, 0, -1.4], [1.35, 5.4, 1.1], [1.35, 5.4, -1.2], [0.9, 5.9, 0]]), '#3f6a88', [18, 0, -11.5]), ...pair((s) => [put(block(0.5, 1.5, 0.8, 0.12), '#365e7a', [18 + s * 1.72, 3.1, -11.5]), put(torus(0.42, 0.12), '#7a8494', [18 + s * 0.66, 3.7, -10.12]), put(prism(0.42, 0.42, 0.06, 18), '#9ae0f4', [18 + s * 0.66, 3.7, -10.16], 1, [PI / 2, 0, 0])]), put(block(2.9, 0.44, 0.7, 0.1), '#365e7a', [18, 4.5, -10.1]), put(solid([[17.72, 4.3, -10], [18.28, 4.3, -10], [17.5, 1.9, -9.9], [18.5, 1.9, -9.9], [17.72, 2.0, -9.3], [18.28, 2.0, -9.3], [18, 4.2, -9.75]]), '#365e7a'), put(block(1.1, 1.6, 0.14, 0.05), '#7a5a3c', [18, 0.85, -9.96]), o('#ffd24a', [18.36, 0.85, -9.85], 0.07),
    // the rock, with somebody's antenna on it
    put(new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI / 2), '#8a5a48', [25.6, 0, -11.5], [2.9, 2.9, 2.6]), ...[[24.4, 1.9, -9.8, 0.4], [26.8, 1.3, -9.6, 0.5], [25.7, 2.5, -10.2, 0.3]].map(([x, y, z, r]) => o('#6f4638', [x, y, z], [r, r * 0.8, 0.14])), bone('#c8a84a', [25.6, 2.8, -11.5], [25.6, 3.9, -11.5], 0.06, 0.05), bone('#c8a84a', [25.0, 3.5, -11.5], [26.2, 3.5, -11.5], 0.045, 0.045), ...pair((s) => [bone('#c8a84a', [25.6 + s * 0.5, 3.5, -11.5], [25.6 + s * 0.5, 3.95, -11.5], 0.04, 0.03)]),
    // a restaurant that used to be a lobster pot
    put(new THREE.CylinderGeometry(3.1, 3.1, 8.8, 26, 1, false, 0, PI), '#a8744a', [34.4, 1.0, -10.8], 1, [0, 0, PI / 2]), put(block(9, 1.5, 6.2, 0.06), '#c08a58', [34.4, 0.75, -10.8]), ...[-4.3, -2.2, 0, 2.2, 4.3].map((x) => put(new THREE.TorusGeometry(3.16, 0.13, 8, 22, PI), '#7a4e30', [34.4 + x, 1.0, -10.8], 1, [0, PI / 2, 0])), ...[0.5, 1.05, 1.6, 2.15, 2.65].map((a) => put(box, '#7a4e30', [34.4, 1 + Math.sin(a) * 3.16, -10.8 + Math.cos(a) * 3.16], [8.8, 0.1, 0.1])), put(block(1.9, 1.9, 0.16, 0.04), '#5ab8d8', [34.4, 1.0, -7.62]), put(box, '#7a4e30', [34.4, 1, -7.52], [0.09, 1.9, 0.08]), ...pair((s) => [put(block(1.8, 1.0, 0.12, 0.03), '#9ae0f4', [34.4 + s * 2.6, 1.15, -7.66]), put(torus(0.06, 0.02), '#ffd24a', [34.4 + s * 0.2, 1, -7.48])]), ...Array.from({ length: 16 }, (_, i) => put(block(0.52, 0.5, 0.06, 0.02), ['#e0402a', '#ffd23a', '#4a8ae0', '#5ac06a'][i % 4], [30.4 + i * 0.53, 4.35 + Math.sin(i * 0.9) * 0.06, -7.4], 1, [0, 0, 0.78])),
    // the sign: a shell on two posts
    ...pair((s) => [bone('#7a4e30', [29.2 + s * 0.9, 0, -8.2], [29.2 + s * 0.9, 3.4, -8.2], 0.12, 0.1)]), ...Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.42; return bone(i % 2 ? '#ffb0a0' : '#ff8a7a', [29.2, 3.3, -8.1], [29.2 + Math.sin(a) * 1.6, 3.3 + Math.cos(a) * 1.6, -8.1], 0.14, 0.34) }), put(block(2.6, 0.6, 0.3, 0.08), '#fff4d8', [29.2, 3.3, -7.95]),
    // the rival: a bucket, with a hand on it
    lathe([[0, 0], [1.35, 0], [1.8, 2.9], [1.9, 2.95], [1.9, 3.1], [0, 3.1]], '#8a94a4', [38.6, 0, 4.4]), ...[0.7, 1.9].map((y) => put(torus(1.42 + y * 0.155, 0.05), '#6a7484', [38.6, y, 4.4], 1, flat)), put(new THREE.TorusGeometry(1.8, 0.07, 8, 26, PI), '#6a7484', [38.6, 3.0, 4.4], 1, [0.5, 0.8, 0]), put(block(0.12, 1.5, 1.0, 0.03), '#4a5464', [37.02, 0.8, 5.0], 1, [0, 0.35, -0.13]), ...[0, 1, 2, 3].map((i) => bone('#e0c04a', [37.3 + i * 0.05, 2.2, 3.4 + i * 0.32], [36.7 + i * 0.05, 2.9 + (i % 2) * 0.12, 3.3 + i * 0.36], 0.12, 0.09)), put(block(0.3, 0.7, 1.5, 0.1), '#e0c04a', [37.25, 2.0, 3.9], 1, [0, 0.3, 0]),
    // road, bus stop, the shell that knows
    bone('#8a94a4', [20.6, 0, 0.6], [20.6, 2.3, 0.6], 0.07, 0.07), put(prism(0.42, 0.42, 0.08, 20), '#e0402a', [20.6, 2.3, 0.64], 1, [PI / 2, 0, 0]), put(block(0.5, 0.24, 0.06, 0.02), '#ffffff', [20.6, 2.3, 0.71]), put(block(1.7, 0.1, 0.5, 0.03), '#5ab8a8', [22, 0.5, 0.6]), ...pair((s) => [put(box, '#4a5464', [22 + s * 0.65, 0.25, 0.6], [0.08, 0.5, 0.4])]), put(prism(0.34, 0.4, 0.5, 12), '#c8b48c', [14, 0.25, -4.6]), ...[0, 1, 2, 3].map((i) => o(i % 2 ? '#e88ab8' : '#c86aa8', [14 - 0.2 + i * 0.14, 0.7, -4.6], [0.12, 0.26 - i * 0.05, 0.24 - i * 0.045])), bone('#ffffff', [14.1, 0.6, -4.4], [14.16, 0.3, -4.2], 0.012, 0.012), put(torus(0.05, 0.014), '#ffffff', [14.17, 0.25, -4.18]),
    // the tree in the dome
    bone('#7a5438', [9.6, 0, 12], [9.7, 2.0, 11.9], 0.3, 0.18), ...[[9.7, 2.6, 11.9, 1.1], [10.3, 2.2, 12.3, 0.75], [9, 2.3, 12.1, 0.75]].map(([x, y, z, r]) => put(rock, '#5ab050', [x, y, z], [r, r * 0.75, r])), ...[[9.2, 2.1, 12.8], [10.2, 2.0, 12.9]].map(([x, y, z]) => o('#e0402a', [x, y, z], 0.1)), put(torus(4.05, 0.16), '#8a94a4', [8, 0.1, 11], 1, flat),
  ]
}
const lake = (): G[] => [
  // the gate: two pillars, three roofs, and a very high opinion of itself
  ...pair((s) => [put(prism(0.42, 0.48, 6, 14), '#c8342a', [GATE.x + s * 3.5, 3, GATE.z]), put(prism(0.75, 0.85, 0.7, 8), '#d8d0c0', [GATE.x + s * 3.5, 0.35, GATE.z]), ...Array.from({ length: 9 }, (_, i) => { const a = i * 0.8; return o('#ffc83a', [GATE.x + s * 3.5 + Math.cos(a) * 0.46, 0.9 + i * 0.48, GATE.z + Math.sin(a) * 0.46], [0.2, 0.17, 0.2]) }), put(solid([[GATE.x + s * 4.6, 6.5, GATE.z + 0.9], [GATE.x + s * 4.6, 6.5, GATE.z - 0.9], [GATE.x + s * 5.4, 7.1, GATE.z], [GATE.x + s * 2.4, 6.5, GATE.z + 0.9], [GATE.x + s * 2.4, 6.5, GATE.z - 0.9], [GATE.x + s * 2.4, 7.15, GATE.z]]), '#2f8a78')]),
  put(block(8.4, 0.62, 0.7, 0.08), '#c8342a', [GATE.x, 5.95, GATE.z]), put(block(6.6, 0.4, 0.5, 0.06), '#ffc83a', [GATE.x, 6.42, GATE.z]), put(solid([[GATE.x - 3.2, 7.1, GATE.z + 1.1], [GATE.x + 3.2, 7.1, GATE.z + 1.1], [GATE.x - 3.2, 7.1, GATE.z - 1.1], [GATE.x + 3.2, 7.1, GATE.z - 1.1], [GATE.x - 2.4, 8, GATE.z], [GATE.x + 2.4, 8, GATE.z]]), '#2f8a78'), put(block(2.4, 1.0, 0.2, 0.05), '#22406a', [GATE.x, 6.4, GATE.z + 0.4]), ...pair((s) => [put(torus(0.32, 0.1), '#ffc83a', [GATE.x + s * 2.6, 8.05, GATE.z], 1, [0, 0, 0])]), o('#ffe89a', [GATE.x, 8.4, GATE.z], 0.36),
  // a stage inside a shell
  ...Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * 0.27; return bone(i % 2 ? '#ffd8e4' : '#ffb8cc', [-28.4, 0.5, -3.6], [-28.4 + Math.sin(a) * 2.5, 0.5 + Math.cos(a) * 2.9, -4.4], 0.12, 0.36) }), put(prism(2.1, 2.25, 0.35, 26), '#f0d8c0', [-28.4, 0.18, -3]), ...Array.from({ length: 12 }, (_, i) => o('#fff4d0', [-28.4 + Math.sin((i - 5.5) * 0.27) * 2.1, 0.38, -3 + Math.cos((i - 5.5) * 0.27) * 2.1], 0.09)), ...[[-25.6, 1.4], [-26.6, 2.6], [-29.8, 2.2], [-30.6, 1.2]].flatMap(([x, z], i) => [o(['#ff9a7a', '#ffd27a', '#a8e0c8', '#c8a8f0'][i], [x, 0.18, z], [0.3, 0.1, 0.26]), o(['#ff9a7a', '#ffd27a', '#a8e0c8', '#c8a8f0'][i], [x, 0.36, z - 0.14], [0.3, 0.26, 0.09], [-0.5, 0, 0]), ...dot(0.1, 0, 0, 0.05).map((g) => g.translate(x, 0.24, z + 0.2))]),
  // the den of somebody who wants to be a dragon: a cave with a throne and a poster
  put(rock, '#4a5a5e', [-39.6, 1.6, -16.4], [3.4, 3.6, 2.6]), put(rock, '#42525a', [-36.2, 0.9, -17.4], [2, 2, 1.6]), put(prism(1.3, 1.3, 0.3, 11), '#141c20', [-38.8, 1.2, -14.3], 1, [PI / 2, 0, -0.3]), ...pair((s) => [fin([[-38.8 + s * 0.5, 2.3, -14.1], [-38.8 + s * 0.8, 2.2, -14.1], [-38.8 + s * 0.62, 1.7, -14.0], [-38.8 + s * 0.65, 2.2, -14.3]], '#e8e0d0')]),
  // the smoker
  put(new THREE.CylinderGeometry(0.8, 2.3, 3.2, 9), '#4a4048', [1, 1.6, -16.4]), ...[0, 1, 2, 3, 4].map((i) => put(rock, '#5a4c50', [1 + Math.cos(i * 1.3) * 1.8, 0.5, -16.4 + Math.sin(i * 1.3) * 1.8], [0.8, 0.8, 0.7])),
  // lotus leaves on tall stems: a lake remembers
  ...Array.from({ length: 16 }, (_, i) => { const [x, z, h] = [-7 - rnd(i) * 30, 14 + rnd(i + 0.5) * 5, 2.5 + rnd(i + 0.2) * 2.6]; return [bone('#4a9a5a', [x, 0, z], [x + 0.3, h, z], 0.05, 0.04), put(prism(0.95, 0.2, 0.22, 12), i % 3 ? '#4aa862' : '#62bc70', [x + 0.3, h + 0.1, z], 1, [rnd(i + 0.9) * 0.4 - 0.2, 0, 0.12]), ...(i % 4 === 0 ? [0, 1, 2, 3, 4].map((k) => bone('#ffa8c8', [x + 0.9, h - 0.5, z], [x + 0.9 + Math.cos(k * 1.26) * 0.42, h + 0.1, z + Math.sin(k * 1.26) * 0.42], 0.05, 0.13)) : [])] }).flat(),
]
/** coral, stones, tall weed, all round the edge and wherever it is in nobody's way */
const garden = (): G[] => {
  const out: G[] = []
  CORAL.forEach(({ x, z }, i) => {
    const c = ['#ff7a8a', '#ffb04a', '#b07af0', '#4ad0c0'][i % 4]
    out.push(put(rock, '#7a8a94', [x, 0.2, z], [0.95, 0.5, 0.85]))
    if (i % 3 === 0) for (let k = 0; k < 9; k++) { const a = k * 2.4; const r = 0.12 + rnd(i + k) * 0.5; out.push(bone(c, [x + Math.cos(a) * r, 0.3, z + Math.sin(a) * r], [x + Math.cos(a) * r * 2, 1 + rnd(k + i * 3) * 1.1, z + Math.sin(a) * r * 2], 0.13, 0.16)) }
    else if (i % 3 === 1) out.push(o(c, [x, 0.75, z], [0.75, 0.62, 0.7]), ...Array.from({ length: 12 }, (_, k) => put(torus(0.12, 0.035), '#ffffff', [x + Math.sin(k * 2.4) * 0.6, 0.6 + (k % 4) * 0.18, z + Math.cos(k * 2.4) * 0.58], 1, [0, k * 2.4, 0])))
    else for (let k = 0; k < 5; k++) out.push(put(prism(0.9 - k * 0.13, 0.5 - k * 0.07, 0.12, 12), c, [x + (rnd(k + i) - 0.5) * 0.3, 0.5 + k * 0.34, z]))
  })
  for (let i = 0; i < 90; i++) { const [x, z] = [-44 + i, (i % 2 ? -19 : -21.5) - rnd(i) * 3]; const s = 1 + rnd(i + 0.3) * 2.4; out.push(put(rock, ['#4a7a94', '#3f6c88', '#5a8aa0'][i % 3], [x, s * 0.25, z], [s, s * (0.7 + rnd(i + 0.6)), s])) }
  // both ends of the sea
  for (let i = 0; i < 44; i++) { const x = (i % 2 ? 1 : -1) * (43.4 + rnd(i) * 3); const s = 1.2 + rnd(i + 0.3) * 1.8; out.push(put(rock, ['#4a7a94', '#3f6c88', '#5a8aa0'][i % 3], [x, s * 0.25, -20 + i], [s, s * (0.7 + rnd(i + 0.6) * 0.6), s])) }
  return out
}
const weeds = () => { const g = new THREE.PlaneGeometry(0.34, 1, 1, 7); g.translate(0, 0.5, 0); return g }
const floor = () => painted(1680, 860, (x) => {
  const at = (u: number, v: number): [number, number] => [((u + 42) / 84) * 1680, ((v + 21.5) / 43) * 860]
  const g = x.createLinearGradient(0, 0, 1680, 0); g.addColorStop(0, '#7aa89a'); g.addColorStop(0.44, '#a8c0a0'); g.addColorStop(0.56, '#d8c890'); g.addColorStop(1, '#dcc890'); x.fillStyle = g; x.fillRect(0, 0, 1680, 860)
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,240' : '40,70,80'},${0.04 + rnd(i + 0.3) * 0.07})`; const s = 1 + rnd(i + 0.7) * 3; x.fillRect(rnd(i + 0.1) * 1680, rnd(i + 0.6) * 860, s, s) }
  x.strokeStyle = 'rgba(90,110,110,.13)'; x.lineWidth = 2; for (let j = 0; j < 60; j++) { x.beginPath(); const v = j * 15; for (let u = 0; u <= 1680; u += 24) x.lineTo(u, v + Math.sin(u * 0.013 + j) * 7); x.stroke() }
  // the road through the town, and the meadow behind it
  x.strokeStyle = '#8a94a0'; x.lineWidth = 62; x.lineCap = 'round'; x.beginPath(); x.moveTo(...at(4, -1.4)); x.lineTo(...at(46, -1.4)); x.stroke(); x.strokeStyle = '#f4e8a0'; x.lineWidth = 4; x.setLineDash([26, 20]); x.beginPath(); x.moveTo(...at(4, -1.4)); x.lineTo(...at(46, -1.4)); x.stroke(); x.setLineDash([])
  const [mx, mz] = at(MEADOW.x, MEADOW.z); const m = x.createRadialGradient(mx, mz, 60, mx, mz, 200); m.addColorStop(0, '#8ad06a'); m.addColorStop(0.8, '#8ad06a'); m.addColorStop(1, 'rgba(138,208,106,0)'); x.fillStyle = m; x.beginPath(); x.arc(mx, mz, 200, 0, 7); x.fill()
  // the bed of the lake: a ring of pale stones and a whirl
  const [lx, lz] = at(-20, 0); x.strokeStyle = 'rgba(230,250,240,.34)'; x.lineWidth = 7; for (let r = 40; r < 190; r += 36) { x.beginPath(); x.ellipse(lx, lz, r * 1.5, r, 0, r * 0.03, 5 + r * 0.03); x.stroke() }
})
const water = () => painted(64, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#c8fff4'); g.addColorStop(0.16, '#5ad8e0'); g.addColorStop(0.42, '#2a9ac0'); g.addColorStop(0.56, '#2486ae'); g.addColorStop(1, '#1f6e96'); x.fillStyle = g; x.fillRect(0, 0, 64, 512) })
/** light through the top of the water, falling on the sand */
const net = () => painted(512, 512, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 46; i++) { const [u, v, r] = [rnd(i) * 512, rnd(i + 0.4) * 512, 34 + rnd(i + 0.8) * 34]; x.lineWidth = 2 + rnd(i + 0.2) * 3; for (const [a, b] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { x.beginPath(); for (let k = 0; k <= 12; k++) { const t = (k / 12) * PI * 2; const q = r * (0.8 + 0.25 * Math.sin(t * 3 + i)); x.lineTo(u + a + Math.cos(t) * q, v + b + Math.sin(t) * q) } x.stroke() } } })

const BUBBLES = 60
const FISH = 44
const WEED = 130
export default function DeepSea({ game }: { game: Game }) {
  const m = useMemo(() => { const n = net(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(9, 5); return { floor: floor(), water: water(), net: n, fish: mergeGeometries([new THREE.SphereGeometry(0.2, 9, 7).scale(0.42, 0.8, 1.35), new THREE.ConeGeometry(0.17, 0.24, 4).rotateX(PI / 2).scale(0.3, 1, 1).translate(0, 0, -0.34)]), bell: new THREE.SphereGeometry(0.42, 14, 8, 0, PI * 2, 0, PI / 1.8), legs: new THREE.ConeGeometry(0.26, 0.8, 6, 1, true).rotateX(PI).translate(0, -0.36, 0), weed: weeds(), o: new THREE.Object3D(), c: new THREE.Color() } }, [])
  const [bubbles, fish, bells, legs] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const sway = useMemo(() => ({ value: 0 }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const { o: q, c } = m
    sway.value = t
    m.net.offset.set(t * 0.012, Math.sin(t * 0.2) * 0.06)
    if (bubbles.current) {
      for (let i = 0; i < BUBBLES; i++) {
        // a third of them come out of the smoker, the rest from anywhere
        const u = (t * (0.07 + rnd(i) * 0.06) + rnd(i + 0.5)) % 1
        const [x, z] = i % 3 ? [-41 + rnd(i + 0.1) * 82, -17 + rnd(i + 0.2) * 34] : [1 + (rnd(i + 0.1) - 0.5) * 0.8, -16.4 + (rnd(i + 0.2) - 0.5) * 0.8]
        q.position.set(x + Math.sin(t * 1.6 + i) * 0.25, (i % 3 ? 0 : 3.2) + u * 10, z)
        q.rotation.set(0, 0, 0)
        q.scale.setScalar((0.05 + rnd(i + 0.7) * 0.13) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 8))
        q.updateMatrix()
        bubbles.current.setMatrixAt(i, q.matrix)
      }
      bubbles.current.instanceMatrix.needsUpdate = true
    }
    if (fish.current) {
      for (let i = 0; i < FISH; i++) {
        const school = i % 4
        const a = t * (0.1 + school * 0.03) * (school % 2 ? 1 : -1) + school * 1.7 + (i >> 2) * 0.05
        const [rx, rz] = [30 - school * 4 + (rnd(i) - 0.5) * 3, 13 - school + (rnd(i + 0.3) - 0.5) * 3]
        q.position.set(Math.cos(a) * rx, 4.2 + school * 0.8 + Math.sin(t * 0.8 + i) * 0.4 + rnd(i + 0.8), Math.sin(a) * rz)
        q.rotation.set(0, Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz) + (school % 2 ? 0 : PI) + Math.sin(t * 9 + i) * 0.16, 0)
        q.scale.setScalar(0.8 + rnd(i + 0.6) * 0.8)
        q.updateMatrix()
        fish.current.setMatrixAt(i, q.matrix)
      }
      fish.current.instanceMatrix.needsUpdate = true
    }
    if (bells.current && legs.current) {
      game.sea.jellies.forEach((j, i) => {
        const beat = Math.sin(t * 3 + i * 1.9) * 0.12
        const k = j.gone > 0.5 ? 0.0001 : 1 - j.gone * 2
        q.position.set(j.x, j.y, j.z)
        q.rotation.set(Math.sin(t + i) * 0.16, i, Math.cos(t * 0.8 + i) * 0.16)
        q.scale.set((1 + beat) * k, (1 - beat) * k, (1 + beat) * k)
        q.updateMatrix()
        bells.current!.setMatrixAt(i, q.matrix)
        legs.current!.setMatrixAt(i, q.matrix)
        // one that crackles is yellow, and flickers
        if (j.hot) c.setRGB(2.6, 2.2, 0.5).multiplyScalar(0.8 + Math.abs(Math.sin(t * 21 + i)) * 0.8)
        else c.setRGB(1.5, 0.5, 1.1)
        bells.current!.setColorAt(i, c)
        legs.current!.setColorAt(i, c)
      })
      for (const x of [bells.current, legs.current]) { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true }
    }
  })
  return (
    <>
      <color attach="background" args={['#2a96bc']} />
      <fog attach="fog" args={['#2f9cc0', 22, 74]} />
      <mesh><sphereGeometry args={[76, 28, 16]} /><meshBasicMaterial map={m.water} side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} /></mesh>
      <mesh rotation={flat} receiveShadow><planeGeometry args={[84, 43]} /><meshStandardMaterial map={m.floor} roughness={1} /></mesh>
      <mesh rotation={flat} position={[0, -0.06, 0]}><planeGeometry args={[200, 160]} /><meshStandardMaterial color="#8ab0a4" roughness={1} /></mesh>
      <mesh rotation={flat} position={[0, 0.03, 0]}><planeGeometry args={[84, 43]} /><meshBasicMaterial map={m.net} color={[0.2, 0.27, 0.25]} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
      <Solid rough={0.7} build={town} /><Solid rough={0.7} build={lake} /><Solid rough={0.85} build={garden} />
      <Weeds geometry={m.weed} clock={sway} />
      {/* a dome of air, with a view */}
      <mesh position={[8, 0, 11]}><sphereGeometry args={[4, 30, 14, 0, PI * 2, 0, PI / 2]} /><meshStandardMaterial color="#d8f8ff" transparent opacity={0.17} roughness={0.08} metalness={0.1} depthWrite={false} envMapIntensity={2} /></mesh>
      <mesh position={[7.4, 1.62, 10.4]}><sphereGeometry args={[0.44, 20, 14]} /><meshStandardMaterial color="#d8f8ff" transparent opacity={0.25} roughness={0.05} depthWrite={false} envMapIntensity={2.4} /></mesh>
      {/* flowers instead of clouds, over the town only */}
      {[[8, 11.5, -36, 3], [22, 14, -40, 3.6], [36, 11, -36, 2.6], [30, 17, -44, 3], [48, 15, -30, 3.2]].map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]} rotation={[0, 0, i]} scale={s}><shapeGeometry args={[flower(i)]} /><meshBasicMaterial color={['#8af0d0', '#6ad8e8', '#a8f0b8'][i % 3]} transparent opacity={0.42} fog={false} depthWrite={false} /></mesh>)}
      {/* light coming down */}
      {[-30, -17, -3, 13, 29].map((x, i) => <Spin key={x} f={(g, t) => { g.position.set(x + Math.sin(t * 0.2 + i) * 1.5, 8, -9 + (i % 2) * 9); g.rotation.z = 0.24 + Math.sin(t * 0.17 + i) * 0.04 }}><mesh><cylinderGeometry args={[0.9, 3, 18, 12, 1, true]} /><meshBasicMaterial color="#d8fff0" transparent opacity={0.055} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} /></mesh></Spin>)}
      <instancedMesh ref={bubbles} args={[undefined, undefined, BUBBLES]} frustumCulled={false}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#e8ffff" transparent opacity={0.42} roughness={0.08} envMapIntensity={2} depthWrite={false} /></instancedMesh>
      <instancedMesh ref={fish} args={[m.fish, undefined, FISH]} frustumCulled={false}><meshStandardMaterial color="#ffc85a" roughness={0.5} /></instancedMesh>
      <instancedMesh ref={bells} args={[m.bell, undefined, JELLIES]} frustumCulled={false}><meshBasicMaterial transparent opacity={0.75} side={THREE.DoubleSide} toneMapped={false} /></instancedMesh>
      <instancedMesh ref={legs} args={[m.legs, undefined, JELLIES]} frustumCulled={false}><meshBasicMaterial transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></instancedMesh>
      {SCALES.map((s, i) => <Scale key={s.id} game={game} i={i} />)}
      <Gate game={game} />
      <Dragon game={game} />
      {FISHES.map((f) => <One key={f.id} who={f} game={game} move={DOES[f.id][1]}><Soft build={DOES[f.id][0]} /></One>)}
      <Chatter game={game} cast={FISHES} />
    </>
  )
}
const flower = (k: number) => { const s = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * PI * 2; const r = 0.62 + 0.38 * Math.abs(Math.cos(a * (2.5 + (k % 2) * 0.5))); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } return s }
/** ribbons that lean with the current; all in one draw */
function Weeds({ geometry, clock }: { geometry: THREE.BufferGeometry; clock: { value: number } }) {
  const set = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return
    const [q, c] = [new THREE.Object3D(), new THREE.Color()]
    for (let i = 0; i < WEED; i++) {
      // a forest on the left, a fringe along the back
      const wood = i < 62
      const [x, z] = wood ? [-38 + rnd(i) * 5, 5.5 + rnd(i + 0.4) * 7] : [-41 + rnd(i) * 82, i % 2 ? -18.2 - rnd(i + 0.4) * 1.5 : 18 + rnd(i + 0.4) * 1.6]
      q.position.set(x, 0, z)
      q.rotation.set(0, rnd(i + 0.8) * PI, 0)
      q.scale.set(1, wood ? 3 + rnd(i + 0.6) * 3 : 1.2 + rnd(i + 0.6) * 2, 1)
      q.updateMatrix()
      mesh.setMatrixAt(i, q.matrix)
      mesh.setColorAt(i, c.set(['#3a9a5a', '#5ab84a', '#2f8a6a', '#8ac04a'][i % 4]))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return (
    <instancedMesh ref={set} args={[geometry, undefined, WEED]} frustumCulled={false}>
      <meshStandardMaterial side={THREE.DoubleSide} roughness={0.8} onBeforeCompile={(s) => {
        s.uniforms.uT = clock
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat w = instanceMatrix[3][0] * 0.7 + instanceMatrix[3][2];\ntransformed.x += (sin(uT * 1.4 + w + position.y * 3.0) * 0.55) * position.y;\ntransformed.z += (cos(uT * 1.1 + w) * 0.4) * position.y;')
      }} />
    </instancedMesh>
  )
}
function Scale({ game, i }: { game: Game; i: number }) {
  const s = SCALES[i]
  const c = useMemo(() => new THREE.Color(s.color).multiplyScalar(2.2).toArray() as V3, [s])
  return (
    <Spin f={(g, t) => {
      g.visible = !game.sea.have.has(s.id)
      g.position.set(s.x, s.y + Math.sin(t * 1.8 + i) * 0.14, s.z)
      g.rotation.y = t * 1.3
    }}>
      <Lit color={c} build={() => [put(hull([[0.02, 0.5, 0], [0.34, 0.24, 0], [0.36, -0.1, 0], [0.02, -0.5, 0], [0.16, 0.06, 0.1], [0.16, 0.06, -0.1]]), '#fff')]} />
      <mesh><sphereGeometry args={[0.75, 16, 10]} /><meshBasicMaterial color={c} transparent opacity={0.13} depthWrite={false} toneMapped={false} /></mesh>
    </Spin>
  )
}
/** the water in the gate: asleep, then awake when you have all five */
function Gate({ game }: { game: Game }) {
  const mesh = useRef<THREE.Mesh>(null)
  const lamps = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const n = game.sea.have.size
    if (mesh.current) {
      const mat = mesh.current.material as THREE.MeshBasicMaterial
      const k = n === SCALES.length ? 1 : 0.16
      mat.opacity += (0.12 + k * 0.42 + Math.sin(clock.elapsedTime * 3) * 0.05 * k - mat.opacity) * 0.08
      mat.color.setRGB(0.5 + k * 1.5, 1.1 + k * 0.5, 1.4 - k * 0.7)
    }
    SCALES.forEach((s, i) => { const l = lamps.current[i]; if (l) (l.material as THREE.MeshBasicMaterial).color.set(s.color).multiplyScalar(game.sea.have.has(s.id) || game.sea.jumped < 14 ? 2.4 : 0.22) })
  })
  return (
    <group position={[GATE.x, 0, GATE.z]}>
      <mesh ref={mesh} position={[0, 3, 0]}><planeGeometry args={[6.2, 5.6]} /><meshBasicMaterial transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
      {SCALES.map((s, i) => <mesh key={s.id} ref={(e) => { lamps.current[i] = e }} position={[(i - 2) * 1.25, 5.92, 0.42]}><octahedronGeometry args={[0.24]} /><meshBasicMaterial toneMapped={false} /></mesh>)}
    </group>
  )
}
const BEADS = 26
/** it comes when the gate is jumped, goes twice round, and has a look at you */
function Dragon({ game }: { game: Game }) {
  const all = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const body = useRef<THREE.InstancedMesh>(null)
  const st = useMemo(() => ({ o: new THREE.Object3D(), a: new THREE.Vector3(), b: new THREE.Vector3(), g: new THREE.IcosahedronGeometry(1, 1) }), [])
  useFrame(() => {
    const u = game.sea.jumped
    if (!all.current || !head.current || !body.current) return
    all.current.visible = u < 14
    if (u >= 14) return
    const at = (s: number, v: THREE.Vector3) => { const k = Math.max(0, s); const r = 3 + Math.min(6.5, k * 1.6); const a = k * 1.15 - PI / 2; return v.set(GATE.x + Math.cos(a) * r * 1.5, 2.6 + k * 0.42 + Math.sin(k * 2.1) * 0.8 + (u > 11 ? (u - 11) ** 2 * 1.4 : 0), GATE.z + 6 + Math.sin(a) * r) }
    for (let i = 0; i < BEADS; i++) {
      at(u - i * 0.085, st.a)
      const s = i === 0 ? 0.5 : 0.62 * (1 - i / BEADS) + 0.1
      st.o.position.copy(st.a)
      st.o.scale.setScalar(u - i * 0.085 < 0 ? 0.0001 : s)
      st.o.rotation.set(0, i * 0.4, 0)
      st.o.updateMatrix()
      body.current.setMatrixAt(i, st.o.matrix)
    }
    body.current.instanceMatrix.needsUpdate = true
    head.current.position.copy(at(u, st.a))
    head.current.lookAt(at(u + 0.1, st.b))
  })
  return (
    <group ref={all} visible={false}>
      <instancedMesh ref={body} args={[st.g, undefined, BEADS]} frustumCulled={false} castShadow><meshStandardMaterial color="#ffc22e" roughness={0.35} metalness={0.35} emissive="#c86a00" emissiveIntensity={0.5} flatShading /></instancedMesh>
      <group ref={head}><Solid rough={0.4} build={() => [
        put(hull([[0.5, 0.3, -0.3], [0.5, -0.3, -0.3], [0.34, 0.16, 1.1], [0.36, -0.14, 1.1], [0.42, 0.44, 0.2]]), '#ffc22e'), put(hull([[0.36, -0.34, 0.0], [0.24, -0.34, 1.0], [0.26, -0.46, 0.9], [0.34, -0.5, 0.1]]), '#ffe89a'), ...pair((s): G[] => [o('#ffffff', [s * 0.36, 0.4, 0.42], 0.15), o(INK, [s * 0.4, 0.42, 0.52], 0.08), bone('#fff0c0', [s * 0.24, 0.46, -0.1], [s * 0.5, 1.2, -0.8], 0.1, 0.03), bone('#fff0c0', [s * 0.38, 0.84, -0.46], [s * 0.72, 1.06, -0.36], 0.06, 0.02), bone('#e8402a', [s * 0.26, 0, 1.1], [s * 0.9, 0.2, 0.7], 0.05, 0.03), bone('#e8402a', [s * 0.9, 0.2, 0.7], [s * 1.2, -0.1, -0.1], 0.03, 0.01), ...[0, 1, 2].map((i) => bone('#e8402a', [s * 0.42, 0.1 - i * 0.16, -0.2], [s * 0.86, 0.2 - i * 0.24, -0.86], 0.14, 0.02))]),
      ]} /></group>
    </group>
  )
}
