import { type Folk, l, spotsOf } from './cast.ts'
import type { AreaRules, Block, Spot } from './game.ts'

/**
 * The bottom of the sea, where two neighbourhoods that never met turn out to share a road: a lake of
 * carp with a gate you have to jump, and a town built out of fruit and things that fell off boats.
 */
export const HALF: [number, number] = [42, 20]
/** where the water ends, and how high your feet are when you float in it */
export const SURFACE = 17
export const FLOAT = SURFACE - 1.05
/** an island, or so everybody thinks: the back of something very large and very asleep */
export const ISLE = { x: -4, z: 2, r: 6.4 }
/** bubbles that carry you all the way up */
export const LIFT = { x: 0.6, z: -9.8, r: 1.5 }
const out = (x: number, z: number) => Math.hypot(x - ISLE.x, z - ISLE.z)
/** the ground of the island and its beach; nothing where it is open water */
export const shore = (x: number, z: number) => { const d = out(x, z); return d < ISLE.r ? SURFACE + 0.25 + 0.75 * (1 - (d / ISLE.r) ** 2) : d < ISLE.r + 1.4 ? SURFACE + 0.25 - ((d - ISLE.r) / 1.4) * 1.3 : -Infinity }
/** the belly of it, as far as your feet are concerned */
const roof = (x: number, z: number) => { const k = out(x, z) / (ISLE.r + 0.5); return k < 1 ? SURFACE - 2 - 3 * Math.sqrt(1 - k * k) : Infinity }
export const GATE = { x: -22, z: -13, w: 2.7, low: 1.2, high: 5.4 }
/** five scales, one to each element; `y` is where your middle has to be */
export const SCALES = [
  { id: 'gold', x: -22, y: 6, z: -9.6, color: '#ffd23a' }, { id: 'wood', x: -37, y: 3.4, z: 9, color: '#5ad86a' }, { id: 'water', x: -28, y: 3, z: 4.6, color: '#4ab8ff' },
  { id: 'fire', x: 1, y: 5, z: -14.5, color: '#ff6a3a' }, { id: 'earth', x: -37.5, y: 1.4, z: -13, color: '#e0a860' },
] as const
export const MEADOW = { x: 25, z: 9.5, r: 8.4 }
export const JELLIES = 12
export const NEED = 10
export type Jelly = { x: number; y: number; z: number; /** seconds until it is back */ gone: number; hot: boolean }
export type DeepNews = 'scale' | 'all' | 'shut' | 'gate' | 'jelly' | 'jar' | 'sting' | 'stroke' | 'out' | 'dive' | 'lift'
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 24634.63; return v - Math.floor(v) }
export class Deep {
  y = 0
  vy = 0
  t = 0
  have = new Set<string>()
  caught = 0
  /** seconds since the gate was jumped */
  jumped = 99
  /** a sting: you cannot swim for a moment */
  numb = 0
  jellies: Jelly[] = Array.from({ length: JELLIES }, () => ({ x: 0, y: 0, z: 0, gone: 0, hot: false }))
  /** at the top: floating, or on the island */
  out = false
  stands = false
  /** what is under your feet down here: sand, or somebody's roof */
  floor = 0
  /** seconds left of a dive */
  private diving = 0
  private held = false
  private lifted = false
  private hop = 0
  private up = 0
  private side = 0
  private told = -99
  constructor() { this.drift() }
  private drift() {
    this.jellies.forEach((j, i) => {
      const [a, r] = [rnd(i) * 6.28 + this.t * (0.1 + rnd(i + 0.4) * 0.12) * (i % 2 ? 1 : -1), MEADOW.r * (0.25 + 0.7 * rnd(i + 0.7))]
      j.x = MEADOW.x + Math.cos(a) * r
      j.z = MEADOW.z + Math.sin(a) * r
      j.y = 1.3 + rnd(i + 0.2) * 2.6 + Math.sin(this.t * 1.3 + i) * 0.35
      // now and then it crackles, and then it is better left alone
      j.hot = (this.t + i * 1.7) % 6 > 4.4
    })
  }
  /** up here the key does the opposite: it takes you down */
  private float(dt: number, x: number, z: number, press: boolean, news: DeepNews[]) {
    const land = shore(x, z)
    this.stands = land > FLOAT
    if (this.stands) {
      if (press && !this.hop) this.up = 4.6
      this.up -= dt * 13
      this.hop = Math.max(0, this.hop + this.up * dt)
      if (!this.hop) this.up = 0
      const base = this.y - this.last
      this.y = base + (land - base) * Math.min(1, dt * 12) + this.hop
      this.last = this.hop
      return
    }
    this.hop = this.up = this.last = 0
    this.y += (FLOAT + Math.sin(this.t * 1.7) * 0.07 - this.y) * Math.min(1, dt * 5)
    if (press) { this.out = false; this.diving = 0.9; this.vy = -4; news.push('dive') }
  }
  private last = 0
  /** is somebody's wall in the way at this height? */
  clear(x: number, z: number, pad: number) {
    if (this.out) return !this.stands || GROVE.every((b) => Math.hypot(x - b.x, z - b.z) > b.r + pad)
    return HARD.every((b) => this.y >= b.h - 0.35 || !hits(b, x, z, pad))
  }
  get swims() { return this.out ? !this.stands : this.y > this.floor + 0.25 }
  /** put straight on the island */
  land(x: number, z: number) { this.out = this.stands = true; this.y = shore(x, z) }
  /** x and z are the game's business; this is up and down, and whatever you swim into */
  step(dt: number, x: number, z: number, kick: boolean): DeepNews[] {
    const news: DeepNews[] = []
    this.t += dt
    this.jumped += dt
    this.numb = Math.max(0, this.numb - dt)
    this.diving = Math.max(0, this.diving - dt)
    const press = kick && !this.held
    this.held = kick
    if (this.out) this.float(dt, x, z, press, news)
    else {
      const on = kick && !this.numb && !this.diving
      const lift = !this.diving && Math.hypot(x - LIFT.x, z - LIFT.z) < LIFT.r
      if (lift && !this.lifted) news.push('lift')
      this.lifted = lift
      if (on && !lift && this.vy < 0.4) news.push('stroke')
      // the further down, the slower you sink: from the top it would take for ever
      const want = lift ? 7.5 : on ? 4 : this.diving ? -5 : -1.5 - Math.max(0, Math.min(1, (this.y - 6) / 6)) * 1.6
      this.vy += (want - this.vy) * Math.min(1, dt * (on || lift || this.diving ? 5 : 1.8))
      this.floor = under(x, z, this.y)
      this.y = Math.max(this.floor, this.y + this.vy * dt)
      const cap = roof(x, z)
      // near the top you crawl ashore; further down there is a belly in the way
      if (this.diving) { /* on the way down */ } else if (this.y >= FLOAT - 0.1 || (cap < Infinity && this.y > SURFACE - 2.4)) { this.out = true; this.vy = 0; news.push('out') } else if (this.y > cap) { this.y = Math.max(cap, this.y - dt * 9); this.vy = Math.min(0, this.vy) }
      if (this.y === this.floor) this.vy = 0
    }
    const mid = this.y + 0.9
    for (const s of SCALES) if (!this.have.has(s.id) && Math.hypot(x - s.x, z - s.z) < 1.3 && Math.abs(mid - s.y) < 1.4) { this.have.add(s.id); news.push(this.have.size === SCALES.length ? 'all' : 'scale') }
    const side = Math.sign(z - GATE.z)
    if (side && this.side && side !== this.side && Math.abs(x - GATE.x) < GATE.w && mid > GATE.low && mid < GATE.high) {
      if (this.have.size === SCALES.length) { this.have.clear(); this.jumped = 0; news.push('gate') } else if (this.t - this.told > 6 && this.jumped > 20) { this.told = this.t; news.push('shut') }
    }
    this.side = side || this.side
    this.drift()
    for (const j of this.jellies) {
      if (j.gone) { j.gone = Math.max(0, j.gone - dt); continue }
      if (this.numb || Math.hypot(x - j.x, z - j.z) > 0.95 || Math.abs(mid - j.y) > 1) continue
      if (j.hot) { this.numb = 1.3; this.vy = -2; news.push('sting') } else {
        j.gone = 14
        this.caught++
        if (this.caught >= NEED) { this.caught = 0; news.push('jar') } else news.push('jelly')
      }
    }
    return news
  }
}
export const FISHES: Folk[] = [
  { id: 'carp', x: -9.5, z: 1.4, yaw: 0.35, r: 0.5, h: 2.6, name: l('会吐泡泡的小红鲤鱼', 'The little red carp who blows bubbles'), sound: 'pop', lines: [l('咕噜咕噜咕噜……（吐了一个大泡泡）', 'Blub blub blub… (one enormous bubble)'), l('五片龙鳞：金、木、水、火、土，找齐了就去跃龙门！', 'Five dragon scales: gold, wood, water, fire, earth. Then we jump the gate!'), l('我们鲤鱼跳不过去，不是因为门高，是因为老有人在底下说话', 'It is not that the gate is high. It is that somebody is always talking under it')] },
  { id: 'horse', x: -14.6, z: -4.4, yaw: 0.5, r: 0.45, h: 2.9, name: l('爱变魔术的酷海马', 'The cool seahorse with the magic tricks'), sound: 'morph', lines: [l('看好了，帽子里什么都没有——水。', 'Watch closely. There is nothing in this hat but… water'), l('海马是爸爸生孩子，所以我出门很谨慎', 'With seahorses it is the fathers who have the babies. I am careful'), l('酷不是装出来的，是冻出来的，海底四度', 'I am not acting cool. It is four degrees down here')] },
  { id: 'diva', x: -28, z: -0.4, yaw: 0.5, r: 0.5, h: 3.4, name: l('想当大明星的小水母', 'The jellyfish who will be a star'), sound: 'giggle', lines: [l('啦啦啦～～下面这首歌送给我自己！', 'La la laaa! I dedicate this next song to me!'), l('我没有大脑，可是我有梦想', 'I have no brain. But I have a dream'), l('你们别丢下我嘛——（已经缠住了你的胳膊）', 'Do not leave me behind! (already round your arm)')] },
  { id: 'turtle', x: -18.6, z: 5.6, yaw: 0.6, r: 0.6, h: 2.3, name: l('两面派的乌龟', 'The turtle with two faces'), sound: 'boing', lines: [l('我当然站在你这边！（转过来）我当然站在他那边！', 'I am on your side, of course! (turns round) I am on HIS side, of course!'), l('我不是胆小，我是把壳带在身上比较方便', 'I am not timid. I find it handy to have the shell along'), l('正面说没问题，反面说我先走了', 'This face says no problem. The other one has left')] },
  { id: 'snake', x: -31.6, z: -7, yaw: 0.75, r: 0.6, h: 3.1, name: l('做梦都想变成龙的赖皮蛇', 'The rascal snake who dreams of being a dragon'), sound: 'rift', lines: [l('等我变成了龙，你们统统都要给我点赞！', 'When I am a dragon, you will ALL press like!'), l('角是买的，胡子是贴的，气势是真的', 'The horns are bought. The whiskers are glued. The menace is real'), l('我没输！我是让他们的！再来一次！', 'I did not lose! I LET them! Again!')] },
  { id: 'catfish', x: -35.4, z: -2.6, yaw: 0.9, r: 0.7, h: 2.4, name: l('大王身边的肥鲶鱼', 'The boss’s fat catfish'), sound: 'doh', lines: [l('大王大王！我把事情办砸了！', 'Boss! Boss! I have ruined it!'), l('大王说往东，我想了想，东是哪边', 'Boss said go east. I had a think. Which one is east'), l('大王今天骂了我三次，比昨天少，我进步了', 'He only shouted three times today. I am improving')] },
  { id: 'cook', x: 11.6, z: -5.6, yaw: 0.1, r: 0.5, h: 2.3, name: l('住在菠萝里的方块厨师', 'The square cook who lives in a pineapple'), sound: 'giggle', lines: [l('我准备好了！我准备好了！我准备好了！', 'I am ready! I am ready! I am ready!'), l('今天是周一！太棒了！可以上班了！', 'It is MONDAY! We get to go to WORK!'), l('（笑声持续了整整一分钟）', '(the laugh goes on for a full minute)')] },
  { id: 'snail', x: 8.2, z: -6.8, yaw: 0.6, r: 0.4, h: 1.3, name: l('会喵喵叫的蜗牛', 'The snail that says meow'), sound: 'boing', lines: [l('喵～', 'Meow.'), l('喵。（它是全街最聪明的）', 'Meow. (it is the cleverest one on this street)')] },
  { id: 'squid', x: 18, z: -6, yaw: -0.1, r: 0.45, h: 2.6, name: l('吹黑管的邻居', 'The neighbour with the clarinet'), sound: 'horn', lines: [l('（吹了一段黑管，远处有玻璃碎了）', '(plays the clarinet. Glass breaks, far away)'), l('你们能不能，就今天，安静五分钟', 'Could you, for one day, be quiet for five minutes'), l('长大以后才发现，我就是他', 'You grow up, and one day you notice: you are me')] },
  { id: 'star', x: 25, z: -6.2, yaw: -0.25, r: 0.55, h: 2.4, name: l('住在石头底下的粉色海星', 'The pink one from under the rock'), sound: 'doh', lines: [l('这里是派……是我家。', 'No, this is… this is my house.'), l('我什么都没想，我可以一直这样', 'I am thinking of nothing. I can do this all day'), l('蛋黄酱是乐器吗？', 'Is mayonnaise an instrument?')] },
  { id: 'boss', x: 31.2, z: -5, yaw: -0.35, r: 0.55, h: 2.2, name: l('正在数钱的螃蟹老板', 'The crab who is counting his money'), sound: 'coin', lines: [l('钱钱钱钱钱钱钱', 'Money money money money money'), l('和我说话两块钱，不说话三块', 'Talking to me is two dollars. Not talking is three'), l('秘方就在保险箱里，保险箱就在……你问这个干嘛', 'The recipe is in the safe, and the safe is in… why do you ask')] },
  { id: 'speck', x: 36.6, z: 2.6, yaw: -0.7, r: 0.3, h: 1.1, name: l('一心偷配方的绿色小不点', 'The green speck after the recipe'), sound: 'mark', lines: [l('你踩到我了！', 'You are STANDING on me!'), l('第 14837 次计划，一定成功！', 'Plan number 14,837. This is the one!'), l('我上过大学的！', 'I went to COLLEGE!')] },
  { id: 'squirrel', x: 7.4, z: 10.4, yaw: 0.2, r: 0.45, h: 2.4, name: l('戴着氧气罩的松鼠', 'The squirrel in the air helmet'), sound: 'slap', lines: [l('嘿呀！你不戴头盔就下来了？', 'HIYAH! You came down here without a helmet?'), l('我在海底种了一棵树，就为了能爬', 'I grew a tree at the bottom of the sea, so as to have one to climb'), l('在德州，我们管这叫小水坑', 'Back in Texas we call this a puddle')] },
]
type Solid = Block & { h: number }
/** coral heads: what you can bump into, and stand on */
export const CORAL = ([[-6, -8, 0], [-15.5, -14.6, 1], [-9, 11.4, 2], [-24, 11.5, 3], [-32.6, 13, 4], [3.2, 2.6, 5], [16, 14.8, 0], [38, 14, 1], [4.8, -11.2, 3], [-17, 10.6, 5], [-26.6, -14.6, 4], [-40, 2.4, 2], [13.6, 7.6, 4], [32.8, 16.6, 2], [21.6, -15.8, 5], [-33.4, -11.4, 0], [39.6, -2.6, 3], [-3.4, -2.6, 1]] as const).map(([x, z, kind]) => ({ x, z, kind, r: 0.9, h: 2.1 }))
export const WRECK = { x: -8.6, z: -14.6, w: 9.6, d: 4.2 }
export const CLAM = { x: -13.6, z: 7 }
export const BED = { x: 4.6, z: -5.4 }
const HARD: Solid[] = [
  ...FISHES.map((f) => ({ x: f.x, z: f.z, r: f.r, h: f.h })),
  // the pillars of the gate, the shell stage, the smoker, the den
  { x: GATE.x - 3.5, z: GATE.z, r: 0.75, h: 6.2 }, { x: GATE.x + 3.5, z: GATE.z, r: 0.75, h: 6.2 }, { x: 1, z: -16.4, r: 2.2, h: 3.3 }, { x: -39.6, z: -16, r: 2.6, h: 5 }, { x: -28.4, z: -3.2, r: 2, h: 3.4 },
  { x: 10, z: -11.5, r: 2.9, h: 4.9 }, { x: 18, z: -11.5, r: 2.4, h: 5.7 }, { x: 25.6, z: -11.5, r: 2.7, h: 2.9 }, { x: 34.4, z: -10.8, w: 9.4, d: 6.4, h: 4.2 }, { x: 38.6, z: 4.4, r: 1.9, h: 3.1 }, { x: 9.6, z: 12, r: 0.5, h: 3 },
  { ...WRECK, h: 2.7 }, { ...CLAM, r: 1.1, h: 1 }, { ...BED, r: 0.9, h: 0.9 }, ...CORAL,
]
const hits = (b: Block, x: number, z: number, pad: number) => ('r' in b ? Math.hypot(x - b.x, z - b.z) < b.r + pad : Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(z - b.z) < b.d / 2 + pad)
const under = (x: number, z: number, y: number) => HARD.reduce((top, b) => (b.h > top && y >= b.h - 0.35 && hits(b, x, z, 0.1) ? b.h : top), 0)
const blocks: Block[] = HARD
/** what stands on the island */
export const GROVE = [{ x: -5.2, z: -0.6, r: 0.4 }, { x: -8, z: 1, r: 0.55 }, { x: -1.4, z: -1, r: 0.75 }, { x: -4.2, z: 4.4, r: 0.6 }]
/** people of the surface; they know nothing about anybody below */
export const LOCALS: Folk[] = [
  { id: 'ball', x: -8, z: 1, yaw: 0.9, r: 0.4, h: SURFACE + 2.1, name: l('岛上最好的听众', 'The best listener on the island'), sound: 'pop', lines: [l('（它是一只画了脸的排球）', '(it is a volleyball with a face on it)'), l('（你说了一个小时，它一次都没有打断你）', '(you talk for an hour. It never once interrupts)'), l('（临走的时候你觉得，它好像有点舍不得）', '(as you leave you could swear it minds)')] },
  { id: 'oldman', x: 5.6, z: 0.6, yaw: -1.35, r: 0.8, h: SURFACE + 1.9, name: l('船上的老人', 'The old man in the boat'), sound: 'splash', lines: [l('八十四天没钓到鱼。第八十五天，钓到了一条比船还大的。', 'Eighty-four days without a fish. On the eighty-fifth, one bigger than the boat'), l('（船边绑着一副很长很长的鱼骨头）', '(a very, very long skeleton is tied alongside)'), l('鲨鱼把肉吃了，故事归我。', 'The sharks had the meat. I kept the story')] },
  { id: 'sleeper', x: ISLE.x, z: ISLE.z + 8.9, yaw: 0, r: 1.2, h: SURFACE + 2.6, name: l('驮着岛的大海龟', 'The turtle under the island'), sound: 'shake', lines: [l('（一只眼睛慢慢睁开，看了你一会儿）', '(one eye opens, slowly, and considers you)'), l('岛？什么岛？我只是背有点痒。', 'Island? What island? My back itches, that is all'), l('再睡五十年就起来。', 'Fifty more years. Then I will get up')] },
]
const say = (id: string, x: number, z: number, r: number, h: number, at: Spot['at'], name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r, h, name, at, act: { say: lines } })
const above = (s: Spot, x: number, z: number, box = s.at!): Spot => ({ ...s, x, z, y: SURFACE, at: { ...box, y: SURFACE - 0.6 } })
export const deep: AreaRules = {
  id: 'deep', name: l('两条街合租的海底', 'The sea floor two cartoons share'), half: HALF, spawn: [0, 8.5, Math.PI], blocks, deep: true,
  over: (x, y, z) => z < -8 && x > 7 && x < 40 && y < 5,
  spots: [
    { id: 'home', x: 0, z: 13, r: 1.1, h: 2.6, name: l('浮上去，回飞船', 'Up, and back to the ship'), act: { go: 'ship' } },
    ...spotsOf(FISHES),
    say('dragongate', GATE.x, GATE.z + 2.4, 0.9, 3, { x: GATE.x, z: GATE.z, w: 7, d: 0.8, h: 5 }, l('龙门', 'The Dragon Gate'), l('门槛很高，具体有多高，没跳过去的鱼说得都不一样。', 'It is a high gate. How high depends on which fish you ask, and none of them got over.'), l('五片龙鳞亮齐，再从门里游过去。', 'Light all five scales, then swim through.')),
    say('conch', 14, -4, 0.6, 1.5, { x: 14, z: -4.6, w: 0.5, d: 0.5, h: 0.8 }, l('什么都知道的海螺', 'The shell that knows everything'), l('你拉了一下绳子：我今天该做什么？', 'You pull the string: what should I do today?'), l('海螺说：什么都不做。', 'The shell says: nothing.'), l('大家欢呼起来，一起坐下，什么都没做。', 'Everybody cheers, sits down, and does nothing.')),
    say('order', 34.4, -6.4, 1, 3, { x: 34.4, z: -10.8, w: 9, d: 6, h: 4 }, l('海底最好吃的汉堡店', 'The best burger under the sea'), l('你点了一个招牌汉堡。', 'You order the house burger.'), l('肉饼是素的。配方是什么？配方是你别问。', 'The patty has no meat in it. What is the secret? The secret is you do not ask.'), l('两块九毛九。空气另收费。', 'Two ninety-nine. Air is extra.')),
    say('bucket', 35.8, 5.4, 0.6, 2.8, { x: 38.6, z: 4.4, w: 3.4, d: 3.4, h: 3.4 }, l('从来没有客人的铁桶餐厅', 'The bucket restaurant with no customers'), l('你推开门，灯全亮了，音乐响了，电脑老婆说：真的有人来了？', 'You push the door. The lights come on, music plays, and his wife, the computer, says: a customer? A real one?'), l('菜单只有一样：浮游生物汉堡。你看了看老板。', 'One thing on the menu: planktonburger. You look at the owner.'), l('你说你去上个厕所。', 'You say you are just going to the bathroom.')),
    say('bus', 20.6, 1.4, 0.6, 2.6, { x: 20.6, z: 0.6, w: 0.4, d: 0.4, h: 2.4 }, l('公交站牌', 'The bus stop'), l('下一班：你转身去买零食的时候。', 'Next bus: the moment you turn round to buy a snack.')),
    say('stage', -27, 0.8, 0.5, 1.4, { x: -28.4, z: -3.2, w: 3.4, d: 1.6, h: 3 }, l('贝壳舞台', 'The shell stage'), l('今晚演出：小水母。昨晚演出：小水母。', 'Tonight: the jellyfish. Last night: the jellyfish.'), l('观众席坐满了扇贝，一直在鼓掌，因为它们只会这个。', 'The house is full of scallops. They clap all evening. It is the only thing they can do.')),
    say('wreck', -8.6, -11.8, 0.8, 4, { x: WRECK.x, z: WRECK.z, w: 4.6, d: 2, h: 4.4 }, l('一艘没靠岸的船', 'A ship that never made port'), l('船头的木牌还在：「永不沉没号」。', 'The name board is still there: UNSINKABLE.'), l('船长室的桌上有一张藏宝图，叉就画在你现在站的地方。', 'On the captain’s table lies a treasure map. The cross is where you are standing.'), l('宝箱里是一张欠条。', 'In the chest there is an I.O.U.')),
    say('clam', -12.4, 7.9, 0.5, 1.9, { ...CLAM, w: 1.1, d: 0.9, h: 1.6 }, l('含着珍珠的大贝壳', 'The clam with the pearl'), l('你伸手去拿珍珠，它合上了。', 'You reach for the pearl. It shuts.'), l('你把手缩回来，它又张开了，好像在笑。', 'You take your hand back. It opens again. It seems to be laughing.')),
    say('anemone', 4.6, -4, 0.5, 1.9, { ...BED, w: 0.9, d: 0.9, h: 1.4 }, l('海葵里的橙白条小鱼', 'The striped little fish in the anemone'), l('「我第一天上学就走丢了。后来半个太平洋都在找我。」', '“I got lost on my first day of school. Then half the Pacific was looking for me.”'), l('「你见过一条蓝色的鱼吗？她刚才还在。她可能忘了。」', '“Have you seen a blue fish? She was here just now. She may have forgotten.”')),
    ...spotsOf(LOCALS).map((s) => { const [x, z] = { ball: [-6.9, 1.6], oldman: [2, 1], sleeper: [ISLE.x, ISLE.z + 5.7] }[s.id]!; return above(s, x, z) }),
    above(say('bottle', 0, 0, 0.5, SURFACE + 1.3, { x: -8.4, z: 5, w: 0.4, d: 0.4, h: SURFACE + 1 }, l('漂流瓶', 'A message in a bottle'), l('瓶子里有一张纸：「如果你看到这张纸，说明瓶子漂到了。」', 'There is a note: “If you are reading this, the bottle got there.”'), l('背面还有一行字：「我在隔壁那座岛。」隔壁没有岛。', 'On the back: “I am on the next island.” There is no next island.')), -7.9, 4.6),
    above(say('lounge', 0, 0, 0.5, SURFACE + 2.6, { x: -1.4, z: -1, w: 0.8, d: 0.8, h: SURFACE + 2.2 }, l('没人躺的躺椅', 'A deck chair with nobody in it'), l('椅背上贴着：「已占」。贴纸比椅子还旧。', 'A label says TAKEN. The label is older than the chair.'), l('你还是躺了一会儿。今天不用做什么。', 'You lie down anyway. There is nothing you have to do today.')), -1.9, 0.3),
    above(say('duck', 0, 0, 0.7, SURFACE + 3.4, { x: -13.4, z: -2.6, w: 1.5, d: 1.5, h: SURFACE + 3 }, l('走丢的大黄鸭', 'The very large yellow duck'), l('它从一个浴缸出发，已经漂过了三个大洋。', 'It set out from a bathtub and has crossed three oceans.'), l('嘎。（回声很大）', 'Quack. (it echoes)')), -9.6, 0),
  ],
}
