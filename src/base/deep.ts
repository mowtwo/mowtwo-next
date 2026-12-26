import { type Folk, l, spotsOf } from './cast.ts'
import type { AreaRules, Block, Spot } from './game.ts'

/**
 * The bottom of the sea, where two neighbourhoods that never met turn out to share a road: a lake of
 * carp with a gate you have to jump, and a town built out of fruit and things that fell off boats.
 */
export const HALF: [number, number] = [42, 20]
/** how high you can swim */
export const TOP = 6.4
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
export type DeepNews = 'scale' | 'all' | 'shut' | 'gate' | 'jelly' | 'jar' | 'sting' | 'stroke'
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
  /** x and z are the game's business; this is up and down, and whatever you swim into */
  step(dt: number, x: number, z: number, kick: boolean): DeepNews[] {
    const news: DeepNews[] = []
    this.t += dt
    this.jumped += dt
    this.numb = Math.max(0, this.numb - dt)
    const on = kick && !this.numb
    if (on && this.vy < 0.4 && this.y < TOP - 0.5) news.push('stroke')
    this.vy += ((on ? 3.6 : -1.5) - this.vy) * Math.min(1, dt * (on ? 5 : 1.8))
    this.y = Math.max(0, Math.min(TOP, this.y + this.vy * dt))
    if (this.y === 0 || this.y === TOP) this.vy = 0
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
const blocks: Block[] = [
  ...FISHES.map((f) => ({ x: f.x, z: f.z, r: f.r })),
  // the pillars of the gate, the shell stage, the smoker, the den
  { x: GATE.x - 3.5, z: GATE.z, r: 0.75 }, { x: GATE.x + 3.5, z: GATE.z, r: 0.75 }, { x: 1, z: -16.4, r: 2.2 }, { x: -39.6, z: -16, r: 2.6 }, { x: -28.4, z: -3.2, r: 2 },
  { x: 10, z: -11.5, r: 2.9 }, { x: 18, z: -11.5, r: 2.4 }, { x: 25.6, z: -11.5, r: 2.7 }, { x: 34.4, z: -10.8, w: 9.4, d: 6.4 }, { x: 38.6, z: 4.4, r: 1.9 }, { x: 9.6, z: 12, r: 0.5 },
  ...[[-6, -9], [-12, -14], [-9, 11], [-24, 11.5], [-33, 13], [4.4, 3.4], [16, 14.6], [38, 14], [-3.6, -12.4]].map(([x, z]) => ({ x, z, r: 0.9 })),
]
export const CORAL = blocks.slice(-9) as { x: number; z: number; r: number }[]
const say = (id: string, x: number, z: number, r: number, h: number, at: Spot['at'], name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r, h, name, at, act: { say: lines } })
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
  ],
}
