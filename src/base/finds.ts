import type { L } from '../i18n/types.ts'
import type { Weather } from './air.ts'
import type { StuffId } from './craft.ts'
import type { AreaId, Spot } from './game.ts'

/**
 * What lies about in the quiet places: insects for the net, ore for the mattock, and marks on the
 * ground with something old under them. Pure rules. Who is out depends on the place, the hour and
 * the weather; an insect hears you run, and not when you walk.
 */
export type Kind = 'bug' | 'ore' | 'relic'
type Way = 'fly' | 'hop' | 'crawl'
export type Find = { kind: Kind; name: L; say: L; pays: number; /** cm, or kg for ore */ size: [number, number]; /** how often, against the others */ often: number; color: string; way?: Way; /** 0 lets you come … 1 hears everything */ wary?: number; /** where; everywhere if not said */ at?: AreaId[]; when?: 'day' | 'night'; sky?: Weather[]; gives?: Partial<Record<StuffId | 'ore' | 'dollars', number>> }
const def = <K extends string>(x: Record<K, Find>) => x
export const FINDS = def({
  // nets
  white: { kind: 'bug', name: { en: 'Cabbage white', zh: '菜粉蝶' }, say: { en: 'It has eaten your cabbages and is not sorry.', zh: '你种的菜就是它吃的，而且它不打算道歉。' }, pays: 3, size: [3, 6], often: 3, color: '#fffbe8', way: 'fly', wary: 0.2, when: 'day' },
  swallow: { kind: 'bug', name: { en: 'Swallowtail', zh: '凤尾蝶' }, say: { en: 'It is late for a dress fitting.', zh: '它说这条裙子只租到今晚。' }, pays: 8, size: [7, 13], often: 1.2, color: '#ffc83a', way: 'fly', wary: 0.5, when: 'day', sky: ['clear', 'cloudy', 'windy'] },
  firefly: { kind: 'bug', name: { en: 'Firefly', zh: '萤火虫' }, say: { en: 'It forgot to switch off the light when it left.', zh: '它出门忘了关灯。' }, pays: 5, size: [1, 2.4], often: 3, color: '#d8ff5a', way: 'fly', wary: 0.2, when: 'night' },
  moth: { kind: 'bug', name: { en: 'Moth', zh: '大飞蛾' }, say: { en: 'It was only going to ask about the lamp.', zh: '它就是想来问问，你那盏灯在哪买的。' }, pays: 5, size: [5, 14], often: 2, color: '#b89a78', way: 'fly', wary: 0.35, when: 'night' },
  lady: { kind: 'bug', name: { en: 'Seven-spot ladybird', zh: '七星瓢虫' }, say: { en: 'Count them. It gets upset if you say six.', zh: '你数数看，数成六个它会生气。' }, pays: 4, size: [0.6, 1.2], often: 2, color: '#e8382a', way: 'crawl', wary: 0.1 },
  rhino: { kind: 'bug', name: { en: 'Rhinoceros beetle', zh: '独角仙' }, say: { en: 'Champion of the primary school, four years running.', zh: '蝉联四届小学门口斗虫大赛冠军。' }, pays: 14, size: [4, 9], often: 0.7, color: '#6a3a1c', way: 'crawl', wary: 0.3, when: 'night' },
  dragon: { kind: 'bug', name: { en: 'Red dragonfly', zh: '红蜻蜓' }, say: { en: 'If it flies low, take the washing in.', zh: '它飞得低，就该回去收衣服了。' }, pays: 7, size: [4, 9], often: 1.4, color: '#ff4a34', way: 'fly', wary: 0.7, when: 'day' },
  cicada: { kind: 'bug', name: { en: 'Cicada', zh: '知了' }, say: { en: 'It knows. It has been telling everybody that it knows.', zh: '它什么都知道，而且喊了一整个夏天。' }, pays: 6, size: [3, 6], often: 1.6, color: '#4a5a3a', way: 'crawl', wary: 0.45, when: 'day', sky: ['clear', 'cloudy'] },
  hopper: { kind: 'bug', name: { en: 'Grasshopper', zh: '蚂蚱' }, say: { en: 'You and it are now on one string.', zh: '从现在起，你俩是一条绳上的了。' }, pays: 4, size: [3, 7], often: 2, color: '#7ac83a', way: 'hop', wary: 0.65, when: 'day' },
  mantis: { kind: 'bug', name: { en: 'Praying mantis', zh: '螳螂' }, say: { en: 'It once stood in front of a car. The car stopped.', zh: '它真的拦过一次车，车停了。' }, pays: 9, size: [6, 11], often: 0.9, color: '#5ab84a', way: 'crawl', wary: 0.4 },
  snail: { kind: 'bug', name: { en: 'Snail with a mortgage', zh: '背着房贷的蜗牛' }, say: { en: 'Not an insect. It said it needed the money.', zh: '它不是昆虫，它说它缺钱，什么活都接。' }, pays: 5, size: [2, 6], often: 3, color: '#c89a6a', way: 'crawl', wary: 0, sky: ['rain', 'fog'] },
  code: { kind: 'bug', name: { en: 'A bug from production', zh: '线上跑出来的虫子' }, say: { en: 'It cannot be reproduced. You are holding it.', zh: '「我这边复现不了啊。」可它就在你手上。' }, pays: 25, size: [0.1, 40.4], often: 0.35, color: '#3affa0', way: 'hop', wary: 0.85 },
  // rocks
  coal: { kind: 'ore', name: { en: 'Coal', zh: '煤' }, say: { en: 'Naughty all year, were you.', zh: '看来你今年不太乖。' }, pays: 3, size: [0.5, 9], often: 3, color: '#34343e', gives: { ore: 1 } },
  copper: { kind: 'ore', name: { en: 'Copper', zh: '铜矿' }, say: { en: 'One day it will be a coin, and lost behind a sofa.', zh: '它的梦想是变成硬币，然后掉进沙发缝。' }, pays: 5, size: [0.5, 8], often: 2.4, color: '#d87a3a', gives: { scrap: 1 } },
  iron: { kind: 'ore', name: { en: 'Iron', zh: '铁矿' }, say: { en: 'Stone pickaxe or better.', zh: '至少要石镐才挖得动，规矩你懂的。' }, pays: 6, size: [0.5, 12], often: 2.2, color: '#c8a898', gives: { scrap: 2 } },
  quartz: { kind: 'ore', name: { en: 'Rock crystal', zh: '水晶' }, say: { en: 'Good for the feng shui, bad for the shin.', zh: '摆在家里旺风水，摆在地上硌脚。' }, pays: 9, size: [0.2, 5], often: 1.4, color: '#c8f0ff', gives: { crystal: 1 } },
  amethyst: { kind: 'ore', name: { en: 'Amethyst', zh: '紫水晶' }, say: { en: 'Purple means epic. Everybody knows that.', zh: '紫色就是史诗，这是常识。' }, pays: 13, size: [0.2, 4], often: 0.9, color: '#a86aff', gives: { crystal: 2 } },
  goldore: { kind: 'ore', name: { en: 'Gold', zh: '金矿' }, say: { en: 'Yellow Town would like a word.', zh: '黄澄澄小镇想跟你谈谈所有权。' }, pays: 18, size: [0.1, 3], often: 0.6, color: '#ffc42a', gives: { ore: 3 } },
  star: { kind: 'ore', name: { en: 'Meteoric iron', zh: '陨铁' }, say: { en: 'Still warm. Somebody’s ten-pull missed.', zh: '还是热的，是谁十连抽没接住。' }, pays: 20, size: [1, 20], often: 0.45, color: '#ff7a4a', at: ['cards', 'planet', 'city'], gives: { ore: 2, crystal: 1 } },
  diamond: { kind: 'ore', name: { en: 'Diamond', zh: '钻石' }, say: { en: 'Never dig straight down for the next one.', zh: '下一颗千万别垂直往下挖。' }, pays: 40, size: [0.01, 1], often: 0.22, color: '#5af0f0', gives: { crystal: 3 } },
  // spades
  shard: { kind: 'relic', name: { en: 'Bit of blue and white', zh: '青花瓷片' }, say: { en: 'The sky is waiting for rain, and so is it for the other half.', zh: '天青色等烟雨，它在等另一半。' }, pays: 5, size: [3, 14], often: 2.4, color: '#e8f0ff', gives: { clay: 1 } },
  coins: { kind: 'relic', name: { en: 'String of old coins', zh: '一串铜钱' }, say: { en: 'Enough for one steamed bun, in the Song dynasty.', zh: '在宋朝能买一个炊饼，还不带馅。' }, pays: 9, size: [2, 6], often: 1.8, color: '#c8983a' },
  marble: { kind: 'relic', name: { en: 'Glass marble', zh: '玻璃弹珠' }, say: { en: 'Somebody lost this one in 1998 and cried.', zh: '1998 年有人输掉了它，哭着回的家。' }, pays: 4, size: [1, 2.5], often: 2.4, color: '#6ad0ff' },
  bottle: { kind: 'relic', name: { en: 'Message in a bottle', zh: '漂流瓶' }, say: { en: '“Are you there?” Sent eleven years ago.', zh: '里面写着「在吗」，十一年前扔的。' }, pays: 8, size: [18, 32], often: 1.6, color: '#7ad8b0', at: ['isle', 'quay', 'toys', 'pets'] },
  key: { kind: 'relic', name: { en: 'Rusty key', zh: '生锈的钥匙' }, say: { en: 'It opens something. It always opens something.', zh: '肯定能开什么，就是不知道开什么。先留着。' }, pays: 7, size: [4, 12], often: 1.6, color: '#b0683a', gives: { scrap: 1 } },
  bonefish: { kind: 'relic', name: { en: 'Fossil of a day off', zh: '调休化石' }, say: { en: 'From an age when a weekend had two days.', zh: '出土于还有双休的年代，专家表示震惊。' }, pays: 12, size: [8, 60], often: 1, color: '#f0e4c4', gives: { fossil: 1 } },
  soldier: { kind: 'relic', name: { en: 'Clay soldier on a break', zh: '摸鱼的陶俑' }, say: { en: 'The other eight thousand said they were covering for it.', zh: '另外八千个说会帮它打掩护，打了两千年。' }, pays: 22, size: [12, 186], often: 0.5, color: '#c88a5a', gives: { clay: 2 } },
  chart: { kind: 'relic', name: { en: 'Treasure map', zh: '藏宝图' }, say: { en: 'X marks this very spot. Well. That is that, then.', zh: '叉画的就是你脚下这儿。行吧，那没事了。' }, pays: 30, size: [20, 40], often: 0.35, color: '#e8c88a', gives: { dollars: 66 } },
})
export type FindId = keyof typeof FINDS
export const FIND_IDS = Object.keys(FINDS) as FindId[]
export const KINDS: { kind: Kind; name: L; tool: L; use: L; none: L }[] = [
  { kind: 'bug', name: { en: 'Insects', zh: '昆虫' }, tool: { en: 'net', zh: '捕虫网' }, use: { en: 'Swing the net', zh: '扑' }, none: { en: 'Any quiet place out of doors. Walk, do not run', zh: '去户外的和平世界找，走过去，别跑' } },
  { kind: 'ore', name: { en: 'Ore', zh: '矿石' }, tool: { en: 'mattock', zh: '小锄头' }, use: { en: 'Knock on it', zh: '敲' }, none: { en: 'Rocks that glint. Three knocks', zh: '找会闪光的石头，敲三下' } },
  { kind: 'relic', name: { en: 'Treasure', zh: '宝物' }, tool: { en: 'spade', zh: '小铲子' }, use: { en: 'Dig here', zh: '挖' }, none: { en: 'A cross on the ground. Two digs', zh: '找地上的小叉叉，挖两下' } },
]
export type Album = Partial<Record<FindId, { n: number; best: number }>>
export type Sky = { night: boolean; weather: Weather }
export const outNow = (kind: Kind, area: AreaId, sky: Sky) => FIND_IDS.filter((id) => { const f: Find = FINDS[id]; return f.kind === kind && (!f.at || f.at.includes(area)) && (!f.when || (f.when === 'night') === sky.night) && (!f.sky || f.sky.includes(sky.weather)) })
export function pickOf(kind: Kind, area: AreaId, sky: Sky, roll: number): FindId {
  const all = outNow(kind, area, sky)
  let left = roll * all.reduce((n, id) => n + FINDS[id].often, 0)
  return all.find((id) => (left -= FINDS[id].often) < 0) ?? all[0]
}
/** small ones are common */
export const bigness = (id: FindId, roll: number) => { const [a, b] = FINDS[id].size; const v = a + (b - a) * roll ** 1.8; return Math.round(v * 100) / 100 }
export const measure = (id: FindId, v: number) => `${v < 10 ? Number(v.toFixed(2)) : Number(v.toFixed(1))} ${FINDS[id].kind === 'ore' ? 'kg' : 'cm'}`
export const cleanFinds = (x: unknown): Album => {
  const o = (typeof x === 'object' && x !== null ? x : {}) as Record<string, { n?: unknown; best?: unknown } | undefined>
  return Object.fromEntries(FIND_IDS.flatMap((id) => { const n = Math.floor(Number(o[id]?.n)); const best = Number(o[id]?.best); return n > 0 && Number.isFinite(n) ? [[id, { n: Math.min(9999, n), best: Number.isFinite(best) ? Math.max(0, Math.min(999, best)) : 0 }]] : [] }))
}

/** how many of each there is room for at once: insects, rocks, marks */
export const HABITAT: Partial<Record<AreaId, [number, number, number]>> = {
  isle: [5, 1, 2], toys: [5, 1, 2], pets: [6, 2, 2], cards: [5, 3, 2], gold: [4, 1, 1], quay: [2, 0, 2], farm: [5, 0, 0], city: [2, 3, 1], planet: [2, 4, 1], fairy: [5, 0, 1], foot: [5, 2, 1],
}
/** seconds until there is another */
const AGAIN: Record<Kind, number> = { bug: 14, ore: 50, relic: 80 }
export const TIRED: Record<Kind, number> = { bug: 1, ore: 3, relic: 2 }
/** seconds a stroke takes, and when in it the thing is hit */
export const STROKE = { long: 0.62, hit: 0.3 }
export const REACH = 1.45
/** faster than this and they hear you */
const LOUD = 4.4
export type One = { key: number; id: FindId; x: number; z: number; /** above the ground */ y: number; yaw: number; t: number; left: number; /** on its way out, seconds */ gone: number; /** where it is going next */ to: [number, number]; rest: number; spot: Spot }
export type Heard = { what: 'hit' | 'miss' | 'got' | 'fled'; id: FindId }
type Room = { area: AreaId; at: () => [number, number] | null; free: (x: number, z: number) => boolean; sky: Sky }
export class Wild {
  all: One[] = []
  spots: Spot[] = []
  /** the tool in the hands, while it is moving */
  stroke: { kind: Kind; key: number; t: number; yaw: number; hit: boolean } | null = null
  on: (h: Heard) => void = () => {}
  private keys = 0
  private wait: Record<Kind, number> = { bug: 0.4, ore: 0.2, relic: 0.6 }
  /** the place has had all it has room for, once */
  private full: Partial<Record<Kind, true>> = {}
  private was: [number, number] = [0, 0]
  private readonly dice: () => number
  constructor(dice: () => number = Math.random) { this.dice = dice }
  open() { this.all = []; this.spots = []; this.stroke = null; this.full = {}; this.wait = { bug: 0.4, ore: 0.2, relic: 0.6 } }
  /** put one there, for certain */
  drop(id: FindId, x: number, z: number) {
    const f: Find = FINDS[id]
    const key = ++this.keys
    const k = KINDS.find((q) => q.kind === f.kind)!
    const y = f.way === 'fly' ? 0.75 : 0
    const spot: Spot = { id: `wild-${key}`, x, z, r: f.kind === 'bug' ? 0.95 : 0.7, h: y + (f.kind === 'ore' ? 1.15 : f.kind === 'bug' ? 0.75 : 0.65), name: f.kind === 'bug' ? { en: `${k.use.en}: ${f.name.en}`, zh: `${k.use.zh}${f.name.zh}` } : f.kind === 'ore' ? { en: 'Knock on the rock', zh: '敲开这块石头' } : k.use, act: { find: key }, quiet: true }
    this.all.push({ key, id, x, z, y, yaw: this.dice() * 6.3, t: 0, left: TIRED[f.kind], gone: 0, to: [x, z], rest: 1 + this.dice() * 2, spot })
    this.spots.push(spot)
  }
  private out(o: One) { this.all = this.all.filter((q) => q !== o); this.spots = this.spots.filter((s) => s !== o.spot) }
  /** false if there is nothing to swing at any more, or the last stroke is not over */
  strike(key: number, x: number, z: number) {
    const o = this.all.find((q) => q.key === key)
    if (!o || o.gone || this.stroke) return false
    this.stroke = { kind: FINDS[o.id].kind, key, t: 0, yaw: Math.atan2(o.x - x, o.z - z), hit: false }
    return true
  }
  step(dt: number, you: { x: number; z: number; /** not on foot, or not to be seen */ away?: boolean }, room: Room) {
    const many = HABITAT[room.area]
    if (!many) return
    const speed = dt > 0 ? Math.hypot(you.x - this.was[0], you.z - this.was[1]) / dt : 0
    this.was = [you.x, you.z]
    ;(['bug', 'ore', 'relic'] as Kind[]).forEach((kind, i) => {
      if ((this.wait[kind] -= dt) > 0) return
      const here = this.all.filter((o) => FINDS[o.id].kind === kind).length
      // the first few are there when you come in; one at a time, because looking for room costs something
      if (here + 1 >= many[i]) this.full[kind] = true
      this.wait[kind] = !this.full[kind] ? 0.35 : AGAIN[kind] * (0.7 + this.dice() * 0.6)
      if (here >= many[i] || !outNow(kind, room.area, room.sky).length) return
      const at = room.at()
      if (!at || Math.hypot(at[0] - you.x, at[1] - you.z) < 2.2 || this.all.some((o) => Math.hypot(o.x - at[0], o.z - at[1]) < 1.8)) { this.wait[kind] = 0.5; return }
      this.drop(pickOf(kind, room.area, room.sky, this.dice()), ...at)
    })
    for (const o of [...this.all]) {
      const f: Find = FINDS[o.id]
      o.t += dt
      if (o.gone) {
        o.gone += dt
        o.y += dt * (f.way === 'fly' ? 3.4 : 1.6)
        o.x += Math.sin(o.yaw) * dt * 4.5
        o.z += Math.cos(o.yaw) * dt * 4.5
        if (o.gone > 1.6) this.out(o)
        continue
      }
      if (f.kind !== 'bug') continue
      const far = Math.hypot(you.x - o.x, you.z - o.z)
      if (o.t > 0.8 && !you.away && speed > LOUD && speed < 40 && far < 1.1 + (f.wary ?? 0) * 2.6) {
        o.gone = 0.001
        o.yaw = Math.atan2(o.x - you.x, o.z - you.z)
        this.spots = this.spots.filter((s) => s !== o.spot)
        this.on({ what: 'fled', id: o.id })
        continue
      }
      // about their own business
      if ((o.rest -= dt) < 0) {
        const r = f.way === 'crawl' ? 0.7 : f.way === 'hop' ? 1.5 : 2.2
        const [x, z] = [o.x + (this.dice() * 2 - 1) * r, o.z + (this.dice() * 2 - 1) * r]
        if (room.free(x, z)) o.to = [x, z]
        o.rest = (f.way === 'crawl' ? 3 : 1.6) + this.dice() * 3
      }
      const [dx, dz] = [o.to[0] - o.x, o.to[1] - o.z]
      const d = Math.hypot(dx, dz)
      const v = f.way === 'crawl' ? 0.18 : f.way === 'hop' ? 1.9 : 0.8
      if (d > 0.03) { o.x += (dx / d) * Math.min(d, v * dt); o.z += (dz / d) * Math.min(d, v * dt); o.yaw = Math.atan2(dx, dz) }
      o.y = f.way === 'fly' ? 0.72 + Math.sin(o.t * 2.1 + o.key) * 0.16 : f.way === 'hop' && d > 0.03 ? Math.abs(Math.sin(o.t * 9)) * 0.22 : 0
      o.spot.x = o.x
      o.spot.z = o.z
    }
    const s = this.stroke
    if (!s) return
    s.t += dt
    if (!s.hit && s.t >= STROKE.hit) {
      s.hit = true
      const o = this.all.find((q) => q.key === s.key && !q.gone)
      if (!o || Math.hypot(o.x - you.x, o.z - you.z) > REACH + 0.5) { if (o) this.on({ what: 'miss', id: o.id }) } else if (--o.left > 0) this.on({ what: 'hit', id: o.id })
      else { this.out(o); this.on({ what: 'got', id: o.id }) }
    }
    if (s.t >= STROKE.long) this.stroke = null
  }
}
