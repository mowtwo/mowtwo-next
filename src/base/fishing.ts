import type { Weather } from './air.ts'
import type { L } from '../i18n/types.ts'

/**
 * What swims round the island, how it fights on the line, and what becomes of it in the pot.
 * Pure rules. Who bites depends on the place, the hour and the weather.
 */
export type Water = 'pier' | 'shoal'
export type Food = 'fish' | 'squid' | 'weed' | 'radish' | 'berry' | 'pumpkin' | 'fruit'
type Fish = { name: L; say: L; pays: number; cm: [number, number]; /** 0 lazy … 1 furious */ tug: number; food?: Food; at?: Water; when?: 'day' | 'night'; sky?: Weather[] }
const def = <K extends string>(x: Record<K, Fish>) => x
export const FISH = def({
  croaker: { name: { en: 'Little yellow croaker', zh: '小黄鱼' }, say: { en: 'It sighs, politely.', zh: '它很有礼貌地叹了口气。' }, pays: 4, cm: [12, 26], tug: 0.12, food: 'fish' },
  puffer: { name: { en: 'Pufferfish', zh: '河豚' }, say: { en: 'It is cross, and getting bigger.', zh: '它很生气，而且越来越大。' }, pays: 5, cm: [10, 34], tug: 0.3, at: 'pier' },
  boot: { name: { en: 'Old boot, left foot', zh: '旧靴子，左脚的' }, say: { en: 'Somebody is hopping home.', zh: '有人是单脚跳回家的。' }, pays: 1, cm: [27, 27], tug: 0 },
  cartridge: { name: { en: 'Game cartridge', zh: '游戏卡带' }, say: { en: 'Blow on it. It still works.', zh: '吹一吹，还能用。' }, pays: 7, cm: [11, 11], tug: 0.05, at: 'pier' },
  weed: { name: { en: 'Clump of seaweed', zh: '一团海草' }, say: { en: 'It put up less of a fight than expected.', zh: '还以为是条大鱼。' }, pays: 1, cm: [20, 90], tug: 0, food: 'weed' },
  octopus: { name: { en: 'Octopus with your bait', zh: '抱着鱼饵的章鱼' }, say: { en: 'It will not give the bait back.', zh: '鱼饵它不打算还了。' }, pays: 6, cm: [24, 58], tug: 0.5, food: 'squid', at: 'shoal' },
  crab: { name: { en: 'Sideways crab', zh: '横着走的螃蟹' }, say: { en: 'It pulled left the whole time.', zh: '它全程都在往左拽。' }, pays: 5, cm: [8, 19], tug: 0.35, at: 'shoal', when: 'day', food: 'fish' },
  mullet: { name: { en: 'Morning mullet', zh: '赶早班的鲻鱼' }, say: { en: 'It was late already.', zh: '它本来就快迟到了。' }, pays: 6, cm: [25, 55], tug: 0.4, when: 'day', food: 'fish' },
  parrot: { name: { en: 'Sunbathing parrotfish', zh: '晒太阳的鹦嘴鱼' }, say: { en: 'Fair weather only, please.', zh: '它说阴天不上班。' }, pays: 9, cm: [30, 62], tug: 0.55, when: 'day', sky: ['clear', 'cloudy'], food: 'fish' },
  squid: { name: { en: 'Glowing squid', zh: '会发光的鱿鱼' }, say: { en: 'You could read by it.', zh: '拿来看书都够亮。' }, pays: 9, cm: [18, 44], tug: 0.5, when: 'night', food: 'squid' },
  moon: { name: { en: 'Moonfish', zh: '偷月亮的翻车鱼' }, say: { en: 'It thought the moon in the water was real.', zh: '它以为水里的月亮是真的。' }, pays: 16, cm: [80, 190], tug: 0.78, when: 'night', at: 'pier', sky: ['clear', 'windy'], food: 'fish' },
  eel: { name: { en: 'Eel on the night shift', zh: '上夜班的鳗鱼' }, say: { en: 'A cousin of the one in the generator.', zh: '发电机里那条是它表哥。' }, pays: 11, cm: [45, 110], tug: 0.7, when: 'night', at: 'shoal', food: 'fish' },
  rain: { name: { en: 'Umbrella ray', zh: '撑伞的鳐鱼' }, say: { en: 'Only comes out in the rain, to show off.', zh: '只在下雨天出来，专门显摆那把伞。' }, pays: 12, cm: [50, 130], tug: 0.62, sky: ['rain'], food: 'fish' },
  ice: { name: { en: 'Icefish', zh: '冻得发抖的冰鱼' }, say: { en: 'It asks whether you have a stove.', zh: '它问你家里有没有火炉。' }, pays: 13, cm: [22, 48], tug: 0.6, sky: ['snow'], food: 'fish' },
  fog: { name: { en: 'Fish nobody has seen', zh: '没人看清的鱼' }, say: { en: 'You are holding it, and you still cannot say.', zh: '已经拿在手上了，还是没看清。' }, pays: 13, cm: [1, 99], tug: 0.66, sky: ['fog'], food: 'fish' },
  kite: { name: { en: 'Flying fish', zh: '被风吹来的飞鱼' }, say: { en: 'It was not even in the water.', zh: '它压根就没下水。' }, pays: 11, cm: [20, 42], tug: 0.72, sky: ['windy'], food: 'fish' },
  king: { name: { en: 'Old Grandpa of the bay', zh: '海湾老爷爷' }, say: { en: '“Not bad, young one.” It wants to go home for the news.', zh: '「后生仔，手劲不错。」它说要赶回去看新闻。' }, pays: 40, cm: [150, 260], tug: 1, at: 'shoal' },
})
export type FishId = keyof typeof FISH
export const FISH_IDS = Object.keys(FISH) as FishId[]
export type Sky = { night: boolean; weather: Weather }
/** the old one bites now and then; whatever needs special weather bites more often in it */
const share = (id: FishId) => (id === 'king' ? 0.35 : FISH[id].sky ? 2.2 : FISH[id].tug === 0 ? 0.7 : 1.2)
export const biting = (at: Water, sky: Sky) => FISH_IDS.filter((id) => { const f: Fish = FISH[id]; return (!f.at || f.at === at) && (!f.when || (f.when === 'night') === sky.night) && (!f.sky || f.sky.includes(sky.weather)) })
export function hooked(at: Water, sky: Sky, roll: number): FishId {
  const all = biting(at, sky)
  let left = roll * all.reduce((n, id) => n + share(id), 0)
  return all.find((id) => (left -= share(id)) < 0) ?? all[0]
}
/** what it weighs, by its length and by how round it is */
const ROUND: Partial<Record<FishId, number>> = { moon: 22, puffer: 26, octopus: 9, squid: 7, eel: 2, rain: 5, king: 14, crab: 60, weed: 1, boot: 18, cartridge: 60, fog: 0.4 }
export const kilos = (id: FishId, cm: number) => { const kg = (cm / 100) ** 3 * (ROUND[id] ?? 11); return kg < 1 ? `${Math.max(1, Math.round(kg * 1000))} g` : `${kg < 10 ? kg.toFixed(2) : kg.toFixed(1)} kg` }
export const sizeOf = (id: FishId, roll: number) => { const [a, b] = FISH[id].cm; return Math.round(a + (b - a) * roll ** 1.7) }

/** The pull: hold to wind in, let go to give line. Keep the band on the fish until it tires. */
export class Reel {
  band = 0.1
  fish = 0.3
  fill = 0.32
  time = 0
  /** never off the fish since the start */
  clean = true
  readonly size: number
  private v = 0
  private to = 0.3
  private next = 0
  private readonly tug: number
  private readonly dice: () => number
  constructor(tug: number, dice: () => number = Math.random) {
    this.tug = tug
    this.dice = dice
    this.size = 0.34 - tug * 0.11
  }
  get on() {
    return this.fish >= this.band && this.fish <= this.band + this.size
  }
  step(dt: number, hold: boolean): 'won' | 'lost' | null {
    this.time += dt
    this.v += (hold ? 2.3 : -1.9) * dt
    this.band += this.v * dt
    const top = 1 - this.size
    if (this.band < 0 || this.band > top) {
      this.band = Math.max(0, Math.min(top, this.band))
      this.v *= -0.25
    }
    this.next -= dt
    if (this.next <= 0) {
      this.next = 1.7 - this.tug * 1.05 + this.dice() * 0.9
      const jump = 0.25 + this.tug * 0.6
      this.to = Math.max(0.1 + this.tug * 0.24, Math.min(0.95, this.fish + (this.dice() * 2 - 1) * jump))
    }
    this.fish += (this.to - this.fish) * (1 - Math.exp(-dt * (1.1 + this.tug * 1.7)))
    // a moment to find it before anything counts
    if (this.time < 0.9) return null
    if (this.on) this.fill += dt * 0.3
    else {
      this.fill -= dt * (0.14 + this.tug * 0.09)
      this.clean = false
    }
    return this.fill >= 1 ? 'won' : this.fill <= 0 ? 'lost' : null
  }
}

export const FOODS: Record<Food, { name: L; color: string }> = {
  fish: { name: { en: 'Fish', zh: '鱼' }, color: '#8fd4e8' },
  squid: { name: { en: 'Tentacles', zh: '须须' }, color: '#d8a0e8' },
  weed: { name: { en: 'Seaweed', zh: '海草' }, color: '#7fc890' },
  radish: { name: { en: 'Radish', zh: '萝卜' }, color: '#f4a8b0' },
  berry: { name: { en: 'Strawberry', zh: '草莓' }, color: '#ff7a7a' },
  pumpkin: { name: { en: 'Pumpkin', zh: '南瓜' }, color: '#ffa94a' },
  fruit: { name: { en: 'Red fruit', zh: '红果子' }, color: '#ff9a6a' },
}
export const FOOD_IDS = Object.keys(FOODS) as Food[]
export type Larder = Partial<Record<Food, number>>
export const POT = 4
type Dish = { name: L; say: L; /** seconds of being fast */ rush?: number; shells?: number; shroom?: true; ok: (n: (f: Food) => number, kinds: number) => boolean }
const dishes = <K extends string>(x: Record<K, Dish>) => x
/** the first one that fits is what comes out */
export const DISHES = dishes({
  balls: { name: { en: 'Fish-ball soup', zh: '一碗鱼丸' }, say: { en: 'Bouncy. One rolled off and is still going.', zh: '特别弹，掉地上那颗到现在还在跳。' }, rush: 60, ok: (n) => n('fish') === 4 },
  swamp: { name: { en: 'Green mystery', zh: '一锅绿色的谜' }, say: { en: 'You feel… round. And spotted.', zh: '你觉得自己变圆了，还长出了斑点。' }, shroom: true, ok: (n) => n('weed') >= 3 },
  jam: { name: { en: 'Too much jam', zh: '甜过头的果酱' }, say: { en: 'The spoon stands up by itself.', zh: '勺子插进去能自己站着。' }, shells: 36, ok: (n) => n('berry') + n('fruit') === 4 && n('berry') >= 2 },
  feast: { name: { en: 'Whole-bay hotpot', zh: '整个海湾大乱炖' }, say: { en: 'Uncle Start came over with his own bowl.', zh: '启动叔自己端着碗就过来了。' }, shells: 45, ok: (n) => n('fish') >= 1 && n('squid') >= 1 && n('weed') >= 1 },
  skewers: { name: { en: 'Dancing skewers', zh: '会跳舞的烤串' }, say: { en: 'Do not blink, or one gets away.', zh: '一眨眼就少一串。' }, rush: 45, ok: (n) => n('squid') >= 2 },
  lantern: { name: { en: 'Pumpkin lantern soup', zh: '南瓜灯浓汤' }, say: { en: 'Warm from the hat to the shoes.', zh: '从头顶一路暖到鞋底。' }, rush: 40, shells: 20, ok: (n) => n('pumpkin') >= 2 },
  broth: { name: { en: 'Radish and fish broth', zh: '萝卜鱼汤' }, say: { en: 'Tastes like somebody waited up for you.', zh: '喝起来像有人给你留了灯。' }, rush: 35, shells: 10, ok: (n) => n('radish') >= 1 && n('fish') >= 1 },
  salad: { name: { en: 'Everyone-is-invited salad', zh: '来者不拒大拼盘' }, say: { en: 'Four strangers in one bowl. They get along.', zh: '四样东西互相不认识，居然聊得挺好。' }, shells: 30, ok: (_, kinds) => kinds === 4 },
  mush: { name: { en: 'Something', zh: '说不清是什么的糊糊' }, say: { en: 'You ate it. That is the main thing.', zh: '反正你吃下去了，这很重要。' }, rush: 12, ok: () => true },
})
export type DishId = keyof typeof DISHES
export const DISH_IDS = Object.keys(DISHES) as DishId[]
export const cook = (pot: Food[]): DishId => DISH_IDS.find((d) => DISHES[d].ok((f) => pot.filter((x) => x === f).length, new Set(pot).size))!
