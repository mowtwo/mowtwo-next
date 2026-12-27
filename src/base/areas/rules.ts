import { withTables } from '../play/where.ts'
import { HALLS } from '../halls.ts'
import { fairyRules } from '../fairy.ts'
import { toys } from '../toys.ts'
import { type Act, type AreaId, type AreaRules, type CardId, CREW, type FormId, type HeroId, type PetId, type Spot } from '../game.ts'
import { spotsOf } from '../cast.ts'
import { FOLK, GOLD, GOLD_BLOCKS, VILLAS } from '../gold.ts'
import { LEAGUE, LEAGUE_BLOCKS } from '../league.ts'
import { b117 } from '../b117.ts'
import { dorm, dorm4 } from '../dorm.ts'
import { deep } from '../deep.ts'
import { road } from '../road.ts'
import { side } from '../side.ts'
import { street } from '../street.ts'
import { dark } from '../dark.ts'
import { FIELD } from '../dig.ts'
import { ROOMS } from '../rooms.ts'
import { HANGAR_BLOCKS, HANGAR_SPOTS } from '../hangar.ts'
import { PIER_BLOCKS, PIER_SPOTS } from '../pier.ts'
import { canteen } from '../canteen.ts'
import { lesson } from '../lesson.ts'
import { library } from '../library.ts'
import { studio } from '../studio.ts'
import { foot, peak } from '../peak.ts'
import { stadium } from '../stadium.ts'
import { hallBlocks, hallSpots, inArena } from '../war/yard.ts'
import { MOOR_BLOCKS } from '../stones.ts'
import { FORM_NAMES, isForm, PEOPLE } from '../people.ts'
import type { L } from '../../i18n/types.ts'
import { GIANTS, giantSees, MASKS, maskSees } from '../gallery.ts'
import { ODD, oddSees, outSees, VIEWS_OUT } from '../lookout.ts'
import { farmland } from '../farmland.ts'
import { ORES } from '../planet.ts'

/** Where everything stands. The scenes draw it, the game walks round it. */
const say = (id: string, x: number, z: number, r: number, h: number, name: L, ...lines: L[]): Spot => ({ id, x, z, r, h, name, act: { say: lines } })

/** says its piece, and then the door opens */
const enter = (s: Spot, to: AreaId): Spot => ({ ...s, act: { ...(s.act as { say: L[] }), then: to } })

/** the four pods on the ship; who is in them is up to you (see setCrew) */
export const PODS = [-4.6, -1.9, 0.8, 3.5]
/** where everybody stands in the changing room */
/** the sandbank to the east of the island */
export const SHOAL = { x: 18.8, z: 2, r: 4.9 }
export const STANDS: { hero: HeroId | FormId; x: number; z: number; turn: number }[] = [
  ...(['goggles', 'catcher', 'duel', 'sage', 'biker', 'scout', 'tails', 'gears', 'gold', 'jumper', 'sword', 'pioneer'] as const).map((hero, i) => ({ hero, x: (i - 5.5) * 1.86, z: -5.7, turn: 0 })),
  ...(['tin', 'mole', 'elf', 'nova'] as const).map((hero, i) => ({ hero, x: -11.6, z: -3.1 + i * 2.35, turn: Math.PI / 2 })),
  ...(['carton', 'sheet', 'frog', 'cube'] as const).map((hero, i) => ({ hero, x: 11.6, z: -3.1 + i * 2.35, turn: -Math.PI / 2 })),
  ...(['doc', 'boy', 'moon'] as const).map((hero, i) => ({ hero, x: 4.4 + i * 1.8, z: 5.75, turn: Math.PI })),
  ...(['mask', 'drake'] as const).map((hero, i) => ({ hero, x: -4.4 - i * 1.8, z: 5.75, turn: Math.PI })),
]
const become = (hero: HeroId | FormId): Pick<Spot, 'name' | 'act'> => (isForm(hero) ? { name: { en: `Change into: ${FORM_NAMES[hero].en}`, zh: `变身：${FORM_NAMES[hero].zh}` }, act: { form: hero } } : { name: { en: `Dress as: ${PEOPLE[hero].name.en}`, zh: `换成${PEOPLE[hero].name.zh}` }, act: { hero } })
/** the round table of toys, slowly turning */
export const TOYS = { x: -4.3, z: 4.5 }
/** a model on the deck that is also the way in */
export const RINGSIDE = { x: -4.5, z: 0.5 }
const ship: AreaRules = {
  id: 'ship',
  name: { en: 'Teleport deck', zh: '传送舱' },
  half: [9.4, 18.6],
  north: 6.6,
  roof: 5.2,
  steps: [{ x: 0, z: -0.6, r: 2.1, h: 0.19 }],
  spawn: [0, 3.4, Math.PI],
  blocks: [
    { x: 0, z: -4.9, w: 3.2, d: 0.9 },
    ...PODS.map((z) => ({ x: -8.4, z, r: 0.85 })),
    { x: 6.1, z: 2.4, r: 1.25 },
    { ...RINGSIDE, r: 1 },
    { x: 8.7, z: -2.2, w: 1.4, d: 4.6 },
    { x: 5.2, z: -5.9, w: 2.6, d: 1.2 },
    { x: 9.3, z: 2.7, w: 0.9, d: 4.5 },
    { x: 7.4, z: 5.4, r: 1.05 },
    { x: -5, z: -5.8, r: 0.75 },
    { x: 2.6, z: -6.1, r: 0.35 },
    { x: TOYS.x, z: TOYS.z, r: 1.05 },
    ...HANGAR_BLOCKS,
  ],
  spots: [
    ...HANGAR_SPOTS,
    { id: 'gate', x: 0, z: -0.6, r: 1.5, h: 2.7, name: { en: 'Teleporter', zh: '传送门' }, act: { map: true } },
    { id: 'helm', x: 0, z: -3.9, r: 0.7, h: 1.9, name: { en: 'Lookout', zh: '瞭望台' }, act: { tour: VIEWS_OUT.map((v) => v.say), sees: outSees } },
    { id: 'odd', x: 2.6, z: -5.25, r: 0.5, h: 1.8, name: { en: 'Lost in space', zh: '宇宙走失名单' }, act: { tour: ODD.map((v) => v.say), sees: oddSees }, at: { x: 2.6, z: -6.1, w: 0.4, d: 0.5, h: 1.6 } },
    ...PODS.map((z, i): Spot => ({ id: `pod${i + 1}`, x: -7.1, z, r: 0.6, h: 2.7, ...become(CREW[i]) })),
    { id: 'door', x: -8.5, z: 5.65, r: 0.7, h: 2.5, name: { en: 'Changing room', zh: '更衣室' }, act: { go: 'room' }, at: { x: -9.7, z: 5.65, w: 0.2, d: 0.8, h: 2.3 } },
{ id: 'trio', x: 6.1, z: 3.95, r: 0.7, h: 1.7, name: { en: 'A game of Three Kingdoms cards', zh: '开一局三国牌' }, at: { x: 6.1, z: 2.4, w: 1.2, d: 1.2, h: 1 }, act: { table: 'trio' } },
    { id: 'ring', x: RINGSIDE.x, z: RINGSIDE.z + 1.45, r: 0.6, h: 1.9, name: { en: 'Straight into the ring', zh: '直达格斗擂台' }, at: { x: RINGSIDE.x, z: RINGSIDE.z, w: 1, d: 1, h: 1.4 }, act: { go: 'side', to: 'bout' } },
    // the big screen fills the view; the consoles stay in sight below it
    { id: 'play', x: 7.5, z: -2.2, r: 0.7, h: 2.6, name: { en: 'Play a game', zh: '玩一局' }, act: { play: true }, see: { look: [9.55, 2.5, -2.2], fit: { w: 3.35, h: 2.5, from: [-1, 0, 0] } } },
    { id: 'giants', x: 8.2, z: 1.7, r: 0.5, h: 1.7, name: { en: 'Very tall visitors', zh: '光之巨人' }, act: { tour: GIANTS, sees: giantSees }, at: { x: 9.2, z: 1.7, w: 0.4, d: 1, h: 1.6 } },
    { id: 'masks', x: 8.2, z: 3.7, r: 0.5, h: 2.7, name: { en: 'Wall of masks', zh: '面具墙' }, act: { tour: MASKS, sees: maskSees }, at: { x: 9.2, z: 3.7, w: 0.4, d: 1, h: 2.8 } },
    { id: 'five', x: 5.95, z: 5.2, r: 0.5, h: 2.1, name: { en: 'Combine!', zh: '五机合体' }, act: { combine: true }, at: { x: 7.4, z: 5.4, w: 0.8, d: 0.8, h: 1.9 } },
    say('heroes', 5.2, -4.8, 0.7, 2.9, { en: 'Hero cabinet', zh: '英雄柜' }, { en: 'A belt that spins, a light you hold up to the sky, and five insects with one crown.', zh: '一条会转的腰带，一支举向天空的光，还有五只虫子和一顶王冠。' }, { en: 'Everyone has shouted “henshin” at a mirror at least once.', zh: '谁小时候没对着镜子喊过一次「变身」。' }),
    { ...say('suits', TOYS.x + 1.5, TOYS.z - 0.5, 0.55, 1.9, { en: 'Suits of armour', zh: '铠甲玩具' },
      { en: 'Five elements, five beasts, and one in the middle who is all of them. Somebody had the full set. It was never you.', zh: '五行五兽，中间那位是五个合起来的。班上总有一个人集齐了全套，可惜不是你。' },
      { en: 'The batteries ran out years ago. The belts still light up if you press hard enough.', zh: '电池早就没电了，腰带用力按还是会亮。' },
      { en: 'The black ones with the spare arms have three tempers: fire, wind, thunder. In that order, or nothing happens.', zh: '后面长着备用手臂的那几位有三种脾气：火、风、雷。顺序按错了可不出来。' },
      { en: 'There is a phone number on the bottom of the box: the year they came out, 2009.', zh: '盒子底下印着一个电话号码：他们出道的那年，2009。' }), at: { x: TOYS.x, z: TOYS.z, w: 0.9, d: 0.9, h: 1.5 } },
    say('drill', -5, -4.55, 0.6, 2.7, { en: 'Spiral core', zh: '螺旋核心' }, { en: 'The ship runs on this. Nobody knows why it works. It works better when you believe in it.', zh: '飞船靠它启动。没人说得清原理，只知道你越相信，它转得越快。' }, { en: 'It has gone through the ceiling twice.', zh: '它已经把天花板钻穿两次了。' }),
    { ...say('books', -2.9, -5.9, 0.6, 3.6, { en: 'Posters', zh: '海报墙' }, { en: 'A village behind leaves, a sword with a moon in it, a clover with one leaf too many, a flame on a glove, a guild that never pays for its tables.', zh: '树叶后面的村子，藏着月亮的刀，多一片叶子的三叶草，手套上的火，还有一个从来不赔桌子的公会。' }), at: { x: -7.8, z: -6.5, w: 1.45, d: 0.1, h: 4.3 }, see: { look: [-7.8, 3.75, -6.6], eye: [-7.3, 3.3, -3.6] } },
  ],
}
const room: AreaRules = {
  id: 'room',
  name: { en: 'Changing room', zh: '更衣室' },
  half: [12.6, 6.7],
  roof: 5.2,
  steps: [{ x: 0, z: 4.9, r: 1.5, h: 0.12 }],
  spawn: [0, 3.2, Math.PI],
  blocks: [...STANDS.map(({ x, z }) => ({ x, z, r: 0.78 })), { x: 0, z: -0.4, r: 1.5 }],
  spots: [
    { id: 'home', x: 0, z: 4.9, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'crew', x: 0, z: 1.6, r: 0.7, h: 2, name: { en: 'Choose who waits by the door', zh: '安排门口的四个人' }, act: { crew: true }, at: { x: 0, z: -0.4, w: 1.2, d: 1.2, h: 1.9 } },
    ...STANDS.map(({ hero, x, z, turn }): Spot => ({ id: hero, x: x + Math.sin(turn) * 1.25, z: z + Math.cos(turn) * 1.25, r: 0.6, h: 2.65, ...become(hero), at: { x, z, w: 0.7, d: 0.7, h: 2.2 } })),
  ],
}
/** somebody else in the pods: the spots in front of them follow */
export function setCrew(crew: HeroId[]) {
  crew.forEach((hero, i) => Object.assign(ship.spots.find((s) => s.id === `pod${i + 1}`)!, become(hero)))
}
/** somebody who does more than talk; the lines are kept for when there is nothing to do */
const VERBS: Partial<Record<import('../odd.ts').OddId, L>> = {
  wish: { en: 'Wishing pond: throw in a shell', zh: '许愿池：扔 1 个贝壳' }, can: { en: 'Drinks machine: one shell', zh: '自动售货机：1 个贝壳' }, drum: { en: 'Beat the war drum', zh: '敲战鼓' }, peach: { en: 'Pick peaches', zh: '摘桃子' },
  grass: { en: 'Part the tall grass', zh: '拨开草丛' }, egg: { en: 'Rock the cradle', zh: '摇一摇摇篮' }, brew: { en: 'Cauldron: cook something', zh: '魔药锅：乱炖' }, sword: { en: 'Sword in the stone: sign in today', zh: '石中剑：今日签到' },
  dial: { en: 'Telephone box: make a call', zh: '电话亭：打个电话' }, sky: { en: 'Observatory: the star map', zh: '观星台：看星图' }, craft: { en: 'Table and oven: make something', zh: '工作台：合成' }, resin: { en: 'Mine the square tree', zh: '挖方块树' }, home: { en: 'Swirling stone: take me home', zh: '旋涡石：送我回飞船' }, sit: { en: 'Sit on the bench', zh: '坐长椅上歇会儿' },
}
/** it used only to talk: now it does something, and says its piece while it gets its breath back */
const odd = (s: Spot, id: import('../odd.ts').OddId): Spot => ({ ...s, name: VERBS[id] ?? s.name, act: { odd: id, lines: 'say' in s.act ? s.act.say : [] } })
const turned = (s: Spot, to: (say: L[]) => Act): Spot => ({ ...s, act: to('say' in s.act ? s.act.say : []) })
const isle: AreaRules = {
  id: 'isle',
  name: { en: 'The island nobody left', zh: '没人长大的小岛' },
  half: [29.6, 16.4],
  disc: 10.6,
  sea: 16,
  shoal: SHOAL,
  nofly: [{ x: 0, z: -7.8, r: 4.6 }],
  spawn: [0, 7.4, Math.PI],
  blocks: [
    // lamp posts round the plaza
    { x: -2.6, z: 3.1, r: 0.2 }, { x: 2.6, z: 3.1, r: 0.2 }, { x: -2.6, z: -2.7, r: 0.2 }, { x: 2.6, z: -2.7, r: 0.2 },
    { x: 0, z: -7.6, w: 7, d: 2.8 },
    { x: 6.4, z: -4.3, r: 1.1 },
    { x: -7, z: -3.8, r: 1.35 },
    { x: -7.4, z: 1.4, r: 1.75 },
    { x: -4.6, z: 5.4, w: 3, d: 1.8 },
    { x: 7, z: 2.6, r: 1.85 },
    { x: 8.3, z: -1.1, r: 1.05 },
    { x: 2.2, z: -4.3, r: 0.35 },
    { x: -4.9, z: 2.6, r: 0.35 },
    { x: -1.9, z: 5.3, r: 0.22 }, { x: -2.9, z: -4.75, r: 0.35 },
    { x: 3.5, z: 8, r: 0.3 },
    { x: 4.7, z: -1, r: 0.5 },
    // over the bridge
    { x: SHOAL.x - 2.6, z: SHOAL.z - 2.4, w: 2, d: 0.9 }, { x: SHOAL.x, z: SHOAL.z - 2.3, r: 1.05 }, { x: SHOAL.x + 2.7, z: SHOAL.z - 1.9, w: 1.7, d: 1 }, { x: SHOAL.x + 2.6, z: SHOAL.z + 2, w: 2, d: 1.3 },
    { x: SHOAL.x + 0.8, z: SHOAL.z + 0.8, r: 0.45 },
    { x: SHOAL.x - 3.3, z: SHOAL.z + 2.9, r: 0.12 }, { x: SHOAL.x - 0.1, z: SHOAL.z + 2.9, r: 0.12 }, { x: SHOAL.x - 4.2, z: SHOAL.z + 0.2, r: 0.2 }, { x: SHOAL.x + 4.2, z: SHOAL.z - 0.4, r: 0.2 },
  ],
  spots: [
    { id: 'home', x: 0, z: 8.6, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'vane', x: -1.9, z: 6, r: 0.5, h: 2.6, name: { en: 'Turn the weather vane', zh: '转一下风向标' }, act: { weather: true }, at: { x: -1.9, z: 5.3, w: 0.4, d: 0.4, h: 2.3 } },
    // the way up: nobody looks behind the castle
    { id: 'path', x: 2.4, z: -9.75, r: 0.5, h: 1.5, name: { en: 'Steps in the mist', zh: '雾里的石阶' }, quiet: true, see: { look: [4.4, 0.8, -9.7], eye: [0.4, 1.9, -10.3] }, act: { say: [{ en: 'Steps nobody swept, with a carp painted on them. They go up, and keep going up.', zh: '几级没人扫的石阶，上面画着一条锦鲤。它一直往上游，看不到头。' }, { en: 'This is a school of mysteries on a high mountain.', zh: '这是一座在高山上的神秘学府。' }], then: 'foot' } },
    enter(say('castle', 0, -5.7, 0.6, 2.4, { en: 'Castle gate', zh: '城堡大门' }, { en: 'Magic class starts at eight. Brooms go in the rack, owls stay outside.', zh: '魔法课八点开始。扫帚放架子上，猫头鹰不许进教室。' }), 'castle'),
    say('elf', 2.2, -3.6, 0.7, 2.3, { en: 'Pointy ears', zh: '尖耳朵人' }, { en: 'I learned one spell this term. It makes homework longer.', zh: '我这学期只学会一个咒语，效果是让作业变多。' }),
    enter(say('envoy', -2.7, -3.8, 0.55, 2.2, { en: 'Somebody in a pink hood', zh: '披粉斗篷的人' }, { en: 'Shh. I come from the mysterious Castle Slack.', zh: '嘘——我来自神秘的摸仙堡。' }, { en: 'No alarm clocks there and no morning meetings. We are looking for somebody who will dance in public.', zh: '那里没有闹钟，也没有晨会。女王在找一个敢当众跳舞的人。' }, { en: 'You looked round. That makes it you.', zh: '你刚才回头了，那就是你了。跟我走。' }), 'fairy'),
    turned(say('mole', -4.9, 3.3, 0.7, 2.1, { en: 'Mole', zh: '地鼠人' }, { en: 'My house, my field, my rules: everybody waters everybody else’s flowers.', zh: '我的房子我的地，规矩只有一条：路过要帮别人浇花。' }, { en: 'The big tree was here before all of us.', zh: '那棵大树，比我们谁都来得早。' }), (say) => ({ errands: say })),
    turned(say('tree', 6.2, -2.7, 0.6, 2.4, { en: 'The big tree', zh: '大树' }, { en: 'Somebody carved “see you after school tomorrow” into the bark. Nobody has crossed it out.', zh: '树皮上刻着一行字：明天放学还来。一直没有人划掉。' }), (say) => ({ shake: say })),
    { id: 'farm', x: -4.6, z: 6.95, r: 0.7, h: 1.9, name: { en: 'Through to the farm', zh: '进农场' }, act: { go: 'farm' }, at: { x: -4.6, z: 5.4, w: 1.5, d: 0.9, h: 0.6 } },
    { id: 'pier', x: -3.4, z: 9.7, r: 0.5, h: 1.7, name: { en: 'Cast a line', zh: '抛竿' }, act: { fish: true }, at: { x: -3.4, z: 10.7, w: 0.75, d: 1, h: 1.1 }, see: { look: [-3.1, 0.5, 11.5], eye: [-7, 3.5, 7.1] } },
    { id: 'cast', x: SHOAL.x + 1.1, z: SHOAL.z + 4, r: 0.5, h: 1.6, name: { en: 'Cast from the sandbank', zh: '在沙洲抛竿' }, act: { fish: true }, at: { x: SHOAL.x + 1.1, z: SHOAL.z + 4.6, w: 0.6, d: 0.6, h: 1.2 }, see: { look: [SHOAL.x + 1.2, 0.4, SHOAL.z + 6.2], eye: [SHOAL.x - 2.6, 3.3, SHOAL.z + 1.2] } },
    { id: 'pot', x: SHOAL.x - 0.1, z: SHOAL.z + 1.1, r: 0.45, h: 1.7, name: { en: 'Camp fire', zh: '营火' }, act: { pot: true }, at: { x: SHOAL.x + 0.8, z: SHOAL.z + 0.8, w: 0.6, d: 0.6, h: 1.4 } },
    { id: 'cap', x: 3.5, z: 7.3, r: 0.45, h: 1.75, name: { en: 'Pick up the cap', zh: '拿起那顶帽子' }, act: { cap: true }, at: { x: 3.5, z: 8, w: 0.5, d: 0.5, h: 1.3 } },
    { id: 'tanuki', x: 4.5, z: 0.1, r: 0.55, h: 2, name: { en: 'Pocket pedlar', zh: '口袋货郎' }, act: { gift: [{ en: 'Eleven pockets, and I have looked in all twelve.', zh: '我有十一个口袋，十二个都翻过了。' }, { en: 'Sold out for today. Nice weather for an empty apron.', zh: '今天卖空了，围裙轻了，走路都快了。' }] }, at: { x: 4.7, z: -1, w: 0.5, d: 0.5, h: 1.6 }, see: { look: [4.7, 0.72, -1], eye: [4, 1.35, 1.9] } },
    { ...say('tub', SHOAL.x, SHOAL.z - 0.8, 0.6, 2.2, { en: 'Uncle Start', zh: '启动叔' }, { en: 'Other people go to the sea to swim. I bring my own bath. It is called having standards.', zh: '别人来海边游泳，我自带浴缸。这叫讲究。' }, { en: 'I say START and the lights come on. The eel says it is the eel. We do not discuss it.', zh: '我喊一声启动，灯就亮了。鳗鱼说是它的功劳，这事我们不聊。' }, { en: 'Tomorrow I will start getting up early. Tomorrow.', zh: '明天开始，我也要启动早起。明天。' }), at: { x: SHOAL.x, z: SHOAL.z - 2.3, w: 1.6, d: 1, h: 1.8 } },
    { ...say('eel', SHOAL.x + 2.7, SHOAL.z - 0.7, 0.5, 1.7, { en: 'Eel generator', zh: '鳗鱼发电机' }, { en: 'One eel, forty volts, two tea breaks a day. The kettle is for the eel.', zh: '一条鳗鱼，四十伏，一天要休息两次喝下午茶。旁边那个水壶就是它的。' }), at: { x: SHOAL.x + 2.7, z: SHOAL.z - 1.9, w: 1.5, d: 0.9, h: 1.5 } },
    { ...say('lolly', SHOAL.x - 2.6, SHOAL.z - 1.4, 0.55, 2.6, { en: 'Lolly stall', zh: '冰棍摊' }, { en: 'Flavours today: blue, yellow, and “ask again in summer”. Pay with a shell or a good joke.', zh: '今天的口味：蓝色、黄色，还有「夏天再来问」。付贝壳可以，讲个笑话也行。' }), at: { x: SHOAL.x - 2.6, z: SHOAL.z - 2.4, w: 2, d: 0.9, h: 2.4 } },
    { ...say('washing', SHOAL.x - 1.6, SHOAL.z + 2, 0.5, 2.1, { en: 'Washing line', zh: '晾衣绳' }, { en: 'Two socks, neither of which knows the other. The big spotted shorts are said to double as a sail.', zh: '两只袜子互相不认识。那条大花裤衩，听说刮风的时候能当船帆用。' }), at: { x: SHOAL.x - 1.7, z: SHOAL.z + 2.9, w: 3, d: 0.3, h: 1.8 } },
    { id: 'moon-mill', x: -8.4, z: -5.2, r: 0.5, h: 0.8, name: { en: '???', zh: '？？？' }, act: { moon: 'mill' }, quiet: true },
    { id: 'moon-tree', x: 7.6, z: -5.9, r: 0.5, h: 0.8, name: { en: '???', zh: '？？？' }, act: { moon: 'tree' }, quiet: true },
    { id: 'moon-night', x: -6.6, z: 7.9, r: 0.5, h: 0.8, name: { en: '???', zh: '？？？' }, act: { moon: 'night' }, quiet: true },
    odd(say('pond', 4.7, 2.6, 0.6, 1.4, { en: 'Pond', zh: '许愿池' }, { en: 'A bottle floats by. The wish inside: “I want to be online all summer.”', zh: '漂来一个瓶子，里面的愿望是：想要一整个暑假都在线。' }), 'wish'),
    say('mill', -5.2, -3.6, 0.6, 2.4, { en: 'Windmill', zh: '风车' }, { en: 'It grinds nothing. It just looks right from every window.', zh: '它其实什么都没在磨，只是从每扇窗户看出去都刚刚好。' }),
    turned({ ...say('bear', 7.6, 0.45, 0.5, 2.6, { en: 'Bear-eared cottage', zh: '熊耳朵小屋' }, { en: 'Dress up, do the room, invite everyone round. Nobody ever finishes decorating.', zh: '换身衣服，布置房间，再喊大家来做客。装修这件事从来没人做完过。' }), at: { x: 8.3, z: -1.1, w: 1.05, d: 1.05, h: 2.4 } }, (say) => ({ shop: say })),
    { id: 'leaf', x: 2.4, z: 5.9, r: 0.7, h: 1.25, name: { en: 'Take the sprout', zh: '带走小芽' }, act: { pet: 'leaf' } },
    { id: 'ember', x: 3.8, z: 5.6, r: 0.7, h: 1.25, name: { en: 'Take the ember', zh: '带走小火苗' }, act: { pet: 'ember' } },
    { id: 'drop', x: 5.2, z: 5.9, r: 0.7, h: 1.25, name: { en: 'Take the drop', zh: '带走小水滴' }, act: { pet: 'drop' } },
  ],
}
const quay: AreaRules = {
  id: 'quay',
  name: { en: "M2's quay", zh: 'M2 的码头' },
  half: [8.6, 16.9],
  north: 4.2,
  origin: [0, -2.1, -2],
  spawn: [0, 2.6, Math.PI],
  blocks: [
    { x: 0, z: -3.3, w: 8, d: 2.3 }, { x: -6.9, z: -3.1, w: 4.8, d: 2.6 }, { x: 6.9, z: -3.1, w: 4.8, d: 2.6 },
    { x: 0, z: -0.55, w: 1.9, d: 0.7 }, { x: 1.75, z: 0.35, r: 0.36 }, { x: -2.2, z: 0.2, r: 0.4 }, { x: 5, z: 1.1, w: 3, d: 0.9 },
    ...PIER_BLOCKS,
  ],
  spots: [
    ...PIER_SPOTS,
    { id: 'home', x: -6.4, z: 1.6, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'show', x: 0, z: 0.35, r: 0.8, h: 2.2, name: { en: 'Rehearse a festival', zh: '彩排台：放一场节日彩蛋' }, at: { x: 0, z: -0.55, w: 1, d: 0.5, h: 1.4 }, act: { show: null } },
    { id: 'site', x: -6.9, z: -1.25, r: 0.7, h: 2.5, name: { en: 'Ferry terminal: to the main site', zh: '客运站：去官网首页' }, at: { x: -6.9, z: -2.4, w: 2.2, d: 0.8, h: 2.8 }, act: { href: '/', about: { en: 'One boat, one stop: the front page of the site.', zh: '这里只有一班船，只停一站：官网首页。' } } },
    { ...say('props', 6.6, -1.25, 0.6, 2.4, { en: 'The props store', zh: '道具仓库' }, { en: 'Pumpkins, zongzi, one moon with a flat battery. Whatever a festival needs is in here somewhere.', zh: '南瓜、粽子、汤圆、备用的月亮。每个节日要用的东西，都塞在这几个箱子里。' }, { en: 'The crane has been holding that lantern since last spring. Nobody has told it to stop.', zh: '吊车从去年春节就举着那个灯笼，到现在也没人让它放下。' }), at: { x: 6.9, z: -2.4, w: 2.2, d: 0.8, h: 2.6 } },
    say('cat', -2.2, 0.95, 0.6, 2, { en: 'The director', zh: '导演' }, { en: 'Every festival on the site is filmed right here. Choose one on the desk and we go again.', zh: '官网每个节日都是在这里拍的。想看哪个，去彩排台上点一下，我们马上重来一遍。' }, { en: 'Overtime Day? That one is every day. No need to rehearse.', zh: '加班节？那个天天都在过，不用彩排。' }),
  ],
}
/** the four big cards; the first two are one deck, the others the other */
export const CARDS: { id: CardId; x: number; z: number; name: L }[] = [
  { id: 'crescent', x: -5, z: -1.7, name: { en: 'Turn over: Guan Yu', zh: '翻牌：关羽' } },
  { id: 'plumes', x: -2.35, z: -1.7, name: { en: 'Turn over: Lü Bu', zh: '翻牌：吕布' } },
  { id: 'wyrm', x: 2.35, z: -1.7, name: { en: 'Turn over: the white dragon', zh: '翻牌：白龙' } },
  { id: 'mage', x: 5, z: -1.7, name: { en: 'Turn over: the mage', zh: '翻牌：魔法师' } },
]
const cards: AreaRules = {
  id: 'cards',
  name: { en: 'The card table', zh: '牌桌世界' },
  half: [15.2, 29.4],
  spawn: [0, 3.6, Math.PI],
  blocks: [
    ...MOOR_BLOCKS,
    ...CARDS.map((c) => ({ x: c.x, z: c.z, r: 0.75 })),
    { x: 0, z: -2.3, r: 1.05 },
    // camp
    { x: -6.9, z: -5, r: 2.05 }, { x: -3.2, z: -5.75, w: 3.4, d: 0.5 }, { x: -8.3, z: -1.5, r: 0.75 }, { x: -8.4, z: 1.2, w: 0.5, d: 2.3 }, { x: -6.8, z: 1, r: 0.4 }, { x: -7.8, z: 4, r: 0.75 }, { x: -5.6, z: 4.6, r: 0.35 },
    // tavern
    { x: -12.8, z: -5.95, w: 3.4, d: 1.3 }, { x: -12.8, z: -2.4, r: 0.95 }, { x: -14.4, z: 2.4, r: 0.85 }, { x: -13.5, z: 3, r: 0.28 }, { x: -15, z: 3.4, r: 0.28 }, { x: -11.6, z: 1.9, r: 0.6 }, { x: -14.75, z: -1.1, w: 0.9, d: 2.8 },
    // tournament mat
    { x: 12.8, z: -5.4, w: 2.5, d: 0.9 }, { x: 12.8, z: -0.15, r: 0.55 }, { x: 14.6, z: 1.5, r: 0.6 }, { x: 14.85, z: -1.6, w: 0.9, d: 1.2 },
    { x: 3.5, z: 3.4, r: 1.05 },
    // temple
    { x: 6.2, z: -5.9, w: 5, d: 3 }, { x: 3, z: -4.7, r: 0.6 }, { x: 8.9, z: -4.7, r: 0.6 }, { x: 8.5, z: -1.7, r: 0.65 }, { x: 8.6, z: 0.5, r: 0.65 }, { x: 6.9, z: 1.6, r: 0.4 }, { x: 7.2, z: 3.6, r: 0.75 }, { x: 5.2, z: 5.2, r: 0.3 }, { x: 8.9, z: 4.9, r: 0.3 }, { x: 8.7, z: 2.6, r: 0.4 },
    { x: -2.3, z: 5.95, w: 2.4, d: 0.8 }, { x: 2.75, z: 6, w: 1.3, d: 0.7 },
  ],
  spots: [
    { id: 'home', x: 0, z: 4.9, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    ...CARDS.map((c): Spot => ({ id: c.id, x: c.x, z: c.z + 1.65, r: 0.65, h: 0.75, name: c.name, act: { summon: c.id }, at: { x: c.x, z: c.z, w: 1, d: 1.35, h: 0.7 } })),
    { id: 'swipe', x: 3.5, z: 4.75, r: 0.55, h: 2.9, name: { en: 'Swipe a card', zh: '刷一张卡' }, act: { grow: [{ en: 'The blue card needs somebody to land on. Bring a partner first.', zh: '蓝色卡片要刷在伙伴身上才有用，先带一只来。' }] } },
    { id: 'meteor', x: 0, z: 18.7, r: 0.6, h: 1.5, mark: { en: 'Standing stones', zh: '巨石阵' }, name: { en: 'Ten meteors at once', zh: '巨石阵 · 十连抽' }, act: { meteor: true }, at: { x: 0, z: 21, w: 1.4, d: 1.4, h: 0.5 } },
    say('ring', -4.1, 14.4, 0.5, 2.9, { en: 'Standing stones', zh: '石头圈' }, { en: 'A calendar, a temple, a graveyard. Nobody dared to write “telephone” in the paper.', zh: '有人说是历法，有人说是神庙，有人说是墓地。论文里没人敢写：这是电话。' }, { en: 'Nobody knows how they moved the stones. The stones say they walked.', zh: '没人知道石头是怎么搬来的。石头说是自己走来的。' }),
    say('hearth', -12.8, -4.55, 0.6, 2.4, { en: 'Tavern fireplace', zh: '酒馆壁炉' }, { en: 'Pull up a chair by the fire. The innkeeper has been saying that for years and still means it.', zh: '来炉火边坐坐吧。老板这句话说了很多年，每次都是真心的。' }, { en: 'Ten crystals by the door. Seven lit: exactly one short of the card in your hand.', zh: '门口摆着十颗水晶，亮了七颗，刚好比你手上那张牌少一费。' }),
    odd(say('stone', -12.8, -1.0, 0.5, 2.4, { en: 'The swirling stone', zh: '旋涡石' }, { en: 'Hold it for ten seconds and it takes you home. Nobody has ever sat still that long.', zh: '握住它读条十秒，就能回家。可惜每次都有人在第九秒打断你。' }), 'home'),
    { id: 'pack', x: -11.6, z: 2.95, r: 0.5, h: 1.9, name: { en: 'Open a pack', zh: '开一包' }, act: { same: true } },
    { id: 'flip', x: 13.7, z: 2.2, see: { look: [14.6, 1, 1.5], eye: [12.7, 1.5, 2.6] }, r: 0.5, h: 1.6, name: { en: 'Flip the coin', zh: '抛硬币' }, act: { draw: [
      { en: 'Heads. Of course: it did not matter this time.', zh: '正面。果然，不需要的时候总是正面。' },
      { en: 'Tails.', zh: '反面。' },
      { en: 'Tails. Again.', zh: '又是反面。' },
      { en: 'Heads, heads, heads! Nobody at the table believes you.', zh: '正面、正面、正面！桌上没有一个人相信。' },
      { en: 'It rolled under the table. Best of three.', zh: '滚到桌子底下去了。三局两胜吧。' },
    ] } },
    { ...say('prize', 12.35, -2.75, 0.5, 1.2, { en: 'Prize cards', zh: '奖赏卡' }, { en: 'One taken, five to go. The card you need is certainly in there.', zh: '拿了一张，还剩五张。你最需要的那张，肯定就在里面。' }), see: { look: [11.4, 0.1, -3.2], eye: [12.4, 2, -1.6] } },
    say('foil', 12.8, -4.35, 0.5, 3.2, { en: 'The foil card', zh: '闪卡' }, { en: 'It has been in a sleeve, inside a sleeve, inside a case since the day it was opened.', zh: '从开出来那天起，它就住在卡套里的卡套里的卡砖里。' }),
    { id: 'draw', x: 0, z: -0.85, r: 0.6, h: 1.5, name: { en: 'Draw a card', zh: '抽一张牌' }, act: { pack: true, draw: [
      { en: 'A peach. Keep it. Somebody always ends up shouting for help.', zh: '抽到一个桃。留着吧，总有人会喊救命。' },
      { en: 'A dodge. Just in time, too.', zh: '抽到一张闪。来得刚刚好。' },
      { en: 'Lightning. It went once round the table and came back to you.', zh: '抽到闪电。它绕着桌子转了一圈，又回到你头上。' },
      { en: 'Still nothing to attack with. Four turns now.', zh: '又没抽到能出的牌，已经第四个回合了。' },
      { en: 'A trap. Put it face down and try not to smile.', zh: '抽到一张陷阱。盖上，然后努力别笑出来。' },
      { en: 'The one card you needed. You believed in the deck, so it had to come.', zh: '抽到的正好是最需要的那张。你相信牌组，它就一定会来。' },
      { en: 'Four stars, no effect. The picture is very cool, though.', zh: '抽到一只四星怪兽，没有效果，但是画得特别帅。' },
      { en: 'You are the traitor. Say nothing.', zh: '抽到身份牌：内奸。别出声。' },
    ] } },
    enter(say('tent', -5.9, -2.75, 0.55, 2.6, { en: 'Command tent', zh: '中军大帐' }, { en: 'The plan for tonight: wait for the east wind. The plan if there is no wind: say it was a test.', zh: '今晚的计划是等东风。要是没等到，就说这是一次演习。' }), 'tent'),
    odd(say('drum', -7.3, -0.7, 0.5, 2.1, { en: 'War drum', zh: '战鼓' }, { en: 'One beat: your turn. Two beats: hurry up. Three beats: somebody has gone to the toilet again.', zh: '敲一下，到你了。敲两下，快点。敲三下，又有人上厕所去了。' }), 'drum'),
    odd(say('peach', -5.6, 3.7, 0.55, 2.9, { en: 'Peach tree', zh: '桃树' }, { en: 'Three people became brothers under a tree like this. They still argued about who paid for the wine.', zh: '有三个人在这样的树下结拜。酒钱谁出，到现在还没吵完。' }), 'peach'),
    say('steps', 6.2, -3.85, 0.6, 2.2, { en: 'Pyramid', zh: '金字塔' }, { en: 'Inside there is a very old game. The rules changed every week, and the hero always knew the new one.', zh: '里面封着一个很古老的游戏。规则每周都在变，而主角总是刚好知道新的那条。' }),
    say('slab', 7.5, -0.6, 0.55, 2.4, { en: 'Stone tablets', zh: '石板' }, { en: 'Before paper, monsters were kept on stone. Shuffling took all day.', zh: '没有纸的时候，怪兽都刻在石板上。洗一次牌要一整天。' }),
    say('pendant', 6.1, 3.6, 0.55, 2.3, { en: 'Gold pendant', zh: '黄金吊坠' }, { en: 'It came in pieces. It took eight years to put together, and then somebody moved in.', zh: '它原本是一盒碎片，拼了八年才拼好，然后里面就住进了一个人。' }),
  ],
}
/** who waits where in partner land, one to a slice */
export const HOMES: { id: PetId; x: number; z: number; name: L }[] = [
  { id: 'fox', x: -4.9, z: 4.2, name: { en: 'Take the bushy-tailed fox', zh: '带走绒尾狐' } },
  { id: 'dino', x: 2.9, z: 5.6, name: { en: 'Take the small dinosaur', zh: '带走小恐龙' } },
  { id: 'volt', x: -6.3, z: -0.9, name: { en: 'Take the storm sprite', zh: '带走雷冠精灵' } },
  { id: 'lumi', x: 6.2, z: 0.4, name: { en: 'Take the star-tailed cub', zh: '带走星尾兽' } },
  { id: 'tiger', x: -5.2, z: -5.6, name: { en: 'Take the little swordtiger', zh: '带走小剑虎' } },
  { id: 'orbit', x: 4.7, z: -5.1, name: { en: 'Take the ringed star', zh: '带走环星' } },
]
/** where the two warriors' spirits stand, and where you stand to take one on */
export const SPIRITS: { form: 'flame' | 'light'; x: number; z: number; sx: number; sz: number; name: L }[] = [
  { form: 'flame', x: 3.1, z: 6.1, sx: 2.2, sz: 5.4, name: { en: 'Spirit of flame: change!', zh: '火之魂：变身！' } },
  { form: 'light', x: 3.6, z: 3.2, sx: 2.75, sz: 3.7, name: { en: 'Spirit of light: change!', zh: '光之魂：变身！' } },
]
export const TABLETS = [0, 1, 2, 3, 4, 5].map((i): [number, number] => { const a = ((42 + i * 3.1) * Math.PI) / 180; return [Math.sin(a) * 11.2, Math.cos(a) * 11.2] })
const pets: AreaRules = {
  id: 'pets',
  name: { en: 'Partner land', zh: '伙伴大陆' },
  half: [12, 12],
  disc: 11.7,
  spawn: [0, 7.6, Math.PI],
  blocks: [
    { x: 0, z: 0, r: 1.75 },
    // grass
    { x: -7, z: 6.6, r: 1.55 }, { x: -2.7, z: 4.9, r: 0.75 }, { x: -8.6, z: 4.2, r: 0.75 },
    // beach
    { x: 2.92, z: 10.19, r: 0.55 }, { x: 4.81, z: 9.44, r: 0.55 }, { x: 6.53, z: 8.35, r: 0.55 }, { x: 6.6, z: 5.0, r: 0.75 }, { x: 7.4, z: 5.6, r: 0.75 }, { x: 8.2, z: 6.2, r: 0.75 }, { x: 2.5, z: 7.6, r: 0.25 }, { x: 4.9, z: 4.1, r: 0.55 }, { x: 5.9, z: 3.75, r: 0.35 }, ...SPIRITS.map((p) => ({ x: p.x, z: p.z, r: 0.42 })), ...TABLETS.map(([x, z]) => ({ x, z, r: 0.28 })),
    // planet
    { x: -9.8, z: -2.5, r: 1.15 }, { x: -8.9, z: 3.4, r: 0.45 }, { x: -6.3, z: 2.3, r: 0.6 }, { x: -10.4, z: 1.1, r: 0.8 }, { x: -8.5, z: -4.85, r: 0.55 },
    // lawn
    { x: 9.6, z: -2.3, r: 1.35 }, { x: 8.2, z: 2.9, r: 0.85 }, { x: 10.7, z: 1, w: 0.5, d: 1.7 }, { x: 6.4, z: -2.9, r: 0.25 }, { x: 6.9, z: 3.6, r: 0.25 },
    // temple
    { x: -4.6, z: -9.6, w: 4, d: 1.8 }, { x: -8.2, z: -6.7, r: 0.4 }, { x: -7.3, z: -7.9, r: 0.65 }, { x: -1.7, z: -8.2, r: 0.4 }, { x: -3, z: -6.3, r: 0.75 }, { x: -6.8, z: -4.9, r: 0.12 },
    // observatory
    { x: 5.1, z: -9.2, r: 1.85 }, { x: 7.9, z: -6.4, r: 0.4 }, { x: 2, z: -7.2, r: 0.4 }, { x: 7, z: -4.7, r: 0.4 },
  ],
  spots: [
    { id: 'home', x: 0, z: 9.6, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'grow', x: 0, z: 2.35, r: 0.7, h: 1.9, name: { en: 'Evolution altar', zh: '进化台' }, act: { grow: [{ en: 'The altar is waiting for two. Bring a partner and come back.', zh: '进化台要两个人一起来。先去找个伙伴吧。' }] } },
    ...HOMES.map((h): Spot => ({ id: h.id, x: h.x, z: h.z, r: 0.75, h: 1.25, name: h.name, act: { pet: h.id } })),
    odd({ ...say('grass', -2.4, 7.4, 0.6, 1.3, { en: 'Tall grass', zh: '草丛' }, { en: 'Something is moving in there. Save first.', zh: '草在动。别急，先存个档。' }, { en: 'Every time you walk through here with one health point left, that is when it happens.', zh: '每次只剩一滴血的时候，偏偏就会在草里遇到东西。' }), see: { look: [-4, 0.5, 7.4], eye: [-1.6, 1.4, 8.1] } }, 'grass'),
    say('balls', -3.1, 5.85, 0.45, 1.5, { en: 'Three balls', zh: '三选一' }, { en: 'Grass, fire or water. The most serious decision of the whole summer holiday.', zh: '草、火、水，选一个。整个暑假最严肃的一次决定。' }, { en: 'These three are already living on the island. Fetch one there.', zh: '这三只已经搬去小岛了，想带走就去那边找它们。' }),
    ...SPIRITS.map((p): Spot => ({ id: p.form, x: p.sx, z: p.sz, r: 0.5, h: 2.1, name: p.name, act: { form: p.form }, at: { x: p.x, z: p.z, w: 0.45, d: 0.45, h: 1.9 } })),
    { ...say('tablets', 7, 7.15, 0.5, 1.7, { en: 'Six tablets', zh: '六块石板' },
      { en: 'First stone: seven children, one summer, and a whistle.', zh: '第一块：七个小孩，一个暑假，还有一声哨子。' },
      { en: 'Second stone: two of them could become one. It took a proper quarrel first.', zh: '第二块：两只可以合成一只，不过要先大吵一架。' },
      { en: 'Third stone: swipe a card. The rain never stopped in that town.', zh: '第三块：刷一张卡。那座城市老是在下雨。' },
      { en: 'Fourth stone: no partner this time. You have to change yourself. Go and see the two spirits.', zh: '第四块：这次没有伙伴，要自己变。去看看旁边那两座斗士之魂。' },
      { en: 'Fifth stone: settle it with your fists, then call each other brother.', zh: '第五块：先用拳头打一架，打完就叫大哥。' },
      { en: 'Sixth stone: anybody can be combined with anybody. The bigger the better.', zh: '第六块：谁都能和谁合体，越合越大。' }), at: { x: 8.45, z: 7.35, w: 1.1, d: 1.1, h: 1.5 }, see: { look: [8.4, 0.7, 7.3], eye: [5.7, 1.75, 5.9] } },
    odd(say('phone', 4.4, 8.4, 0.5, 2.5, { en: 'Telephone boxes by the sea', zh: '海边的电话亭' }, { en: 'You pick it up and a voice reads out the weather for a place that does not exist.', zh: '拿起来，里面在播一个不存在的地方的天气预报。' }, { en: 'Seven children once tried every single one.', zh: '以前有七个小孩，把每一台都打了一遍。' }), 'dial'),
    odd(say('egg', 4.2, 5.0, 0.45, 1.5, { en: 'Cradle', zh: '摇篮' }, { en: 'Rock it gently. If you do it right, it hatches and says your name.', zh: '轻轻摇。摇对了，它会孵出来，还会喊你的名字。' }), 'egg'),
    say('pod', -8.4, -2.0, 0.5, 2.8, { en: 'Landing pod', zh: '登陆舱' }, { en: 'Ship’s log: we came for energy ore. We stayed for the locals.', zh: '航行日志：我们是来找能源的，结果被这里的精灵留下来了。' }),
    enter(say('hat', 7.9, -1.3, 0.55, 2.7, { en: 'The hat house', zh: '帽子屋' }, { en: 'First lesson: how to befriend a creature without a wand. Most people bring snacks.', zh: '第一课：不用魔杖，怎么和宠物做朋友。大部分同学选择带零食。' }), 'hat'),
    odd(say('pot', 7.6, 1.75, 0.45, 1.6, { en: 'Cauldron', zh: '魔药锅' }, { en: 'It should be blue by now.', zh: '按照课本，它现在应该是蓝色的。' }), 'brew'),
    odd(say('sword', -2.1, -5.3, 0.45, 2.5, { en: 'Sword in the stone', zh: '石中剑' }, { en: 'It does not want the strongest. It wants the one who comes back every day to sign in.', zh: '它等的不是最强的人，是每天都来签到的人。' }), 'sword'),
    odd(say('dome', 3.7, -7.0, 0.5, 2.9, { en: 'Observatory', zh: '观星台' }, { en: 'Point it anywhere and there is a star with somebody’s partner waiting on it.', zh: '随便对准哪里，那颗星星上都有一只伙伴在等人。' }), 'sky'),
  ],
}
/** the arena in angles: 0 is towards you, 90 to the right, 180 the far side */
export const arenaAt = (deg: number, r: number): [number, number] => [Math.sin((deg * Math.PI) / 180) * r, Math.cos((deg * Math.PI) / 180) * r]
const ring = (deg: number, r: number, size: number) => { const [x, z] = arenaAt(deg, r); return { x, z, r: size } }
/** something at `deg`, used from closer in */
const by = (id: string, deg: number, r: number, h: number, name: L, act: Act, box: [number, number, number, number]): Spot => {
  const [x, z] = arenaAt(deg, r)
  const [bx, bz] = arenaAt(box[0], box[1])
  return { id, x, z, r: 0.5, h, name, act, at: { x: bx, z: bz, w: box[2], d: box[2], h: box[3] } }
}
/** standing about in the hall: walk up to one and be them */
export const STANDINS = (['goggles', 'jumper', 'sword', 'pioneer', 'scout', 'biker'] as const).map((hero, i) => ({ hero, x: [-12, -8.6, -6.9, 6.9, 8.6, 12][i], z: 35 }))
const arena: AreaRules = {
  id: 'arena',
  name: { en: 'The great arena', zh: '竞技大厅' },
  // the storm, and the hall that has been built on to it
  half: [16.4, 37], north: 12.7, south: 37, within: inArena,
  spawn: [0, 32.6, Math.PI],
  blocks: [
    ...hallBlocks, ...STANDINS.map(({ x, z }) => ({ x, z, r: 0.55 })),
    { x: 0, z: 0, r: 1.8 },
    ...[-150, -72, 72, 150].flatMap((a) => [...[5.5, 6.05, 6.6, 7.15, 7.7, 8.25, 8.8, 9.35, 9.9, 10.45, 11].map((r) => ring(a, r, 0.26)), ring(a, 4.9, 0.36), ring(a, 11.6, 0.36)]),
    // red earth
    ring(-128, 10.2, 1.1), ring(-117.5, 9.9, 0.85), ring(-138.5, 9.9, 0.85), ring(-84, 10, 1.7), ring(-105, 11, 1.25), ring(-97, 7.4, 0.42),
    // the dark place
    ring(180, 11, 1), ring(171, 10.9, 0.95), ring(189, 10.9, 0.95), ring(172, 6.9, 0.62), ring(196, 7.7, 0.55), ring(204, 10.2, 0.6),
    // the far front
    ring(88, 9.9, 1.75), ring(124, 9.7, 0.7), ring(106, 7.3, 0.5), ring(103, 11.6, 0.5), ring(109, 11.6, 0.5), ring(115, 11.6, 0.5), ring(121, 11.8, 0.5),
    // the road's doors, hammer, boxes
    ...[-65, 65].flatMap((a) => [ring(a, 5.65, 0.4), ring(a, 8.15, 0.4)]), ring(-33, 9.9, 0.6), ring(32, 10.2, 0.75), ring(27.5, 10.2, 0.4),
  ],
  spots: [
    { id: 'home', x: 0, z: 35.2, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    ...hallSpots, ...STANDINS.map(({ hero, x, z }) => ({ id: `as-${hero}`, x, z: z - 1, r: 0.8, h: 2, quiet: true, ...become(hero), at: { x, z, w: 0.45, d: 0.45, h: 1.7 } })),
    say('core', 0, 2.5, 0.6, 3.1, { en: 'The heart of the storm', zh: '风暴之心' }, { en: 'Heroes from every world end up here and squabble over who carries.', zh: '不同世界的英雄都被卷到这里，然后开始争谁当主力。' }, { en: 'Escort the cart along the road and watch what it does.', zh: '把路上那辆车护送到终点，看看它会怎样。' }),
    by('portal', -128, 8.3, 3.6, { en: 'The dark gate', zh: '黑暗大门' }, { say: [{ en: 'Forty people used to stand in front of this on a school night. Thirty-nine were ready.', zh: '以前有四十个人站在这门口等开打，三十九个都准备好了。' }, { en: 'The fortieth had gone to fetch a glass of water.', zh: '剩下那个说去倒杯水，马上回来。' }] }, [-128, 9.9, 1.6, 3.4]),
    by('hut', -84, 7.7, 2.7, { en: 'A hut with tusks', zh: '长獠牙的帐篷' }, { draw: [{ en: 'You need more farms.', zh: '人口满了，先去盖农场吧。' }, { en: 'Somebody has painted a red line on the floor: do not stand in the fire.', zh: '地上用红漆写着：别站在火里。' }, { en: 'A mount is parked outside. It costs more than the hut.', zh: '门口停着一头坐骑，比整间帐篷都贵。' }] }, [-84, 10, 1.3, 2.4]),
    by('worker', -97, 6.4, 1.6, { en: 'A worker', zh: '苦工' }, { draw: [{ en: 'Job done? No. It is never done.', zh: '干完了？没有，活儿是干不完的。' }, { en: 'Stop clicking me. I am a professional.', zh: '别一直点我，我是有尊严的打工人。' }, { en: 'I dig, you spend. That is how it has always been.', zh: '我挖矿，你花钱，一直都是这样。' }, { en: 'Something needs doing? Naturally.', zh: '又来活儿了是吧，我就知道。' }] }, [-97, 7.4, 0.4, 1.2]),
    by('pit', 180, 9.3, 4, { en: 'The red door', zh: '通往地底的门' }, { say: [{ en: 'It goes down sixteen floors. Everyone remembers the butcher on the second.', zh: '下面有十六层。不过大家印象最深的，都是第二层那个屠夫。' }, { en: 'Stay a moment, there is a fire over there.', zh: '先别急着下去，旁边有火，坐一会儿。' }] }, [180, 10.9, 1.4, 3.6]),
    by('fire', 178, 5.75, 1.4, { en: 'Camp fire', zh: '营火' }, { draw: [{ en: 'You sit down. Nobody attacks. This is the best part of the game.', zh: '坐下来，没有怪会过来。这其实是整个游戏里最舒服的地方。' }, { en: 'An old man offers to look at your things for free, if you stay and listen.', zh: '有个老人说可以免费帮你鉴定，条件是坐下来听他讲故事。' }] }, [172, 6.9, 0.5, 0.9]),
    by('stone', 160, 9.3, 1.2, { en: 'Road stone', zh: '传送石' }, { say: [{ en: 'It lights up the first time you step on it. After that you never walk anywhere again.', zh: '第一次踩上去会亮，从那以后就再也不用走路了。' }] }, [160, 9.3, 0.8, 0.3]),
    by('chest', 196, 6.5, 1.5, { en: 'Open the chest', zh: '开箱子' }, { loot: true }, [196, 7.7, 0.45, 0.8]),
    by('cow', 201, 8.95, 1.6, { en: 'A cow', zh: '一头奶牛' }, { moo: true }, [204, 10.2, 0.45, 1.1]),
    by('hive', 94, 7.95, 2.5, { en: 'Something growing', zh: '会长大的房子' }, { say: [{ en: 'The floor is spreading. It was a metre smaller this morning.', zh: '脚下这层东西还在往外长，早上还没到这里。' }, { en: 'Six of them came before you had finished your first building.', zh: '你第一个建筑还没盖好，六只小狗就已经到门口了。' }] }, [88, 9.9, 1.3, 1.9]),
    by('crystal', 124, 8.5, 2.6, { en: 'Power crystal', zh: '能量水晶' }, { say: [{ en: 'Nothing works outside the ring. You build two more, just in case.', zh: '圈外面什么都用不了，所以你又多造了两个，以防万一。' }] }, [124, 9.7, 0.5, 2]),
    by('marine', 106, 6.2, 2, { en: 'Blue armour', zh: '蓝盔甲的大兵' }, { draw: [{ en: 'Ready when you are, chief. You are never ready.', zh: '随时可以出发，就等你了。你怎么每次都没准备好。' }, { en: 'Took something to run faster. It hurt.', zh: '为了跑快点打了一针，挺疼的。' }, { en: 'Everybody in one group, right click over there. That is my whole life.', zh: '全部编成一队，往那边一点，我的一生就这样了。' }] }, [106, 7.3, 0.45, 1.5]),
    by('shield', -33, 8.1, 2.8, { en: 'Big shield', zh: '大盾' }, { say: [{ en: 'Get behind it. No, behind it.', zh: '站到盾后面。不是，是后面。' }, { en: 'The one with the hammer has charged off on their own again.', zh: '拿锤子的那位又自己一个人冲出去了。' }] }, [-33, 9.7, 0.9, 2.4]),
    by('boxes', 29, 9, 1.6, { en: 'Unopened boxes', zh: '没拆的箱子' }, { draw: [{ en: 'Three sprays and a voice line.', zh: '三个喷漆，一句语音。' }, { en: 'A skin! For the hero you never play.', zh: '出皮肤了！是你从来不玩的那个英雄。' }] }, [32, 10.2, 0.6, 1]),
  ],
}
const planet: AreaRules = {
  id: 'planet',
  name: { en: 'The little planet', zh: '小小拓荒星' },
  half: [15.8, 37],
  south: 15.8,
  disc: 15.4,
  // the soft ground: another small island, over a bridge
  islet: { x: FIELD.x, z: FIELD.z, r: FIELD.rim, bridge: { x: 0, z: -16.2, w: 2.4, d: 4.6 } },
  spawn: [0, 11.8, Math.PI],
  blocks: [
    { x: 0, z: 5.4, r: 1.75 }, { x: 0, z: 6.75, w: 0.95, d: 0.7 }, { x: 3.3, z: 5.6, r: 0.95 }, { x: 4.02, z: 5.6, r: 0.4 }, { x: -2.9, z: 6, r: 0.5 }, { x: 6.4, z: 3.4, w: 2, d: 0.9 }, { x: -4.6, z: 2.6, r: 0.75 }, { x: 9.2, z: -2.2, r: 1.4 }, { x: 7.4, z: -0.9, r: 0.25 }, { x: 5.6, z: -12.4, r: 1.7 },
    ...ORES.map(([x, z]) => ({ x, z, r: 0.5 })),
    { x: -4.5, z: -12.6, r: 2.1 }, { x: -9.8, z: -9.9, r: 1.8 }, { x: 10.6, z: -10, r: 1.6 }, { x: 13.6, z: -3.4, r: 1.3 }, { x: 13.2, z: 5.2, r: 0.95 }, { x: -14, z: 0.4, r: 1 },
    ...[[6.4, 11.4], [-3.8, -5.6], [7, -1], [-5, 12.6], [3.4, -10.4], [-10, -1.4]].map(([x, z]) => ({ x, z, r: 0.25 })),
    // over the bridge: the suit stands, the workbench, somebody's boots, old ribs
    { x: -2.7, z: 10.4, r: 0.4 }, { x: 3.7, z: -19.4, r: 0.4 }, { x: -5.4, z: -20.2, w: 1.7, d: 0.9 }, { x: 7.7, z: -31, r: 0.4 }, { x: 5.6, z: -34, r: 0.5 }, { x: -7.6, z: -31.6, r: 0.6 }, { x: 8.9, z: -24.6, r: 0.5 }, ...[-1.9, 1.9].flatMap((x) => [-35.3].map((z) => ({ x, z, r: 0.25 }))),
    // the corner of cubes: turf on three sides, house, tree, table and oven, black door
    { x: -9.6, z: 2.85, w: 6.4, d: 0.5 }, { x: -13.35, z: 5.4, w: 0.5, d: 5.4 }, { x: -9, z: 10.35, w: 6, d: 0.5 }, { x: -5.85, z: 3.9, w: 0.5, d: 3.2 }, { x: -5.85, z: 9.2, w: 0.5, d: 2.7 },
    { x: -9.6, z: 4.6, w: 2.6, d: 2.6 }, { x: -7, z: 8.7, w: 0.5, d: 0.5 }, { x: -12.35, z: 8.35, w: 0.5, d: 1.2 }, { x: -12.8, z: 5.5, w: 0.5, d: 2 }, { x: -10.8, z: 9.2, r: 0.3 },
  ],
  spots: [
    { id: 'home', x: 0, z: 13.2, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'kit', x: 3.3, z: 7.1, r: 0.5, h: 1.9, name: { en: 'Printer', zh: '打印台' }, act: { kit: [{ en: 'Everything is built. Now the camp is only for sitting around in, which was the plan.', zh: '该造的都造完了。接下来就是在营地里发呆，本来也是为了这个来的。' }] }, at: { x: 3.4, z: 5.6, w: 0.9, d: 0.8, h: 1.5 } },
    { id: 'reel', x: -2.9, z: 7, r: 0.4, h: 1.4, name: { en: 'Roll up the line', zh: '收回缆绳' }, act: { reel: true }, at: { x: -2.9, z: 6, w: 0.5, d: 0.5, h: 1 } },
    say('shelter', 1.2, 7.75, 0.4, 2.3, { en: 'Shelter', zh: '庇护所' }, { en: 'Walk away and the posts go in behind you. There are nine. Past the ninth you hold your breath.', zh: '往外走，缆绳桩会自己插在身后，一共九根。第九根以外，就要憋气了。' }, { en: 'We came down with four friends. Three of them are still looking for the hole they fell into.', zh: '当时四个人一起降落的，有三个到现在还在找自己掉进去的那个洞。' }),
    ...ORES.map(([x, z], i): Spot => { const l = Math.hypot(x, z - 5.4); return { id: `ore${i}`, x: x - (x / l) * 0.95, z: z - ((z - 5.4) / l) * 0.95, r: 0.4, h: 1.3, name: { en: 'Cut the ore', zh: '挖矿' }, act: { ore: i }, at: { x, z, w: 0.45, d: 0.45, h: 0.9 } } }),
    { id: 'suit', x: -1.7, z: 10.6, r: 0.45, h: 2, name: { en: 'Hose and backpack', zh: '吸土背包' }, act: { suit: true }, at: { x: -2.7, z: 10.4, w: 0.45, d: 0.4, h: 1.6 } },
    { id: 'suit2', x: 2.8, z: -18.9, r: 0.4, h: 2, name: { en: 'Spare hose and backpack', zh: '备用吸土背包' }, act: { suit: true }, at: { x: 3.7, z: -19.4, w: 0.45, d: 0.4, h: 1.6 } },
    { id: 'bench', x: -4.6, z: -19.1, r: 0.45, h: 1.7, name: { en: 'Workbench', zh: '合成台' }, act: { bench: true }, at: { x: -5.4, z: -20.2, w: 0.85, d: 0.45, h: 1.1 } },
    say('boots', 7, -32, 0.35, 1.6, { en: 'A pair of boots', zh: '一双朝天的靴子' }, { en: 'Found them. One of the three, anyway. “Do not pull. I have nearly got it.”', zh: '找到了，那三个人里的一个。「别拉我！我马上就挖到了！」' }),
    { id: 'rover', x: 5, z: 8.4, r: 1.1, h: 1.6, name: { en: 'Get in', zh: '上车' }, act: { ride: true } },
    { id: 'launch', x: 6.9, z: -0.1, r: 0.35, h: 1.2, name: { en: 'Launch!', zh: '发射！' }, act: { launch: true }, at: { x: 7.4, z: -0.9, w: 0.3, d: 0.3, h: 0.8 } },
    say('stones', 5.2, -10.3, 0.5, 3.6, { en: 'Something older', zh: '更古老的东西' }, { en: 'Nobody built this. Or somebody did, and then forgot why.', zh: '不知道是谁造的。也可能造的人自己都忘了为什么。' }, { en: 'It hums a little louder when you hold still.', zh: '你站着不动，它的嗡嗡声就会大一点。' }),
    { id: 'plot', x: -9.6, z: 6.75, r: 0.5, h: 1.2, name: { en: 'Lay some blocks', zh: '放几个方块' }, act: { build: [{ en: 'Your house. There is a bed inside you will never sleep in, and four chests you will never sort.', zh: '你的房子。里面有一张从来不睡的床，和四个从来不整理的箱子。' }] }, at: { x: -9.6, z: 4.6, w: 1.3, d: 1.3, h: 1.6 } },
    say('green', -10.4, 8.2, 0.4, 2, { en: 'A green neighbour', zh: '绿色的邻居' }, { en: 'Ssss…', zh: '嘶……' }, { en: 'Sorry. I get nervous when people come close. I have already ruined three houses.', zh: '对不起，有人靠近我就紧张。我已经弄坏三栋房子了。' }),
    odd(say('table', -11.5, 8, 0.35, 1.3, { en: 'Table and oven', zh: '工作台和炉子' }, { en: 'Three across the top, two down the middle. Your hands still know.', zh: '上面一排三个，中间竖着两个。手还记得怎么摆。' }), 'craft'),
    enter(say('blackdoor', -11.8, 5.6, 0.4, 2.8, { en: 'Black door', zh: '黑石门' }, { en: 'It is hot in there. Bring a spare door for the way back.', zh: '里面很热。记得多带一套石头，不然回不来。' }, { en: 'The purple is going round. It comes out somewhere, but not where you think.', zh: '紫色的光在转。它通向某个地方，但不是你以为的那个。' }), 'dark'),
    odd(say('tree', -7.6, 8, 0.4, 2.4, { en: 'Square tree', zh: '方块树' }, { en: 'Somebody took the bottom block out. The rest did not notice.', zh: '有人把最下面那块挖走过，上面的完全没发现。' }), 'resin'),
  ],
}
const city: AreaRules = {
  id: 'city',
  name: { en: 'City of heroes', zh: '英雄之城' },
  half: [13.6, 23.8],
  spawn: [0, 5.9, Math.PI],
  blocks: [
    ...LEAGUE_BLOCKS,
    { x: -9.6, z: -8, w: 6.6, d: 2.8 }, { x: -12.9, z: -5.6, r: 0.5 }, { x: -5.4, z: -7.2, r: 0.32 }, { x: -5.4, z: 0.3, r: 0.12 }, { x: -7.4, z: -2.8, r: 0.6 }, { x: -11, z: -2.6, r: 0.8 },
    { x: 0, z: -5.6, w: 9.2, d: 8.6 }, { x: 0, z: -0.75, w: 1, d: 1 },
    { x: 9, z: -8.6, w: 9.4, d: 2.2 }, { x: 9, z: -7.5, w: 3, d: 1.5 }, { x: 13.2, z: -5.6, r: 0.7 }, { x: 13.4, z: -0.2, r: 0.5 }, { x: 5.2, z: -6.6, r: 0.5 }, { x: 5.4, z: 0.1, r: 0.35 },
    { x: -6.4, z: 7.4, w: 1, d: 0.8 }, { x: 7.2, z: 7.4, w: 3, d: 0.3 }, { x: -10.8, z: 7.3, w: 1.9, d: 0.7 }, { x: -3.2, z: 5.6, r: 0.12 }, { x: 3.2, z: 5.6, r: 0.12 }, { x: 11.8, z: 5.4, r: 0.12 },
  ],
  spots: [
    ...spotsOf(LEAGUE),
    { id: 'home', x: 0, z: 7.8, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'belt', x: -7.4, z: -1.6, r: 0.5, h: 2.2, name: { en: 'Put the belt on', zh: '系上腰带' }, act: { form: 'beetle' }, at: { x: -7.4, z: -2.8, w: 0.5, d: 0.5, h: 1.9 } },
    { id: 'light', x: 0, z: 0.35, r: 0.5, h: 1.8, name: { en: 'Hold up the light', zh: '举起那束光' }, act: { raise: true }, at: { x: 0, z: -0.55, w: 0.4, d: 0.4, h: 1.4 } },
    say('bike', -10, -1.6, 0.5, 1.9, { en: 'Motorbike', zh: '摩托车' }, { en: 'It arrives before the hero does. Nobody has ever seen it refuelled.', zh: '每次都是车先到，人再从车上跳下来。从来没人见过它加油。' }, { en: 'On weekends its owner mends bicycles.', zh: '车主平时在隔壁修自行车。' }),
    enter(say('cafe', -9.6, -5.7, 0.6, 3.4, { en: 'Coffee shop', zh: '街角的咖啡店' }, { en: 'Four people live upstairs, all of them out of work, and not one has asked why the bills are paid.', zh: '楼上住着四个人，全都没有正经工作，也没人问过房租是谁付的。' }, { en: 'The coffee is terrible. They come back anyway.', zh: '咖啡很难喝，但打完架大家还是会回来。' }), 'cafe'),
    { ...say('marks', 9, -4.9, 0.5, 1.4, { en: 'The quarry', zh: '采石场' }, { en: 'Five marks on the ground. Stand on every one of them, quickly, and see what is behind you.', zh: '地上画了五个圈。快点把每个都站一遍，然后看看身后会怎样。' }, { en: 'Every week something explodes here. The rocks have stopped taking it personally.', zh: '每个星期这里都要爆炸一次，石头都习惯了。' }), at: { x: 9, z: -8, w: 1.3, d: 0.8, h: 3.4 } },
    odd(say('drinks', -6.4, 6.3, 0.45, 2.1, { en: 'Drinks machine', zh: '自动售货机' }, { en: 'One can of something warm. It is what heroes hand each other instead of saying thank you.', zh: '掉出来一罐热的。英雄之间不说谢谢，只会丢一罐饮料过去。' }), 'can'),
    { id: 'wall', x: 7.2, z: 6.4, r: 0.5, h: 2.7, name: { en: 'Posters', zh: '海报墙' }, act: { draw: [{ en: 'Missing: one mask, black, white and red. The finder should not put it on.', zh: '寻物启事：黑白红面具一个。捡到的人请千万不要戴。' }, { en: 'Auditions: wanted, five people with nothing in common.', zh: '招募：需要五个性格完全合不来的人。' }, { en: 'Night school for sidekicks. Lesson one: do not say “it is over”.', zh: '助手夜校招生。第一课：不要在烟雾散开之前说「解决了」。' }, { en: 'Saturday, eight in the morning. Everybody remembers the time.', zh: '周末早上八点。那个时间点，大家到现在都还记得。' }] } },
    odd(say('bench', -10.8, 6.4, 0.5, 1.5, { en: 'Bench', zh: '长椅' }, { en: 'Somebody sits here after every episode and looks at the sky. You may too.', zh: '每次打完，都会有人坐在这里看一会儿天。你也可以。' }), 'sit'),
  ],
}
const gold: AreaRules = {
  id: 'gold',
  name: { en: 'Yellow Town', zh: '黄澄澄小镇' },
  half: [GOLD + 0.2, GOLD + 0.2],
  disc: GOLD,
  spawn: [0, 15.6, Math.PI],
  // the long dog over the road
  over: (x, y, z) => Math.abs(z - 13.4) < 0.65 && Math.abs(Math.hypot(x / 3.1, (y - 0.35) / 2.75) - 1) * 2.9 < 0.6,
  blocks: GOLD_BLOCKS,
  spots: [
    { id: 'home', x: 0, z: 17.6, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    ...spotsOf(FOLK).map((s): Spot => (s.id === 'choir' ? { ...s, act: { sing: true } } : s)),
    enter(say('home5', VILLAS[0].x, -0.3, 0.55, 2.8, { en: 'The house with the brown garage', zh: '有棕色车库门的房子' }, { en: 'Five people live here, and none of them has had a birthday since 1989.', zh: '这家住着五口人，从 1989 年到现在谁也没长大过。' }), 'couch'),
    enter(say('home6', VILLAS[1].x, -0.3, 0.55, 2.8, { en: 'The house next door', zh: '隔壁那家' }, { en: 'Also five people and a sofa. They say it is a coincidence. There is a chicken in the hall.', zh: '也是一家人加一张沙发，他们说纯属巧合。玄关里站着一只公鸡。' }), 'den'),
  ],
}
export const AREAS: Record<AreaId, AreaRules> = withTables({ farm: farmland, stadium, ship, room, isle, quay, cards, pets, arena, planet, city, gold, peak, foot, dorm, dorm4, lesson, canteen, library, studio, ...HALLS, b117, dark, street, side, road, deep, toys, fairy: fairyRules, ...ROOMS })

/** the star map; without `go` the gate is still being built */
export const STARS: { id: string; go?: AreaId; /** through a door, not through the gate */ door?: true; /** never mentioned: you find it yourself */ secret?: true; /** where the games are; the rest is for living in */ play?: true; x: number; y: number; color: string; name: L; note: L }[] = [
  { id: 'ship', go: 'ship', x: 50, y: 52, color: '#5fe6ff', name: { en: 'The ship', zh: '飞船' }, note: { en: 'You are aboard', zh: '宇宙探险队' } },
  { id: 'room', go: 'room', door: true, x: 0, y: 0, color: '#ffc98a', name: { en: 'Changing room', zh: '更衣室' }, note: { en: 'Twenty-five people to be', zh: '二十五个人等你换' } },
  { id: 'isle', go: 'isle', x: 24, y: 34, color: '#8be08a', name: { en: 'The island nobody left', zh: '没人长大的小岛' }, note: { en: 'Castle, burrows and a big tree', zh: '城堡、地洞和大树' } },
  { id: 'quay', go: 'quay', x: 74, y: 30, color: '#ff9a4a', name: { en: "M2's quay", zh: 'M2 的码头' }, note: { en: 'Rehearse any festival', zh: '节日彩蛋随时彩排' } },
  { id: 'toys', go: 'toys', x: 80, y: 20, color: '#8fe08a', name: { en: 'The island of toys', zh: '小玩具岛' }, note: { en: 'Giggle Lab, on foot. Or take the plane', zh: 'Giggle Lab 的小岛，也能坐飞机去' } },
  { id: 'fairy', go: 'fairy', x: 62, y: 12, color: '#ff8ac8', name: { en: 'Castle Slack', zh: '摸仙堡' }, note: { en: 'Balala, and mind the overtime', zh: '巴啦啦，今天不加班' } },
  { id: 'pets', go: 'pets', x: 16, y: 70, color: '#ffd23d', name: { en: 'Partner land', zh: '伙伴大陆' }, note: { en: 'Six worlds, six partners', zh: '六块土地，六种伙伴' } },
  { id: 'cards', go: 'cards', play: true, x: 40, y: 82, color: '#c79bff', name: { en: 'The card table', zh: '牌桌世界' }, note: { en: 'Generals, a tavern, standing stones', zh: '武将、酒馆，还有能抽陨石的巨石阵' } },
  { id: 'planet', go: 'planet', x: 49, y: 20, color: '#ffa86a', name: { en: 'The little planet', zh: '小小拓荒星' }, note: { en: 'Air on a line, and a corner of cubes', zh: '氧气线和方块地' } },
  { id: 'heroes', go: 'city', play: true, x: 66, y: 78, color: '#ff5a6a', name: { en: 'City of heroes', zh: '英雄之城' }, note: { en: 'A belt, a light, five marks', zh: '腰带、光和五个圈' } },
  { id: 'gold', go: 'gold', x: 30, y: 56, color: '#ffd84a', name: { en: 'Yellow Town', zh: '黄澄澄小镇' }, note: { en: 'Everybody here is yellow', zh: '全镇都是黄的' } },
  { id: 'farm', go: 'farm', door: true, x: 0, y: 0, color: '#a8e05a', name: { en: 'The island farm', zh: '全岛农场' }, note: { en: 'Sixty kinds of seed. Mind the neighbours', zh: '六十种种子，小心邻居来偷菜' } },
  { id: 'peak', go: 'peak', door: true, secret: true, x: 0, y: 0, color: '#ffb86a', name: { en: 'The school in the clouds', zh: '高山上的神秘学府' }, note: { en: 'Lessons have started. So has the queue for lunch', zh: '已经开学了，食堂也开了' } },
  { id: 'foot', go: 'foot', door: true, secret: true, x: 0, y: 0, color: '#9ad0a8', name: { en: 'The foot of the mountain', zh: '神秘学府的山脚下' }, note: { en: '256 steps up. You can see it all from here', zh: '抬头能看见整座学校，还有 256 级台阶' } },
  { id: 'dorm', go: 'dorm', door: true, secret: true, x: 0, y: 0, color: '#ffb86a', name: { en: 'East dormitory', zh: '东区宿舍' }, note: { en: 'Fifth floor. 501, 502, 503 and 505 are open', zh: '五楼，501、502、503、505 开着门' } },
  { id: 'dorm4', go: 'dorm4', door: true, secret: true, x: 0, y: 0, color: '#7ab8d0', name: { en: 'East dormitory', zh: '东区宿舍' }, note: { en: 'Fourth floor. Mind the water', zh: '四楼，小心地滑' } },
  { id: 'lesson', go: 'lesson', door: true, secret: true, x: 0, y: 0, color: '#9ad0a8', name: { en: 'First teaching building', zh: '第一教学楼' }, note: { en: 'Room 101 is still going', zh: '101 还在拖堂' } },
  { id: 'canteen', go: 'canteen', door: true, secret: true, x: 0, y: 0, color: '#ffa05a', name: { en: 'The canteen', zh: '第一食堂' }, note: { en: 'Six windows. One is always shut', zh: '六个窗口，有一个永远不开' } },
  { id: 'studio', go: 'studio', door: true, secret: true, x: 0, y: 0, color: '#8ad8c0', name: { en: 'The student studio', zh: '学生工作室' }, note: { en: 'Launching tomorrow', zh: '明天上线' } },
  { id: 'gym', go: 'gym', door: true, secret: true, x: 0, y: 0, color: '#f0a02a', name: { en: 'The sports hall', zh: '体育馆' }, note: { en: 'Eight hundred metres first', zh: '先测八百米，再打球' } },
  { id: 'club', go: 'club', door: true, secret: true, x: 0, y: 0, color: '#e87ab0', name: { en: 'The students’ union', zh: '大学生活动中心' }, note: { en: 'A stage, a drum kit, four chords', zh: '一个舞台、一套鼓、四个和弦' } },
  { id: 'bench', go: 'bench', door: true, secret: true, x: 0, y: 0, color: '#7ad0b0', name: { en: 'The science building', zh: '实验楼' }, note: { en: 'That smoke is the right colour', zh: '冒的烟是正常颜色' } },
  { id: 'mall', go: 'mall', door: true, secret: true, x: 0, y: 0, color: '#e8a878', name: { en: 'The campus shops', zh: '校内商业街' }, note: { en: 'Tea, haircuts, nine parcels', zh: '奶茶、理发、九个快递' } },
  { id: 'desk', go: 'desk', door: true, secret: true, x: 0, y: 0, color: '#c8a878', name: { en: 'The office', zh: '行政楼' }, note: { en: 'Window 1 says window 3', zh: '一号让你找三号' } },
  { id: 'clinic', go: 'clinic', door: true, secret: true, x: 0, y: 0, color: '#8ad8d0', name: { en: 'The campus clinic', zh: '校医院' }, note: { en: 'Drink hot water', zh: '多喝热水' } },
  { id: 'library', go: 'library', door: true, secret: true, x: 0, y: 0, color: '#d8a84a', name: { en: 'The round library', zh: '圆顶图书馆' }, note: { en: 'Shh', zh: '嘘' } },
  { id: 'b117', go: 'b117', door: true, secret: true, x: 0, y: 0, color: '#ffc890', name: { en: 'The mystery dormitory', zh: '神秘宿舍' }, note: { en: 'B117. All six have left', zh: 'B117，六个人都已经离开了' } },
  { id: 'castle', go: 'castle', door: true, x: 0, y: 0, color: '#ffcf8a', name: { en: 'The great hall', zh: '城堡大礼堂' }, note: { en: 'Supper is on the table', zh: '晚饭已经摆好了' } },
  { id: 'hat', go: 'hat', door: true, x: 0, y: 0, color: '#e8a8b8', name: { en: 'The hat house', zh: '帽子屋' }, note: { en: 'Every hat has been told something', zh: '每顶帽子都有话要说' } },
  { id: 'tent', go: 'tent', door: true, x: 0, y: 0, color: '#ff9a5a', name: { en: 'The command tent', zh: '中军大帐' }, note: { en: 'Waiting for the wind', zh: '正在等东风' } },
  { id: 'cafe', go: 'cafe', door: true, x: 0, y: 0, color: '#8ad0a8', name: { en: 'The coffee shop', zh: '街角的咖啡店' }, note: { en: 'The sofa is free', zh: '沙发是空的' } },
  { id: 'deep', go: 'deep', x: 40, y: 84, color: '#4ae0e8', name: { en: 'The bottom of the sea', zh: '两条街合租的海底' }, note: { en: 'Five scales, one gate, twelve jellyfish', zh: '集龙鳞跃龙门，顺便抓水母' } },
  { id: 'road', go: 'road', play: true, x: 84, y: 46, color: '#ff6a5a', name: { en: 'The open road', zh: '对上眼就开赛的公路' }, note: { en: 'Drive about. Mind who you look at', zh: '兜风、飙车、接奇怪的电话' } },
  { id: 'side', go: 'side', play: true, x: 33, y: 16, color: '#6ad05a', name: { en: 'Sideways', zh: '只能横着走的世界' }, note: { en: 'Run, jump, hit things', zh: '横着跑、跳、打一架' } },
  { id: 'street', go: 'street', play: true, x: 60, y: 38, color: '#ffb05a', name: { en: 'The corner shop', zh: '放学后的小卖部' }, note: { en: 'Tops, marbles, yo-yos, one dish', zh: '陀螺、爆丸、悠悠球，撞一把' } },
  { id: 'dark', go: 'dark', door: true, secret: true, x: 0, y: 0, color: '#c04aff', name: { en: 'The other side', zh: '反面世界' }, note: { en: 'Everybody who lost in the last episode', zh: '最后一集输掉的人都住在这' } },
  { id: 'lab', go: 'lab', door: true, x: 0, y: 0, color: '#8af05a', name: { en: 'Grandpa’s garage', zh: '外公的车库' }, note: { en: 'Twenty minutes, in and out', zh: '二十分钟就出来' } },
  { id: 'couch', go: 'couch', door: true, x: 0, y: 0, color: '#ffd84a', name: { en: 'The sofa for five', zh: '有五个人的沙发' }, note: { en: 'Nobody here has aged since 1989', zh: '1989 年起没人长大过' } },
  { id: 'den', go: 'den', door: true, x: 0, y: 0, color: '#9ac8f0', name: { en: 'The living room that cuts away', zh: '随时会切画面的客厅' }, note: { en: 'Mind the chicken', zh: '小心那只鸡' } },
  { id: 'stadium', go: 'stadium', play: true, x: 44, y: 68, color: '#6ab8ff', name: { en: 'The stadium', zh: '全民体育场' }, note: { en: 'Four ball games and three boards', zh: '羽毛球、乒乓球、篮球、足球，还有三张棋桌' } },
  { id: 'arena', go: 'arena', play: true, x: 87, y: 62, color: '#ffb04a', name: { en: 'The great arena', zh: '竞技大厅' }, note: { en: 'Four gun gates, silly weapons, and the storm behind', zh: '四扇枪战门、玩梗武器，后面还有风暴三界' } },
]
