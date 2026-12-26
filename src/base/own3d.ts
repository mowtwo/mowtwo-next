import type { Look } from './Hero'
import { AMBER, face, flip, grow, hips, inked, INK_, MASK, MASK_ALL, masked, MORE, ORANGE, reaper, SASH, SKIN, slits, spike, visor } from './people3d'
import { block, bone, type G, hull, pair, plate, prism, put, rock, solid, torus, type V3 } from './shape'
import { FROSTED, slung, ZAN } from './souls3d'

/** The other shapes of the ones who have shapes of their own. The same person every time: their own parts, repainted, and whatever has grown on them. */
const PI = Math.PI
const blade = (c: string, pts: V3[]): G => put(solid(pts), c)
/** a tail in five joints: where it starts, which way it leans, how it curls */
const tail = (c: string, tip: string, lean: number, size = 1, up = 0): G[] => {
  const p = Array.from({ length: 6 }, (_, i): V3 => { const u = i / 5; return [Math.sin(lean) * (0.1 + u * 0.95) * size, 0.42 + up + (Math.cos(lean) * u * 0.85 + Math.sin(u * PI) * 0.12) * size, -0.18 - (Math.sin(u * PI * 0.8) * 0.62) * size] })
  return p.slice(1).map((b, i) => bone(i > 2 ? tip : c, p[i], b, (0.05 + Math.sin(((i + 0.6) / 5) * PI) * 0.055) * size, (i === 4 ? 0.006 : 0.05 + Math.sin(((i + 1.6) / 5) * PI) * 0.055) * size))
}

/* ------------------------------------------------ the one with the knife -- */
/** thin black blade, torn coat, and still his own face */
export const BANKAI = (): Look => grow({ ...masked(), glowColor: AMBER, head: reaper().head, glow: slits() }, 0.84)
const QUINCY = (): Look => {
  const l = grow({ ...masked(), glowColor: [0.5, 1.8, 3.2], head: inked(reaper(), {}).head, glow: slits() }, 0.84)
  const veins = (s: number): G[] => [[0.1, 0.96, 0.2, 0.2, 0.8, 0.2], [0.2, 0.8, 0.2, 0.12, 0.64, 0.2], [0.14, 0.9, 0.205, 0.05, 0.78, 0.225]].map(([a, b, c, d, e, f]) => bone('#6ad0ff', [s * a, b, c], [s * d, e, f], 0.014, 0.01))
  return {
    ...l,
    // one long, one short, and blue running through all of it
    body: [...l.body, ...slung(ZAN(), 1.05, -0.34), ...slung(ZAN(), 0.62, -0.38).map((g) => g.scale(-1, 1, 1)), ...pair(veins)],
    head: [...l.head, bone('#f6f4ee', [0.16, 0.42, 0.1], [0.3, 0.52, 0.12], 0.04, 0.03), bone('#f6f4ee', [0.3, 0.52, 0.12], [0.3, 0.66, 0.24], 0.03, 0.004), bone('#6ad0ff', [-0.24, 0.26, 0.17], [-0.2, 0.06, 0.18], 0.014, 0.01)],
    arm: (s) => [...l.arm(s), bone('#6ad0ff', [s * 0.12, -0.1, 0.08], [s * 0.1, -0.34, 0.07], 0.014, 0.012), put(torus(0.085, 0.014), '#6ad0ff', [s * 0.07, -0.3, 0], 1, [PI / 2, 0, 0])],
  }
}
const KING = (): Look => {
  const l = inked(BANKAI(), { [INK_]: '#f2f0fa', '#b81e2e': '#2a2440', [SASH]: '#2a2440', '#ffa24a': '#1c1a28' })
  const crown = Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.42; return blade(i % 2 ? '#2a2440' : '#f2f0fa', [[Math.sin(a) * 0.62 - 0.05, 1.12 + Math.cos(a) * 0.62, -0.4], [Math.sin(a) * 0.62 + 0.05, 1.12 + Math.cos(a) * 0.62, -0.4], [Math.sin(a) * 0.62, 1.12 + Math.cos(a) * 0.62, -0.36], [Math.sin(a) * 1.02, 1.12 + Math.cos(a) * 1.02, -0.46]]) })
  return {
    ...l, glowColor: [2.2, 1.4, 3.4], body: [...l.body, ...crown, put(torus(0.6, 0.018), '#c8a84a', [0, 1.12, -0.41])],
    // he sees a little more than he would like
    glow: [...l.glow, ...pair((s) => [put(plate([[-0.05, 0], [0, 0.022], [0.05, 0], [0, -0.022]], 0.02, 0.004), '#fff', [s * 0.09, 0.4, 0.26], 1, [-0.3, s * 0.3, s * 0.5])])],
    head: [...l.head, ...pair((s) => [bone('#f6f4ee', [s * 0.18, 0.4, 0.06], [s * 0.34, 0.6, 0.02], 0.036, 0.004)]), ...[[0, 0.38, -0.18, 0, -0.5, -0.42], [0.18, 0.36, -0.14, 0.3, -0.36, -0.36], [-0.18, 0.36, -0.14, -0.3, -0.36, -0.36]].map((p, i) => spike(i ? ORANGE : '#1c1a28', p, 0.14))],
  }
}

/* --------------------------------------------------- the captain of ice -- */
const PALE = ['#eefaff', '#bfe8fa', '#8fd2f2']
const wings = (size: number): G[] => pair((s) => [
  bone(PALE[1], [s * 0.12, 0.86, -0.2], [s * 0.7 * size, 1.42, -0.42], 0.055, 0.04), bone(PALE[1], [s * 0.7 * size, 1.42, -0.42], [s * 1.35 * size, 1.5, -0.56], 0.04, 0.008),
  ...[[0.5, 1.26, 0.52, 0.5], [0.72, 1.42, 0.86, 0.6], [0.94, 1.46, 1.16, 0.78], [1.16, 1.48, 1.42, 1]].map(([x, y, tx, ty], i) => blade(PALE[i % 3], [[s * (x - 0.12) * size, y, -0.4], [s * (x + 0.12) * size, y, -0.43], [s * x * size, y - 0.1, -0.36], [s * x * size, y - 0.1, -0.48], [s * tx * size, ty, -0.52]])),
])
const DRAKE = (): Look => {
  const l = MORE.frost()
  return {
    ...l, glowColor: [0.6, 2.5, 3],
    body: [...l.body, ...wings(1), ...Array.from({ length: 5 }, (_, i) => bone(PALE[i % 3], [0, 0.4 - i * 0.05, -0.2 - i * 0.18], [0, 0.35 - i * 0.05 + (i === 4 ? 0.12 : 0), -0.38 - i * 0.18], 0.08 - i * 0.014, 0.066 - i * 0.014)),
      // three flowers of four petals; when they are gone, so is he
      ...[-1, 0, 1].flatMap((k) => [0, 1, 2, 3].map((i) => put(plate([[0, 0], [0.05, 0.08], [0, 0.17], [-0.05, 0.08]], 0.02, 0.004), '#d8b8ff', [k * 0.36, 1.92 - Math.abs(k) * 0.1, -0.44], 1, [0, 0, (i * PI) / 2 + PI / 4])))],
    // the right hand is a dragon's head now
    arm: (s) => [...l.arm(s), ...(s < 0 ? [put(hull([[-0.16, -0.18, 0.1], [0.04, -0.18, 0.1], [-0.18, -0.36, 0.1], [0.05, -0.36, 0.1], [-0.06, -0.52, 0.06], [-0.06, -0.2, -0.12], [-0.06, -0.4, 0.2]]), PALE[1]), ...[-0.14, 0.02].map((x) => blade(PALE[0], [[x - 0.02, -0.18, 0], [x + 0.02, -0.18, 0], [x, -0.18, 0.05], [x * 1.6, 0.04, -0.1]]))] : [-1, 0, 1].map((k) => blade(PALE[0], [[0.02, -0.33, k * 0.05 - 0.02], [0.02, -0.33, k * 0.05 + 0.02], [0.1, -0.33, k * 0.05], [0.07, -0.5, k * 0.06]])))],
    leg: (s) => [...l.leg(s), ...[-1, 0, 1].map((k) => blade(PALE[0], [[k * 0.05 - 0.02, -0.3, 0.18], [k * 0.05 + 0.02, -0.3, 0.18], [k * 0.05, -0.25, 0.18], [k * 0.07, -0.31, 0.32]]))],
  }
}
const DRAKE_ALL = (): Look => { const l = grow(DRAKE(), 0.78); return { ...l, body: [...l.body, ...slung(FROSTED(), 1.25, -0.36)], head: [...l.head, ...pair((s) => [blade(PALE[1], flip(s, [[0.18, 0.5, 0.1], [0.24, 0.5, 0], [0.2, 0.42, 0.1], [0.44, 0.86, -0.12]]))]), blade('#c8a8ff', [[-0.05, 0.42, 0.29], [0.05, 0.42, 0.29], [0, 0.5, 0.3], [0, 0.36, 0.33]])] } }

/* ------------------------------------------------------- orange, always -- */
const SAGE = (): Look => {
  const l = MORE.ninja()
  return {
    ...l, glowColor: [3, 2, 0.3],
    body: [...l.body, ...pair((s) => [blade('#c8241c', flip(s, [[0.08, 0.86, 0.16], [0.25, 0.86, 0.04], [0.31, 0.5, 0.12], [0.16, 0.5, 0.2], [0.28, 0.5, -0.12], [0.22, 0.86, -0.12]])), blade('#c8241c', flip(s, [[0.14, 0.52, 0.18], [0.29, 0.52, 0.04], [0.36, 0.12, 0.1], [0.2, 0.12, 0.24], [0.34, 0.12, -0.14], [0.27, 0.5, -0.12]])),
      ...[0, 1, 2].map((i) => blade('#14161f', [[s * 0.37, 0.115, 0.14 - i * 0.12], [s * 0.37, 0.115, 0.06 - i * 0.12], [s * 0.3, 0.115, 0.1 - i * 0.12], [s * 0.35, 0.25, 0.1 - i * 0.12]]))]),
      put(hull([[0.24, 0.86, -0.12], [0.3, 0.5, -0.17], [0.36, 0.12, -0.24], [0.2, 0.12, -0.32], [0.18, 0.84, -0.2]]), '#c8241c'), put(prism(0.12, 0.12, 0.86, 10), '#e8dcc0', [0, 0.62, -0.36], 1, [0, 0, 1.05]), ...pair((s) => [put(prism(0.135, 0.135, 0.07, 10), '#7a2a1e', [s * 0.36, 0.62 + s * 0.205, -0.36], 1, [0, 0, 1.05])])],
    head: [...l.head, ...pair((s) => [put(plate([[-0.07, 0.05], [0.09, 0.09], [0.1, 0.02], [-0.05, -0.01]].map(([a, b]) => [a * s, b] as [number, number]), 0.02, 0.004), '#ff6a1c', [s * 0.15, 0.31, 0.318], 1, [0, s * 0.3, 0])])],
  }
}
const cloaked = (to: Record<string, string>, ears: string, tip: string, tails: G[], glow: V3): Look => {
  const l = inked(MORE.ninja(), to)
  return {
    ...l, glowColor: glow, body: [...l.body, ...tails],
    head: [...l.head, ...pair((s) => [blade(ears, flip(s, [[0.08, 0.56, 0.06], [0.26, 0.5, 0.02], [0.18, 0.54, -0.1], [0.34, 1.06, -0.06]])), blade(tip, flip(s, [[0.13, 0.58, 0.08], [0.23, 0.55, 0.05], [0.18, 0.6, 0.0], [0.31, 0.94, -0.02]]))])],
    arm: (s) => [...l.arm(s), ...[-1, 0, 1].map((k) => blade(tip, [[s * 0.05, -0.32, k * 0.05 - 0.022], [s * 0.05, -0.32, k * 0.05 + 0.022], [s * 0.12, -0.32, k * 0.05], [s * 0.09, -0.5, k * 0.065 + 0.03]]))],
  }
}
const TAILS3 = () => cloaked({ '#ff8420': '#e8402a', '#1d2433': '#a81e1c', '#ffcf2e': '#ff8a4a', '#ffdc5a': '#ffa05a', [SKIN]: '#ff7a5a', '#2f62b8': '#a81e1c' }, '#e8402a', '#ffb08a', [-0.75, 0, 0.75].flatMap((a) => tail('#e8402a', '#ffb08a', a, 1)), [3, 0.5, 0.3])
const TAILS9 = () => {
  const l = cloaked({ '#ff8420': '#ffb82a', '#1d2433': '#2a2018', '#d8302a': '#2a2018', '#ffcf2e': '#ffe06a', '#ffdc5a': '#fff0a0', [SKIN]: '#ffd86a', '#2f62b8': '#ffb82a' }, '#ffd23a', '#fff4b8', Array.from({ length: 9 }, (_, i) => tail('#ffb82a', '#fff0a0', (i - 4) * 0.34, 1.25 - Math.abs(i - 4) * 0.04)).flat(), [3.2, 1.6, 0.2])
  return { ...l, body: [...l.body, ...[-0.1, 0, 0.1].map((x) => put(block(0.035, 0.09, 0.02, 0.004), '#2a2018', [x, 0.78, 0.2])), put(torus(0.075, 0.014), '#2a2018', [0, 0.62, 0.2])] }
}

/* -------------------------------------------------------- the straw hat -- */
const puffs = (at: number[][]): G[] => at.map(([x, y, z, r]) => put(rock, '#ffffff', [x, y, z], r))
const GEAR2 = (): Look => { const l = inked(MORE.pirate(), { [SKIN]: '#ff8f80', '#d08a5a': '#e0604a' }); return { ...l, glowColor: [3, 0.8, 0.5], body: [...l.body, ...puffs([[0.36, 0.98, -0.12, 0.1], [0.5, 1.16, -0.2, 0.14], [-0.36, 0.96, -0.1, 0.09], [-0.52, 1.12, -0.22, 0.13], [0.1, 1.0, -0.34, 0.11], [-0.14, 1.2, -0.42, 0.15], [0.32, 0.4, -0.24, 0.08], [-0.34, 0.36, -0.2, 0.09]])], arm: (s) => [...l.arm(s), ...puffs([[s * 0.2, -0.16, -0.06, 0.06]])] } }
const bigFist = (c: string, line: string, k = 1): G[] => [
  put(hull([[0.3, 0.2, 0.3], [0.3, -0.24, 0.3], [-0.3, 0.2, 0.3], [-0.3, -0.24, 0.3], [0.3, 0.2, -0.26], [0.3, -0.24, -0.26], [-0.3, 0.2, -0.26], [-0.3, -0.24, -0.26], [0, 0.3, 0], [0, -0.32, 0.1]].map(([x, y, z]): V3 => [x * k, y * k, z * k])), c),
  ...[-0.21, -0.07, 0.07, 0.21].map((x) => put(block(0.13 * k, 0.2 * k, 0.16 * k, 0.04 * k), c, [x * k, -0.24 * k, 0.26 * k])), ...[-0.14, 0, 0.14].map((x) => put(block(0.014 * k, 0.2 * k, 0.17 * k, 0.003), line, [x * k, -0.24 * k, 0.27 * k])), put(block(0.36 * k, 0.12 * k, 0.12 * k, 0.04 * k), c, [0, -0.06 * k, 0.36 * k]),
]
const GEAR3 = (): Look => { const l = MORE.pirate(); return { ...l, arm: (s) => (s > 0 ? l.arm(s) : [...l.arm(s), bone(SKIN, [-0.04, -0.12, 0], [-0.16, -0.42, 0.06], 0.08, 0.2), ...bigFist(SKIN, '#d08a5a', 1.15).map((g) => g.translate(-0.22, -0.68, 0.1))]) } }
const GEAR4 = (): Look => {
  const l = MORE.pirate()
  const [dark, hot] = ['#4a1a26', '#c83a3a']
  return {
    ...l, headY: 1.0, armAt: [0.52, 0.92, 0], legX: 0.16, glowColor: [3, 0.7, 0.4],
    body: [
      put(hull([[0.46, 0.92, 0.16], [0.46, 0.92, -0.2], [0.42, 0.62, 0.26], [0.42, 0.62, -0.26], [0.22, 0.42, 0.2], [0.22, 0.42, -0.2], [0, 0.78, 0.34], [0, 1.02, 0]]), SKIN), ...hips('#3a62b8', '#ffcf3a'),
      // black to the elbows and up to the collar, in tongues of flame
      ...pair((s) => [blade(dark, flip(s, [[0.2, 0.98, 0.14], [0.48, 0.94, 0.1], [0.48, 0.62, 0.2], [0.44, 0.72, 0.28], [0.3, 0.86, 0.3], [0.48, 0.9, -0.1]])), ...[0, 1, 2].map((i) => blade(hot, flip(s, [[0.4 - i * 0.09, 0.84, 0.26], [0.34 - i * 0.09, 0.84, 0.29], [0.37 - i * 0.09, 0.8, 0.31], [0.35 - i * 0.09, 0.56 + i * 0.04, 0.32]])))]),
      // and a scarf of steam
      ...Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * PI * 2; return put(rock, '#ffffff', [Math.cos(a) * 0.42, 1.02 + Math.sin(a * 2) * 0.03, Math.sin(a) * 0.3 - 0.02], 0.13 + (i % 3) * 0.02) }), ...puffs([[0.5, 1.2, -0.3, 0.14], [0.66, 1.4, -0.36, 0.17], [-0.5, 1.2, -0.3, 0.14], [-0.66, 1.4, -0.36, 0.17]]),
    ],
    arm: (s) => [bone(dark, [0, 0, 0], [s * 0.12, -0.24, 0], 0.16, 0.17), ...bigFist(dark, hot, 0.62).map((g) => g.translate(s * 0.16, -0.4, 0.02))],
  }
}
const GEAR5 = (): Look => {
  const w = '#fbf8ff'
  const l = inked(MORE.pirate(), { '#d8302a': w, '#3a62b8': w, '#ffcf3a': '#a88ae8', '#ffd23d': '#a88ae8', '#171922': w, '#c08a4a': '#e8e0f4', '#8a5a2a': '#d8cce8', '#f0c25a': w, '#f6d070': w })
  return {
    ...l, glowColor: [3, 0.6, 0.5],
    // the hat stays on the back; the hair has become a fire that is having fun
    head: [face(), visor(), ...l.head.slice(2, 4), put(hull([[0.34, 0.36, 0.08], [0.36, 0.28, -0.2], [0.14, 0.46, 0.27], [0.26, 0.62, 0.02], [0.26, 0.58, -0.2], [0.08, 0.66, 0.1], [0.16, 0.2, -0.32]]), w), ...[[-0.2, 0.52, 0.12, -0.46, 0.92, 0.1], [0.2, 0.52, 0.12, 0.44, 0.96, 0.1], [-0.06, 0.58, 0.12, -0.16, 1.12, 0.06], [0.1, 0.58, 0.1, 0.16, 1.2, 0.02], [0, 0.56, -0.1, 0.02, 1.06, -0.24], [-0.24, 0.46, -0.08, -0.6, 0.72, -0.14], [0.24, 0.46, -0.08, 0.6, 0.74, -0.14], [-0.16, 0.36, -0.2, -0.46, 0.44, -0.46], [0.16, 0.36, -0.2, 0.46, 0.44, -0.46], [-0.12, 0.5, 0.24, -0.18, 0.34, 0.37], [0.08, 0.5, 0.25, 0.1, 0.35, 0.38]].map((p) => spike(w, p, 0.14)),
      // the widest grin on the sea
      put(plate([[-0.15, 0.03], [0.15, 0.03], [0.1, -0.04], [0, -0.06], [-0.1, -0.04]], 0.02, 0.004), '#ffffff', [0, 0.1, 0.265], 1, [0.1, 0, 0]), put(block(0.27, 0.008, 0.024, 0.001), '#3a3448', [0, 0.095, 0.268])],
    body: [...l.body, ...Array.from({ length: 22 }, (_, i) => { const a = 0.55 + (i / 21) * PI * 1.65; const r = 0.62 + Math.sin(i * 1.7) * 0.03; return put(rock, i % 5 ? w : '#e4d8ff', [Math.cos(a) * r, 0.92 + Math.sin(a) * r, -0.34], 0.11 + (i % 3) * 0.022) })],
  }
}

export const OWN = { mask: [BANKAI, MASK, MASK_ALL, QUINCY, KING], drake: [DRAKE, DRAKE_ALL], tails: [SAGE, TAILS3, TAILS9], gears: [GEAR2, GEAR3, GEAR4, GEAR5] } satisfies Record<string, (() => Look)[]>

