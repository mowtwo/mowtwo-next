import { outOf } from './Small'
import { Wrecker } from './Wrecker'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Lit, Solid, Spin, type V3 } from './areas/shared'
import { type Game, LEFT } from './game'
import { RIDE, type Vehicle, VEHICLES } from './gear'
import { MOTOR } from './motor'
import { SHELL, TRICK, WORDS } from './trick'
import { block, bone, type G, hull, pair, prism, put, solid, torus, rock } from './shape'

/** The cars, the bike, the tank; the claw, the flames and the bed. All looking along +Z, open at the top. */
const PI = Math.PI
const wheels = (z: number, r: number, x: number, hub: string): G[] => pair((s) => [z, -z].flatMap((q) => [put(prism(r, r, 0.26, 14), '#1c1e26', [s * x, r, q], 1, [0, 0, PI / 2]), put(prism(r * 0.62, r * 0.62, 0.29, 6), hub, [s * x, r, q], 1, [0, 0, PI / 2])]))
const tub = (c: string, dark: string, nose: number, tail: number, top: number): G[] => [
  put(hull([[0.86, 0.26, 1.72], [0.9, 0.26, -1.76], [0.94, 0.56, 1.3], [0.94, 0.6, -1.5], [0.72, 0.5, 1.98], [0.8, 0.5, -1.94], [0.84, nose, 0.85], [0.7, nose - 0.12, 1.75], [0.86, tail, -1.1], [0.78, tail, -1.8]]), c),
  put(solid([[-0.74, top - 0.36, 0.88], [0.74, top - 0.36, 0.88], [-0.62, top, 0.32], [0.62, top, 0.32], [-0.74, top - 0.4, 0.76], [0.74, top - 0.4, 0.76]]), '#5a7a90'), ...pair((s) => [bone(dark, [s * 0.74, top - 0.36, 0.86], [s * 0.62, top + 0.01, 0.3], 0.035, 0.03), put(block(0.12, 0.09, 0.16, 0.02), c, [s * 0.98, top - 0.3, 0.62])]),
  put(block(1.1, 0.2, 0.7, 0.05), dark, [0, tail + 0.02, -0.45]), put(block(1.05, 0.44, 0.16, 0.05), dark, [0, tail + 0.2, -0.86], 1, [-0.15, 0, 0]), put(block(1.84, 0.1, 2.3, 0.02), dark, [0, 0.27, 0]),
]
const MODEL: Record<Vehicle, { body: () => G[]; lit: () => G[]; color: V3 }> = {
  // yellow, low in front, with a nose full of holes for the wind
  forme: { color: [2.6, 2.5, 2.2], lit: () => pair((s) => [put(block(0.34, 0.035, 0.04, 0.01), '#fff', [s * 0.6, 0.77, 1.72], 1, [0, s * 0.3, 0]), put(block(0.16, 0.03, 0.04, 0.01), '#fff', [s * 0.68, 0.66, 1.84])]), body: () => [
    ...tub('#f4c81a', '#17181f', 0.9, 0.98, 1.42), ...wheels(1.22, 0.38, 0.84, '#c8a03a'), ...pair((s) => [put(solid([[s * 0.4, 0.62, 1.93], [s * 0.76, 0.6, 1.8], [s * 0.7, 0.36, 1.86], [s * 0.46, 0.36, 1.98], [s * 0.6, 0.5, 1.7]]), '#17181f'), put(solid([[s * 0.2, 0.93, 1.1], [s * 0.4, 0.9, 1.2], [s * 0.42, 0.93, 0.7], [s * 0.3, 0.96, 0.7]]), '#17181f'), put(block(0.1, 0.24, 0.5, 0.02), '#17181f', [s * 0.8, 1.06, -1.5], 1, [0.3, 0, 0])]), put(block(1.5, 0.05, 0.3, 0.02), '#17181f', [0, 1.2, -1.72]), put(block(1.5, 0.04, 0.04, 0.01), '#e0303a', [0, 0.86, -1.88]),
    // a flower on the bonnet
    ...[0, 1, 2, 3, 4].map((i) => put(solid([[0, 0, 0], [0.05, 0.02, 0.05], [-0.05, 0.02, 0.05], [0, 0.03, 0.15]]), '#2f9a5a', [0, 0.84, 1.45], 1, [0.1, (i - 2) * 0.55, 0])),
  ] },
  // a proper saloon: tall bars in front, a star, and a back end that hangs low
  sedan: { color: [2.5, 2.4, 2], lit: () => pair((s) => [put(block(0.36, 0.09, 0.05, 0.02), '#fff', [s * 0.62, 0.7, 1.78], 1, [0, s * 0.35, 0])]), body: () => [
    ...tub('#5a88c0', '#1f2838', 0.84, 0.92, 1.32), ...wheels(1.2, 0.34, 0.84, '#e8ecf2'), put(hull([[0.42, 0.72, 1.86], [0.36, 0.34, 1.96], [0.42, 0.72, 1.78], [0.36, 0.34, 1.85]]), '#1f2838'), ...[-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3].map((x) => put(block(0.03, 0.34, 0.04, 0.01), '#e8ecf2', [x, 0.53, 1.95], 1, [-0.2, 0, 0])), put(prism(0.07, 0.07, 0.03, 5), '#ffe066', [0, 0.77, 1.82], 1, [PI / 2, 0, 0]), ...pair((s) => [put(block(0.44, 0.1, 0.05, 0.02), '#e0303a', [s * 0.5, 0.8, -1.88]), put(block(0.03, 0.03, 2.6, 0.01), '#e8ecf2', [s * 0.945, 0.62, -0.1])]),
    bone('#c8ccd6', [-0.72, 1.06, -1.5], [0.72, 1.06, -1.5], 0.03, 0.03), ...pair((s) => [put(prism(0.24, 0.24, 0.09, 12), '#2a2d38', [s * 0.6, 1.06, -1.5], 1, [0, 0, PI / 2])]),
  ] },
  // round at every end, with a duck on the bonnet and its own lead
  ev: { color: [1.4, 2.6, 2.4], lit: () => [put(block(1.3, 0.035, 0.05, 0.01), '#fff', [0, 0.72, 1.86]), ...pair((s) => [put(prism(0.09, 0.09, 0.05, 10), '#fff', [s * 0.66, 0.64, 1.82], 1, [PI / 2, 0, 0])])], body: () => [
    ...tub('#4ad0b8', '#22424a', 0.88, 0.96, 1.4), ...wheels(1.2, 0.35, 0.84, '#f4f8f8'), put(block(0.5, 0.14, 0.05, 0.02), '#f4f8f8', [0, 0.46, 1.96]), put(hull([[0.09, 0.98, 1.28], [0.08, 0.98, 1.02], [0.1, 0.88, 1.32], [0.1, 0.88, 1], [0.02, 1.04, 0.96]]), '#ffd83a'), put(prism(0.075, 0.085, 0.13, 8), '#ffd83a', [0, 1.07, 1.24]), put(hull([[0.05, 1.05, 1.31], [0.04, 1.04, 1.4], [0.05, 1.02, 1.31]]), '#ff8a2a'), ...pair((s) => [put(block(0.02, 0.025, 0.02, 0.004), '#17181f', [s * 0.045, 1.1, 1.31]), put(block(0.4, 0.05, 0.05, 0.02), '#e0303a', [s * 0.55, 0.84, -1.87])]),
    ...Array.from({ length: 9 }, (_, i) => { const p = (k: number): V3 => [0.95 + Math.sin(k * 0.8) * 0.1, 0.62 - k * 0.055, -1.2 - k * 0.11]; return bone('#ff8a2a', p(i), p(i + 1), 0.024, 0.024) }), put(block(0.12, 0.09, 0.16, 0.02), '#f4f8f8', [1.02, 0.12, -2.24]),
  ] },
  bike: { color: [2.6, 2.5, 2.2], lit: () => [put(prism(0.1, 0.1, 0.05, 10), '#fff', [0, 0.86, 0.72], 1, [PI / 2, 0, 0])], body: () => [
    ...[0.78, -0.72].flatMap((z) => [put(torus(0.27, 0.085), '#1c1e26', [0, 0.35, z], 1, [0, PI / 2, 0]), put(prism(0.2, 0.2, 0.05, 6), '#c8ccd6', [0, 0.35, z], 1, [0, 0, PI / 2])]), ...pair((s) => [bone('#c8ccd6', [s * 0.1, 0.35, 0.78], [s * 0.09, 0.96, 0.52], 0.03, 0.03), bone('#17181f', [0, 1, 0.48], [s * 0.36, 1.04, 0.36], 0.024, 0.03), put(block(0.2, 0.3, 0.44, 0.04), '#f6f8fa', [s * 0.3, 0.62, -0.68]), put(block(0.21, 0.07, 0.45, 0.02), '#3fae3a', [s * 0.3, 0.64, -0.68]), bone('#c8ccd6', [s * 0.17, 0.32, 0.1], [s * 0.22, 0.34, -0.95], 0.05, 0.06), bone('#17181f', [s * 0.1, 0.34, 0.1], [s * 0.34, 0.34, 0.12], 0.025, 0.025)]),
    put(hull([[0.16, 0.86, 0.3], [0.12, 0.78, -0.1], [0.19, 0.62, 0.34], [0.14, 0.6, -0.1], [0.08, 0.9, 0.12]]), '#3fae3a'), put(hull([[0.14, 0.58, 0.3], [0.14, 0.58, -0.3], [0.12, 0.28, 0.26], [0.12, 0.28, -0.22]]), '#3a3e48'), put(hull([[0.15, 0.68, -0.05], [0.14, 0.68, -0.62], [0.12, 0.6, -0.05], [0.12, 0.6, -0.6]]), '#17181f'), put(hull([[0.24, 0.98, 0.52], [0.2, 0.74, 0.7], [0.12, 0.72, 0.8], [0.16, 1, 0.58]]), '#f6f8fa'), put(hull([[0.2, 1, 0.54], [0.15, 1.28, 0.4], [0.2, 1, 0.5], [0.15, 1.28, 0.37]]), '#8ab4c8'), bone('#c8ccd6', [0, 0.7, -0.92], [0, 1.2, -0.96], 0.016, 0.016), put(block(0.24, 0.12, 0.1, 0.02), '#f6f8fa', [0, 0.9, -0.8]),
  ] },
  tank: { color: [2.4, 2.2, 1.4], lit: () => pair((s) => [put(prism(0.05, 0.05, 0.04, 8), '#fff', [s * 0.3, 0.4, 0.8], 1, [PI / 2, 0, 0])]), body: () => [
    put(hull([[0.42, 0.5, 0.62], [0.42, 0.5, -0.66], [0.46, 0.24, 0.82], [0.46, 0.24, -0.78], [0.4, 0.16, 0.64]]), '#6f7f4a'), ...pair((s) => [put(block(0.22, 0.34, 1.62, 0.1), '#33352c', [s * 0.52, 0.2, 0]), ...[-0.55, -0.19, 0.19, 0.55].map((z) => put(prism(0.12, 0.12, 0.24, 10), '#8a9a5e', [s * 0.52, 0.17, z], 1, [0, 0, PI / 2])), ...Array.from({ length: 8 }, (_, i) => put(block(0.23, 0.03, 0.05, 0.005), '#4a4d40', [s * 0.52, 0.375, -0.66 + i * 0.19]))]),
    put(prism(0.36, 0.44, 0.22, 8), '#7d8e54', [0, 0.6, -0.08]), bone('#59663c', [0, 0.62, 0.24], [0, 0.72, 1.12], 0.055, 0.045), put(prism(0.075, 0.075, 0.13, 8), '#59663c', [0, 0.725, 1.13], 1, [PI / 2 - 0.1, 0, 0]), put(block(0.42, 0.13, 0.03, 0.01), '#f4f0e6', [0, 0.38, 0.79]), put(block(0.3, 0.035, 0.035, 0.005), '#3fae3a', [0, 0.38, 0.81]), bone('#59663c', [0.3, 0.6, -0.4], [0.3, 1.2, -0.46], 0.01, 0.006), put(solid([[0.3, 1.2, -0.46], [0.3, 1.06, -0.45], [0.3, 1.13, -0.68], [0.31, 1.13, -0.5]]), '#d8362a'),
  ] },
  // tall, square-shouldered, and one long light from corner to corner that has something to say
  suv: { color: [1.7, 2.4, 3], lit: () => [put(block(1.62, 0.1, 0.05, 0.01), '#fff', [0, 0.78, 1.88]), ...pair((s) => [put(block(0.05, 0.05, 0.3, 0.01), '#fff', [s * 0.86, 0.78, 1.72], 1, [0, s * -0.2, 0])]), put(block(1.6, 0.035, 0.04, 0.01), '#fff', [0, 0.92, -1.93])], body: () => [
    ...tub('#8fa4b8', '#1b2230', 0.98, 1.08, 1.62), ...wheels(1.24, 0.42, 0.86, '#dfe6ee'), put(block(1.5, 0.22, 0.06, 0.02), '#1b2230', [0, 0.52, 1.95]), ...pair((s) => [put(block(0.1, 0.12, 3, 0.03), '#1b2230', [s * 0.94, 0.3, 0]), put(block(0.05, 0.05, 0.22, 0.01), '#dfe6ee', [s * 0.95, 0.86, -0.3]), bone('#8fa4b8', [s * 0.66, 1.58, 0.28], [s * 0.7, 1.52, -1.5], 0.045, 0.04), bone('#8fa4b8', [s * 0.7, 1.52, -1.5], [s * 0.76, 1.06, -1.82], 0.05, 0.05)]), bone('#8fa4b8', [-0.7, 1.52, -1.5], [0.7, 1.52, -1.5], 0.04, 0.04),
    // rackets on the back seat
    ...[-0.2, 0.15].flatMap((x, i) => [bone('#22262e', [x, 1.1, -1.1], [x + 0.06, 1.42, -1.2], 0.022, 0.02), put(torus(0.14, 0.014), i ? '#ff5a3a' : '#3ad0a0', [x + 0.1, 1.62, -1.26], [0.86, 1.12, 1], [-0.25, 0, -0.2])]),
  ] },
  // a flat floor for your feet and the shopping, a windscreen skirt with sleeves, mirrors like ears
  scoot: { color: [2.6, 2.4, 1.9], lit: () => [put(prism(0.09, 0.09, 0.04, 12), '#fff', [0, 0.84, 0.66], 1, [PI / 2 - 0.2, 0, 0]), put(block(0.16, 0.05, 0.03, 0.01), '#fff', [0, 0.62, -0.82])], body: () => [
    ...[0.68, -0.6].flatMap((z) => [put(torus(0.19, 0.075), '#1c1e26', [0, 0.26, z], 1, [0, PI / 2, 0]), put(prism(0.13, 0.13, 0.09, 8), '#dfe6ee', [0, 0.26, z], 1, [0, 0, PI / 2])]),
    put(hull([[0.17, 0.3, 0.5], [0.12, 0.98, 0.42], [0.2, 0.62, 0.5], [0.07, 0.96, 0.6], [0.06, 0.4, 0.66], [0.16, 0.3, 0.42]]), '#ff9ac0'), put(block(0.36, 0.09, 0.6, 0.03), '#ffb8d2', [0, 0.27, 0.16]), put(block(0.3, 0.02, 0.5, 0.005), '#3a3e4a', [0, 0.32, 0.16]),
    put(hull([[0.17, 0.3, -0.12], [0.19, 0.62, -0.12], [0.17, 0.3, -0.7], [0.16, 0.66, -0.78], [0.2, 0.5, -0.4]]), '#ff9ac0'), put(block(0.32, 0.1, 0.62, 0.045), '#5a3a34', [0, 0.69, -0.42]), put(hull([[0.16, 0.44, 0.76], [0.13, 0.5, 0.62], [0.12, 0.4, 0.88]]), '#ffb8d2'),
    ...pair((s) => [bone('#3a3e4a', [0, 1, 0.42], [s * 0.3, 1.05, 0.3], 0.026, 0.03), bone('#dfe6ee', [s * 0.17, 1.03, 0.36], [s * 0.26, 1.26, 0.4], 0.011, 0.011), put(prism(0.075, 0.075, 0.025, 10), '#ff9ac0', [s * 0.27, 1.31, 0.4], 1, [PI / 2, 0, 0])]),
    // a box at the back and a sticker of a sheep
    put(block(0.36, 0.3, 0.32, 0.05), '#f4f0f4', [0, 0.9, -0.88]), put(block(0.38, 0.05, 0.34, 0.015), '#ff9ac0', [0, 1.06, -0.88]), ...[[-0.05, 0], [0.05, 0], [0, 0.045], [0, -0.03]].map(([x, y]) => put(prism(0.045, 0.045, 0.012, 8), '#c8d4f0', [x, 0.9 + y, -1.045], 1, [PI / 2, 0, 0])), put(prism(0.028, 0.028, 0.014, 8), '#3a3e4a', [0.09, 0.9, -1.05], 1, [PI / 2, 0, 0]),
  ] },
  // blue as far down as you can see, lights like two pairs of closed eyes
  // a long low fastback: shut nose, eyes like two cuts, and one line of light across the tail
  navy: { color: [1.8, 2.4, 3.2], lit: () => [...pair((s) => [put(solid([[s * 0.34, 0.66, 1.98], [s * 0.86, 0.75, 1.62], [s * 0.86, 0.72, 1.64], [s * 0.36, 0.635, 1.99], [s * 0.36, 0.65, 1.94]]), '#fff'), put(solid([[s * 0.8, 0.62, 1.8], [s * 0.86, 0.62, 1.7], [s * 0.76, 0.42, 1.88], [s * 0.72, 0.42, 1.92]]), '#fff')])], body: () => [
    // sill to shoulder, then a bonnet that falls away, then the tail
    put(hull([[0.88, 0.24, 1.7], [0.9, 0.24, -1.8], [0.95, 0.5, 1.35], [0.96, 0.56, -1.5], [0.78, 0.4, 2.02], [0.84, 0.44, -2.02], [0.92, 0.74, 0.9], [0.8, 0.66, 1.85], [0.94, 0.84, -1.2], [0.84, 0.86, -1.98]]), '#234bb4'),
    put(hull([[0.3, 0.83, 0.95], [0.62, 0.8, 0.95], [0.5, 0.7, 1.8], [0.2, 0.72, 1.86], [0.3, 0.7, 0.95]]), '#2c58c8'), put(hull([[0.62, 0.42, 2.03], [0.5, 0.3, 2.03], [0.62, 0.42, 1.8], [0.5, 0.3, 1.8]]), '#0c1222'), ...pair((s) => [put(solid([[s * 0.84, 0.64, 1.74], [s * 0.9, 0.62, 1.58], [s * 0.72, 0.36, 1.98], [s * 0.84, 0.34, 1.84], [s * 0.7, 0.4, 1.8]]), '#0c1222')]),
    // the windscreen, and the one long curve from there to the tail
    put(solid([[-0.76, 0.84, 0.98], [0.76, 0.84, 0.98], [-0.62, 1.3, 0.3], [0.62, 1.3, 0.3], [-0.76, 0.8, 0.9], [0.76, 0.8, 0.9]]), '#4a6a8a'),
    ...pair((s) => [bone('#1b3a90', [s * 0.77, 0.82, 0.98], [s * 0.63, 1.32, 0.3], 0.04, 0.035), bone('#1b3a90', [s * 0.63, 1.32, 0.3], [s * 0.64, 1.38, -0.35], 0.035, 0.04), bone('#1b3a90', [s * 0.64, 1.38, -0.35], [s * 0.68, 1.27, -1], 0.04, 0.045), bone('#1b3a90', [s * 0.68, 1.27, -1], [s * 0.78, 0.92, -1.92], 0.045, 0.05),
      put(solid([[s * 0.67, 1.24, -1], [s * 0.68, 1.3, -0.72], [s * 0.86, 0.86, -0.8], [s * 0.84, 0.88, -1.7], [s * 0.8, 0.86, -1.6]]), '#16203c'), put(block(0.02, 0.022, 0.26, 0.005), '#8aa8f0', [s * 0.955, 0.68, 0.12]), put(block(0.02, 0.022, 0.26, 0.005), '#8aa8f0', [s * 0.955, 0.7, -0.72]), bone('#3a68d8', [s * 0.94, 0.62, 1.3], [s * 0.955, 0.76, -1.5], 0.016, 0.016), put(block(0.14, 0.09, 0.17, 0.02), '#1b3a90', [s * 1, 0.96, 0.66]), put(block(0.05, 0.09, 2.5, 0.01), '#0c1222', [s * 0.94, 0.28, 0])]),
    put(solid([[-0.64, 1.31, -0.92], [0.64, 1.31, -0.92], [-0.76, 0.9, -1.86], [0.76, 0.9, -1.86], [-0.64, 1.26, -0.94], [0.64, 1.26, -0.94]]), '#2c3f60'), put(block(1.56, 0.035, 0.2, 0.012), '#1b3a90', [0, 0.95, -1.98], 1, [-0.25, 0, 0]), put(block(1.5, 0.08, 0.03, 0.01), '#0c1222', [0, 0.78, -2]), put(block(1.1, 0.14, 0.06, 0.01), '#0c1222', [0, 0.4, -2.02]),
    ...wheels(1.28, 0.37, 0.88, '#c8d4ec'), put(block(1.1, 0.18, 0.7, 0.05), '#d8dce8', [0, 0.86, -0.4]), put(block(1.05, 0.42, 0.15, 0.05), '#d8dce8', [0, 1.02, -0.78], 1, [-0.15, 0, 0]), put(block(0.7, 0.24, 0.03, 0.01), '#0c1222', [0, 0.94, 0.72], 1, [-0.2, 0, 0]),
    ...[['#e8b83a', -0.1], ['#2f6ad8', 0.1]].map(([c, x]) => put(prism(0.05, 0.05, 0.17, 10), c as string, [x as number, 1.02, 0.2])),
  ] },
  // no grille, no handles, no buttons: one screen, one roofline, three bars on the back
  volt: { color: [2.6, 2.7, 3], lit: () => [...pair((s) => [put(solid([[s * 0.5, 0.7, 1.9], [s * 0.86, 0.79, 1.5], [s * 0.87, 0.74, 1.52], [s * 0.54, 0.655, 1.92], [s * 0.5, 0.67, 1.86]]), '#fff')]), put(block(0.44, 0.24, 0.012, 0.004), '#fff', [0, 0.98, 0.585], 1, [-0.22, 0, 0])], body: () => [
    put(hull([[0.87, 0.24, 1.66], [0.9, 0.24, -1.74], [0.94, 0.5, 1.3], [0.95, 0.56, -1.4], [0.7, 0.36, 2], [0.8, 0.42, -1.96], [0.92, 0.78, 0.95], [0.72, 0.68, 1.88], [0.93, 0.86, -1.1], [0.82, 0.92, -1.9]]), '#c8242c'),
    put(hull([[0.58, 0.88, 0.98], [0.42, 0.75, 1.8], [0.2, 0.9, 1], [0.5, 0.7, 0.98]]), '#d8343c'), put(hull([[0.42, 0.36, 2.02], [0.34, 0.28, 2.02], [0.42, 0.36, 1.8], [0.34, 0.28, 1.8]]), '#14161e'),
    put(solid([[-0.76, 0.87, 0.95], [0.76, 0.87, 0.95], [-0.6, 1.36, 0.32], [0.6, 1.36, 0.32], [-0.76, 0.83, 0.87], [0.76, 0.83, 0.87]]), '#5a7690'),
    ...pair((s) => [bone('#1a1c24', [s * 0.77, 0.86, 0.95], [s * 0.61, 1.37, 0.32], 0.034, 0.032), bone('#1a1c24', [s * 0.61, 1.37, 0.32], [s * 0.62, 1.42, -0.3], 0.032, 0.034), bone('#1a1c24', [s * 0.62, 1.42, -0.3], [s * 0.66, 1.28, -1.05], 0.034, 0.036), bone('#c8242c', [s * 0.66, 1.28, -1.05], [s * 0.78, 0.96, -1.72], 0.045, 0.06), put(block(0.13, 0.09, 0.17, 0.02), '#a81c24', [s * 0.99, 0.98, 0.64]), put(block(0.012, 0.02, 0.24, 0.004), '#8a141c', [s * 0.95, 0.72, 0.06]), put(block(0.012, 0.02, 0.24, 0.004), '#8a141c', [s * 0.955, 0.75, -0.76]), put(block(0.05, 0.08, 2.4, 0.01), '#14161e', [s * 0.93, 0.27, 0])]),
    put(solid([[-0.62, 1.31, -0.98], [0.62, 1.31, -0.98], [-0.74, 0.95, -1.68], [0.74, 0.95, -1.68], [-0.62, 1.26, -1], [0.62, 1.26, -1]]), '#2c3a50'), put(block(1.5, 0.04, 0.22, 0.015), '#d8343c', [0, 0.95, -1.84], 1, [-0.16, 0, 0]),
    ...[0, 1, 2].map((i) => put(block(0.17, 0.022, 0.02, 0.004), '#eef1f6', [0, 0.79 - i * 0.045, -1.955])),
    ...wheels(1.24, 0.37, 0.87, '#d8dce6'), put(block(1.1, 0.18, 0.7, 0.05), '#f0f2f6', [0, 0.86, -0.42]), put(block(1.05, 0.42, 0.15, 0.05), '#f0f2f6', [0, 1.04, -0.8], 1, [-0.15, 0, 0]), put(block(0.5, 0.3, 0.03, 0.01), '#14161e', [0, 0.98, 0.6], 1, [-0.22, 0, 0]), put(block(1.3, 0.05, 0.12, 0.02), '#e8d8c0', [0, 0.86, 0.66]),
  ] },
  // emerald, all bonnet, eyes like drops of water with a hole above them, a roof that slides to the tail
  yu: { color: [2.6, 2.8, 3], lit: () => pair((s) => [put(solid([[s * 0.52, 0.66, 1.98], [s * 0.82, 0.74, 1.76], [s * 0.86, 0.66, 1.72], [s * 0.6, 0.57, 1.99], [s * 0.6, 0.64, 1.9]]), '#fff')]), body: () => [
    put(hull([[0.9, 0.3, 1.66], [0.92, 0.3, -1.74], [0.97, 0.6, 1.36], [0.98, 0.66, -1.4], [0.74, 0.4, 2.04], [0.82, 0.48, -1.98], [0.95, 0.9, 1.1], [0.72, 0.8, 1.86], [0.97, 1, -1.1], [0.84, 1.02, -1.86]]), '#0f7a54'),
    // a clamshell bonnet, two folds down it, two mouths in it
    put(hull([[0.62, 0.99, 0.72], [0.72, 0.93, 1.05], [0.5, 0.86, 1.8], [0.2, 1, 0.76], [0.2, 0.87, 1.86], [0.6, 0.8, 0.8]]), '#14905f'), ...pair((s) => [bone('#0c6444', [s * 0.42, 1.0, 0.74], [s * 0.3, 0.885, 1.8], 0.018, 0.012), put(solid([[s * 0.56, 0.8, 1.93], [s * 0.86, 0.86, 1.6], [s * 0.88, 0.78, 1.66], [s * 0.54, 0.69, 1.99], [s * 0.64, 0.78, 1.8]]), '#0b1512'), put(solid([[s * 0.76, 0.5, 1.96], [s * 0.88, 0.52, 1.72], [s * 0.78, 0.34, 1.96], [s * 0.88, 0.34, 1.72], [s * 0.7, 0.42, 1.8]]), '#0b1512')]),
    put(hull([[0.58, 0.5, 2.05], [0.46, 0.36, 2.05], [0.58, 0.5, 1.8], [0.46, 0.36, 1.8]]), '#0b1512'), put(solid([[-0.78, 0.98, 0.72], [0.78, 0.98, 0.72], [-0.62, 1.52, 0.08], [0.62, 1.52, 0.08], [-0.78, 0.94, 0.64], [0.78, 0.94, 0.64]]), '#4f7480'),
    ...pair((s) => [bone('#0b1512', [s * 0.79, 0.97, 0.72], [s * 0.63, 1.54, 0.08], 0.036, 0.034), bone('#0f7a54', [s * 0.63, 1.54, 0.08], [s * 0.64, 1.57, -0.5], 0.036, 0.04), bone('#0f7a54', [s * 0.64, 1.57, -0.5], [s * 0.7, 1.36, -1.3], 0.04, 0.05), bone('#0f7a54', [s * 0.7, 1.36, -1.3], [s * 0.82, 1.06, -1.8], 0.05, 0.07),
      put(solid([[s * 0.69, 1.34, -1.15], [s * 0.67, 1.46, -0.85], [s * 0.88, 1.02, -0.9], [s * 0.86, 1.03, -1.6], [s * 0.82, 1, -1.5]]), '#0b1512'), put(block(0.14, 0.1, 0.17, 0.03), '#0f7a54', [s * 1.03, 1.1, 0.5]), put(block(0.012, 0.022, 0.26, 0.004), '#0a4a34', [s * 0.985, 0.86, 0.02]), put(block(0.012, 0.022, 0.26, 0.004), '#0a4a34', [s * 0.99, 0.89, -0.76]), put(block(0.06, 0.12, 2.5, 0.02), '#0b1512', [s * 0.94, 0.34, 0]), bone('#1aa870', [s * 0.97, 0.86, 1.1], [s * 0.985, 1, -1.1], 0.014, 0.014)]),
    put(solid([[-0.66, 1.42, -1.16], [0.66, 1.42, -1.16], [-0.78, 1.08, -1.7], [0.78, 1.08, -1.7], [-0.66, 1.36, -1.18], [0.66, 1.36, -1.18]]), '#22403c'), put(block(1.34, 0.045, 0.26, 0.015), '#0f7a54', [0, 1.4, -1.36], 1, [0.12, 0, 0]), put(block(1.56, 0.05, 0.22, 0.015), '#14905f', [0, 1.06, -1.86], 1, [-0.2, 0, 0]),
    ...wheels(1.26, 0.43, 0.88, '#c8d0cc'), ...pair((s) => [1.26, -1.26].map((z) => put(prism(0.08, 0.08, 0.31, 8), '#ffc83a', [s * 0.88, 0.43, z], 1, [0, 0, PI / 2]))), put(block(1.1, 0.18, 0.7, 0.05), '#e8d8c8', [0, 1.02, -0.45]), put(block(1.05, 0.44, 0.15, 0.05), '#e8d8c8', [0, 1.2, -0.84], 1, [-0.15, 0, 0]), put(block(1.4, 0.05, 0.05, 0.01), '#101820', [0, 1.02, 0.66]),
  ] },
  // upright and stocky: lights up on the edge of the bonnet, the real ones down in the bumper, a grille from side to side, a white roof
  zero: { color: [2.4, 2.7, 3.2], lit: () => pair((s) => [put(solid([[s * 0.7, 1.03, 1.42], [s * 0.82, 1.03, 1.3], [s * 0.74, 0.86, 1.86], [s * 0.86, 0.86, 1.7], [s * 0.72, 0.92, 1.4]]), '#fff'), put(block(0.24, 0.1, 0.05, 0.02), '#fff', [s * 0.62, 0.6, 1.965], 1, [0, s * 0.2, 0])]), body: () => [
    put(hull([[0.9, 0.3, 1.74], [0.92, 0.3, -1.78], [0.96, 0.62, 1.5], [0.97, 0.64, -1.5], [0.82, 0.46, 1.96], [0.84, 0.48, -1.94], [0.92, 0.97, 1.1], [0.84, 0.88, 1.82], [0.94, 1.02, -1.3], [0.88, 1.02, -1.86]]), '#2a5298'),
    put(hull([[0.6, 1.05, 0.86], [0.56, 0.98, 1.66], [0.3, 1.07, 0.88], [0.7, 0.94, 0.9]]), '#3460ac'), put(block(1.34, 0.2, 0.05, 0.02), '#10141e', [0, 0.77, 1.93]), ...[0.72, 0.78, 0.84].map((y) => put(block(1.3, 0.014, 0.06, 0.004), '#8fa0b8', [0, y, 1.935])), ...pair((s) => [put(block(0.36, 0.2, 0.05, 0.03), '#10141e', [s * 0.62, 0.6, 1.94], 1, [0, s * 0.2, 0]), put(block(0.05, 0.34, 0.05, 0.01), '#dfe6ee', [s * 0.42, 0.62, 1.965])]), put(block(1.1, 0.12, 0.06, 0.02), '#10141e', [0, 0.42, 1.95]),
    put(solid([[-0.76, 1.03, 0.88], [0.76, 1.03, 0.88], [-0.66, 1.56, 0.36], [0.66, 1.56, 0.36], [-0.76, 0.98, 0.8], [0.76, 0.98, 0.8]]), '#5a7a96'),
    ...pair((s) => [bone('#10141e', [s * 0.78, 1.02, 0.88], [s * 0.67, 1.58, 0.36], 0.038, 0.036), bone('#eef2f6', [s * 0.67, 1.6, 0.36], [s * 0.68, 1.62, -1.4], 0.045, 0.045), bone('#10141e', [s * 0.76, 1.02, -0.62], [s * 0.68, 1.58, -0.6], 0.035, 0.035), bone('#2a5298', [s * 0.68, 1.6, -1.4], [s * 0.82, 1.04, -1.76], 0.07, 0.08), put(block(0.14, 0.12, 0.16, 0.03), '#eef2f6', [s * 1.02, 1.12, 0.62]), put(block(0.06, 0.14, 3, 0.02), '#10141e', [s * 0.94, 0.34, 0]), put(block(0.03, 0.03, 0.22, 0.006), '#dfe6ee', [s * 0.98, 0.9, 0.06]), put(block(0.03, 0.03, 0.22, 0.006), '#dfe6ee', [s * 0.98, 0.9, -0.8])]),
    // the roof is a different colour, because that was the thing to have
    put(block(1.38, 0.05, 1, 0.02), '#eef2f6', [0, 1.63, -0.92]), put(block(1.3, 0.05, 0.2, 0.015), '#eef2f6', [0, 1.62, -1.5], 1, [0.2, 0, 0]), put(solid([[-0.66, 1.52, -1.5], [0.66, 1.52, -1.5], [-0.78, 1.1, -1.76], [0.78, 1.1, -1.76], [-0.66, 1.48, -1.45], [0.66, 1.48, -1.45]]), '#1c2636'),
    ...wheels(1.24, 0.41, 0.87, '#dfe6ee'), put(block(1.1, 0.2, 0.7, 0.05), '#23283a', [0, 1.04, -0.35]), put(block(1.05, 0.44, 0.16, 0.05), '#23283a', [0, 1.22, -0.76], 1, [-0.12, 0, 0]), put(block(0.42, 0.16, 0.04, 0.01), '#10141e', [0, 1.1, 0.72], 1, [-0.3, 0, 0]),
    // a charm on the mirror that has faded
    bone('#c8322c', [0, 1.44, 0.44], [0, 1.24, 0.46], 0.006, 0.006), put(prism(0.045, 0.045, 0.02, 6), '#d86a5a', [0, 1.22, 0.46], 1, [PI / 2, 0, 0]),
  ] },
  // drawn by itself: see Wrecker
  roll: { color: [1, 1, 1], lit: () => [], body: () => [] },
  // two thin wheels, a basket nobody has emptied, and a lock that talks
  share: { color: [0.6, 2.4, 1.2], lit: () => [put(block(0.07, 0.03, 0.05, 0.01), '#fff', [0.06, 0.52, -0.42])], body: () => [
    ...[0.66, -0.62].flatMap((z) => [put(torus(0.32, 0.035), '#1c1e26', [0, 0.35, z], 1, [0, PI / 2, 0]), put(prism(0.05, 0.05, 0.12, 8), '#c8ccd6', [0, 0.35, z], 1, [0, 0, PI / 2]), ...[0, 1, 2, 3].map((i) => bone('#c8ccd6', [0, 0.35 + Math.sin(i * 0.785) * 0.3, z + Math.cos(i * 0.785) * 0.3], [0, 0.35 - Math.sin(i * 0.785) * 0.3, z - Math.cos(i * 0.785) * 0.3], 0.007, 0.007))]),
    bone('#3ab4f0', [0, 0.35, -0.02], [0, 0.72, 0.46], 0.045, 0.04), bone('#3ab4f0', [0, 0.35, -0.02], [0, 0.72, -0.2], 0.035, 0.035), bone('#3ab4f0', [0, 0.35, -0.62], [0, 0.35, -0.02], 0.028, 0.028), bone('#3ab4f0', [0, 0.35, 0.66], [0, 0.98, 0.42], 0.032, 0.03),
    put(hull([[0.12, 0.74, -0.34], [0.03, 0.74, 0.02], [0.13, 0.79, -0.34], [0.03, 0.78, 0.04]]), '#1c1e26'), ...pair((s) => [bone('#1c1e26', [0, 0.98, 0.42], [s * 0.3, 1.02, 0.3], 0.02, 0.026), put(block(0.12, 0.03, 0.1, 0.01), '#1c1e26', [s * 0.16, s > 0 ? 0.24 : 0.46, -0.02])]), put(block(0.05, 0.05, 0.36, 0.02), '#ffffff', [0, 0.72, -0.78], 1, [0.2, 0, 0]),
    put(hull([[0.17, 0.98, 0.86], [0.17, 0.98, 0.54], [0.13, 0.74, 0.82], [0.13, 0.74, 0.58]]), '#e8ecf2'), put(hull([[0.15, 0.985, 0.84], [0.15, 0.985, 0.56], [0.12, 0.95, 0.8]]), '#3a4252'), put(block(0.09, 0.13, 0.07, 0.02), '#f4c81a', [0.05, 1.03, 0.7], 1, [0.3, 0.4, 0]), put(block(0.13, 0.09, 0.1, 0.02), '#ffffff', [0.05, 0.5, -0.45]), put(block(0.16, 0.12, 0.02, 0.005), '#ffffff', [0, 0.63, -0.96]),
  ] },
}
/** cold air, a great deal of it: a hard white core with the knots a fast jet has, and mist round it. Points down, a metre long */
const Jet = () => (
  <>
    <mesh position={[0, -0.5, 0]}><cylinderGeometry args={[0.07, 0.17, 1, 9, 1, true]} /><meshBasicMaterial color={[1.5, 1.7, 2]} toneMapped={false} transparent opacity={0.55} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.62, 0]}><cylinderGeometry args={[0.12, 0.42, 1.25, 9, 1, true]} /><meshBasicMaterial color={[0.95, 1, 1.1]} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    <Lit color={[2.2, 2.6, 3.2]} build={() => [0.12, 0.3, 0.47, 0.63].map((y, i) => put(rock, '#fff', [0, -y, 0], [0.075 - i * 0.011, 0.06, 0.075 - i * 0.011]))} />
  </>
)
/** where the air comes out: four under the corners, four in a row behind the number plate, which has folded down */
const CORNERS = [[0.74, 0.25, 1.66], [-0.74, 0.25, 1.66], [0.78, 0.27, -1.72], [-0.78, 0.27, -1.72]] as const
const REAR = [-0.45, -0.15, 0.15, 0.45]
const Kit = () => (
  <Solid rough={0.3} metal={0.4} build={() => [
    ...CORNERS.flatMap(([x, y, z]) => [put(prism(0.13, 0.17, 0.2, 10), '#3a4050', [x, y, z]), put(torus(0.16, 0.025), '#c8ccd8', [x, y - 0.1, z], 1, [PI / 2, 0, 0]), put(block(0.2, 0.09, 0.3, 0.02), '#1c1e26', [x * 0.96, y + 0.12, z])]),
    put(block(1.36, 0.26, 0.16, 0.03), '#14161e', [0, 0.42, -1.98]), ...REAR.flatMap((x) => [put(prism(0.1, 0.13, 0.18, 10), '#5a6070', [x, 0.42, -2.1], 1, [PI / 2, 0, 0]), put(torus(0.12, 0.022), '#d8dce6', [x, 0.42, -2.19], 1, [0, 0, 0])]),
    put(block(0.5, 0.02, 0.17, 0.005), '#eef1f6', [0, 0.27, -2.12], 1, [0.3, 0, 0]),
    // two carbon bottles where the back seat was
    ...pair((s) => [put(prism(0.17, 0.17, 0.62, 12), '#23262e', [s * 0.36, 1.02, -1.18], 1, [0, 0, PI / 2]), put(prism(0.05, 0.05, 0.72, 8), '#c8ccd8', [s * 0.36, 1.02, -1.18], 1, [0, 0, PI / 2]), put(torus(0.172, 0.02), '#c8242c', [s * 0.36, 1.02, -1.18], 1, [0, PI / 2, 0])]),
  ]} />
)
/** and the same on foot, about the waist, forwards */
export function roll(g: THREE.Object3D, game: Game) {
  const a = game.hopTurn
  g.rotation.order = 'YXZ'
  g.rotation.x = a
  if (!a) return
  const z = -0.6 * Math.sin(a)
  g.position.y += 0.6 - 0.6 * Math.cos(a)
  g.position.x += Math.sin(game.yaw) * z
  g.position.z += Math.cos(game.yaw) * z
}
const PIVOT = 0.5
/** head over heels: `g` turns about the middle of the car, though it stands `rel` above the wheels */
export function tumble(g: THREE.Object3D, game: Game, wheels: number, rel: number) {
  const a = game.flipTurn
  g.rotation.order = 'YXZ'
  g.rotation.y = game.yaw
  g.rotation.x = a
  if (!a) return
  const y = rel - PIVOT
  const z = y * Math.sin(a)
  g.position.y = wheels + PIVOT + y * Math.cos(a)
  g.position.x += Math.sin(game.yaw) * z
  g.position.z += Math.cos(game.yaw) * z
}
/** light on the road, for nothing: two warm pools and the air above them. Real lamps would light every wall in the place */
const pool = () => {
  const N = 64
  const d = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    // narrow where it leaves the lamp, wide and soft at the far end
    const [u, v] = [(x + 0.5) / N * 2 - 1, (y + 0.5) / N]
    const w = 0.22 + v * 0.72
    const k = Math.max(0, 1 - (u / w) ** 2) ** 1.5 * Math.min(1, v * 7) * (1 - v) ** 1.25
    d.set([255, 255, 255, Math.round(k * 255)], (y * N + x) * 4)
  }
  const t = new THREE.DataTexture(d, N, N)
  t.magFilter = t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}
let light: THREE.MeshBasicMaterial | null = null
const glare = () => (light ??= new THREE.MeshBasicMaterial({ map: pool(), color: '#fff0c8', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
let beam: THREE.MeshBasicMaterial | null = null
const blaze = () => (beam ??= new THREE.MeshBasicMaterial({ map: pool(), color: '#dfeaff', transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
function Headlights({ id, game }: { id: Vehicle; game: Game }) {
  const [g, dipped, high] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const at = MOTOR[id].lamp
  useFrame(() => { if (!g.current) return; g.current.visible = game.lamps > 0 && (!!game.area.drive || game.car === id); const full = game.lamps === 2; if (dipped.current) dipped.current.visible = !full; if (high.current) high.current.visible = full; g.current.position.y = game.area.drive ? 0.14 : 0 })
  if (!at) return null
  const [x, y, z] = at
  const wide = x ? 3.4 : 2.2
  return (
    <group ref={g} visible={false}>
      {/* dipped: short, wide, warm, on the road in front. Full: white, three times as far, and in everybody's eyes */}
      <group ref={dipped}><mesh position={[0, 0.05, z + 2.4]} rotation={[PI / 2, 0, 0]} material={glare()} renderOrder={3}><planeGeometry args={[wide, 4.8]} /></mesh></group>
      <group ref={high} visible={false}>
        <mesh position={[0, 0.05, z + 7.5]} rotation={[PI / 2, 0, 0]} material={blaze()} renderOrder={3}><planeGeometry args={[wide * 1.7, 15]} /></mesh>
        {(x ? [x, -x] : [0]).map((q) => <mesh key={q} position={[q, y + 0.02, z + 3.2]} rotation={[PI / 2, 0, 0]} material={blaze()} renderOrder={3}><planeGeometry args={[1.3, 6.4]} /></mesh>)}
        <Lit color={[8, 8.5, 10]} build={() => (x ? [x, -x] : [0]).map((q) => put(block(0.3, 0.14, 0.06, 0.02), '#fff', [q, y, z + 0.01]))} />
      </group>
      {(x ? [x, -x] : [0]).map((q) => <mesh key={q} position={[q, y, z + 1.1]} rotation={[PI / 2, 0, 0]} material={glare()} renderOrder={3}><planeGeometry args={[0.8, 2.3]} /></mesh>)}
      <Lit color={[4.5, 4, 3]} build={() => (x ? [x, -x] : [0]).map((q) => put(block(0.24, 0.09, 0.05, 0.02), '#fff', [q, y, z]))} />
    </group>
  )
}
/** the thing itself, standing still at the origin */
export const Vehicle3D = ({ id, game }: { id: Vehicle; /** the one you are in moves by itself */ game?: Game }) => id === 'roll' ? <Wrecker game={game} /> : (
  <>
    <Solid key={id} rough={0.35} metal={0.15} build={MODEL[id].body} />
    <Lit key={`${id}l`} color={MODEL[id].color} build={MODEL[id].lit} />
    {game && <Headlights id={id} game={game} />}
    {id === 'navy' && <Lit color={[3, 0.35, 0.3]} build={() => [put(block(1.52, 0.028, 0.04, 0.008), '#fff', [0, 0.79, -2.01]), ...pair((q) => [put(block(0.03, 0.12, 0.04, 0.008), '#fff', [q * 0.74, 0.74, -2.005], 1, [0, 0, q * 0.5])])]} />}
    {id === 'yu' && <Lit color={[3, 0.4, 0.35]} build={() => [put(block(1.5, 0.022, 0.03, 0.006), '#fff', [0, 0.97, -1.96]), put(block(1.4, 0.022, 0.03, 0.006), '#fff', [0, 0.82, -1.985]), ...pair((q) => [put(torus(0.075, 0.012, PI), '#fff', [q * 0.73, 0.895, -1.975], 1, [0, 0, q > 0 ? -PI / 2 : PI / 2])])]} />}
    {id === 'zero' && <Lit color={[3, 0.4, 0.35]} build={() => pair((q) => [put(block(0.4, 0.05, 0.04, 0.008), '#fff', [q * 0.62, 0.96, -1.9]), put(block(0.05, 0.24, 0.04, 0.008), '#fff', [q * 0.8, 0.86, -1.9]), put(block(0.24, 0.035, 0.04, 0.008), '#fff', [q * 0.68, 0.87, -1.905])])} />}
    {(id === 'bike') && [1, -1].map((s) => <Spin key={s} f={(g, t) => { g.visible = Math.sin(t * 9) * s > 0 }}><Lit color={s > 0 ? [3, 0.3, 0.3] : [0.3, 0.6, 3]} build={() => [put(block(0.11, 0.08, 0.1, 0.02), '#fff', [s * 0.07, 1.23, -0.96])]} /></Spin>)}
  </>
)

/** the strip of light that writes, the screen from side to side, the lights on the bike, fire out of the back, and what the tank sends off */
function Showing({ game }: { game: Game }) {
  const [all, sky, red, blue, shell, bang, flame] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Group>(null)]
  const [pen] = useState(() => {
    const c = document.createElement('canvas'); c.width = 768; c.height = 128
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace
    const d = document.createElement('canvas'); d.width = d.height = 64
    const q = d.getContext('2d')!; const soft = q.createRadialGradient(32, 32, 0, 32, 32, 32); soft.addColorStop(0, '#fff'); soft.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = soft; q.fillRect(0, 0, 64, 64)
    return { x: c.getContext('2d')!, map, glow: new THREE.CanvasTexture(d), said: '' }
  })
  useEffect(() => () => { pen.map.dispose(); pen.glow.dispose() }, [pen])
  const write = (parts: string[], fill: string, back: string | null) => {
    const key = parts.join('|') + fill
    if (pen.said === key) return
    pen.said = key
    const { x } = pen
    x.clearRect(0, 0, 768, 128)
    if (back) { x.fillStyle = back; x.beginPath(); x.roundRect(4, 14, 760, 100, 26); x.fill() }
    x.fillStyle = fill; x.textBaseline = 'middle'; x.textAlign = 'center'
    x.font = `${back ? 400 : 700} ${back ? 46 : 92}px system-ui, "PingFang SC", sans-serif`
    parts.forEach((p, i) => x.fillText(p, (768 * (i + 0.5)) / parts.length, 66, 768 / parts.length - 20))
    pen.map.needsUpdate = true
  }
  useFrame(({ clock, camera }) => {
    const [g, q] = [all.current, game.trick]
    if (!g) return
    g.visible = !!q && !game.hidden && !game.away
    if (!q || !g.visible) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const { way, len } = TRICK[q.car]!
    const [t, zh] = [q.t, document.documentElement.lang.startsWith('zh')]
    g.position.set(ox + game.x, oy + game.height - game.ride, oz + game.z)
    g.rotation.y = game.yaw
    for (const m of [sky.current, red.current, blue.current, shell.current, bang.current, flame.current]) if (m) m.visible = false
    const fade = Math.min(1, t * 3, (len - t) * 3)
    // big, over the roof: on the nose of the car nobody behind it could read a word
    if (way === 'words' && sky.current && t > 0.4) {
      const w = WORDS[Math.floor((t - 0.4) / 1.4) % WORDS.length]
      write([zh ? w.zh : w.en], '#dff2ff', null)
      sky.current.visible = true
      sky.current.scale.setScalar(1.3)
      sky.current.quaternion.copy(g.quaternion).invert().multiply(camera.quaternion)
      ;(sky.current.material as THREE.MeshBasicMaterial).opacity = fade * (0.85 + Math.sin(clock.elapsedTime * 9) * 0.15)
    }
    if (way === 'screen' && sky.current) {
      const now = new Date()
      write([`${Math.round(game.pace * (game.run ? 100 : 60))} km/h`, `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, zh ? game.area.name.zh : game.area.name.en], '#eafff4', 'rgba(8,14,22,.88)')
      sky.current.visible = true
      sky.current.scale.set(Math.min(1, t * 2.2), 1, 1)
      sky.current.quaternion.copy(g.quaternion).invert().multiply(camera.quaternion)
      ;(sky.current.material as THREE.MeshBasicMaterial).opacity = fade
    }
    if (way === 'siren') { const on = Math.sin(t * 16) > 0; if (red.current) red.current.visible = on; if (blue.current) blue.current.visible = !on }
    if (way === 'shell') {
      const u = (t - SHELL.go) / SHELL.fly
      if (shell.current && u > 0 && u < 1) { shell.current.visible = true; shell.current.position.set(0, 0.75 + Math.sin(u * PI) * 1.1 - u * 0.5, 1.1 + (q.far - 1.1) * u) }
      const b = (t - SHELL.go - SHELL.fly) / 0.45
      if (bang.current && b > 0 && b < 1) { bang.current.visible = true; bang.current.position.set(0, 0.4, q.far); bang.current.scale.setScalar(0.5 + b * 2.5); (bang.current.material as THREE.MeshBasicMaterial).opacity = (1 - b) * 0.9 }
    }
    if (way === 'launch' && flame.current && t > 0.3) { flame.current.visible = true; flame.current.scale.set(1, 1, (t > 0.6 ? 1.5 : 0.6) * (0.8 + Math.abs(Math.sin(t * 47)) * 0.5) * Math.min(1, (len - t) * 3)) }
  })
  const lit = (color: string, opacity = 1, map: THREE.Texture | null = null) => <meshBasicMaterial color={color} map={map} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  return (
    <group ref={all} visible={false}>
      <mesh ref={sky} position={[0, 2.05, 0]} renderOrder={5}><planeGeometry args={[3.3, 0.55]} /><meshBasicMaterial map={pen.map} transparent depthTest={false} depthWrite={false} toneMapped={false} /></mesh>
      <mesh ref={red} position={[-0.9, 0.05, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[3.2, 28]} />{lit('#ff2a3a', 0.9, pen.glow)}</mesh>
      <mesh ref={blue} position={[0.9, 0.05, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[3.2, 28]} />{lit('#2a5aff', 1, pen.glow)}</mesh>
      <mesh ref={shell}><icosahedronGeometry args={[0.16, 1]} /><meshStandardMaterial color="#3a3a44" /></mesh>
      <mesh ref={bang}><icosahedronGeometry args={[1, 1]} />{lit('#ff8a2a')}</mesh>
      <group ref={flame} position={[0, 0.24, -1.4]}>{[-0.4, 0.4].map((x) => <mesh key={x} position={[x, 0, -0.35]} rotation={[-PI / 2, 0, 0]}><coneGeometry args={[0.1, 0.7, 7]} />{lit('#ff9a3a')}</mesh>)}</group>
    </group>
  )
}
const CLOUDS = 70
/** whatever of it is in use, drawn where you are */
export function GearInUse({ game }: { game: Game }) {
  const cars = useRef<(THREE.Group | null)[]>([])
  const [rope, claw, fire, bed, zs] = [useRef<THREE.Mesh>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const blink = useRef<THREE.Group>(null)
  const wings = useRef<THREE.Group>(null)
  const jets = useRef<(THREE.Group | null)[]>([])
  const mist = useRef<THREE.InstancedMesh>(null)
  const clouds = useRef<{ x: number; y: number; z: number; vx: number; vy: number; vz: number; size: number; t: number }[]>([])
  const tmp = useMemo(() => ({ o: new THREE.Object3D() }), [])
  const halo = useRef<THREE.Mesh>(null)
  const v = useRef([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0, 1, 0)])
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const seen = !game.hidden && !game.away
    VEHICLES.forEach((id, i) => {
      const g = cars.current[i]
      if (!g) return
      const left = game.parked?.car === id && game.car !== id ? game.parked : null
      if (left && seen) {
        // stands where you left it, blinks when it hears the key, and has somewhere to be after a while
        g.visible = true
        const [lx, lz] = outOf(game, left.x, left.z)
        g.position.set(ox + lx, oy + (left.t > 0.95 && left.t < 1.7 ? Math.abs(Math.sin(left.t * 22)) * 0.035 : 0), oz + lz)
        g.rotation.set(0, left.yaw, 0)
        g.scale.setScalar(RIDE[id].size * Math.min(1, (LEFT - left.t) * 3))
        return
      }
      g.scale.setScalar(RIDE[id].size)
      g.visible = seen && game.car === id && !!game.ride && (game.view !== 'first' || !!game.close?.you)
      if (!g.visible) return
      g.position.set(ox + game.x, oy + game.height - game.ride + Math.abs(Math.sin(t * 15)) * 0.012 * game.pace, oz + game.z)
      g.rotation.set(0, game.yaw, 0)
      if (game.trick) tumble(g, game, oy + game.height - game.ride, 0)
      if (id === 'volt') {
        tumble(g, game, oy + game.height - game.ride, 0)
        const k = game.winged ? Math.min(1, Math.max(0, ((game.tuned ?? 9) - 0.3) / 0.6)) : 0
        // out it slides, with a click
        if (wings.current) { wings.current.visible = k > 0.01; wings.current.scale.set(0.86 + 0.14 * k, 0.8 + 0.2 * k, 0.86 + 0.14 * k) }
        const [front, back, behind] = game.gas
        const puffing = game.tuned !== null && game.tuned > 0.8 ? 0.4 : 0
        jets.current.forEach((j, n) => {
          if (!j) return
          const p = Math.max(n < 2 ? front : n < 4 ? back : behind, puffing)
          j.visible = p > 0.03
          j.scale.set(0.7 + p * 0.5, (n < 4 ? 1.5 : 2.1) * p * (1 + Math.sin(t * 60 + n) * 0.07), 0.7 + p * 0.5)
        })
      }
    })
    if (mist.current) {
      const [m, list] = [mist.current, clouds.current]
      const dt = Math.min(0.05, delta)
      const [front, back, behind] = game.car === 'volt' && seen ? game.gas : [0, 0, 0]
      const high = game.height - game.ride
      const say = (x: number, y: number, z: number, vx: number, vy: number, vz: number, size: number) => { if (list.length < CLOUDS) list.push({ x, y, z, vx, vy, vz, size, t: 0 }) }
      const [sin, cos] = [Math.sin(game.yaw), Math.cos(game.yaw)]
      // what it blows down runs out along the ground, less of it the higher it is
      const down = Math.max(front, back) * Math.max(0, 1 - high / 5)
      if (Math.random() < down * dt * 70) { const a = Math.random() * 6.28; const v = 3 + Math.random() * 4 * down; say(ox + game.x + Math.cos(a) * 0.7, oy + 0.12, oz + game.z + Math.sin(a) * 0.9, Math.cos(a) * v, 0.5, Math.sin(a) * v, 0.24 + Math.random() * 0.24) }
      if (Math.random() < behind * dt * 45) say(ox + game.x - sin * 2, oy + high + 0.35, oz + game.z - cos * 2, -sin * 6 + (Math.random() - 0.5) * 3, 0.7, -cos * 6 + (Math.random() - 0.5) * 3, 0.24 + Math.random() * 0.2)
      // tyres that turn faster than the road goes by
      const way = game.trick && seen ? TRICK[game.trick.car]?.way : null
      if ((way === 'spin' || way === 'drift' || (way === 'launch' && game.trick!.t < 0.9)) && Math.random() < dt * 34) { const [s, b] = [Math.random() < 0.5 ? 0.6 : -0.6, way === 'spin' && Math.random() < 0.5 ? 0.9 : -0.9]; say(ox + game.x + cos * s + sin * b, oy + 0.15, oz + game.z - sin * s + cos * b, -sin * 2 + (Math.random() - 0.5) * 2, 0.8, -cos * 2 + (Math.random() - 0.5) * 2, 0.13 + Math.random() * 0.11) }
      const { o } = tmp
      let n = 0
      for (const c of list) {
        c.t += dt
        c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt
        c.vx *= 1 - 2.2 * dt; c.vz *= 1 - 2.2 * dt
        const u = c.t / 0.95
        if (u >= 1) continue
        o.position.set(c.x, c.y, c.z)
        o.rotation.set(c.size * 9, c.size * 17 + c.t, 0)
        o.scale.setScalar(Math.max(0.001, c.size * (0.6 + u * 1.5) * Math.min(1, (1 - u) * 2.2)))
        o.updateMatrix()
        m.setMatrixAt(n++, o.matrix)
      }
      if (list.length) clouds.current = list.filter((c) => c.t < 0.95)
      m.count = n
      if (n) m.instanceMatrix.needsUpdate = true
    }
    if (halo.current) {
      const u = game.tuned === null ? 1 : Math.max(0, (game.tuned - 0.35) / 0.75)
      halo.current.visible = seen && u > 0 && u < 1
      halo.current.position.set(ox + game.x, oy + game.height + 0.3, oz + game.z)
      halo.current.scale.setScalar(0.6 + u * 3)
      ;(halo.current.material as THREE.MeshBasicMaterial).opacity = 1 - u
    }
    if (blink.current) {
      const p = game.parked
      blink.current.visible = !!p && seen && ((p.t > 0.95 && p.t < 1.15) || (p.t > 1.4 && p.t < 1.6))
      if (p) { const [lx, lz] = outOf(game, p.x, p.z); blink.current.position.set(ox + lx, oy, oz + lz); blink.current.rotation.y = p.yaw; blink.current.scale.setScalar(RIDE[p.car].size); const at = MOTOR[p.car].lamp ?? [0, 0.7, 0.8]; blink.current.children.forEach((q, i) => { const [s, f] = [i % 2 ? -1 : 1, i < 2]; q.visible = at[0] > 0 || i % 2 === 0; q.position.set(at[0] * s, at[1], f ? at[2] + 0.03 : -at[2] - 0.08) }) }
    }
    const h = game.hook
    if (rope.current && claw.current) {
      const c = game.area.side ? game.side.claw : null
      rope.current.visible = claw.current.visible = (!!h || !!c) && seen
      if (c) {
        const [a, b, up] = v.current
        a.set(game.x + game.side.dir * 0.25, game.height + 1.05, 0.25)
        b.set(c.x, c.y, 0.25)
        claw.current.position.copy(b)
        rope.current.position.copy(a).add(b).multiplyScalar(0.5)
        const long = b.sub(a).length()
        rope.current.scale.set(1, Math.max(0.01, long), 1)
        rope.current.quaternion.setFromUnitVectors(up, b.normalize())
        claw.current.quaternion.setFromUnitVectors(a.set(0, 0, 1), b)
      }
      if (h) {
        const [a, b, up] = v.current
        const k = Math.min(1, h.t / 0.16)
        a.set(ox + game.x, oy + game.height + 0.75, oz + game.z)
        const [ex, ez] = outOf(game, h.fx + (h.x - h.fx) * k, h.fz + (h.z - h.fz) * k)
        b.set(ox + ex, oy + 0.75 - k * 0.45, oz + ez)
        claw.current.position.copy(b)
        claw.current.rotation.y = game.yaw
        rope.current.position.copy(a).add(b).multiplyScalar(0.5)
        const long = b.sub(a).length()
        rope.current.scale.set(1, Math.max(0.01, long), 1)
        rope.current.quaternion.setFromUnitVectors(up, b.normalize())
      }
    }
    if (fire.current) {
      fire.current.visible = game.jet > 0 && seen
      fire.current.position.set(ox + game.x - Math.sin(game.yaw) * 0.26, oy + game.height + 0.42, oz + game.z - Math.cos(game.yaw) * 0.26)
      fire.current.rotation.y = game.yaw
      fire.current.scale.set(1, 0.75 + Math.abs(Math.sin(t * 31)) * 0.5, 1)
    }
    if (bed.current && zs.current) {
      bed.current.visible = !!game.bed && !game.hidden
      if (game.bed) {
        bed.current.position.set(ox + game.bed.x, oy + (game.area.side ? game.height : 0), oz + game.bed.z)
        bed.current.rotation.y = game.bed.yaw
        const u = game.bed.t < 0.35 ? game.bed.t / 0.35 : 1
        bed.current.scale.setScalar(u * (1 + Math.sin(u * PI) * 0.18))
      }
      zs.current.children.forEach((z, i) => { const u = (t * 0.32 + i / 3) % 1; z.position.set(0.3 + Math.sin(t * 2 + i) * 0.06, 0.9 + u * 0.8, -1.3 - u * 0.1); z.scale.setScalar(0.5 + u) })
    }
  })
  return (
    <>
      {VEHICLES.map((id, i) => <group key={id} ref={(o) => void (cars.current[i] = o)} visible={false} scale={RIDE[id].size}><Vehicle3D id={id} game={game} />{id === 'volt' && <group ref={wings} visible={false}><Kit />{[...CORNERS.map(([x, y, z]) => [x, y - 0.1, z] as const), ...REAR.map((x) => [x, 0.42, -2.18] as const)].map((p, n) => <group key={n} ref={(g) => void (jets.current[n] = g)} position={[p[0], p[1], p[2]]} rotation={[n < 4 ? 0 : PI / 2, 0, 0]} visible={false}><Jet /></group>)}</group>}</group>)}
      <instancedMesh ref={mist} args={[rock, undefined, CLOUDS]} frustumCulled={false}><meshBasicMaterial color="#eef4fc" transparent opacity={0.5} depthWrite={false} /></instancedMesh>
      <mesh ref={halo} rotation={[-PI / 2, 0, 0]} visible={false}><ringGeometry args={[0.9, 1, 40]} /><meshBasicMaterial color={[3, 2.2, 0.8]} toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      <Showing game={game} />
      <group ref={blink} visible={false}>{[0, 1, 2, 3].map((i) => <group key={i}><Lit color={[4, 2.2, 0.4]} build={() => [put(block(0.3, 0.13, 0.12, 0.02), '#fff')]} /></group>)}</group>
      <mesh ref={rope} visible={false}><cylinderGeometry args={[0.018, 0.018, 1, 5]} /><meshStandardMaterial color="#e8d8b8" roughness={0.9} /></mesh>
      <group ref={claw} visible={false}><Solid build={() => [put(prism(0.09, 0.09, 0.1, 8), '#e8954a', [0, 0, 0], 1, [PI / 2, 0, 0]), ...[-1, 0, 1].map((i) => bone('#fff6e0', [i * 0.06, 0.02, 0.05], [i * 0.1, -0.07, 0.17], 0.032, 0.008))]} /></group>
      <group ref={fire} visible={false}>
        <Solid metal={0.3} build={() => [...pair((s) => [put(prism(0.07, 0.09, 0.4, 8), '#2f5a9a', [s * 0.14, 0.2, 0]), put(solid([[s * 0.16, 0.36, 0], [s * 0.62, 0.62, -0.1], [s * 0.6, 0.4, -0.08], [s * 0.2, 0.2, -0.02], [s * 0.3, 0.4, -0.06]]), '#e8b83a')])]} />
        <Lit color={[3, 1.5, 0.4]} build={() => pair((s) => [put(prism(0.07, 0.005, 0.7, 7), '#fff', [s * 0.14, -0.33, 0])])} />
      </group>
      <group ref={bed} visible={false}>
        <Solid rough={0.8} build={() => [put(block(1.1, 0.16, 2, 0.04), '#8a5a34', [0, 0.2, -0.72]), put(block(1.02, 0.18, 1.92, 0.07), '#f4f0fa', [0, 0.36, -0.72]), put(block(1.1, 0.62, 0.09, 0.03), '#8a5a34', [0, 0.42, -1.74]), put(block(0.66, 0.13, 0.36, 0.06), '#ffffff', [0, 0.49, -1.42]), ...pair((s) => [0.2, -1.64].map((z) => put(block(0.1, 0.2, 0.1, 0.02), '#6a4224', [s * 0.46, 0.1, z]))), put(block(1.1, 0.1, 0.72, 0.05), '#6a4ab8', [0, 0.47, -0.1]), put(block(0.12, 0.012, 0.12, 0.002), '#ffe066', [0.24, 0.525, -0.1], 1, [0, 0.7, 0])]} />
        <group ref={zs}>{[0, 1, 2].map((i) => <group key={i}><Lit color={[1.4, 1.6, 2.4]} build={() => [put(block(0.15, 0.025, 0.02, 0.004), '#fff', [0, 0.07, 0]), put(block(0.15, 0.025, 0.02, 0.004), '#fff', [0, -0.07, 0]), put(block(0.19, 0.025, 0.02, 0.004), '#fff', [0, 0, 0], 1, [0, 0, 0.75])]} /></group>)}</group>
      </group>
    </>
  )
}
