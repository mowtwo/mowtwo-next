import type { L } from '../i18n/types.ts'
import { Dig, FIELD } from './dig.ts'
import type { Life, News } from './life.ts'

/**
 * Settling a small planet, free of rendering. Air comes down a line you carry with you: walk,
 * and a post goes in by itself. Ore buys the next thing for the camp; next door you build a
 * house out of cubes.
 */
export const POSTS = 9
/** how far you get from a post before the next one goes in, and how far its air reaches */
const STEP = 2.5
const AIR = 3
/** seconds without a line */
const BREATH = 20
export const ORES: [number, number][] = [[-2.6, -2.6], [4.4, -4.2], [-1.4, -8.8], [8.8, -8], [12.6, 1.8], [-7.6, -7.4], [2.6, -13.7], [-12.2, -3.4], [11, 7]]
export const REGROW = 40
export const KITS: { name: L; price: number; does: L }[] = [
  { name: { en: 'solar panel', zh: '太阳能板' }, price: 2, does: { en: 'Your air lasts twice as long', zh: '氧气能撑两倍久' } },
  { name: { en: 'drill rig', zh: '钻机' }, price: 3, does: { en: 'Every rock gives two now', zh: '每块矿能挖出两份' } },
  { name: { en: 'rover', zh: '小越野车' }, price: 4, does: { en: 'It is parked by the camp. Get in', zh: '停在营地旁边，上去开吧' } },
  { name: { en: 'rocket', zh: '小火箭' }, price: 6, does: { en: 'Go and press the button', zh: '去按发射按钮' } },
]
export const HOMES_AIR: [number, number, number][] = [[0, 5.4, 4.4], [0, 13.2, 2.6], [FIELD.x, FIELD.z, FIELD.rim + 1]]

export class Trek {
  /** the soft ground on the far side of the bridge */
  dig = new Dig()
  posts: [number, number][] = []
  air = 1
  /** seconds spent here */
  clock = 0
  /** when each rock was last emptied */
  taken: number[] = ORES.map(() => -999)
  /** the rock being cut, and since when */
  cut: { i: number; t: number } | null = null
  riding = false
  /** the rover stays where you leave it */
  rover = { x: 5, z: 8.4, yaw: 0.6 }
  /** seconds since the start, or -1 */
  flight = -1
  /** at the camp, at the ship's gate, or within reach of a post */
  linked(x: number, z: number) {
    return HOMES_AIR.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || this.posts.some(([a, b]) => Math.hypot(x - a, z - b) < AIR)
  }
  /** the end of the line nearest to you */
  nearest(x: number, z: number): [number, number] {
    let [best, bd]: [[number, number], number] = [[0, 5.4], Infinity]
    for (const p of [...HOMES_AIR.map(([a, b]): [number, number] => [a, b]), ...this.posts]) {
      const d = Math.hypot(x - p[0], z - p[1])
      if (d < bd) [best, bd] = [p, d]
    }
    return best
  }
  step(dt: number, x: number, z: number, kit: number): 'post' | 'last' | 'low' | 'out' | null {
    let news: 'post' | 'last' | 'low' | 'out' | null = null
    const home = HOMES_AIR.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)
    if (!home && this.posts.length < POSTS && this.posts.every(([a, b]) => Math.hypot(x - a, z - b) > STEP)) {
      this.posts.push([x, z])
      news = this.posts.length === POSTS ? 'last' : 'post'
    }
    if (this.linked(x, z)) {
      this.air = Math.min(1, this.air + dt * 0.7)
      return news
    }
    const was = this.air
    this.air = Math.max(0, this.air - dt / (kit > 0 ? BREATH * 2 : BREATH))
    if (was > 0.35 && this.air <= 0.35) return 'low'
    return was > 0 && this.air === 0 ? 'out' : news
  }
  full(i: number) {
    return this.clock - this.taken[i] > REGROW
  }
}
export function mined(life: Life): News {
  const n = life.kit > 1 ? 2 : 1
  return { life: { ...life, ore: life.ore + n }, sound: 'pick', say: { en: `+${n} ore · ${life.ore + n} in all`, zh: `+${n} 矿石 · 现在有 ${life.ore + n}` } }
}
export function craft(life: Life): News {
  const k = KITS[life.kit]
  if (!k) return { life }
  const short = k.price - life.ore
  if (short > 0) return { life, sound: 'miss', say: { en: `${short} ore short for the ${k.name.en}`, zh: `造${k.name.zh}还差 ${short} 份矿石` } }
  return { life: { ...life, ore: life.ore - k.price, kit: life.kit + 1 }, sound: 'gold', big: true, say: { en: `${k.name.en[0].toUpperCase()}${k.name.en.slice(1)} · ${k.does.en}`, zh: `${k.name.zh} · ${k.does.zh}` } }
}

/** the house, cube by cube in the order it goes up: [x, y, z, colour] on a 5 × 5 plot */
export const HOUSE: [number, number, number, string][] = (() => {
  const out: [number, number, number, string][] = []
  const [STONE, WOOD, LOG, GLASS, ROOF] = ['#8c8f96', '#c79a5c', '#6e4d2c', '#a8e4f4', '#a4523a']
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 5; x++)
      for (let z = 0; z < 5; z++) {
        if (x > 0 && x < 4 && z > 0 && z < 4) continue
        if (x === 2 && z === 4 && y < 2) continue
        const post = (x === 0 || x === 4) && (z === 0 || z === 4)
        const pane = y === 1 && ((z === 4 && (x === 1 || x === 3)) || (x !== 2 && z === 2))
        out.push([x, y, z, post ? LOG : pane ? GLASS : y === 0 ? STONE : WOOD])
      }
  for (let k = 0; k < 3; k++) for (let z = 0; z < 5; z++) for (const x of k === 2 ? [2] : [k, 4 - k]) out.push([x, 3 + k, z, ROOF])
  for (const z of [0, 4]) for (const x of [1, 2, 3]) out.push([x, 3, z, WOOD])
  for (const z of [0, 4]) out.push([2, 4, z, WOOD])
  return out
})()
/** cubes per press */
export const HANDFUL = 7
export function lay(life: Life): News {
  const cubes = Math.min(HOUSE.length, life.cubes + HANDFUL)
  if (cubes === HOUSE.length && life.cubes < cubes) return { life: { ...life, cubes }, sound: 'win', big: true, say: { en: 'A house! Before nightfall, too', zh: '房子盖好了，赶在天黑之前' } }
  return { life: { ...life, cubes }, sound: 'plant' }
}
