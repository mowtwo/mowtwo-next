import type { L } from '../i18n/types.ts'
import type { FormId, HeroId, PetId } from './game.ts'
import type { Vehicle } from './gear.ts'
import type { GuestId } from './guests.ts'
import type { ItemId } from './items.ts'

/**
 * What everybody can throw. Two buttons, light and heavy, and a direction. The light ones are the
 * same for all; the heavy ones are each person's own, and so is whatever comes flying out. Pure data: sideways.ts plays it, acts.ts poses it.
 */
export type PoseId = 'jab' | 'cross' | 'upper' | 'kick' | 'sweep' | 'spin' | 'smash' | 'knee' | 'rise' | 'axe' | 'palm' | 'claw' | 'flurry' | 'stretch' | 'stamp' | 'fly' | 'beam' | 'lift'
/** things that are only ever seen in a fight */
export const STUFF = ['card', 'carton', 'brolly', 'bomb', 'star', 'note', 'wrench', 'shovel', 'shuriken', 'boomerang', 'cog', 'leaf', 'scroll', 'anvil', 'pipe', 'shell', 'fly', 'tooth', 'claw', 'wing', 'wolf', 'dragon', 'horn', 'horseshoe', 'ufo', 'rocket', 'moon', 'heart', 'wand', 'clock', 'bed', 'pillow', 'fruit', 'shuttle', 'racket', 'canGold', 'canBlue', 'egg', 'bullet', 'ticket', 'cap', 'meat', 'puddle', 'arrow', 'cube', 'sack', 'hookclaw', 'shield5', 'ghost', 'ear', 'bill', 'stoneB', 'stoneW', 'pad', 'cart', 'keycap', 'board', 'zan', 'kuro', 'frosted', 'crest', 'crestR', 'icicle', 'icedrake'] as const
export type Stuff = (typeof STUFF)[number]
export type Prop = Stuff | `item:${ItemId}` | `car:${Vehicle}`
export type Hue = 'gold' | 'blue' | 'fire' | 'violet' | 'green' | 'white' | 'red'
export type Move = {
  id: string
  name?: L
  pose: PoseId
  /** what may cut short what: a higher one can follow at once when the last one landed */
  rank: 0 | 1 | 2 | 3 | 4
  /** when it lands, and when you can move again */
  at: number
  end: number
  reach: number
  /** each time */
  dmg: number
  /** how high and how far the last one of it sends them */
  up: number
  push: number
  /** how long the world holds its breath */
  stop: number
  /** lands again, this long after the first */
  more?: number[]
  /** keeps looking for somebody to hit for this long, instead of only at one moment */
  seek?: number
  /** how fast it carries you forward, from the moment it could land */
  dash?: number
  /** how hard you leave the ground, at the start */
  rise?: number
  /** sends something off instead of hitting: straight, along the ground, out of the sky, right through everybody, out and back, or left lying there */
  shot?: 'ball' | 'crawl' | 'drop' | 'ride' | 'back' | 'mine'
  /** what it is, if it is more than light */
  prop?: Prop
  /** how fast you come down, at the start */
  fall?: number
  /** dollars that go with it */
  pays?: number
  /** hearts it gives back */
  heal?: number
  /** you are suddenly behind them */
  behind?: true
  hue?: Hue
  /** how big it looks */
  size?: number
  /** what is to be seen besides the body */
  fx?: 'orb' | 'arm' | 'claw' | 'beam' | 'twins' | 'flame'
}
const m = (id: string, pose: PoseId, rank: Move['rank'], at: number, end: number, reach: number, dmg: number, up: number, push: number, stop: number, rest: Partial<Move> = {}): Move => ({ id, pose, rank, at, end, reach, dmg, up, push, stop, ...rest })
export const COMMON = {
  jab: m('jab', 'jab', 0, 0.06, 0.24, 1.75, 1, 0, 1.4, 0.045),
  cross: m('cross', 'cross', 0, 0.07, 0.27, 1.85, 1, 0, 1.8, 0.055),
  upper: m('upper', 'upper', 1, 0.1, 0.46, 1.8, 2, 8, 2.6, 0.11),
  smash: m('smash', 'smash', 1, 0.17, 0.52, 2.15, 3, 4.5, 8, 0.15),
  knee: m('knee', 'knee', 1, 0.11, 0.42, 1.8, 2, 7, 2, 0.12),
  kick: m('kick', 'kick', 0, 0.05, 0.42, 1.9, 2, 3.5, 5.5, 0.09),
  axe: m('axe', 'axe', 1, 0.12, 0.5, 1.9, 3, 0.1, 3, 0.15),
  sweep: m('sweep', 'sweep', 0, 0.12, 0.44, 2.05, 1, 4.5, 1.5, 0.08),
  spin: m('spin', 'spin', 1, 0.12, 0.5, 2.1, 2, 5, 6.5, 0.12, { dash: 9 }),
}
/** light light heavy, forward, down, back, off the ground, and everything at once: each one's own */
export type Kit = { end: Move; f: Move; d: Move; b: Move; a: Move; ult: Move }
type Make = (id: string) => Move
type Extra = Partial<Move>
const N = (name: string): { name: L } => { const [zh, en] = name.split('|'); return { name: { zh, en } } }
const beats = (n: number, gap: number) => Array.from({ length: n - 1 }, (_, i) => +((i + 1) * gap).toFixed(2))
/** the shapes a move comes in; the rest is whose it is, what flies, and what it is called */
const shoot = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'beam', 3, 0.18, 0.5, 0, 4, 4, 9, 0.14, { shot: 'ball', hue, prop, size: 1, ...N(name), ...x })
const volley = (name: string, hue: Hue, prop: Prop | undefined, n: number, x: Extra = {}): Make => (id) => m(id, 'flurry', 3, 0.14, 0.6, 0, 1.6, 2, 5, 0.06, { shot: 'ball', hue, prop, size: 0.7, more: beats(n, 0.11), ...N(name), ...x })
const crawl = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'stamp', 3, 0.18, 0.46, 0, 4, 6, 5, 0.14, { shot: 'crawl', hue, prop, size: 1, ...N(name), ...x })
const drop = (name: string, hue: Hue, prop: Prop | undefined, n = 1, x: Extra = {}): Make => (id) => m(id, 'lift', 3, 0.18, 0.55, 0, n > 1 ? 2 : 5, 5, 4, n > 1 ? 0.07 : 0.18, { shot: 'drop', hue, prop, size: 1, more: n > 1 ? beats(n, 0.12) : undefined, ...N(name), ...x })
const back = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'smash', 3, 0.16, 0.5, 0, 2.5, 3, 2, 0.09, { shot: 'back', hue, prop, size: 1, ...N(name), ...x })
const mine = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'sweep', 3, 0.14, 0.4, 0, 5, 8, 5, 0.17, { shot: 'mine', hue, prop, size: 1, ...N(name), ...x })
const dash = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'palm', 3, 0.18, 0.5, 1.6, 5, 5, 11, 0.19, { seek: 0.26, dash: 13, hue, prop, size: 0.8, ...N(name), ...x })
const slash = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'smash', 3, 0.16, 0.5, 2.5, 5, 4, 10, 0.18, { dash: 7, hue, prop, size: 1, ...N(name), ...x })
const rise = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'rise', 2, 0.1, 0.56, 1.9, 2, 10, 1.4, 0.1, { more: [0.12], rise: 7, hue, prop, size: 0.8, ...N(name), ...x })
const toss = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'lift', 2, 0.14, 0.46, 2, 3, 10.5, 1, 0.14, { hue, prop, size: 0.8, ...N(name), ...x })
const whirl = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'spin', 2, 0.1, 0.62, 2.2, 1, 6, 8, 0.08, { more: [0.13, 0.28], hue, prop, size: 0.9, ...N(name), ...x })
const flurry = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'flurry', 2, 0.1, 0.7, 2.4, 1, 4, 9, 0.05, { more: beats(5, 0.09), hue, prop, size: 0.7, ...N(name), ...x })
const chop = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'axe', 2, 0.14, 0.52, 2.3, 4, 5, 8, 0.18, { hue, prop, size: 1, ...N(name), ...x })
const blink = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'smash', 2, 0.16, 0.5, 2, 4, 5, 9, 0.18, { behind: true, hue, prop, size: 0.9, ...N(name), ...x })
/** off the ground: straight down on somebody, or something thrown from up there */
const dive = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'axe', 2, 0.1, 0.5, 2, 4, 0.1, 4, 0.16, { fall: 15, hue, prop, size: 1, ...N(name), ...x })
const lob = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'smash', 2, 0.1, 0.42, 0, 3, 3, 6, 0.12, { shot: 'ball', hue, prop, size: 0.8, ...N(name), ...x })
const ULT = { beam: beats(8, 0.08), many: beats(9, 0.09) }
const beam = (name: string, hue: Hue, x: Extra = {}): Make => (id) => m(id, 'beam', 4, 0.5, 1.35, 11, 1.5, 7, 14, 0.05, { more: ULT.beam, fx: 'beam', hue, size: 1, ...N(name), ...x })
const ram = (name: string, hue: Hue, prop: Prop, x: Extra = {}): Make => (id) => m(id, 'stamp', 4, 0.4, 0.9, 0, 3.2, 7, 12, 0.12, { shot: 'ride', hue, prop, size: 1, ...N(name), ...x })
const rain = (name: string, hue: Hue, prop: Prop | undefined, x: Extra = {}): Make => (id) => m(id, 'lift', 4, 0.35, 1.2, 0, 1.6, 6, 4, 0.06, { shot: 'drop', hue, prop, size: 1.1, more: beats(9, 0.09), ...N(name), ...x })
const giant = (name: string, hue: Hue, prop: Prop, x: Extra = {}): Make => (id) => m(id, 'lift', 4, 0.4, 0.95, 0, 12, 8, 8, 0.36, { shot: 'drop', hue, prop, size: 3, ...N(name), ...x })
const rush = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'claw', 4, 0.24, 0.7, 1.8, 1.4, 9, 13, 0.05, { seek: 0.5, dash: 17, more: ULT.many, hue, prop, size: 1.1, fx: 'flame', ...N(name), ...x })
const leapt = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => (id) => m(id, 'fly', 4, 0.5, 0.6, 1.8, 12, 7, 15, 0.36, { rise: 14, seek: 0.6, dash: 15, hue, prop, fx: 'flame', size: 1.4, ...N(name), ...x })
const kit = (who: string, end: Make, f: Make, d: Make, b: Make, a: Make, ult: Make): Kit => ({ end: end(who + '-end'), f: f(who + '-f'), d: d(who + '-d'), b: b(who + '-b'), a: a(who + '-a'), ult: ult(who + '-ult') })
const long = (x: Extra): Extra => ({ pose: 'stretch', reach: 5.2, dash: undefined, ...x })

const set = {
  // anybody at all
  plain: kit('plain', whirl('转一圈再踢|Once round, then the foot', 'gold'), dash('肩膀先到|Shoulder first', 'gold'), toss('起来吧你|Up you get', 'white'), shoot('气出来了|A puff of something', 'gold', undefined, { size: 0.7 }), dive('屁股墩|Sit on it', 'white'), shoot('全部力气|Everything you have', 'gold', undefined, { rank: 4, at: 0.36, end: 0.8, dmg: 12, up: 7, size: 1.9 })),
  tin: kit('tin', flurry('活塞连打|Pistons', 'blue', 'cog'), shoot('火箭飞拳|Fist, detachable', 'fire', 'rocket'), rise('蒸汽喷发|Letting off steam', 'white'), mine('掉了颗螺母|Dropped a nut', 'gold', 'cog'), dive('铁块自由落体|A tin, falling', 'blue', 'anvil'), ram('铁皮履带冲锋|All of it, on tracks', 'fire', 'car:tank')),
  mole: kit('mole', flurry('刨土连爪|Digging, at you', 'gold', 'claw'), crawl('地里冒出来|Something under the lawn', 'gold', 'claw'), rise('破土而出|Out of the ground', 'gold', 'shovel'), back('铲子回旋|The spade comes back', 'gold', 'shovel'), dive('倒栽葱打洞|Head first', 'gold', 'shovel'), rain('挖到炸药箱|He dug up the wrong box', 'fire', 'bomb')),
  elf: kit('elf', whirl('耳朵左右开弓|Both ears', 'violet', 'ear'), volley('三连箭|Three arrows', 'green', 'arrow', 3), toss('树叶托举|Lifted by leaves', 'green', 'leaf'), blink('听声辨位|Heard you there', 'violet'), lob('空中一箭|One from above', 'green', 'arrow'), rain('整片森林的箭|The whole forest shoots', 'green', 'arrow')),
  nova: kit('nova', chop('围巾手刀|The scarf chop', 'red'), dash('流星冲刺|Shooting star', 'blue', 'star'), rise('升空旋转|Lift-off', 'blue', 'star'), shoot('银河飞镖|Galaxy throw', 'white', 'star'), dive('陨石脚|Meteor heel', 'fire'), beam('宇宙英雄光线|The cosmic pose', 'blue')),
  goggles: kit('goggles', flurry('小暴龙爪|Small dinosaur, big claws', 'fire', 'claw'), shoot('小型火焰|A baby flame', 'fire'), toss('护目镜一戴|Goggles down', 'gold'), drop('进化卡空投|A card from the sky', 'gold', 'card'), dive('勇气坠击|Courage, falling', 'fire'), shoot('究极大火球|The one from the last episode', 'fire', undefined, { rank: 4, at: 0.45, end: 0.95, dmg: 13, up: 8, push: 13, size: 3 })),
  catcher: kit('catcher', whirl('帽子反戴三连|Cap backwards', 'red', 'cap'), shoot('就决定是你了|I choose— you', 'red', 'item:ball'), toss('伙伴球上抛|Ball, up', 'red', 'item:ball'), drop('十万伏特|A hundred thousand volts', 'gold', 'item:bolt'), lob('高空抛球|A curve ball', 'red', 'item:ball'), rain('打雷天|Everybody’s weather', 'gold', 'item:bolt')),
  duel: kit('duel', flurry('连抽五张|Draw five', 'violet', 'card'), volley('魔法卡发动|I play three cards', 'violet', 'card', 3), toss('盖伏的卡翻开|You walked into it', 'red', 'card'), mine('陷阱卡|Face down', 'red', 'card'), dive('决斗盘重砸|The plate, edge on', 'gold', 'item:disc'), giant('召唤三千攻击力|Three thousand attack', 'blue', 'dragon')),
  sage: kit('sage', whirl('羽扇三摇|Three waves of the fan', 'green', 'item:fan'), crawl('借东风|The east wind', 'green', 'leaf'), toss('空城请君上楼|Do come up', 'white', 'item:fan'), mine('八卦阵|Eight gates', 'violet', 'cog'), lob('扇风|A gust', 'green', 'leaf'), rain('草船借来的箭|Borrowed arrows, returned', 'gold', 'arrow')),
  biker: kit('biker', whirl('夹克一甩|The jacket swing', 'white'), slash('变身前的一拳|Before the change', 'green'), rise('腰带亮了|The belt lights up', 'green'), blink('摩托漂移到背后|Drifted behind', 'white', 'car:bike', { size: 0.6 }), dive('刹车脚|Heel brake', 'fire'), ram('停车没拉手刹|No handbrake', 'red', 'car:bike', { size: 1.3 })),
  scout: kit('scout', chop('徽章敲头|By the badge', 'red', 'star'), shoot('信号弹|Flare', 'red'), toss('立正，起立|On your feet', 'white'), mine('路障|Road closed', 'gold', 'anvil'), lob('哨子声波|Whistle', 'blue', 'note'), rain('全队支援|The rest of the patrol', 'blue', 'rocket')),
  tails: kit('tails', (id) => m(id, 'spin', 2, 0.1, 0.62, 2.1, 1, 8, 2, 0.08, { more: [0.12, 0.26], hue: 'gold', fx: 'twins', ...N('连着弹|Barrage') }), (id) => m(id, 'palm', 3, 0.2, 0.5, 1.5, 5, 5, 11, 0.2, { seek: 0.26, dash: 13, hue: 'blue', fx: 'orb', size: 0.36, ...N('旋转丸子|The spinning ball') }), (id) => m(id, 'lift', 2, 0.12, 0.6, 2.1, 1, 9.5, 1, 0.09, { more: [0.1, 0.2], hue: 'white', fx: 'twins', ...N('影子帮我踢|Kicked by my shadows') }), back('风车手里剑|The big spinning star', 'white', 'shuriken'), volley('三枚手里剑|Three little stars', 'white', 'shuriken', 3, { rank: 2 }), (id) => m(id, 'palm', 4, 0.3, 0.7, 1.9, 2, 9, 13, 0.1, { seek: 0.4, dash: 15, more: [0.09, 0.18, 0.27, 0.36, 0.5], hue: 'blue', fx: 'orb', size: 1.15, ...N('超大旋转丸子|The spinning ball, family size') })),
  sin: kit('sin', whirl('甩一下鬃毛|A toss of the mane', 'gold'), dash('都让开|Out of the way', 'gold'), rise('抬头看我|Look up', 'gold'), back('懒得回头|Not turning round for you', 'white'), dive('王者降临|His descent', 'gold', undefined, { size: 1.6 }), beam('万丈光芒，都是我的|All of this light is me', 'gold')),
  gears: kit('gears', (id) => m(id, 'flurry', 2, 0.1, 0.75, 3, 1, 4, 9, 0.045, { more: [0.08, 0.16, 0.24, 0.32, 0.44], fx: 'arm', size: 0.17, hue: 'red', ...N('橡皮机关枪|Rubber machine gun') }), (id) => m(id, 'stretch', 3, 0.2, 0.55, 5.4, 4, 4, 10, 0.17, { fx: 'arm', size: 0.2, hue: 'red', ...N('橡皮手枪|Rubber pistol') }), (id) => m(id, 'lift', 2, 0.14, 0.46, 2, 3, 10.5, 1, 0.14, { fx: 'arm', size: 0.2, hue: 'red', ...N('橡皮钟|Rubber bell') }), shoot('吃剩的骨头|What was left of lunch', 'white', 'meat'), dive('橡皮战斧|Rubber axe', 'red'), (id) => m(id, 'stretch', 4, 0.45, 0.95, 7, 12, 8, 14, 0.32, { fx: 'arm', size: 1.05, hue: 'red', ...N('吹大的拳头|The fist he blew up') })),
  gold: kit('gold', blink('闪到你背后|Behind you, in an instant', 'gold'), shoot('小号气功波|Travel-size wave', 'blue'), rise('升天拳|Straight up', 'gold'), back('气圆飞盘|A saw made of light', 'gold', 'boomerang'), lob('空中气弹|One from up here', 'blue'), beam('龟气功！|The one you practised in the bathroom', 'blue')),
  jumper: kit('jumper', flurry('扳手拧拧拧|Tighten, tighten', 'gold', 'wrench'), crawl('踢出去的龟壳|The shell, kicked', 'green', 'shell'), rise('顶到问号了|Found a box', 'gold', 'cube'), shoot('一弹一弹的火球|A bouncing flame', 'fire', undefined, { size: 0.7 }), dive('踩扁|Stomp', 'red', undefined, { up: 6 }), giant('整根水管插下来|The whole pipe', 'green', 'pipe', { size: 1.6 })),
  sword: kit('sword', whirl('回旋斩|The spin everybody holds the button for', 'green', 'item:relic'), slash('突进斩|Forward cut', 'green', 'item:relic'), rise('上挑斩|Rising cut', 'white', 'item:relic'), back('回旋镖|The boomerang', 'gold', 'boomerang'), dive('下突刺|Point first', 'blue', 'item:relic'), rush('满血剑气连斩|Full hearts, full swing', 'blue', 'item:relic')),
  pioneer: kit('pioneer', flurry('电钻开矿|Drill', 'gold', 'claw'), shoot('吸土机倒着吹|The digger, in reverse', 'blue', 'cube'), rise('喷气背包|Jet pack', 'fire', 'rocket'), mine('系好的炸药|A charge, on a tether', 'fire', 'bomb'), dive('低重力慢坠……快坠|Low gravity. Not that low', 'blue'), giant('补给舱着陆|Supplies have landed', 'white', 'rocket', { size: 2.4 })),
  carton: kit('carton', flurry('胶带连抽|Tape', 'gold', 'carton', { size: 0.4 }), shoot('易碎品|FRAGILE', 'gold', 'carton', { size: 0.8 }), toss('此面朝上|This way up', 'gold', 'carton'), mine('空箱子，才怪|An empty box. Honest', 'gold', 'carton'), dive('整箱砸下|By the crate', 'gold', 'carton', { size: 1.3 }), rain('大促爆仓|Sale day', 'gold', 'carton')),
  sheet: kit('sheet', whirl('床单旋风|Laundry in the wind', 'white', 'ghost'), shoot('呜——|Boo', 'white', 'ghost'), toss('鬼抬人|Carried off', 'violet', 'ghost'), blink('在你背后哦|Behind you', 'violet', 'ghost'), dive('盖住你|Got you covered', 'white', 'ghost'), rush('百鬼夜洗|All the sheets at once', 'violet', 'ghost')),
  frog: kit('frog', whirl('手杖转转|A turn with the cane', 'gold', 'item:cane'), (id) => slash('舌头长一点而已|It is only a long tongue', 'red', undefined, long({ fx: 'arm', size: 0.17 }))(id), rise('荷叶弹跳|Off the lily pad', 'green', 'leaf'), volley('苍蝇连发|Flies, three', 'green', 'fly', 3), dive('绅士坐下|A gentleman sits', 'green'), giant('荷塘月色|The moon over the pond', 'gold', 'moon', { size: 2.2 })),
  cube: kit('cube', flurry('一块一块敲|Brick by brick', 'gold', 'cube'), shoot('扔方块|A block', 'gold', 'cube'), toss('脚下垫一块|One underneath', 'gold', 'cube'), mine('嘶——|Ssss', 'green', 'cube'), dive('铁砧|Anvil', 'white', 'anvil'), rain('整堵墙塌了|The wall came down', 'gold', 'cube')),
  doc: kit('doc', flurry('试剂连泼|Trial and error', 'green', 'puddle'), shoot('打洞器走火|It went off', 'blue', 'item:gun'), toss('反重力靴|The boots work', 'violet', 'cog'), blink('从洞里出来|Out of the other hole', 'green'), lob('不明药瓶|Do not shake', 'green', 'puddle'), giant('他忘了刹车|He forgot the brakes', 'green', 'ufo', { size: 2 })),
  boy: kit('boy', whirl('转伞甩水|Umbrella, spun', 'blue', 'brolly'), slash('收伞突刺|Umbrella, closed', 'blue', 'brolly'), toss('开伞顶飞|Umbrella, opened', 'blue', 'brolly'), crawl('踩水坑|Puddle', 'blue', 'puddle'), dive('撑伞降落|By umbrella', 'blue', 'brolly', { fall: 9 }), rain('我就说会下雨|I SAID it would rain', 'blue', 'puddle')),
  moon: kit('moon', (id) => m(id, 'claw', 2, 0.1, 0.78, 2.2, 1.5, 0.1, 5, 0.1, { more: [0.17, 0.4], dash: 4, hue: 'violet', fx: 'flame', ...N('葵花三连|Three petals') }), crawl('贴地紫炎|Fire along the ground', 'violet'), (id) => m(id, 'rise', 2, 0.09, 0.62, 1.9, 1, 9.5, 1.2, 0.08, { more: [0.1, 0.22], rise: 7.5, hue: 'violet', fx: 'flame', ...N('升空鬼火|Rising wildfire') }), blink('月下绕背|Round by moonlight', 'violet', 'moon'), dive('月牙脚|Crescent heel', 'violet', 'moon'), (id) => m(id, 'claw', 4, 0.24, 0.7, 1.7, 1, 9, 12, 0.05, { seek: 0.5, dash: 17, more: [0.09, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.95], hue: 'violet', fx: 'flame', size: 1.3, ...N('八下，数好了|Eight. Count them') })),
  mask: kit('mask', flurry('大刀连斩|A very large knife, repeatedly', 'blue', 'zan', { size: 1.1 }), shoot('新月剑气|The new moon', 'blue', 'crest', { size: 1.2 }), rise('斩上去|Cut upwards', 'blue', 'zan', { size: 1.1 }), blink('瞬步到背后|Gone. Behind you', 'white', 'zan', { size: 1.2 }), dive('整把刀劈下来|All of the knife, downwards', 'blue', 'zan', { size: 1.2 }), shoot('月牙——冲天上去！！|The moon! To the sky!', 'blue', 'crest', { rank: 4, at: 0.45, end: 0.95, dmg: 13, up: 9, push: 14, size: 3.4 })),
  drake: kit('drake', whirl('霜刃三转|Three turns of frost', 'blue', 'frosted', { size: 1.1 }), crawl('冰一路长过去|Ice, growing at you', 'blue', 'icicle', { size: 1.1 }), toss('冰柱顶起来|Up on a pillar', 'white', 'icicle'), mine('脚下别踩|Mind the ice', 'blue', 'icicle', { size: 0.8 }), dive('霜天坠|Winter comes down', 'white', 'frosted', { size: 1.1 }), ram('坐着的冰龙，起来了|The dragon was only sitting', 'blue', 'icedrake', { size: 2 })),
  // changed: louder, all of it
  rider: kit('rider', whirl('三段回旋踢|Round, round, round', 'green'), slash('骑手拳|Rider’s punch', 'green', undefined, { fx: 'flame' }), rise('后空翻踢|Backflip kick', 'green'), blink('摩托先到|The bike got there first', 'green', 'car:bike', { size: 0.6 }), dive('烈日坠踢|Noon', 'gold'), leapt('跳起来那一脚|The kick everybody waits for', 'green')),
  beetle: kit('beetle', flurry('大颚夹击|Mandibles', 'violet', 'horn'), dash('独角冲撞|Horn first', 'violet', 'horn'), rise('振翅|Wings out', 'violet', 'wing'), crawl('夜行电波|Night current', 'violet'), dive('甲壳坠落|Shell side down', 'violet', 'horn'), leapt('夜行者飞踢|The midnight kick', 'violet', 'wing')),
  ray: kit('ray', chop('手刀|The chop', 'white'), shoot('光轮飞出去|A wheel of light', 'white', 'boomerang'), toss('抓起来往上丢|Up you go', 'white'), dash('巨人冲撞|Forty metres, running', 'blue'), dive('飞身下劈|From cloud height', 'white'), beam('胸灯在闪了|The lamp has started to blink', 'white', { size: 0.8 })),
  horn: kit('horn', chop('双角头锤|Both horns', 'red', 'horn'), back('头上那把飞镖|The one off his head', 'white', 'boomerang'), toss('顶飞|Tossed', 'red', 'horn'), shoot('额头那盏灯|The lamp on the forehead', 'green'), dive('流星重踢|Falling-star kick', 'red'), beam('双手摆成十字|Arms crossed just so', 'red')),
  flame: kit('flame', flurry('红莲龙爪|Red lotus claws', 'fire', 'claw'), dash('燃烧突击|On fire, and coming', 'fire', 'claw'), rise('火龙卷|Pillar of fire', 'fire'), crawl('地火|Fire underfoot', 'fire'), dive('炎之坠踢|Burning heel', 'fire'), giant('九条火龙头槌|Every dragon at once', 'fire', 'dragon', { size: 2.4 })),
  light: kit('light', whirl('光剑两连|Two blades', 'white', 'item:saber'), slash('狼牙斩|Wolf’s tooth', 'white', 'tooth'), rise('月下跃起|Up at the moon', 'blue', 'wolf'), blink('光速绕背|At the speed of it', 'white'), lob('狼嚎光弹|Howl', 'blue', 'wolf'), rush('光狼连斩|A pack of one', 'white', 'wolf')),
  armor: kit('armor', whirl('金木水火土|Metal, wood, water, fire, earth', 'gold', 'shield5'), slash('五行一拳|Five in one fist', 'fire', 'shield5'), rise('水龙升空|Water, upwards', 'blue', 'dragon'), crawl('土墙推进|Earth, moving', 'gold', 'cube'), dive('泰山压顶|A mountain, seated', 'gold', 'anvil'), ram('火龙·出海|The fire dragon, out for a walk', 'fire', 'dragon', { size: 1.8 })),
  asura: kit('asura', flurry('六臂连打|Six arms', 'violet'), slash('三昧火剑|Three-fire blade', 'fire', 'item:halberd'), rise('修罗升天|The other way up', 'violet'), volley('莲台飞瓣|Petals', 'red', 'leaf', 4), dive('怒相坠|The angry face lands', 'red'), beam('火相·三昧真火|The fire that water makes worse', 'fire', { size: 1.6 })),
  fairy: kit('fairy', whirl('转圈换装|A twirl, and a new dress', 'red', 'heart'), shoot('巴啦啦能量|Balala!', 'red', 'heart'), toss('魔法上班|Off to work with you', 'violet', 'wand'), mine('摸鱼结界|Do not disturb', 'blue', 'clock'), lob('下班星星|Star of five o’clock', 'gold', 'star'), giant('准点下班大钟|Five o’clock, on the dot', 'gold', 'clock', { size: 2.6, heal: 1 })),
  // the ones who come with a word
  g1: kit('g1', flurry('再来一组|One more set', 'gold', 'anvil', { size: 0.4 }), dash('火箭冲刺|Rocket sprint', 'fire', 'rocket'), rise('喷气升空|Jets', 'fire', 'rocket'), shoot('哑铃出手|Dumb-bell, airborne', 'white', 'anvil', { size: 0.7 }), dive('正义从天而降|Justice, from above', 'gold'), ram('大轿车压场|The saloon arrives', 'white', 'car:sedan')),
  g2: kit('g2', flurry('猫爪连挠|Scratch scratch scratch', 'gold', 'hookclaw'), slash('钩索拉近|Claw on a rope', 'gold', undefined, long({ fx: 'claw', size: 0.16, push: 1, up: 6 })), rise('喵跳|Up like a cat', 'gold', 'hookclaw'), mine('一个 bug|One bug', 'green', 'fly'), lob('热更新|Hotfix', 'blue', 'scroll'), ram('小电车静音偷袭|You never heard it', 'green', 'car:ev')),
  g3: kit('g3', blink('传送到背后|Took the gate', 'blue'), dash('穿门一拳|A fist through the door', 'blue', 'boomerang'), toss('传送到天上|To: the sky', 'violet'), drop('从别的地图掉下来|From another map', 'gold', 'cube'), dive('任意门落地|The exit was up here', 'blue'), ram('黄色跑车过弯|The yellow one, late on the brakes', 'gold', 'car:forme', { size: 1.1 })),
  g4: kit('g4', whirl('指挥棒三挥|Traffic, directed', 'red', 'item:saber'), shoot('贴罚单|A ticket', 'white', 'ticket'), toss('靠边停车|Pull over', 'blue'), mine('路障|Road closed', 'gold', 'anvil'), dive('下车检查|Step out, please', 'blue'), ram('坦克开进来了|He brought the tank', 'green', 'car:tank', { size: 1.1 })),
  g5: kit('g5', flurry('枕头连打|Pillow fight', 'white', 'pillow'), slash('背包抡过去|The bag, swung', 'violet', 'sack'), toss('掀被子|Blanket, off', 'white', 'pillow'), drop('我哥路过放了一炮|My brother was passing', 'fire', 'shell', 3), dive('倒头就睡|Asleep on the way down', 'blue', 'pillow'), giant('床从天上来|The bed comes to him', 'blue', 'bed', { size: 1.7, heal: 2 })),
  g9: kit('g9', flurry('连弩五斩|The bow says five', 'red', 'card'), volley('万箭齐发|A volley', 'gold', 'arrow', 3), toss('过河拆桥|There goes the bridge', 'green', 'card'), mine('闪电判定|Lightning, pending', 'gold', 'item:bolt'), lob('丢个鸡蛋|An egg', 'white', 'egg'), slash('青龙刀一斩|One stroke, long blade', 'green', 'item:crescent', { rank: 4, at: 0.35, end: 0.95, reach: 3.6, dmg: 13, up: 8, push: 14, stop: 0.36, size: 1.8, dash: 14, seek: 0.3 })),
  g10: kit('g10', flurry('网前连扑|At the net', 'white', 'racket'), shoot('平高球|A long clear', 'white', 'shuttle'), toss('挑球|Underarm', 'green', 'racket'), shoot('发个火龙果|That is not a shuttle', 'red', 'fruit', { dmg: 5 }), lob('跳杀|Jump smash', 'white', 'shuttle', { dmg: 5, push: 10 }), rain('火龙果大丰收|Harvest', 'red', 'fruit')),
  g11: kit('g11', flurry('枪托连敲|The other end of it', 'gold', 'item:mallet'), volley('三点射|Three rounds', 'gold', 'bullet', 3), toss('踢起来瞄|Up, and aim', 'white'), shoot('屏息一枪|Held breath', 'fire', 'bullet', { at: 0.34, end: 0.7, dmg: 7, push: 13 }), lob('空中甩枪|No scope', 'gold', 'bullet'), ram('小电驴逆行|Wrong way, on a scooter', 'blue', 'car:scoot', { size: 1.3 })),
  g12: kit('g12', flurry('两罐对碰|Cheers', 'gold', 'canGold'), dash('金罐提速|Gold: quick', 'gold', 'canGold'), rise('蓝罐起飞|Blue: up', 'blue', 'canBlue'), shoot('摇过再开|Shaken first', 'blue', 'canBlue'), dive('空罐踩扁|Recycling', 'white', 'canBlue'), ram('怠速结束|Out of idle', 'blue', 'car:navy', { size: 1.1 })),
  g13: kit('g13', whirl('原地空翻|On the spot', 'red'), dash('零百加速|Nought to a hundred', 'red'), rise('冷气起跳|Cold air, upwards', 'white', undefined, { rise: 9 }), blink('自动泊车到背后|It parked itself', 'white'), dive('四角喷气缓降|Let down gently. Not very', 'white'), ram('全自动驾驶（没有）|Self-driving. Allegedly', 'red', 'car:volt', { size: 1.15 })),
  g14: kit('g14', flurry('连下三手|Three moves in a row', 'white', 'stoneB', { size: 0.7 }), volley('屠龙飞子|Stones, thrown', 'white', 'stoneW', 3), toss('小尖挑起|The diagonal, upwards', 'gold', 'stoneB'), mine('倒扑陷阱|Snapback, waiting', 'violet', 'stoneB'), dive('天元坠子|Centre point, from above', 'gold', 'stoneB', { size: 1.4 }), rain('美元雨（砸人用）|Money, thrown at the problem', 'green', 'bill')),
  g17: kit('g17', whirl('抓钩甩一圈|Round on the hook', 'gold', 'hookclaw'), volley('四管机枪|Four barrels', 'gold', 'bullet', 6), ram('蓄力滚撞|Rolling', 'fire', 'car:roll', { size: 1.2 }), dive('重力坠击|Pile driver', 'fire', 'car:roll'), flurry('幻觉输出|Hallucinating', 'violet', 'keycap'), rain('满地地雷|Mines everywhere', 'blue', 'bomb')),
  g18: kit('g18', chop('白天种的，晚上砍的|Planted by day', 'red', 'item:butcher'), crawl('树根突刺|Roots, from below', 'green', 'leaf'), rise('兔子蹬鹰|Both hind feet', 'white'), mine('现场打印一棵|Printed on the spot', 'green', 'leaf'), dive('斧头落地|Axe first', 'red', 'item:butcher'), rain('顺山倒啦|Timber', 'green', 'leaf')),
  // everything he does, he does from a keyboard
  g19: kit('g19', flurry('Ctrl C，Ctrl V|Copy, paste, copy, paste', 'blue'), volley('提交三连|Three commits', 'green', 'keycap', 3), rise('需求又改了！|The brief has changed!', 'fire'), mine('留个 TODO|TODO, for somebody', 'gold', 'scroll'), dive('空降修 bug|Dropped in to fix it', 'blue'), rain('周五下午上线|Shipped on a Friday', 'red', 'bomb')),
  g16: kit('g16', flurry('复制粘贴|Copy, paste, paste, paste', 'violet', 'keycap'), shoot('回车键弹射|Enter', 'blue', 'keycap', { size: 1.3 }), blink('撤销到背后|Undo', 'violet'), rise('掀键盘|The board, flipped', 'white', 'board'), ram('提车现场|Delivery day', 'green', 'car:yu', { size: 1.1 }), rain('键帽全拔了|Every cap off', 'violet', 'keycap')),
  g15: kit('g15', flurry('连按十六下|Sixteen presses a second', 'violet', 'pad', { size: 0.8 }), shoot('卡带飞镖|Cartridge, thrown', 'gold', 'cart'), mine('草丛里蹲人|Waiting in the grass', 'green', 'pad'), blink('老六绕后|From behind, of course', 'violet'), dive('拔卡吹一口再插|Blow on it, plug it in', 'gold', 'cart', { size: 1.5 }), rain('一整箱卡带|The whole box', 'violet', 'cart')),
} satisfies Record<string, Kit>
/** another shape of the same change: whatever is not said here stays as it was */
const alt = (of: keyof typeof set, n: number, own: Partial<Record<keyof Kit, Make>>): Kit => ({ ...set[of], ...Object.fromEntries(Object.entries(own).map(([k, make]) => [k, make(`${of}${n}-${k}`)])) })
/** one very large thing, thrown */
const huge = (name: string, hue: Hue, prop?: Prop, x: Extra = {}): Make => shoot(name, hue, prop, { rank: 4, at: 0.45, end: 0.95, dmg: 13, up: 9, push: 14, size: 3, ...x })
const reach = (name: string, far: number, size: number, x: Extra = {}): Make => (id) => m(id, 'stretch', 3, 0.16, 0.5, far, 4, 4, 11, 0.17, { fx: 'arm', size, hue: 'red', ...N(name), ...x })
const others = {
  // the one with the knife
  'mask:1': alt('mask', 1, { end: flurry('黑刀，看不清几下|Black blade, too fast to count', 'red', 'kuro', { size: 1.1 }), f: volley('黑月三连|Three black moons', 'red', 'crestR', 3, { size: 1, dmg: 2 }), d: rise('倒着的月亮|The moon, upwards', 'red', 'kuro', { size: 1.1 }), b: blink('残影|That was the afterimage', 'red', 'kuro', { size: 1.1 }), a: dive('从天上补一刀|One more, from the sky', 'red', 'kuro', { size: 1.2 }), ult: huge('月牙——天冲！|The moon! To the sky!', 'red', 'crestR', { size: 3.8 }) }),
  'mask:2': alt('mask', 2, { end: flurry('面具下的连斩|Not quite him any more', 'red', 'kuro', { size: 1.2 }), f: dash('瞬步突刺|One step, very long', 'red', 'kuro'), b: blink('他在笑|It is laughing behind you', 'red', 'kuro', { size: 1.1 }), ult: beam('虚闪|The mask opens its mouth', 'red', { size: 1.4 }) }),
  'mask:3': alt('mask', 3, { end: flurry('没有理智的连爪|Nobody at the wheel', 'red', 'claw'), f: dash('牛角冲撞|Horns first', 'fire', 'horn', { size: 1.2 }), d: toss('一只手拎起来|Lifted in one hand', 'red'), ult: beam('牛头虚闪|From between the horns', 'red', { size: 2.1, dmg: 1.9 }) }),
  'mask:4': alt('mask', 4, { end: whirl('一长一短两把刀|One long, one short', 'blue', 'zan'), f: volley('神圣灭矢|Arrows made of light', 'blue', 'arrow', 4), b: blink('飞廉脚|Riding on nothing', 'blue'), ult: rain('光之箭雨|It rains arrows of light', 'blue', 'arrow') }),
  'mask:5': alt('mask', 5, { end: flurry('全部力量连斩|Everything he ever learnt', 'violet', 'kuro', { size: 1.3 }), f: slash('月牙十字冲|Two moons, crossed', 'violet', 'crest', { size: 1.4 }), d: rise('灵压升空|The pressure alone', 'violet'), ult: huge('无月|No moon', 'violet', 'crestR', { size: 5, dmg: 15 }) }),
  'drake:1': alt('drake', 1, { end: whirl('冰翼横扫|Swept by a wing', 'blue', 'icicle'), f: volley('群鸟冰柱|A flock of icicles', 'blue', 'icicle', 4), a: dive('龙尾砸下来|The tail, from above', 'white', 'icicle'), ult: rain('冰天百花葬|A hundred flowers of ice', 'white', 'icicle') }),
  'drake:2': alt('drake', 2, { end: flurry('走一步冻一步|Every step freezes', 'white', 'frosted', { size: 1.3 }), f: crawl('冰轮一斩|The whole street, frozen', 'blue', 'icicle', { size: 1.9 }), b: blink('你已经被冻住了|You have been frozen for a while', 'white', 'frosted'), ult: giant('四界冻结|Four steps, and everything stops', 'white', 'icicle', { size: 3.6 }) }),
  'tails:1': alt('tails', 1, { end: flurry('蛙组手|Toad boxing', 'gold'), f: shoot('仙法·大丸子|The ball, sage size', 'blue', undefined, { size: 1.4 }), d: toss('蛤蟆顶飞|Up, off the toad', 'green'), ult: huge('螺旋手里剑！|The spinning star that hums', 'blue', 'shuriken', { size: 3 }) }),
  'tails:2': alt('tails', 2, { end: flurry('红毛利爪|Claws, red ones', 'red', 'claw'), f: dash('四脚着地冲过来|On all fours', 'red', 'claw'), b: whirl('三条尾巴一扫|Three tails, one sweep', 'fire'), ult: huge('小号尾兽炮|A small one, he says', 'violet', undefined, { size: 2.6 }) }),
  'tails:3': alt('tails', 3, { end: (id) => m(id, 'flurry', 2, 0.1, 0.7, 2.6, 1, 4, 9, 0.05, { more: beats(5, 0.09), hue: 'gold', fx: 'twins', ...N('查克拉大手|Hands made of light') }), f: volley('小尾兽炮连发|A handful of them', 'gold', undefined, 4), d: rise('九条尾巴托起来|Lifted by nine tails', 'gold'), ult: beam('尾兽炮！！|Nine tails, one mouth', 'gold', { size: 2.3, dmg: 1.9 }) }),
  'sin:1': alt('sin', 1, { end: volley('扔铜板砸你|Small change', 'gold', 'bill', 3), f: chop('抢过来就是我的|Mine now', 'green'), d: toss('掏口袋|Turn out your pockets', 'green'), b: mine('掉在地上的钱|A coin on the ground', 'gold', 'bill'), a: dive('钱袋砸下来|The whole sack', 'gold', 'sack', { size: 1.8 }), ult: rain('下钱啦（要还的）|It rains money. It is a loan', 'gold', 'bill') }),
  'sin:2': alt('sin', 2, { end: slash('用枕头拍|With the pillow', 'blue', 'pillow'), f: shoot('一个哈欠|A yawn, aimed', 'white'), d: toss('翻个身|Turns over', 'blue'), b: blink('梦游|Sleepwalking', 'violet'), a: dive('倒头就睡|Goes out like a light', 'blue', undefined, { size: 1.8, fall: 20 }), ult: giant('被子盖下来|The big blanket', 'blue', 'bed') }),
  'sin:3': alt('sin', 3, { end: flurry('酸言酸语|Sour, five times', 'green'), f: shoot('一口毒液|Spat', 'green'), d: rise('尾巴一挑|Tail, upwards', 'green'), b: blink('绕到你背后|Round behind you', 'violet'), a: lob('眼红弹|Green with it', 'green'), ult: rush('你有的我都要|Everything you have', 'green') }),
  'sin:4': alt('sin', 4, { end: flurry('捶桌子|Fist, table', 'fire', undefined, { size: 1.1 }), f: dash('红布在哪|Where is the red rag', 'fire', undefined, { dmg: 5 }), d: rise('掀桌！|Over goes the table!', 'fire'), b: crawl('一跺脚|One stamp', 'fire'), a: dive('火山落地|A volcano arrives', 'fire', undefined, { size: 2 }), ult: leapt('我——没——生——气！|I! AM! CALM!', 'fire') }),
  'sin:5': alt('sin', 5, { end: volley('飞吻三连|Three kisses, blown', 'red', 'heart', 3), f: shoot('丘比特下班前最后一箭|The last arrow of the shift', 'red', 'arrow'), d: toss('公主抱|Swept off your feet', 'red'), b: blink('偶遇（第八次）|What a coincidence, again', 'violet'), a: lob('空投玫瑰|Roses, from above', 'red'), ult: rain('恋爱脑晚期|Terminal romance', 'red', 'heart') }),
  'sin:6': alt('sin', 6, { end: chop('叉子|Fork', 'gold'), f: shoot('打了个饱嗝|Pardon', 'green', undefined, { size: 1.5 }), d: toss('肚皮弹飞|Belly, bounced', 'red'), b: mine('香蕉皮|Somebody ate that here', 'gold', 'fruit'), a: dive('三百斤坐下来|A hundred and fifty kilos, seated', 'red', undefined, { size: 2.2, dmg: 5 }), ult: giant('一锅端|The whole pot', 'fire', 'meat') }),
  'gears:1': alt('gears', 1, { f: reach('喷气手枪|Jet pistol', 5.8, 0.2, { at: 0.08, end: 0.34 }), b: blink('冒烟就不见了|Gone in a puff', 'red'), ult: (id) => m(id, 'flurry', 4, 0.3, 1.25, 4.6, 1.4, 8, 13, 0.045, { more: beats(10, 0.075), fx: 'arm', size: 0.22, hue: 'red', ...N('喷气机关枪|Jet machine gun') }) }),
  'gears:2': alt('gears', 2, { f: reach('巨人回旋弹|A rifle, giant size', 5.6, 0.6, { dmg: 5 }), a: dive('巨人战斧|Giant axe', 'red', undefined, { size: 2, dmg: 5 }), ult: (id) => m(id, 'stretch', 4, 0.5, 1.05, 8, 13, 9, 16, 0.36, { fx: 'arm', size: 1.6, hue: 'red', ...N('巨人手枪！|Giant pistol!') }) }),
  'gears:3': alt('gears', 3, { end: flurry('弹力连拳|Boing, five times', 'red', undefined, { fx: 'arm', size: 0.4 }), f: reach('拐弯的大蛇炮|It goes round corners', 6.4, 0.45), d: rise('弹簧起飞|He bounces', 'red'), ult: (id) => m(id, 'stretch', 4, 0.42, 1.15, 8, 4.5, 9, 16, 0.2, { more: [0.16, 0.34], fx: 'arm', size: 1.35, hue: 'fire', ...N('大猿王枪|The great ape’s gun') }) }),
  'gears:4': alt('gears', 4, { end: whirl('笑着把你当跳绳|He is laughing. You are the skipping rope', 'white'), f: volley('抓把闪电丢你|A fistful of lightning', 'gold', 'item:bolt', 3), d: toss('地面变橡皮了|The floor is rubber now', 'white'), a: dive('大脚印|A foot the size of a house', 'white', undefined, { size: 2.4 }), ult: (id) => m(id, 'stretch', 4, 0.55, 1.15, 9, 15, 10, 18, 0.42, { fx: 'arm', size: 2.6, hue: 'white', ...N('太阳神·比岛还大的拳头|A fist larger than the island') }) }),
  'gold:1': alt('gold', 1, { end: blink('瞬间到背后|Already behind you', 'gold'), f: dash('头发立起来冲|Hair first', 'gold'), d: rise('升天双拳|Both fists, up', 'gold'), b: volley('连续气弹|And another and another', 'gold', undefined, 5), a: lob('大号气弹|A large one', 'gold', undefined, { size: 1.3 }), ult: beam('超级龟气功！！|The same one, but blond', 'gold', { size: 1.5, dmg: 1.9 }) }),
  'gold:2': alt('gold', 2, { end: flurry('长发乱拳|Hair everywhere', 'gold'), f: dash('撞过来了|Two hundred kilos of hair', 'gold', undefined, { size: 1.2 }), b: volley('连续金弹|Again, again, again', 'gold', undefined, 6), ult: ram('龙拳爆发|The dragon in his fist', 'gold', 'dragon', { size: 2 }) }),
  'gold:3': alt('gold', 3, { end: whirl('静静地踢三脚|Three kicks, very calmly', 'blue'), f: blink('先手已经打完了|He already did', 'blue'), b: shoot('蓝色小气弹|A small blue one', 'blue'), ult: huge('元气弹，大家举手|Hands up, everybody', 'blue', undefined, { size: 4.6, dmg: 14 }) }),
  // and the ones anybody can learn
  'flame:1': alt('flame', 1, { f: shoot('龙息火球|A ball of it', 'fire', undefined, { size: 1.5 }), b: whirl('龙尾横扫|The tail', 'fire'), ult: beam('九头龙吐息|Breathed on by a dragon', 'fire', { size: 2 }) }),
  'light:1': alt('light', 1, { end: flurry('撕咬|Teeth', 'white', 'tooth'), f: dash('贴地猛扑|Low, and fast', 'blue', 'wolf'), ult: ram('狼群过境|The whole pack', 'white', 'wolf', { size: 1.8 }) }),
  'beetle:1': alt('beetle', 1, { f: slash('疾风一脚|A kick, already over', 'blue', 'wing'), ult: rush('疾风连踢|Forty kicks, or so he says', 'blue', 'wing') }),
  'beetle:2': alt('beetle', 2, { f: crawl('地面走电|Live rail', 'gold', 'item:bolt'), ult: rain('雷霆万钧|A great deal of lightning', 'gold', 'item:bolt') }),
  'rider:1': alt('rider', 1, { f: slash('机械重拳|A fist with bolts in', 'fire', undefined, { size: 1.4, dmg: 6 }), ult: ram('全速碾过去|Full speed, no steering', 'fire', 'car:tank', { size: 1.4 }) }),
  'rider:2': alt('rider', 2, { f: crawl('化成水溜过去|Under the door', 'blue', 'puddle'), ult: beam('高压水柱|Pressure washer', 'blue', { size: 1.7 }) }),
  'ray:1': alt('ray', 1, { end: chop('重手刀|The heavy chop', 'red'), f: dash('铁山靠|Forty metres of shoulder', 'fire', undefined, { size: 1.4 }), ult: beam('强力型·热光线|The red one is hotter', 'fire', { size: 1.7, dmg: 1.8 }) }),
  'ray:2': alt('ray', 2, { f: blink('高空掠过|Past you, and back', 'violet'), b: volley('光刃连射|Slices of light', 'violet', 'boomerang', 3), ult: rush('空中型·光刃连切|In the air, nine times', 'violet', 'boomerang') }),
  'armor:1': alt('armor', 1, { f: volley('鹰羽飞箭|Feathers, sharp end first', 'blue', 'wing', 3), ult: rain('飞鹰·万羽齐落|Moulting season', 'blue', 'wing') }),
  'armor:2': alt('armor', 2, { f: dash('铁犀冲撞|The rhino', 'white', 'horn'), ult: ram('铁犀·踏平一切|There used to be a wall there', 'white', 'horn', { size: 2.4 }) }),
  'armor:3': alt('armor', 3, { f: dash('猛虎下山|Down from the mountain', 'gold', 'claw'), ult: rush('猛虎·连环爪|Nine lives’ worth of claws', 'gold', 'claw') }),
  'armor:4': alt('armor', 4, { f: crawl('冰面打滑|Black ice', 'blue', 'icicle'), ult: giant('雪犬·冰山压顶|An iceberg, delivered', 'blue', 'icicle', { size: 3 }) }),
  'armor:5': alt('armor', 5, { f: slash('帝王一剑|The Emperor’s sword', 'gold', 'shield5', { size: 1.5 }), ult: beam('帝王·五行合一|All five, in one line', 'gold', { size: 2.2, dmg: 1.9 }) }),
  'asura:1': alt('asura', 1, { f: crawl('平地起旋风|Wind, along the floor', 'green'), ult: rain('风相·落叶成刀|Every leaf an edge', 'green', 'leaf') }),
  'asura:2': alt('asura', 2, { f: volley('掌心雷|From the palm', 'violet', 'item:bolt', 3), ult: rain('雷相·天打五雷|Five thunders, and four more', 'violet', 'item:bolt') }),
  'fairy:1': alt('fairy', 1, { f: volley('请假条连发|Sick notes', 'blue', 'scroll', 3), ult: rain('小蓝·床和枕头雨|It rains bedding', 'blue', 'pillow') }),
  'fairy:2': alt('fairy', 2, { f: shoot('黑魔法·加班|Overtime', 'violet', 'clock'), ult: beam('古娜拉·黑暗之光|The dark sparkle', 'violet', { size: 1.7 }) }),
} satisfies Record<string, Kit>
export type KitId = keyof typeof set | keyof typeof others
export const KITS: Record<KitId, Kit> = { ...set, ...others }
const OF_FORM: Partial<Record<FormId, KitId>> = { sun: 'rider', giant: 'ray' }
const has = (x: string): x is KitId => x in KITS
/** `who` came with a word; otherwise what you have changed into, otherwise who you are */
export const kitFor = (hero: HeroId, form: FormId | null, who?: GuestId | null, mode = 0): KitId => { const id = who ?? (form ? OF_FORM[form] ?? form : hero); const now = `${id}:${mode}`; return !who && has(now) ? now : has(id) ? id : 'plain' }

export type Key = 'J' | 'K' | 'L' | '→' | '←' | '↓' | '跳'
/** the list under a fight: what to press, and what comes of it */
export const listOf = (id: KitId): { id: string; keys: Key[]; name: L }[] => {
  const k = KITS[id]
  return [
    { id: k.end.id, keys: ['J', 'J', 'K'], name: k.end.name! },
    { id: k.f.id, keys: ['→', 'K'], name: k.f.name! },
    { id: k.d.id, keys: ['↓', 'K'], name: k.d.name! },
    { id: k.b.id, keys: ['←', 'K'], name: k.b.name! },
    { id: k.a.id, keys: ['跳', 'K'], name: k.a.name! },
    { id: k.ult.id, keys: ['L'], name: k.ult.name! },
  ]
}

/** how the one at your side joins in */
export type Help = { how: 'leap' | 'spit' | 'bolt'; hue: Hue; dmg: number; name: L }
const h = (how: Help['how'], hue: Hue, zh: string, en: string, dmg = 2): Help => ({ how, hue, dmg, name: { zh, en } })
export const HELPS: Record<PetId, Help> = {
  leaf: h('spit', 'green', '飞叶子', 'Leaves'), ember: h('spit', 'fire', '喷火', 'A small fire'), drop: h('spit', 'blue', '喷水', 'A jet of water'),
  fox: h('leap', 'gold', '尾巴一扫', 'Tails'), dino: h('spit', 'fire', '吐火球', 'A ball of fire'), volt: h('bolt', 'gold', '打雷', 'Thunder'),
  lumi: h('leap', 'white', '扑过去', 'A pounce'), tiger: h('leap', 'fire', '拔刀', 'The sword'), orbit: h('leap', 'gold', '撞上去', 'A flying star'),
  wyrm: h('spit', 'blue', '吐息', 'Breath', 3), mage: h('bolt', 'violet', '黑魔法', 'Dark magic', 3),
}
