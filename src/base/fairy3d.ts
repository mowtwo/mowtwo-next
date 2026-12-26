import type { Look } from './Hero'
import { CUT } from './people3d'
import { ball, block, bone, eye, type G, hull, pair, plate, prism, put, solid, star, type V3 } from './shape'

/** The slackers, in uniform: one cut, three tempers. Puffed sleeves, two storeys of skirt, hair down to the knees. */
const PI = Math.PI
const HEART: [number, number][] = [[0, -0.95], [-0.62, -0.4], [-1, 0.12], [-0.98, 0.52], [-0.7, 0.8], [-0.34, 0.78], [0, 0.44], [0.34, 0.78], [0.7, 0.8], [0.98, 0.52], [1, 0.12], [0.62, -0.4]]
const heart = (k: number) => HEART.map(([x, y]) => [x * k, y * k] as [number, number])
type Dye = { main: string; deep: string; pale: string; hair: string; dark: string; gold: string; glow: V3; /** the one who works overtime */ black?: true; short?: true }
const DYES: Dye[] = [
  { main: '#ff7ab8', deep: '#e0458f', pale: '#fff2f8', hair: '#ff9a4a', dark: '#d8702a', gold: '#ffd23d', glow: [3, 1.1, 2] },
  { main: '#5aa8ff', deep: '#2f6fd8', pale: '#eef7ff', hair: '#4a6ad8', dark: '#2f48a8', gold: '#ffe27a', glow: [0.9, 1.9, 3], short: true },
  { main: '#4a2a68', deep: '#24143a', pale: '#c84a9a', hair: '#e8e0f4', dark: '#a89ac8', gold: '#b08aff', glow: [3, 0.5, 1.4], black: true },
  // only the people who live there wear this one
  { main: '#ffd86a', deep: '#f0a83a', pale: '#fffbe8', hair: '#b87af0', dark: '#8a4ad0', gold: '#ff9ccb', glow: [3, 2.2, 0.7] },
]
const fairy = (q: Dye) => (): Look => {
  const spike = (x: number, y: number, z: number, a: number, b: number, c: number, w = 0.12): G => bone(q.hair, [x, y, z], [a, b, c], w, 0.012)
  /** two storeys of it, cut in panels that go in and out */
  const skirt = (c: string, y: number, r: number, h: number, n = 12) => Array.from({ length: n }, (_, i): G => {
    const [a, w] = [(i / n) * PI * 2, PI / n]
    const at = (t: number, k: number, d: number): V3 => [Math.sin(t) * k * 1.06, d, Math.cos(t) * k]
    return put(solid([at(a - w, 0.17, y), at(a + w, 0.17, y), at(a, 0.2, y), at(a - w * 1.05, r * 0.93, y - h), at(a + w * 1.05, r * 0.93, y - h), at(a, r * 1.05, y - h * 0.94), at(a, r * 0.9, y - h * 0.9)]), c)
  })
  const tail = (s: 1 | -1): G[] => q.short
    ? [bone(q.hair, [s * 0.3, 0.3, -0.12], [s * 0.46, 0.06, -0.16], 0.12, 0.09), bone(q.dark, [s * 0.46, 0.06, -0.16], [s * 0.4, -0.16, -0.1], 0.09, 0.012)]
    : [bone(q.hair, [s * 0.3, 0.46, -0.12], [s * 0.55, 0.42, -0.2], 0.12, 0.15), bone(q.hair, [s * 0.55, 0.42, -0.2], [s * 0.66, 0.02, -0.24], 0.15, 0.13), bone(q.hair, [s * 0.66, 0.02, -0.24], [s * 0.56, -0.34, -0.2], 0.13, 0.085), bone(q.dark, [s * 0.56, -0.34, -0.2], [s * 0.68, -0.56, -0.12], 0.085, 0.01)]
  const bow = (x: number, y: number, z: number, k: number, c: string, turn = 0): G[] => [...pair((s) => [put(plate([[0, 0], [1, 0.62], [1.12, 0], [1, -0.62]].map(([a, b]) => [a * s * k, b * k] as [number, number]), k * 0.35, k * 0.08), c, [x, y, z], 1, [0, turn, 0])]), put(ball, q.gold, [x, y, z + k * 0.2], k * 0.3)]
  return {
    headY: 0.82, armAt: [0.27, 0.78, 0], legX: 0.12, glowColor: q.glow,
    body: [
      CUT.chest(q.main, 0.5), put(hull([[0.13, 0.84, 0.12], [0.1, 0.72, 0.19], [0.05, 0.52, 0.17], [0.11, 0.84, 0.05]]), q.pale), put(prism(0.185, 0.2, 0.06, 10), q.gold, [0, 0.5, 0], [1.1, 1, 0.9]),
      ...skirt(q.pale, 0.48, 0.44, 0.23), ...skirt(q.main, 0.5, 0.4, 0.17), ...skirt(q.deep, 0.5, 0.28, 0.06, 10),
      ...bow(0, 0.77, 0.19, 0.105, q.deep), ...bow(0, 0.5, -0.24, 0.17, q.deep, PI),
      ...pair((s) => [
        // small wings: for looking at, mostly
        ...(q.black
          ? [[0.16, 0.95, 0.62, 1.24], [0.16, 0.86, 0.72, 0.88], [0.16, 0.78, 0.56, 0.58]].map(([a, b, c, d]) => put(solid([[s * a, b, -0.17], [s * a, b - 0.1, -0.17], [s * a, b - 0.04, -0.21], [s * c, d, -0.44], [s * (a + 0.26), b - 0.07, -0.33]]), q.deep))
          : [put(solid([[s * 0.1, 0.8, -0.18], [s * 0.3, 1.02, -0.28], [s * 0.62, 1.12, -0.38], [s * 0.58, 0.86, -0.38], [s * 0.3, 0.7, -0.27], [s * 0.3, 0.86, -0.31]]), q.pale), put(solid([[s * 0.1, 0.72, -0.18], [s * 0.42, 0.7, -0.32], [s * 0.46, 0.5, -0.33], [s * 0.26, 0.54, -0.25], [s * 0.28, 0.62, -0.29]]), q.pale)]),
      ]),
    ],
    head: [
      CUT.face(), CUT.visor(), ...CUT.ears(), CUT.hair(q.hair),
      ...[[-0.2, 0.52, 0.2, -0.3, 0.27, 0.34], [0.2, 0.52, 0.2, 0.3, 0.27, 0.34], [-0.1, 0.55, 0.24, -0.17, 0.37, 0.39], [0.08, 0.55, 0.24, 0.05, 0.37, 0.4], [0.16, 0.54, 0.22, 0.2, 0.38, 0.37]].map(([a, b, c, d, f, g]) => spike(a, b, c, d, f, g, 0.1)),
      ...pair((s) => [...tail(s), spike(s * 0.31, 0.4, 0.08, s * 0.36, 0.04, 0.16, 0.07), ...(q.short ? [] : bow(s * 0.33, 0.48, -0.06, 0.1, q.deep, s * 0.5))]),
      // a small crown, slightly too big
      put(prism(0.19, 0.17, 0.05, 10), q.gold, [0, 0.62, 0.04], [1, 1, 0.8], [0.2, 0, 0]), ...[-0.12, 0, 0.12].map((x) => put(solid([[x - 0.045, 0.62, 0.17], [x + 0.045, 0.62, 0.17], [x, 0.62, 0.13], [x, x ? 0.72 : 0.8, 0.17]]), q.gold)),
      ...(q.short ? bow(0.2, 0.6, 0, 0.13, q.main, 0.4) : []),
    ],
    glow: [
      ...pair((s) => [eye(s, 0.135, 0.27, 0.315, 0.13, q.black ? 0.06 : 0.1, q.black ? 0.5 : 0.08, 0.12)]),
      put(plate(heart(0.035), 0.02, 0.004), '#fff', [0, 0.665, 0.19]), put(plate(heart(0.04), 0.03, 0.004), '#fff', [0, -0.045, 0.235]),
      ...(q.black ? [] : pair((s) => [put(plate(star(0.022, 0.01), 0.01, 0.002), '#fff', [s * 0.235, 0.19, 0.285], 1, [0, s * 0.4, 0])])),
    ],
    arm: (s) => [
      put(ball, q.main, [s * 0.03, -0.01, 0], [0.125, 0.105, 0.125]), put(prism(0.075, 0.085, 0.03, 8), q.pale, [s * 0.05, -0.09, 0], 1, [0, 0, s * 0.12]),
      put(block(0.08, 0.1, 0.085), '#ffc48a', [s * 0.055, -0.14, 0], 1, [0, 0, s * 0.12]), put(prism(0.075, 0.055, 0.15, 8), q.pale, [s * 0.07, -0.24, 0], 1, [0, 0, s * 0.1]), put(prism(0.088, 0.075, 0.035, 8), q.deep, [s * 0.062, -0.18, 0], 1, [0, 0, s * 0.1]), put(ball, q.pale, [s * 0.08, -0.35, 0.01], [0.075, 0.08, 0.08]),
    ],
    leg: (s) => [put(prism(0.075, 0.062, 0.16, 8), '#ffc48a', [0, 0, 0]), put(prism(0.09, 0.072, 0.15, 8), q.deep, [0, -0.15, 0]), put(prism(0.1, 0.1, 0.035, 8), q.pale, [0, -0.075, 0]), put(hull([[0.075, -0.2, -0.09], [0.09, -0.35, -0.1], [0.09, -0.35, 0.18], [0.07, -0.26, 0.17]]), q.deep), put(plate(heart(0.035), 0.02, 0.004), q.gold, [s * 0.01, -0.12, 0.085])],
  }
}
export const FAIRY: (() => Look)[] = DYES.map(fairy)
