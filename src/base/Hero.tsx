import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { block, eye, type G, hull, pair, plate, prism, put, solid, star, type V3 } from './shape'
import { FORMS } from './forms'
import { lookOf } from './shapes3d'
import type { FormId, Game, HeroId } from './game'
import { MORE } from './people3d'
import { isOut, swingOf } from './blades.ts'
import { isBig, Thing } from './Held'
import type { Frame } from './acts'
import { type FighterId, FRIENDS } from './friends3d'
import { type WarId, warLook } from './war/looks'
import type { GuestId } from './guests'
import { spareRobot, useRobot } from '../robot/Robot'
import type { ItemId } from './items'
import { curved, sticker } from './faces2d'

/**
 * Four people to be, about 1.5 tall, facing +Z. Silhouettes and colours follow the web games
 * we grew up with; the build (plates, visor, slits of light) is the site's own robot's.
 */
export type Look = { body: G[]; head: G[]; glow: G[]; glowColor: V3; arm: (s: 1 | -1) => G[]; leg: (s: 1 | -1) => G[]; headY: number; armAt: V3; legX: number; /** the hind legs of somebody on four feet */ legZ?: number; four?: true; /** the face is a sticker, and this is which */ sticker?: number }
const BLACK = '#0b0f18'
const LOOKS: Record<HeroId, () => Look> = {
  ...MORE,
  // a tin pot of a robot: the body is the head, a bolted porthole is the face, a valve sits on top
  tin: () => ({
    headY: 0.42, armAt: [0.47, 0.78, 0], legX: 0.18, glowColor: [0.9, 2.3, 2.5],
    body: [put(prism(0.42, 0.36, 0.14), '#d9c9a0', [0, 0.4, 0]), put(prism(0.3, 0.24, 0.1), '#5b6470', [0, 0.3, 0]), ...pair((s) => [put(block(0.14, 0.16, 0.24), '#d9c9a0', [s * 0.36, 0.38, 0], 1, [0, 0, s * 0.2])])],
    head: [
      put(prism(0.37, 0.44, 0.52), '#3f9fb0', [0, 0.3, 0]), put(prism(0.2, 0.37, 0.18), '#4fb4c4', [0, 0.64, 0]), put(prism(0.405, 0.41, 0.05), '#2c6f80', [0, 0.53, 0]),
      // porthole: hood, ring, glass, bolts
      put(prism(0.35, 0.37, 0.16), '#2c6f80', [0, 0.31, 0.32], 1, [Math.PI / 2, 0, 0]), put(new THREE.TorusGeometry(0.325, 0.045, 4, 8).rotateZ(Math.PI / 8).toNonIndexed(), '#e07a3a', [0, 0.31, 0.42]), put(prism(0.29, 0.29, 0.05), BLACK, [0, 0.31, 0.4], 1, [Math.PI / 2, 0, 0]),
      ...Array.from({ length: 8 }, (_, i) => put(prism(0.026, 0.026, 0.03, 6), '#ffe0b0', [Math.cos((i * Math.PI) / 4) * 0.318, 0.31 + Math.sin((i * Math.PI) / 4) * 0.318, 0.465], 1, [Math.PI / 2, 0, 0])),
      put(block(0.4, 0.05, 0.1), '#e07a3a', [0, 0.63, 0.35], 1, [0.35, 0, 0]),
      // valve
      put(prism(0.1, 0.12, 0.12), '#d9c9a0', [0, 0.77, 0]), put(prism(0.16, 0.2, 0.1), '#e07a3a', [0.03, 0.87, 0], 1, [0, 0, -0.28]), put(prism(0.09, 0.11, 0.06), '#d9c9a0', [0.05, 0.94, 0], 1, [0, 0, -0.28]),
      // side plates, seams, pack
      ...pair((s) => [put(prism(0.13, 0.15, 0.1), '#d9c9a0', [s * 0.44, 0.35, 0], 1, [0, 0, -s * Math.PI / 2]), put(prism(0.07, 0.07, 0.06), '#e07a3a', [s * 0.5, 0.35, 0], 1, [0, 0, -s * Math.PI / 2]), put(plate([[-0.09, -0.14], [0.09, -0.14], [0.07, 0.12], [-0.07, 0.12]], 0.03), '#5cc3d2', [s * 0.33, 0.3, -0.27], 1, [-0.13, s * 2.36, 0]), put(prism(0.055, 0.075, 0.16), '#8b98a6', [s * 0.11, 0.14, -0.47])]),
      put(block(0.4, 0.38, 0.17, 0.05), '#2c6f80', [0, 0.35, -0.42]), put(block(0.26, 0.09, 0.05), '#d9c9a0', [0, 0.44, -0.51]), ...[0, 1, 2].map((i) => put(block(0.2, 0.022, 0.03), BLACK, [0, 0.34 - i * 0.05, -0.51])),
    ],
    glow: [...pair((s) => [eye(s, 0.1, 0.33, 0.435, 0.095, 0.17, 0.12, 0)]), put(block(0.07, 0.03, 0.02), '#fff', [0.1, 0.44, -0.54])],
    arm: (s) => [put(prism(0.055, 0.055, 0.14, 6), '#5b6470', [s * 0.04, -0.09, 0], 1, [0, 0, s * 0.25]), put(block(0.13, 0.17, 0.14), '#3f9fb0', [s * 0.08, -0.21, 0], 1, [0, 0, s * 0.15]), put(block(0.14, 0.04, 0.15), '#d9c9a0', [s * 0.095, -0.29, 0], 1, [0, 0, s * 0.15]), ...[-1, 1].map((k) => put(block(0.05, 0.13, 0.09), '#e07a3a', [s * 0.1 + k * 0.048, -0.36, 0.02], 1, [0, 0, -k * 0.2]))],
    leg: () => [put(prism(0.06, 0.06, 0.16, 6), '#5b6470', [0, -0.08, 0]), put(prism(0.09, 0.1, 0.05), '#d9c9a0', [0, -0.12, 0]), put(hull([[0.11, -0.15, -0.1], [0.14, -0.33, -0.13], [0.15, -0.33, 0.24], [0.11, -0.26, 0.25], [0.09, -0.16, 0.08]]), '#3f9fb0'), put(block(0.32, 0.05, 0.42), '#d9c9a0', [0, -0.335, 0.055]), put(block(0.2, 0.06, 0.09), '#e07a3a', [0, -0.25, 0.21], 1, [0.5, 0, 0])],
  }),
  // a digger: wedge snout with a red gem of a nose, bib plate, lamp helmet, steel claws
  mole: () => ({
    headY: 0.72, armAt: [0.38, 0.68, 0.03], legX: 0.17, glowColor: [2.7, 1.9, 0.7],
    body: [
      put(hull([[0.3, 0.8, 0.1], [0.28, 0.8, -0.2], [0.41, 0.52, 0.14], [0.4, 0.5, -0.24], [0.2, 0.52, 0.34], [0.3, 0.26, 0.2], [0.3, 0.26, -0.2], [0.15, 0.78, 0.26]]), '#8a5a3c'),
      put(hull([[0.425, 0.5, 0.14], [0.415, 0.5, -0.25], [0.21, 0.52, 0.36], [0.32, 0.23, 0.22], [0.32, 0.23, -0.22]]), '#2f62b8'),
      put(plate([[-0.17, -0.13], [0.17, -0.13], [0.14, 0.13], [-0.14, 0.13]], 0.05), '#3b74cf', [0, 0.62, 0.325], 1, [-0.22, 0, 0]), put(plate([[-0.09, -0.05], [0.09, -0.05], [0.09, 0.05], [0.06, 0.02], [-0.06, 0.02], [-0.09, 0.05]], 0.03), '#244e96', [0, 0.6, 0.36], 1, [-0.22, 0, 0]),
      ...pair((s) => [put(block(0.09, 0.26, 0.05), '#2f62b8', [s * 0.2, 0.78, 0.2], 1, [-0.75, 0, -s * 0.12]), put(prism(0.045, 0.045, 0.04, 6), '#ffd23d', [s * 0.13, 0.72, 0.335], 1, [Math.PI / 2 - 0.22, 0, 0]), put(block(0.1, 0.15, 0.2), '#e0a51f', [s * 0.41, 0.42, 0], 1, [0, 0, s * 0.12])]),
      // spade
      put(prism(0.028, 0.028, 0.8, 6), '#a5673c', [0.06, 0.7, -0.36], 1, [0, 0, 0.5]), put(plate([[-0.11, 0.13], [0.11, 0.13], [0.11, -0.05], [0, -0.19], [-0.11, -0.05]], 0.02), '#c3ccd6', [-0.2, 1.17, -0.36], 1, [0, 0, 0.5 + Math.PI]), put(block(0.18, 0.05, 0.05), '#e0a51f', [0.255, 0.35, -0.36], 1, [0, 0, 0.5]),
    ],
    head: [
      put(hull([[0.22, 0.52, -0.16], [0.36, 0.34, -0.2], [0.38, 0.24, 0.08], [0.26, 0.04, -0.18], [0.24, 0.04, 0.16], [0.24, 0.44, 0.2]]), '#8a5a3c'),
      // muzzle in two plates, visor above
      put(hull([[0.31, 0.24, 0.16], [0.25, 0.06, 0.18], [0.16, 0.05, 0.33], [0.14, 0.24, 0.39], [0.29, 0.13, 0.24]]), '#fbe6c8'), put(hull([[0.12, 0.09, 0.355], [0.1, 0.03, 0.33], [0.15, 0.06, 0.2], [0.1, 0.03, 0.18]]), '#e2c496'), put(block(0.2, 0.014, 0.02, 0.003), '#5a3524', [0, 0.095, 0.365]),
      put(hull([[0.33, 0.44, 0.1], [0.34, 0.27, 0.14], [0.14, 0.45, 0.31], [0.14, 0.26, 0.36]]), BLACK),
      put(new THREE.IcosahedronGeometry(0.12, 0), '#e5262d', [0, 0.25, 0.43], [1.05, 0.95, 0.9], [0.3, 0.2, 0]), put(new THREE.IcosahedronGeometry(0.03, 0), '#ff9a90', [-0.045, 0.31, 0.51]),
      ...pair((s) => [put(plate([[-0.06, -0.06], [0.07, -0.02], [0.05, 0.1], [-0.05, 0.08]].map(([a, b]) => [a * s, b] as [number, number]), 0.06), '#8a5a3c', [s * 0.37, 0.42, -0.08]), put(plate([[-0.03, -0.03], [0.035, 0], [0.02, 0.06], [-0.02, 0.05]].map(([a, b]) => [a * s, b] as [number, number]), 0.02), '#ffb9a8', [s * 0.37, 0.42, -0.03])]),
      put(hull([[0.36, 0.46, 0.14], [0.37, 0.46, -0.24], [0.14, 0.46, 0.33], [0.24, 0.66, 0.08], [0.24, 0.66, -0.18], [0.1, 0.72, -0.05]]), '#ffc93c'), put(hull([[0.4, 0.47, 0.16], [0.4, 0.47, -0.26], [0.17, 0.47, 0.42], [0.4, 0.43, 0.16], [0.4, 0.43, -0.26], [0.17, 0.43, 0.42]]), '#e0a51f'), put(block(0.1, 0.06, 0.42), '#e0a51f', [0, 0.72, -0.06]),
      put(prism(0.085, 0.11, 0.1), '#5b6470', [0, 0.59, 0.27], 1, [Math.PI / 2 - 0.35, 0, 0]),
    ],
    glow: [...pair((s) => [eye(s, 0.17, 0.355, 0.345, 0.12, 0.085, 0.2, 0.32)]), put(prism(0.068, 0.068, 0.02), '#fff', [0, 0.608, 0.322], 1, [Math.PI / 2 - 0.35, 0, 0])],
    arm: (s) => [put(block(0.17, 0.13, 0.19), '#ffc93c', [s * 0.03, 0, 0], 1, [0, 0, -s * 0.3]), put(block(0.13, 0.2, 0.14), '#8a5a3c', [s * 0.05, -0.15, 0], 1, [0, 0, s * 0.1]), put(block(0.18, 0.11, 0.17), '#5b6470', [s * 0.07, -0.28, 0.02]), ...[-1, 0, 1].map((i) => put(solid([[-0.022, 0, 0.03], [0.022, 0, 0.03], [-0.022, 0, -0.03], [0.022, 0, -0.03], [0, -0.15, 0.05]]), '#e6ecf2', [s * 0.07 + i * 0.058, -0.32, 0.05], 1, [-0.25, 0, 0]))],
    leg: () => [put(prism(0.13, 0.12, 0.14), '#2f62b8', [0, -0.06, 0]), put(block(0.2, 0.05, 0.2), '#244e96', [0, -0.13, 0]), put(hull([[0.11, -0.15, -0.1], [0.14, -0.33, -0.13], [0.15, -0.33, 0.24], [0.1, -0.24, 0.26], [0.09, -0.15, 0.06]]), '#d8453c'), put(block(0.32, 0.05, 0.42), '#3a2f36', [0, -0.335, 0.055])],
  }),
  // a pointy-eared kid in plates: purple hood with a knot, orange waistcoat, big trainers
  elf: () => ({
    headY: 0.82, armAt: [0.26, 0.77, 0], legX: 0.12, glowColor: [2.7, 1.9, 0.5],
    body: [
      put(hull([[0.18, 0.82, 0.12], [0.18, 0.82, -0.13], [0.22, 0.68, 0.14], [0.22, 0.66, -0.16], [0.19, 0.5, 0.13], [0.19, 0.5, -0.13], [0, 0.7, 0.19]]), '#fff8ea'), put(plate(star(0.08, 0.036), 0.02, 0.006), '#f0862e', [0, 0.665, 0.19]),
      ...pair((s) => [put(solid([[0.08, 0.83, 0.16], [0.21, 0.83, 0.13], [0.255, 0.68, 0.16], [0.11, 0.69, 0.215], [0.235, 0.5, 0.15], [0.13, 0.5, 0.18], [0.24, 0.68, 0.05], [0.21, 0.5, 0.05], [0.2, 0.83, 0.03]].map(([x, y, z]) => [x * s, y, z] as V3)), '#f0862e'), put(block(0.03, 0.27, 0.03), '#c9601a', [s * 0.105, 0.66, 0.205], 1, [0, 0, s * 0.03])]),
      put(hull([[0.21, 0.83, 0], [0.21, 0.83, -0.16], [0.25, 0.67, 0], [0.25, 0.67, -0.19], [0.22, 0.5, 0], [0.22, 0.5, -0.17]]), '#f0862e'), put(plate([[-0.12, 0.12], [0.12, 0.12], [0.08, -0.12], [-0.08, -0.12]], 0.03), '#c9601a', [0, 0.67, -0.185]),
      put(hull([[0.22, 0.52, 0.14], [0.22, 0.52, -0.15], [0.25, 0.37, 0.15], [0.25, 0.37, -0.16]]), '#5b3fb0'), put(block(0.47, 0.055, 0.34), '#3a2f56', [0, 0.51, 0]), put(block(0.1, 0.075, 0.04), '#ffd23d', [0, 0.51, 0.18]),
    ],
    head: [
      put(hull([[0.3, 0.44, 0.1], [0.32, 0.4, -0.2], [0.33, 0.24, 0.1], [0.27, 0.08, -0.14], [0.2, 0.08, 0.16], [0.09, 0, 0.21], [0.16, 0.4, 0.27], [0.15, 0.2, 0.29]]), '#ffc48a'),
      // visor cut to a V, like the robot's
      put(plate([[-0.25, 0.1], [-0.05, 0.02], [0, -0.04], [0.05, 0.02], [0.25, 0.1], [0.22, -0.05], [0.09, -0.13], [0, -0.17], [-0.09, -0.13], [-0.22, -0.05]], 0.05), BLACK, [0, 0.27, 0.275]),
      put(hull([[0.05, 0.06, 0.27], [0.03, 0, 0.235], [0.09, 0.05, 0.2], [0, 0.09, 0.29]]), '#f3ab6c'),
      ...pair((s) => [
        put(solid([[0.28, 0.34, 0.04], [0.28, 0.17, 0.03], [0.3, 0.27, -0.09], [0.3, 0.24, 0.09], [0.74, 0.47, -0.1]].map(([x, y, z]) => [x * s, y, z] as V3)), '#ffc48a'), put(solid([[0.32, 0.31, 0.065], [0.32, 0.23, 0.085], [0.62, 0.41, -0.025], [0.34, 0.26, 0.05]].map(([x, y, z]) => [x * s, y, z] as V3)), '#e07a4a'),
        put(plate([[0, 0], [0.09, 0.03], [0.07, -0.06], [0.01, -0.07]].map(([a, b]) => [a * s, b] as [number, number]), 0.03), '#ffd9ae', [s * 0.17, 0.12, 0.215], 1, [0, s * 0.55, 0]),
      ]),
      put(hull([[0.35, 0.36, 0.12], [0.37, 0.34, -0.2], [0.15, 0.4, 0.31], [0.26, 0.6, 0.06], [0.28, 0.58, -0.18], [0.1, 0.64, 0.12], [0.16, 0.34, -0.33], [0.1, 0.62, -0.2]]), '#6a45c0'), put(hull([[0.375, 0.41, 0.13], [0.385, 0.39, -0.21], [0.16, 0.45, 0.335], [0.375, 0.34, 0.13], [0.385, 0.32, -0.21], [0.16, 0.38, 0.335], [0.17, 0.33, -0.35], [0.17, 0.4, -0.35]]), '#4a2f94'),
      put(solid([[-0.03, 0.44, 0.33], [0.03, 0.44, 0.33], [-0.02, 0.65, 0.12], [0.02, 0.65, 0.12], [0, 0.73, 0.04], [0, 0.63, -0.16]]), '#8a66e0'),
      put(block(0.12, 0.12, 0.1), '#8a66e0', [-0.24, 0.37, -0.33]), put(plate([[0, 0.05], [-0.34, 0.12], [-0.27, 0.01], [-0.36, -0.06], [0, -0.05]], 0.03), '#6a45c0', [-0.27, 0.35, -0.35], 1, [0, 0.35, 0.25]), put(plate([[0, 0.05], [-0.28, 0.08], [-0.22, 0], [-0.29, -0.07], [0, -0.04]], 0.03), '#4a2f94', [-0.26, 0.32, -0.36], 1, [0, 0.3, 0.85]),
    ],
    glow: [...pair((s) => [eye(s, 0.135, 0.26, 0.315, 0.13, 0.075, 0.38, 0.12)]), put(plate(star(0.055, 0.022, 4), 0.02, 0.004), '#fff', [0, 0.525, 0.285], 1, [-0.75, 0, 0])],
    arm: (s) => [put(block(0.14, 0.12, 0.16), '#fff8ea', [s * 0.02, -0.01, 0], 1, [0, 0, -s * 0.25]), put(block(0.085, 0.16, 0.09), '#ffc48a', [s * 0.045, -0.13, 0], 1, [0, 0, s * 0.12]), put(block(0.115, 0.07, 0.12), '#5b3fb0', [s * 0.06, -0.21, 0], 1, [0, 0, s * 0.12]), put(block(0.1, 0.11, 0.12), '#ffc48a', [s * 0.07, -0.29, 0.01])],
    leg: () => [put(block(0.2, 0.13, 0.22), '#5b3fb0', [0, 0.01, 0]), put(block(0.21, 0.035, 0.23), '#ffd23d', [0, -0.055, 0]), put(prism(0.06, 0.055, 0.14, 6), '#ffc48a', [0, -0.12, 0]), put(block(0.13, 0.05, 0.13), '#ffffff', [0, -0.175, 0]), put(hull([[0.09, -0.18, -0.1], [0.11, -0.31, -0.12], [0.12, -0.31, 0.21], [0.09, -0.24, 0.22], [0.07, -0.18, 0.06]]), '#d8342f'), put(block(0.26, 0.05, 0.38), '#ffffff', [0, -0.335, 0.05]), put(block(0.15, 0.05, 0.08), '#ffffff', [0, -0.265, 0.18], 1, [0.45, 0, 0])],
  }),
  // a hero from another star: white and blue suit, black swept hair, headset, red scarf
  nova: () => ({
    headY: 0.84, armAt: [0.27, 0.79, 0], legX: 0.125, glowColor: [0.5, 1.8, 2.9],
    body: [
      put(hull([[0.21, 0.83, 0.1], [0.21, 0.83, -0.13], [0.24, 0.7, 0.13], [0.23, 0.68, -0.17], [0.17, 0.48, 0.12], [0.17, 0.48, -0.12], [0.07, 0.72, 0.2]]), '#f4f8fc'),
      ...pair((s) => [put(solid([[0.06, 0.8, 0.165], [0.2, 0.82, 0.13], [0.235, 0.7, 0.155], [0.08, 0.66, 0.215], [0.2, 0.6, 0.15], [0.06, 0.8, 0.1], [0.2, 0.7, 0.05]].map(([x, y, z]) => [x * s, y, z] as V3)), '#dfe8f2'), put(plate([[0, 0.17], [0.05, 0.17], [0.1, 0], [0.06, -0.16], [0.02, -0.16], [0.05, 0]].map(([a, b]) => [a * s, b] as [number, number]), 0.03), '#2f7fe0', [s * 0.13, 0.64, 0.165], 1, [0, s * 0.35, 0])]),
      put(block(0.42, 0.09, 0.32), '#2f7fe0', [0, 0.47, 0]), put(plate([[-0.06, 0.04], [0.06, 0.04], [0.035, -0.05], [-0.035, -0.05]], 0.03), '#ffd23d', [0, 0.475, 0.175]), put(hull([[0.18, 0.44, 0.12], [0.18, 0.44, -0.13], [0.2, 0.36, 0.12], [0.2, 0.36, -0.13]]), '#f4f8fc'),
      put(block(0.3, 0.3, 0.13), '#dfe8f2', [0, 0.68, -0.22]), put(block(0.2, 0.05, 0.03), '#2f7fe0', [0, 0.74, -0.29]), ...pair((s) => [put(prism(0.04, 0.055, 0.1), '#5b6470', [s * 0.09, 0.5, -0.23])]),
      put(prism(0.19, 0.23, 0.12), '#e5383b', [0, 0.86, 0]), put(plate([[0, 0.06], [-0.36, 0.13], [-0.29, 0.01], [-0.38, -0.08], [0, -0.06]], 0.025), '#e5383b', [-0.15, 0.84, -0.17], 1, [0, 0.75, 0.3]), put(plate([[0, 0.05], [-0.28, 0.07], [-0.22, -0.01], [-0.29, -0.08], [0, -0.05]], 0.025), '#b8262b', [-0.12, 0.81, -0.2], 1, [0, 0.95, 0.75]),
    ],
    head: [
      put(hull([[0.28, 0.44, 0.1], [0.3, 0.4, -0.18], [0.3, 0.22, 0.1], [0.24, 0.08, -0.12], [0.18, 0.08, 0.15], [0.08, 0.01, 0.2], [0.15, 0.4, 0.26], [0.13, 0.2, 0.28]]), '#f4f8fc'),
      put(plate([[-0.23, 0.12], [0.23, 0.12], [0.21, -0.04], [0.08, -0.12], [-0.08, -0.12], [-0.21, -0.04]], 0.06), BLACK, [0, 0.27, 0.262]), put(hull([[0.07, 0.11, 0.265], [0.04, 0.02, 0.23], [0.12, 0.09, 0.2]]), '#dfe8f2'),
      ...pair((s) => [put(plate([[0, 0], [0.1, 0.04], [0.08, -0.07], [0, -0.09]].map(([a, b]) => [a * s, b] as [number, number]), 0.03), '#2f7fe0', [s * 0.15, 0.12, 0.21], 1, [0, s * 0.6, 0])]),
      // hair in blades
      put(hull([[0.32, 0.36, 0.08], [0.34, 0.3, -0.2], [0.14, 0.46, 0.27], [0.24, 0.6, 0.02], [0.24, 0.56, -0.2], [0.08, 0.62, 0.1], [0.15, 0.22, -0.32]]), '#1c2233'),
      ...([[-0.2, 0.47, 0.2, -0.27, 0.24, 0.3], [-0.08, 0.49, 0.26, -0.1, 0.27, 0.35], [0.05, 0.5, 0.26, 0.07, 0.31, 0.35], [0.18, 0.47, 0.21, 0.25, 0.25, 0.3], [-0.24, 0.52, 0, -0.42, 0.72, -0.12], [-0.08, 0.58, 0.02, -0.17, 0.86, -0.14], [0.09, 0.58, 0, 0.12, 0.84, -0.2], [0.24, 0.52, -0.02, 0.4, 0.66, -0.2], [-0.18, 0.42, -0.24, -0.34, 0.42, -0.5], [0.16, 0.42, -0.24, 0.28, 0.46, -0.52], [0, 0.34, -0.3, 0, 0.22, -0.54]] as number[][]).map(([x, y, z, tx, ty, tz], i) => put(solid([[x - 0.13, y, z], [x + 0.13, y, z], [x, y + 0.1, z - 0.07], [x, y - 0.09, z - 0.1], [x, y, z + 0.06], [x + (tx - x) * 0.8, y + (ty - y) * 0.8, z + (tz - z) * 0.8]]), i % 2 ? '#28304a' : '#1c2233')),
      ...pair((s) => [put(prism(0.12, 0.14, 0.09), '#f4f8fc', [s * 0.35, 0.29, -0.03], 1, [0, 0, -s * Math.PI / 2]), put(prism(0.1, 0.1, 0.04), '#2f7fe0', [s * 0.395, 0.29, -0.03], 1, [0, 0, -s * Math.PI / 2]), put(solid([[0.36, 0.38, -0.08], [0.38, 0.38, 0.02], [0.36, 0.36, -0.02], [0.44, 0.64, -0.14], [0.4, 0.38, -0.04]].map(([x, y, z]) => [x * s, y, z] as V3)), '#f4f8fc')]),
      put(new THREE.TorusGeometry(0.4, 0.045, 4, 7, Math.PI).toNonIndexed(), '#f4f8fc', [0, 0.33, -0.05]),
    ],
    glow: [...pair((s) => [eye(s, 0.115, 0.265, 0.335, 0.115, 0.09, 0.22, 0.1), put(prism(0.06, 0.06, 0.03), '#fff', [s * 0.42, 0.29, -0.03], 1, [0, 0, -s * Math.PI / 2])]), put(plate([[0, 0.05], [0.04, 0], [0, -0.05], [-0.04, 0]], 0.02, 0.004), '#fff', [0, 0.7, 0.21])],
    arm: (s) => [put(hull([[0.09, 0.06, 0.08], [0.09, 0.06, -0.08], [0.1, -0.05, 0.09], [0.1, -0.05, -0.09]]), '#2f7fe0', [s * 0.03, 0, 0], 1, [0, 0, -s * 0.25]), put(block(0.1, 0.16, 0.11), '#f4f8fc', [s * 0.045, -0.12, 0], 1, [0, 0, s * 0.1]), put(block(0.13, 0.1, 0.14), '#2f7fe0', [s * 0.06, -0.21, 0], 1, [0, 0, s * 0.1]), put(block(0.1, 0.1, 0.12), '#5b6470', [s * 0.07, -0.3, 0.01])],
    leg: () => [put(block(0.16, 0.17, 0.18), '#f4f8fc', [0, -0.04, 0]), put(block(0.12, 0.09, 0.06), '#2f7fe0', [0, -0.09, 0.09]), put(block(0.17, 0.09, 0.19), '#2f7fe0', [0, -0.18, 0]), put(hull([[0.09, -0.2, -0.1], [0.11, -0.31, -0.12], [0.12, -0.31, 0.21], [0.08, -0.24, 0.22], [0.07, -0.19, 0.06]]), '#f4f8fc'), put(block(0.26, 0.05, 0.38), '#2f7fe0', [0, -0.335, 0.05])],
  }),
}
/** the same robot dressed for deep water: yellow plates, a brass collar, a dome, two bottles and flippers */
export const DIVING = 9
const repaint = (list: G[]) => list.map((g) => {
  const [c, k, to] = [g.attributes.color, new THREE.Color(), new THREE.Color()]
  const table = ([['#3f9fb0', '#ffc42e'], ['#4fb4c4', '#ffd65a'], ['#2c6f80', '#2b3f6b'], ['#5cc3d2', '#ffe08a'], ['#e07a3a', '#c8893a']] as const).map(([a, b]) => [new THREE.Color(a), b] as const)
  for (let i = 0; i < c.count; i++) { k.fromBufferAttribute(c, i); const hit = table.find(([a]) => Math.abs(a.r - k.r) + Math.abs(a.g - k.g) + Math.abs(a.b - k.b) < 0.02); if (hit) { to.set(hit[1]); c.setXYZ(i, to.r, to.g, to.b) } }
  return g
})
const diver = (): Look => {
  const dry = LOOKS.tin()
  const hose = (s: number): V3[] => [[s * 0.15, 0.62, -0.62], [s * 0.42, 0.8, -0.5], [s * 0.56, 0.6, -0.1], [s * 0.45, 0.24, 0.32], [s * 0.2, 0.1, 0.46]]
  return {
    ...dry, glowColor: [1.1, 2.4, 2.6],
    body: [...repaint(dry.body), put(prism(0.45, 0.45, 0.09), '#2a3040', [0, 0.33, 0]), ...Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.5; return put(block(0.13, 0.13, 0.08, 0.02), i === 3 ? '#e0b040' : '#77808c', [Math.sin(a) * 0.45, 0.33, Math.cos(a) * 0.45], 1, [0, a, 0]) })],
    head: [
      ...repaint(dry.head),
      // the collar, bolted down, and a lamp on a bracket
      put(new THREE.TorusGeometry(0.455, 0.05, 5, 12).rotateX(Math.PI / 2).toNonIndexed(), '#c8893a', [0, 0.06, 0]), ...Array.from({ length: 8 }, (_, i) => put(prism(0.035, 0.035, 0.04, 6), '#ffe0b0', [Math.cos(i * 0.785 + 0.39) * 0.46, 0.115, Math.sin(i * 0.785 + 0.39) * 0.46])),
      put(prism(0.09, 0.12, 0.17), '#2a3040', [0, 0.74, 0.3], 1, [Math.PI / 2, 0, 0]),
      // two bottles, a manifold, and the hoses round to the front
      ...pair((s) => [put(prism(0.14, 0.14, 0.52), s > 0 ? '#e5503a' : '#f0f4f8', [s * 0.16, 0.34, -0.62]), put(prism(0.05, 0.14, 0.1), s > 0 ? '#c23a2a' : '#c8d2dc', [s * 0.16, 0.65, -0.62]), put(prism(0.045, 0.045, 0.09, 6), '#c8893a', [s * 0.16, 0.73, -0.62]), put(block(0.03, 0.05, 0.3), '#2a3040', [s * 0.16, 0.34, -0.5]), ...hose(s).slice(1).map((q, i) => { const [a, b] = [new THREE.Vector3(...hose(s)[i]), new THREE.Vector3(...q)]; const d = b.clone().sub(a); return put(new THREE.CylinderGeometry(0.032, 0.032, d.length() + 0.03, 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).toNonIndexed(), '#2a3040', a.add(b).multiplyScalar(0.5).toArray() as V3) })]),
      put(block(0.42, 0.05, 0.06), '#c8893a', [0, 0.73, -0.62]), put(prism(0.09, 0.11, 0.1), '#2a3040', [0, 0.09, 0.47], 1, [Math.PI / 2, 0, 0]),
    ],
    glow: [...dry.glow, put(prism(0.075, 0.075, 0.03), '#fff', [0, 0.74, 0.4], 1, [Math.PI / 2, 0, 0])],
    arm: (s) => repaint(dry.arm(s)),
    leg: (s) => [...repaint(dry.leg(s)), put(solid([[-0.13, -0.34, 0.1], [0.13, -0.34, 0.1], [-0.13, -0.27, 0.1], [0.13, -0.27, 0.1], [-0.24, -0.35, 0.72], [0.24, -0.35, 0.72], [0, -0.35, 0.78], [0, -0.32, 0.7]]), '#ff7a3a'), ...[-1, 0, 1].map((i) => put(block(0.025, 0.03, 0.46, 0.005), '#d8552a', [i * 0.1, -0.315, 0.45], 1, [0.06, i * 0.17, 0]))],
  }
}
const LEG_Y = 0.36
const cache = new Map<string, { body: G; head: G; glow: G; arms: G[]; legs: G[]; look: Look }>()
function parts(id: HeroId | FormId | GuestId | FighterId | WarId, mode = 0) {
  let p = cache.get(id + mode)
  if (!p) {
    const look = id.startsWith('war-') ? warLook(id as WarId) : id in FORMS ? lookOf(id as FormId, mode) : id in FRIENDS ? FRIENDS[id as GuestId](mode) : id === 'tin' && mode === DIVING ? diver() : LOOKS[id as HeroId]()
    p = { look, body: mergeGeometries(look.body), head: mergeGeometries(look.head), glow: mergeGeometries(look.glow), arms: ([1, -1] as const).map((s) => mergeGeometries(look.arm(s))), legs: ([1, -1] as const).map((s) => mergeGeometries(look.leg(s))) }
    cache.set(id + mode, p)
  }
  return p
}
export const skin = new THREE.MeshPhysicalMaterial({ emissive: '#ffffff', emissiveIntensity: 0, vertexColors: true, metalness: 0.3, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.22, side: THREE.DoubleSide })

/** put somebody together before anybody asks for them */
export const ahead = (id: HeroId | FormId | GuestId) => void parts(id)
/** somebody standing still, in two pieces: a room full of them costs little */
const still = new Map<string, { solid: G; glow: G; color: V3 }>()
export function statue(id: HeroId | GuestId | FormId, mode = 0) {
  let s = still.get(id + mode)
  if (!s) {
    const { look, body, head, glow, arms, legs } = parts(id, mode)
    const at = (g: G, x: number, y: number, z: number, tilt = 0) => g.clone().rotateZ(tilt).translate(x, y, z)
    s = {
      solid: mergeGeometries([body, at(head, 0, look.headY, 0), ...arms.map((g, i) => at(g, look.armAt[0] * (i ? -1 : 1), look.armAt[1], look.armAt[2], (i ? -1 : 1) * 0.14)), ...legs.map((g, i) => at(g, look.legX * (i ? -1 : 1), LEG_Y, 0))]),
      glow: at(glow, 0, look.headY, 0),
      color: look.glowColor,
    }
    still.set(id + mode, s)
  }
  return s
}
/** the head that is not in the statue, for whoever takes a picture; null: nothing missing, or not there yet */
export function maskFor(id: string, headY = parts('g3').look.headY): THREE.Object3D | null {
  if (id === 'g18') {
    const face = new THREE.Mesh(curved(), paper())
    face.material.map = sticker(0, false)
    face.position.set(0, parts('g18').look.headY + STUCK[1], STUCK[2])
    return face
  }
  const m = id === 'g3' ? spareRobot('m2')?.model : null
  if (!m) return null
  m.position.set(0, headY + MASK_AT, 0.02)
  m.scale.setScalar(MASK_BY)
  return m
}
/** how high up a face is, and how much of it there is */
export function faceOf(id: HeroId | FormId | GuestId | FighterId | WarId, mode = 0) {
  const { head, look } = parts(id, mode)
  // on these shoulders it is a robot's
  if (id === 'g3') return { y: look.headY + MASK_AT + 0.06, size: 0.86 }
  // all of the face, and as much of the ears as fits
  if (look.sticker !== undefined) return { y: look.headY + 0.36, size: 0.86 }
  head.computeBoundingBox()
  const { min, max } = head.boundingBox!
  return { y: look.headY + (min.y + max.y) / 2, size: Math.max(max.y - min.y, (max.x - min.x) * 0.9) }
}
const paper = () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
const STUCK: V3 = [0, 0.25, 0.315]
let bent: THREE.BufferGeometry | null = null
/** a painted face: worn, and now and then the other one */
function Sticker({ mode }: { mode: number }) {
  const m = useMemo(paper, [])
  useFrame(({ clock }) => {
    const u = clock.elapsedTime % 4.2
    // the kind one blinks; the other one cannot stop laughing
    const map = sticker(mode, mode === 2 ? clock.elapsedTime % 0.5 < 0.25 : u < (mode === 1 ? 1.4 : 0.16))
    if (m.map !== map) { const first = !m.map; m.map = map; if (first) m.needsUpdate = true }
  })
  return <mesh geometry={(bent ??= curved())} material={m} position={STUCK} renderOrder={1} />
}
export type Pose = { pace: number; /** what the arms and legs are asked to do instead of walking */ frame?: Frame | null; /** hidden in first person */ show?: boolean; /** 0 … 4: legs, body, arms, head snap on one after the other */ built?: number; /** the same the other way: so many parts have left already */ gone?: number; /** arms out: flying, or swimming */ /** astride something */ sit?: boolean; glide?: number }
const NONE: ItemId[] = []
/** the robot's own head, on shoulders for once */
const [MASK_AT, MASK_BY] = [0.34, 0.36]
function Mask() {
  const { model } = useRobot('m2')
  return <group position={[0, MASK_AT, 0.02]} scale={MASK_BY}><primitive object={model} /></group>
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
export function Hero({ id, mode = 0, held = NONE, whirl = false, pose }: { id: HeroId | FormId | GuestId | FighterId | WarId; /** which shape of the change */ mode?: number; held?: ItemId[]; /** the propeller is on */ whirl?: boolean; pose: (root: THREE.Group, t: number) => Pose }) {
  const root = useRef<THREE.Group>(null)
  const whole = useRef<THREE.Group>(null)
  const moves = useRef<{ k: number; f: Frame | null }>({ k: 0, f: null })
  const torso = useRef<THREE.Group>(null)
  const chest = useRef<THREE.Mesh>(null)
  const head = useRef<THREE.Group>(null)
  const limbs = useRef<(THREE.Group | null)[]>([])
  const walked = useRef(0)
  const blades = useRef<THREE.Group>(null)
  const p = useMemo(() => parts(id, mode), [id, mode])
  useFrame(({ clock }, dt) => {
    if (!root.current || !torso.current || !head.current) return
    const t = clock.elapsedTime
    const { pace, show = true, built = 4, gone = 0, glide = 0, sit = false, frame = null } = pose(root.current, t)
    const lift = held.length > 0 && isBig(held[0])
    const on = (i: number) => { if (gone > i) return 0.001; const u = Math.max(0, Math.min(1, built - i)); return u < 1 ? Math.max(0.001, u * (1 + Math.sin(u * Math.PI) * 0.5)) : 1 }
    chest.current?.scale.setScalar(on(1))
    head.current.scale.setScalar(on(3))
    limbs.current.forEach((g, i) => g?.scale.setScalar(on(i < 2 ? 2 : 0)))
    root.current.visible = show
    if (blades.current) blades.current.rotation.y = t * 26
    walked.current += Math.min(dt, 0.1) * 10 * pace
    const w = walked.current
    torso.current.position.y = Math.abs(Math.sin(w)) * 0.05 * pace + Math.sin(t * 2.1) * 0.008
    torso.current.rotation.z = Math.sin(w) * 0.035 * pace
    head.current.rotation.set(Math.sin(t * 1.3) * 0.02, Math.sin(t * 0.7) * 0.09 * (1 - pace), 0)
    limbs.current.forEach((g, i) => {
      if (!g) return
      const s = i % 2 ? -1 : 1
      // the first thing goes in the right hand, the second in the left
      const full = i < 2 && !!held[i ? 0 : 1]
      g.rotation.x = Math.sin(w) * s * (i < 2 ? 0.65 : -0.75) * pace * (1 - glide * 0.6) * (full ? 0.4 : 1) - (full ? 0.55 : 0) + (i > 1 ? glide * 0.5 : 0)
      if (i < 2) g.rotation.z = p.look.four ? 0 : s * (0.14 + Math.sin(t * 2.1) * 0.02 + glide * 0.9)
      if (i > 1) g.rotation.z = sit ? s * 0.55 : 0
      if (sit) g.rotation.x = i > 1 ? -1.15 : -0.75
      if (i < 2 && full) {
        const id = held[i ? 0 : 1]
        const k = swingOf(id)
        // up and back, then right through
        if (k) { g.rotation.x = -0.55 + (k < 0 ? k * 1.9 : -1.9 + (1 - k) * 0.2 + k * 2.6); g.rotation.z += k * s * -0.5 }
        if (g.children[1]) g.children[1].visible = !isOut(id)
      }
      if (i < 2 && lift) g.rotation.set(-2.95 + Math.sin(w) * 0.05 * pace, 0, s * -0.12)
    })
    // a move eases in over the walk, and out again
    const m = moves.current
    if (frame) m.f = frame
    m.k = mix(m.k, frame ? 1 : 0, 1 - Math.exp(-Math.min(dt, 0.1) * (frame?.z === undefined ? 15 : 38)))
    if (whole.current) {
      const f = m.k > 0.01 ? m.f : null
      whole.current.position.set(0, f ? (f.y ?? 0) * m.k : 0, f ? (f.z ?? 0) * m.k : 0)
      whole.current.rotation.set(f ? (f.lean ?? 0) * m.k : 0, f ? (f.turn ?? 0) * m.k : 0, f ? (f.roll ?? 0) * m.k : 0)
      if (f && !p.look.four) {
        limbs.current.forEach((g, i) => {
          if (!g || (i < 2 && lift)) return
          const [x, z] = i < 2 ? f.arms[i] : f.legs[i - 2]
          g.rotation.x = mix(g.rotation.x, x, m.k)
          g.rotation.z = mix(g.rotation.z, z * (i % 2 ? -1 : 1), m.k)
        })
        if (f.head) { head.current.rotation.x = mix(head.current.rotation.x, f.head[0], m.k); head.current.rotation.y = mix(head.current.rotation.y, f.head[1], m.k) }
      }
    }
  })
  const { look } = p
  // where the head ends, whoever's it is
  const top = useMemo(() => { p.head.computeBoundingBox(); return p.head.boundingBox!.max.y }, [p])
  return (
    <group ref={root}>
      <group ref={whole}>
      <group ref={torso}>
        <mesh ref={chest} geometry={p.body} material={skin} castShadow />
        <group ref={head} position={[0, look.headY, 0]}>
          <mesh geometry={p.head} material={skin} castShadow />
          <mesh geometry={p.glow}>
            <meshBasicMaterial color={look.glowColor} toneMapped={false} />
          </mesh>
          {id === 'g3' && <Mask />}
          {look.sticker !== undefined && <Sticker mode={look.sticker} />}
          {whirl && <group ref={blades} position={[0, top - 0.02, 0]} scale={1.3}><Thing id="copter" /></group>}
        </group>
        {p.arms.map((g, i) => (
          <group key={i} ref={(o) => void (limbs.current[i] = o)} position={[look.armAt[0] * (i ? -1 : 1), look.armAt[1], look.armAt[2]]}>
            <mesh geometry={g} material={skin} castShadow />
            {held[i ? 0 : 1] && !isBig(held[0]) && <group position={[i ? -0.07 : 0.07, -0.33, 0.05]} rotation={[0.45, 0, 0]}><Thing id={held[i ? 0 : 1]} /></group>}
          </group>
        ))}
        {held[0] && isBig(held[0]) && <group position={[0, look.headY + top + 0.04, 0]}><Thing id={held[0]} /></group>}
      </group>
      {p.legs.map((g, i) => (
        <group key={i} ref={(o) => void (limbs.current[i + 2] = o)} position={[look.legX * (i ? -1 : 1), LEG_Y, look.legZ ?? 0]}>
          <mesh geometry={g} material={skin} castShadow />
        </group>
      ))}
      </group>
    </group>
  )
}

const bare = skin.clone()
bare.onBeforeCompile = () => { /* these are your own: never thinned out */ }
/** Your own two arms, in first person. Drawn small and close, so that they never go into a wall. */
export function OwnArms({ id, mode = 0, held = NONE, game }: { id: HeroId | FormId | GuestId | FighterId | WarId; mode?: number; held?: ItemId[]; game: Game }) {
  const root = useRef<THREE.Group>(null)
  const arms = useRef<(THREE.Group | null)[]>([])
  const p = useMemo(() => parts(id, mode), [id, mode])
  const lag = useRef({ yaw: 0, pitch: 0 })
  useFrame(({ camera, clock }, dt) => {
    const g = root.current
    if (!g) return
    g.visible = game.view === 'first' && !game.close && !game.hidden && !game.away && !game.morph && !game.shroom && !p.look.four && !game.ride
    if (!g.visible) return
    g.position.copy(camera.position)
    g.quaternion.copy(camera.quaternion)
    // they come round a little after the eyes do
    const l = lag.current
    const turn = Math.atan2(Math.sin(game.look.yaw - l.yaw), Math.cos(game.look.yaw - l.yaw))
    l.yaw += turn * Math.min(1, dt * 14)
    l.pitch += (game.look.pitch - l.pitch) * Math.min(1, dt * 14)
    const t = clock.elapsedTime
    const w = game.stride
    const reach = Math.max(0, 1 - (performance.now() - game.reached) / 420)
    const push = Math.sin(reach * Math.PI)
    const lift = held.length > 0 && isBig(held[0])
    arms.current.forEach((a, i) => {
      if (!a) return
      const s = i ? -1 : 1
      const full = !!held[i ? 0 : 1] || lift
      a.position.set(s * 0.42 - turn * 0.25, -0.25 + Math.sin(w + i * Math.PI) * 0.035 * game.pace + Math.sin(t * 1.9) * 0.008 + (full ? 0.03 : -0.05) + (i ? push * 0.12 : 0), 0.3 + (i ? push * 0.28 : 0) + Math.sin(w + i * Math.PI) * 0.05 * game.pace)
      a.rotation.set((full ? -1.3 : -1.12) + (game.look.pitch - l.pitch) * 0.3 - (i ? push * 0.25 : 0) - game.pace * 0.06, s * -0.12, s * -0.1)
      const k = swingOf(held[i ? 0 : 1])
      if (k) { a.rotation.x += k * 0.8; a.rotation.z += s * k * 0.35; a.position.z += Math.max(0, k) * 0.18 }
      if (a.children[1]) a.children[1].visible = !isOut(held[i ? 0 : 1])
    })
  })
  return (
    <group ref={root} visible={false}>
      <group rotation={[0, Math.PI, 0]} scale={0.3}>
        {p.arms.map((g, i) => (
          <group key={i} ref={(o) => void (arms.current[i] = o)}>
            <mesh geometry={g} material={bare} frustumCulled={false} />
            {held[i ? 0 : 1] && !isBig(held[0]) && <group position={[i ? -0.07 : 0.07, -0.33, 0.05]} rotation={[0.75, 0, 0]}><Thing id={held[i ? 0 : 1]} near /></group>}
          </group>
        ))}
        {held[0] && isBig(held[0]) && <group position={[0, -0.5, 1.1]}><Thing id={held[0]} near /></group>}
      </group>
    </group>
  )
}
