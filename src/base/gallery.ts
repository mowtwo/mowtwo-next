import type { L } from '../i18n/types.ts'

/** The hero wall: twelve masks of everyday heroes and six very tall neighbours, all made up here. */
export const WALL = { x: 9.3, z: 2.7 }
export const GIANT_Y = 0.78
const MASK_Y = [2.36, 1.86]
type V3 = [number, number, number]
/** place on the wall, seen from the front: along it, and up */
export const giantAt = (i: number): [number, number] => [(i - 2.5) * 0.68, GIANT_Y]
export const maskAt = (i: number): [number, number] => [((i % 6) - 2.5) * 0.68, MASK_Y[Math.floor(i / 6)]]
const seen = ([a, y]: [number, number], up: number, far: number): { look: V3; eye: V3 } => ({ look: [WALL.x - 0.15, y + up, WALL.z + a], eye: [WALL.x - 0.15 - far, y + up + 0.06, WALL.z + a] })

export const GIANTS: L[] = [
  { en: 'Lighthouse Lan. She has not sat down in ninety years, in case somebody is late.', zh: '灯塔阿岚。九十年没坐下过，怕有人晚回来找不到路。' },
  { en: 'Old Hill. He was asleep when they built the village on him. He is very careful about turning over.', zh: '老山坡。睡着的时候背上被盖了个村子，从此翻身都很小心。' },
  { en: 'Crane Number Nine. Lifts anything. Puts it down exactly where you did not want it.', zh: '九号吊车。什么都吊得起来，就是放的位置总差一点。' },
  { en: 'Auntie Banyan. Everybody’s bicycle is parked under her.', zh: '榕树阿嬷。全村的自行车都停在她脚边。' },
  { en: 'Floe. Came for a visit in winter. We have kept the freezer open ever since.', zh: '小浮冰。冬天来做客，后来我们一直没敢关冷库的门。' },
  { en: 'Kite. All sail and no weight. Two people hold the string on windy days.', zh: '大风筝。看着高大，其实很轻，刮风天要两个人牵着。' },
]
export const MASKS: L[] = [
  { en: 'Captain Teapot. Turns up within three minutes, or the tea goes bitter.', zh: '茶壶队长。三分钟内必到，再晚茶就苦了。' },
  { en: 'The Umbrella. Never once seen on a sunny day.', zh: '伞面客。晴天从来没人见过她。' },
  { en: 'Street Lamp. Walks you home, then stands outside until your window lights up.', zh: '路灯。送你到楼下，看见你家窗户亮了才走。' },
  { en: 'Three-Tier Steamer. His power is that nobody can stay angry near him.', zh: '三层蒸笼。超能力是谁站在他旁边都气不起来。' },
  { en: 'Pillar Box. Knows every secret in town and has never opened one.', zh: '邮筒。全镇的秘密都在他肚子里，他一封也没拆过。' },
  { en: 'Cactus. Good at hugs, bad at being hugged.', zh: '仙人掌。很会安慰人，就是不能抱。' },
  { en: 'Little Whale. Took the bus here. Paid for two seats.', zh: '小鲸。坐公交车来的，自觉买了两张票。' },
  { en: 'Radio. Speaks only in weather forecasts, and is always right.', zh: '收音机。只会说天气预报，但是每次都准。' },
  { en: 'Open Book. Fell asleep on page nine. So does everyone.', zh: '翻开的书。每次看到第九页就睡着，别人也一样。' },
  { en: 'Radish. Pulled out of the ground on a Tuesday, saving people by Thursday.', zh: '萝卜。星期二刚从地里拔出来，星期四就开始救人了。' },
  { en: 'Electric Fan. Shakes his head at everything. He does not mean no.', zh: '电风扇。跟他说什么都摇头，其实不是不同意。' },
  { en: 'Rain Cloud. Cries easily. The vegetable gardens adore her.', zh: '小雨云。动不动就哭，菜地都特别喜欢她。' },
]
export const giantSees = GIANTS.map((_, i) => seen(giantAt(i), 0.36, 1.25))
export const maskSees = MASKS.map((_, i) => seen(maskAt(i), 0.2, 0.82))

/** five machines that become one: `k` runs 0 … 1 while they do */
export class Combine {
  on = false
  k = 0
  /** how many have locked in so far */
  locked = 0
  toggle() {
    this.on = !this.on
  }
  /** each part's own progress */
  part(i: number) {
    const u = Math.max(0, Math.min(1, (this.k - i * 0.155) / 0.38))
    return u * u * (3 - 2 * u)
  }
  step(dt: number): 'lock' | 'done' | null {
    const was = this.k
    this.k = Math.max(0, Math.min(1, this.k + (this.on ? dt : -dt * 1.6) / 4))
    const n = [0, 1, 2, 3, 4].filter((i) => this.part(i) >= 1).length
    const more = n > this.locked
    this.locked = n
    if (was < 1 && this.k >= 1) return 'done'
    return more && n < 5 ? 'lock' : null
  }
}
