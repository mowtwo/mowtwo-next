import { SINNERS } from './sins3d'
import { ARMOUR, ASURA } from './armour3d'
import { FAIRY } from './fairy3d'
import { FORMS } from './forms'
import type { FormId } from './game'
import type { Look } from './Hero'
import { OWN } from './own3d'
import { GOLD } from './people3d'
import { block, bone, eye, type G, hull, pair, plate, prism, put, repaint, solid, type V3 } from './shape'

/** What the other shapes of a change look like: mostly the same armour, repainted and added to. */
const PI = Math.PI
const mir = (s: number, pts: V3[]): V3[] => pts.map(([x, y, z]) => [x * s, y, z])
const blade = (c: string, pts: V3[]): G => put(solid(pts), c)
const flip = (s: number, pts: [number, number][]) => pts.map(([a, b]) => [a * s, b] as [number, number])
const painted = (l: Look, to: Record<string, string>): Look => ({ ...l, body: l.body.map((g) => repaint(g, to)), head: l.head.map((g) => repaint(g, to)), arm: (s) => l.arm(s).map((g) => repaint(g, to)), leg: (s) => l.leg(s).map((g) => repaint(g, to)) })
type More = Partial<Pick<Look, 'glowColor'>> & { body?: G[]; head?: G[]; glow?: G[]; arm?: (s: 1 | -1) => G[] }
const plus = (l: Look, m: More): Look => ({ ...l, glowColor: m.glowColor ?? l.glowColor, body: [...l.body, ...(m.body ?? [])], head: [...l.head, ...(m.head ?? [])], glow: [...l.glow, ...(m.glow ?? [])], arm: (s) => [...l.arm(s), ...(m.arm?.(s) ?? [])] })

/** wings, a tail, a long jaw: the fire no longer keeps to a human outline */
const dragon = (): Look => {
  const l = FORMS.flame.look()
  const [red, dark, gold, bone_] = ['#d8342a', '#8f1d18', '#f2b632', '#fff4e2']
  return {
    ...l, glowColor: [3, 2, 0.5],
    body: [
      ...l.body,
      ...pair((s) => [
        bone(gold, [s * 0.1, 0.92, -0.2], [s * 0.72, 1.55, -0.42], 0.05, 0.035), bone(gold, [s * 0.72, 1.55, -0.42], [s * 1.5, 1.28, -0.62], 0.035, 0.008), blade(gold, mir(s, [[0.68, 1.52, -0.4], [0.77, 1.52, -0.42], [0.72, 1.48, -0.46], [0.74, 1.8, -0.4]])),
        ...([[[0.1, 0.94], [0.72, 1.54], [0.42, 0.42]], [[0.42, 0.46], [0.72, 1.54], [0.9, 0.52]], [[0.9, 0.56], [0.72, 1.54], [1.48, 1.27]]] as [number, number][][]).map((t, i) => put(plate(flip(s, t), 0.016, 0.006), i % 2 ? '#f7702c' : red, [0, 0, -0.4 - i * 0.03], 1, [0, 0, 0])),
      ]),
      ...([[0, 0.56, -0.16, 0, 0.36, -0.46, 0.11, 0.09], [0, 0.36, -0.46, 0.04, 0.22, -0.8, 0.09, 0.065], [0.04, 0.22, -0.8, 0.14, 0.26, -1.12, 0.065, 0.03]] as number[][]).map(([a, b, c, d, e, f, r, q], i) => bone(i % 2 ? dark : red, [a, b, c], [d, e, f], r, q)), blade(gold, [[0.1, 0.24, -1.06], [0.2, 0.26, -1.08], [0.14, 0.4, -1.12], [0.14, 0.14, -1.14], [0.22, 0.32, -1.42]]),
    ],
    head: [
      put(hull([[0.15, 0.34, 0], [0.18, 0.24, -0.12], [0.16, 0.12, 0.04], [0.1, 0.04, -0.06], [0.1, 0.36, -0.12], [0.12, 0.28, 0.16]]), red),
      put(hull([[0.11, 0.26, 0.12], [0.12, 0.16, 0.1], [0.055, 0.22, 0.42], [0.05, 0.15, 0.42], [0.08, 0.12, 0.14]]), dark), put(hull([[0.09, 0.1, 0.1], [0.04, 0.09, 0.36], [0.06, 0.03, 0.12], [0.03, 0.05, 0.32]]), bone_),
      ...pair((s) => [...[0, 1, 2].map((k) => blade('#ffffff', mir(s, [[0.05 + k * 0.012, 0.15, 0.37 - k * 0.09], [0.07 + k * 0.012, 0.15, 0.33 - k * 0.09], [0.04 + k * 0.012, 0.15, 0.33 - k * 0.09], [0.06 + k * 0.012, 0.085, 0.355 - k * 0.09]]))),
        bone(gold, [s * 0.12, 0.34, -0.02], [s * 0.26, 0.5, -0.18], 0.05, 0.036), bone(gold, [s * 0.26, 0.5, -0.18], [s * 0.24, 0.72, -0.1], 0.036, 0.004), blade(gold, mir(s, [[0.15, 0.2, 0.04], [0.15, 0.08, 0.02], [0.18, 0.16, -0.08], [0.34, 0.1, -0.22]])), put(plate(flip(s, [[-0.06, 0.035], [0.07, 0.055], [0.05, -0.03], [-0.06, -0.03]]), 0.02), '#0b0f18', [s * 0.11, 0.27, 0.155], 1, [0, s * 0.6, 0])]),
      ...([[0, 0.36, -0.08, 0, 0.58, -0.42], [0.08, 0.28, -0.12, 0.2, 0.36, -0.5], [-0.08, 0.28, -0.12, -0.2, 0.36, -0.5], [0, 0.18, -0.12, 0, 0, -0.48]] as number[][]).map(([a, b, c, d, e, f], i) => blade(i % 2 ? '#ffd45a' : '#f7a52c', [[a - 0.07, b, c], [a + 0.07, b, c], [a, b + 0.07, c], [a, b - 0.08, c - 0.04], [d, e, f]])),
    ],
    glow: [...pair((s) => [eye(s, 0.115, 0.27, 0.172, 0.09, 0.035, 0.4, 0.6)]), put(plate([[0, 0.07], [0.05, 0], [0, -0.07], [-0.05, 0]], 0.02, 0.004), '#fff', [0, 0.86, 0.275], 1, [-0.2, 0, 0])],
    arm: (s) => [...l.arm(s), ...[-1, 0, 1].map((k) => blade(bone_, mir(s, [[0.04 + 0.01 * k, -0.47, k * 0.045 - 0.02], [0.04, -0.47, k * 0.045 + 0.02], [0.1, -0.47, k * 0.045], [0.06, -0.64, k * 0.055 + 0.03]])))],
  }
}
/** a wolf on four wheels of light, a blade along each flank */
const wolf = (): Look => {
  const [white, grey, blue, violet, dark, gold] = ['#eef3fb', '#c6d2ea', '#4a78d8', '#5b47b0', '#2a2f52', '#ffd23d']
  const paw = (y: number): G[] => [put(hull([[0.07, y + 0.1, -0.06], [0.08, y, -0.08], [0.08, y, 0.13], [0.055, y + 0.07, 0.11]]), violet), ...[-1, 0, 1].map((k) => blade(gold, [[k * 0.045 - 0.016, y + 0.035, 0.11], [k * 0.045 + 0.016, y + 0.035, 0.11], [k * 0.045, y, 0.1], [k * 0.05, y, 0.2]])), ...pair((s) => [put(prism(0.075, 0.075, 0.035, 9), gold, [s * 0.09, y + 0.14, -0.03], 1, [0, 0, PI / 2])])]
  const head = FORMS.light.look().head.map((g) => g.scale(1.15, 1.15, 1.15).translate(0, -0.02, 0.5))
  return {
    headY: 0.72, armAt: [0.19, 0.64, 0.34], legX: 0.18, legZ: -0.4, four: true, glowColor: [0.7, 1.9, 3],
    body: [
      put(hull([[0.2, 0.84, 0.36], [0.23, 0.62, 0.42], [0.13, 0.46, 0.34], [0.17, 0.78, -0.1], [0.15, 0.54, -0.06], [0.06, 0.92, 0.2]]), white), put(hull([[0.15, 0.76, -0.04], [0.14, 0.56, -0.04], [0.2, 0.78, -0.42], [0.18, 0.54, -0.44], [0.1, 0.74, -0.56]]), dark), put(hull([[0.17, 0.82, -0.2], [0.21, 0.7, -0.4], [0.12, 0.8, -0.56], [0.08, 0.88, -0.3]]), white),
      put(hull([[0.15, 0.96, 0.44], [0.17, 0.7, 0.5], [0.16, 0.86, 0.22], [0.1, 0.58, 0.44]]), grey), blade(blue, [[-0.1, 0.62, 0.5], [0.1, 0.62, 0.5], [0, 0.82, 0.58], [0, 0.48, 0.42], [0, 0.6, 0.36]]), put(prism(0.06, 0.06, 0.04), gold, [0, 0.68, 0.555], 1, [PI / 2, 0, 0]),
      ...pair((s) => [put(hull([[0.05, 0.12, 0.1], [0.05, 0.12, -0.1], [0.08, -0.06, 0.1], [0.08, -0.06, -0.1]]), blue, [s * 0.21, 0.74, 0.34]), put(hull([[0.05, 0.12, 0.09], [0.05, 0.12, -0.12], [0.07, -0.08, 0.09], [0.07, -0.08, -0.1]]), blue, [s * 0.2, 0.7, -0.4]),
        // the blades: out and back, like wings that cut
        blade('#dcebff', mir(s, [[0.2, 0.86, 0.12], [0.2, 0.86, -0.06], [0.24, 0.8, 0.02], [0.4, 0.98, -0.16], [0.98, 1.16, -0.62]])), bone(gold, [s * 0.14, 0.82, 0.04], [s * 0.3, 0.9, -0.04], 0.05, 0.035)]),
      bone(violet, [0, 0.78, -0.52], [0, 0.9, -0.78], 0.05, 0.075), blade(white, [[-0.08, 0.88, -0.74], [0.08, 0.88, -0.74], [0, 0.98, -0.74], [0, 0.8, -0.78], [0, 1.12, -1.16]]),
    ],
    head,
    glow: [...pair((s) => [eye(s, 0.115, 0.296, 0.7, 0.095, 0.04, 0.36, 0.62)])],
    arm: () => [put(hull([[0.07, 0.04, 0.08], [0.07, 0.04, -0.08], [0.055, -0.24, 0.06], [0.055, -0.24, -0.05]]), white), put(hull([[0.045, -0.22, 0.05], [0.045, -0.22, -0.04], [0.055, -0.54, 0.05], [0.055, -0.54, -0.05]]), grey), ...paw(-0.64)],
    leg: () => [put(hull([[0.07, 0.32, 0.1], [0.07, 0.32, -0.12], [0.055, 0.04, 0.0], [0.055, 0.06, -0.12]]), white), bone(grey, [0, 0.08, -0.07], [0, -0.14, -0.13], 0.055, 0.045), bone(grey, [0, -0.14, -0.13], [0, -0.28, -0.02], 0.045, 0.045), ...paw(-0.36)],
  }
}
const GREENS = ['#2f7a52', '#3f9a68', '#245c3f']
const greens = (a: string, b: string, c: string) => Object.fromEntries(GREENS.map((g, i) => [g, [a, b, c][i]]))
const MADE: Partial<Record<FormId, (() => Look)[]>> = {
  armor: ARMOUR.slice(1),
  fairy: FAIRY.slice(1),
  asura: ASURA.slice(1),
  mask: OWN.mask,
  drake: OWN.drake,
  tails: OWN.tails,
  gears: OWN.gears,
  flame: [dragon],
  light: [wolf],
  beetle: [
    // swept back all over, blue
    () => plus(painted(FORMS.beetle.look(), greens('#2f62c8', '#5a96f4', '#24489a')), { arm: (s) => [blade('#c8d8f4', mir(s, [[0.1, -0.2, 0.05], [0.1, -0.2, -0.05], [0.14, -0.34, 0], [0.12, -0.24, 0], [0.2, -0.02, -0.34]]))], body: pair((s) => [blade('#5a96f4', mir(s, [[0.2, 0.98, 0.02], [0.3, 0.96, -0.06], [0.24, 0.9, -0.1], [0.42, 1.2, -0.4]]))]) }),
    // gold, with lightning for shoulders
    () => plus(painted(FORMS.beetle.look(), { ...greens('#d8a02c', '#f7d468', '#a87418'), '#c0342c': '#3a3f4c', '#8f231d': '#282c36' }), {
      glowColor: [2.9, 2.2, 0.5],
      body: pair((s) => [put(plate(flip(s, [[0, 0], [0.12, 0.2], [0.06, 0.2], [0.24, 0.46], [0.13, 0.25], [0.2, 0.25], [0.1, -0.02]]), 0.05), '#f7d468', [s * 0.26, 0.96, -0.02])]),
      head: pair((s) => [bone('#f7d468', [s * 0.12, 0.32, 0.04], [s * 0.3, 0.6, 0.08], 0.035, 0.004)]),
    }),
  ],
  sun: [
    // square, orange, heavy
    () => plus(painted(FORMS.sun.look(), { '#2f8a52': '#e8802a', '#d8dee8': '#2a303c' }), { body: [put(block(0.42, 0.22, 0.12), '#f0b43c', [0, 0.92, 0.2]), put(block(0.3, 0.05, 0.03), '#14181f', [0, 0.92, 0.27]), put(block(0.36, 0.34, 0.16), '#2a303c', [0, 0.88, -0.24]), ...pair((s) => [put(prism(0.05, 0.06, 0.2, 8), '#8f98a8', [s * 0.11, 1.08, -0.25])])], arm: (s) => [put(block(0.24, 0.2, 0.28, 0.03), '#e8802a', [s * 0.06, 0.06, 0]), put(block(0.16, 0.05, 0.3), '#f0b43c', [s * 0.07, 0.12, 0])] }),
    // blue, silver and never quite still
    () => plus(painted(FORMS.sun.look(), { '#2f8a52': '#2f6fd8', '#14181f': '#aebccf' }), { body: pair((s) => [blade('#7fc0ff', mir(s, [[0.12, 0.98, -0.12], [0.24, 0.96, -0.12], [0.18, 0.9, -0.16], [0.2, 0.94, -0.2], [0.34, 0.5, -0.52]]))]), arm: (s) => [blade('#7fc0ff', mir(s, [[0.1, -0.22, 0.04], [0.1, -0.22, -0.04], [0.1, -0.4, 0], [0.14, -0.3, 0], [0.24, -0.16, -0.16]]))] }),
  ],
  giant: [
    () => plus(painted(FORMS.giant.look(), { '#3a4aa8': '#c8322e', '#c8322e': '#d8443a' }), { body: pair((s) => [put(solid(mir(s, [[0.02, 0.98, 0.12], [0.27, 1.0, 0.02], [0.27, 0.93, 0.08], [0.03, 0.88, 0.18], [0.1, 0.94, 0.16]])), '#e8c04a')]) }),
    () => plus(painted(FORMS.giant.look(), { '#c8322e': '#6a62d8', '#3a4aa8': '#4a52b8' }), { head: [blade('#8b96aa', [[-0.014, 0.42, 0.04], [0.014, 0.42, 0.04], [0, 0.52, 0], [0, 0.4, -0.12], [0, 0.6, -0.34]])] }),
  ],
  gold: [
    GOLD,
    // it simply does not stop at the shoulders
    () => plus(GOLD(), {
      head: ([[0, 0.42, -0.2, 0, -0.72, -0.62, 0.17], [0.16, 0.42, -0.18, 0.28, -0.56, -0.6, 0.13], [-0.16, 0.42, -0.18, -0.28, -0.56, -0.6, 0.13], [0.24, 0.36, -0.12, 0.46, -0.3, -0.42, 0.1], [-0.24, 0.36, -0.12, -0.46, -0.3, -0.42, 0.1], [0.08, 0.3, -0.24, 0.12, -0.62, -0.74, 0.12], [-0.08, 0.3, -0.24, -0.12, -0.62, -0.74, 0.12]] as number[][]).map(([a, b, c, d, e, f, w], i) => blade(i % 2 ? '#ffe37a' : '#ffd23a', [[a - w, b, c], [a + w, b, c], [a, b + 0.1, c], [(a + d) / 2, (b + e) / 2, (c + f) / 2 - 0.1], [(a + d) / 2 + w * 0.8, (b + e) / 2, (c + f) / 2], [(a + d) / 2 - w * 0.8, (b + e) / 2, (c + f) / 2], [d, e, f]])),
    }),
    () => ({ ...painted(GOLD(), { '#ffd23a': '#2fb4f4', '#ffe37a': '#7fe0ff' }), glowColor: [0.6, 2.1, 3] }),
  ],
}
export const lookOf = (id: FormId, mode: number): Look => (id === 'sin' ? (SINNERS[mode] ?? SINNERS[0])() : mode && MADE[id]?.[mode - 1] ? MADE[id]![mode - 1]() : FORMS[id].look())
