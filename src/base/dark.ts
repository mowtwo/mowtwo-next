import { type Folk, l, spotsOf } from './cast.ts'
import type { AreaRules, Block, Spot } from './game.ts'

/** The other side: an island over nothing, in four pieces, and everybody who ever lost in the last episode. */
export const EDGE = 19.4
export const PILLARS: [number, number, number][] = [[-4.4, 4.1, 5.2], [4.6, 3.7, 6.6], [-4.8, -4.4, 7.4], [4.5, -4.7, 4.6]]
export const LAVA = { x: -14, z: -3.6, r: 2.5 }
export const SHROOMS: [number, number, number][] = [[10.4, -4.6, 1.3], [14.6, 2.4, 1.7], [16.8, -1.2, 1.1], [12.6, -6.8, 1.6], [9.4, 3.2, 0.9]]
export const TREES: [number, number, number][] = [[-5.6, -12.4, 1.1], [-2.6, -16.4, 1.3], [5.9, -13.4, 1.2], [2.2, -17, 1], [8.3, -11, 0.9]]
/** who goes when the big purple one snaps, and from when to when */
export const DUSTED = ['joker', 'negative', 'noseless', 'fifty3', 'guide', 'trader', 'tall', 'genius']
export const DUST = [0.6, 4.6] as const
export const VILLAINS: Folk[] = [
  { id: 'eclipse', x: -5.6, z: 9.6, yaw: 0.35, r: 0.95, h: 4.3, name: l('黑掉的光之巨人', 'The giant of light, gone dark'), sound: 'beam', lines: [l('（胸口的灯是红的，一直是红的）', '(the lamp on the chest is red. It has always been red)'), l('你见过光吗？我见过。太亮了，睡不着', 'You have seen the light? So have I. I could not sleep'), l('三分钟？那是给好人算的', 'Three minutes? That is for the good ones')] },
  { id: 'negative', x: -2.5, z: 7.6, yaw: 0.15, r: 0.45, h: 2.4, name: l('底片色的路过骑士', 'The passing rider, in negative'), sound: 'standby', lines: [l('我只是个路过的……反派，给我记好了', 'Just a… villain, passing through. Remember it'), l('这里是所有主角的背面', 'This is the back of every hero there is'), l('你的世界，我已经洗成底片了', 'I have developed your world. As a negative')] },
  { id: 'joker', x: 2.6, z: 7.6, yaw: -0.15, r: 0.4, h: 2.4, name: l('绿头发的小丑', 'The clown with green hair'), sound: 'giggle', lines: [l('哈哈哈哈——你怎么不笑？', 'Hahahaha! Why so quiet?'), l('要不要看我把这支铅笔变没？', 'Want to see me make a pencil disappear?'), l('那只蝙蝠没来，我好无聊', 'The bat did not come. I am SO bored')] },
  { id: 'breath', x: 5.8, z: 9.4, yaw: -0.35, r: 0.5, h: 2.6, name: l('呼吸声很重的黑头盔', 'The black helmet that breathes'), sound: 'hum', lines: [l('呼——哧——呼——哧——', 'Hhhhooo… pshhhh…'), l('我是你的……算了，你自己看族谱', 'I am your… never mind. Look at the family tree'), l('你缺乏信仰，令我不安。也缺乏睡眠', 'I find your lack of sleep disturbing')] },
  { id: 'snap', x: 9.6, z: 7.6, yaw: -0.75, r: 0.75, h: 3.2, name: l('打响指的紫色大个子', 'The big purple one who snaps'), sound: 'clang', lines: [l('（啪）', '(snap)'), l('完美的平衡。……怎么又都回来了', 'Perfectly balanced. …Why are they all back'), l('我是不可避免的。快递也是', 'I am inevitable. So are parcels')] },
  { id: 'noseless', x: -9.4, z: 7.6, yaw: 0.75, r: 0.4, h: 2.4, name: l('不能说名字的那个人', 'He who must not be named'), sound: 'rift', lines: [l('你可以叫我「那个谁」', 'You may call me You-Know-Who'), l('我把自己分成七份备份，结果有一份是条蛇', 'Seven backups of myself. One of them is a snake'), l('别提鼻子', 'Do NOT mention the nose')] },
  { id: 'fifty3', x: 7.9, z: 12.4, yaw: -0.5, r: 0.45, h: 1.9, name: l('战斗力五十三万的宇宙帝王', 'The emperor with a power of 530,000'), sound: 'whirr', lines: [l('我的战斗力是五十三万', 'My power is five hundred and thirty thousand'), l('而且我还能变三次身哦', 'And I can transform three more times'), l('星球我拆了，地皮留着，好卖', 'The planet goes, the land stays. Better for the price')] },
  { id: 'trio', x: -7.6, z: 12.6, yaw: 0.5, r: 0.85, h: 2.5, name: l('又被打飞的两人一猫', 'Two people and a cat, blasting off'), sound: 'boing', lines: [l('既然你诚心诚意地发问了……', 'Since you ask so sincerely…'), l('我们就大发慈悲地告诉你！', '…we shall be merciful and tell you!'), l('好讨厌的感觉啊——（叮）', 'We are blasting off agaaaain! (ting)'), l('就是这样，喵', 'That is right, miaow')] },
  { id: 'tall', x: 2.9, z: 2.6, yaw: 0.5, r: 0.35, h: 3.4, name: l('不能对视的高个子', 'The tall one you must not look at'), sound: 'rift', lines: [l('（你看了他一眼）', '(you looked)'), l('（他抱着一块你家的草地）', '(it is carrying a piece of your lawn)'), l('（下雨的时候他会哭）', '(it cries when it rains)')] },
  // the hot part
  { id: 'trader', x: -10.7, z: -0.5, yaw: 0.8, r: 0.45, h: 2.3, name: l('认金子的猪头商人', 'The pig who takes gold'), sound: 'coin', lines: [l('（闻了闻你的金子，丢给你一把沙砾）', '(sniffs your gold; throws you some gravel)'), l('（又一块金子。又是沙砾）', '(another ingot. More gravel)'), l('没穿金的？那就是来打架的', 'No gold on you? Then you came to fight')] },
  { id: 'ghast', x: -13.8, z: -4.2, yaw: 0.8, r: 0, h: 5.2, name: l('一直在哭的大白方块', 'The big white cube that cries'), sound: 'giggle', from: [-10.8, -3], lines: [l('（咿——呀——）', '(eeeeh… aaah…)'), l('（吐了一颗火球，你可以打回去）', '(spits a fireball. You may return it)')] },
  // the dim part
  { id: 'genius', x: 10.6, z: -0.6, yaw: -0.5, r: 0.4, h: 2.7, name: l('头发竖起来的饥饿科学家', 'The hungry scientist with the hair'), sound: 'standby', lines: [l('你看起来不太好，去找点吃的', 'Say, you do not look so good. Find some food'), l('天黑之前要有火。天黑之后……她就来了', 'Have a fire before dark. After dark… she comes'), l('我把胡子做成了防寒服', 'I have made my beard into a coat')] },
  { id: 'nest', x: 15, z: -4.6, yaw: -0.8, r: 0.95, h: 1.8, name: l('会动的蜘蛛窝', 'The nest that moves'), sound: 'shake', lines: [l('（里面在动）', '(something moves)'), l('（不止一只）', '(more than one)'), l('（它们也饿了）', '(they are hungry too)')] },
  // the red part
  { id: 'iris', x: -0.4, z: -14.2, yaw: 0, r: 0, h: 5, name: l('盯着你看的大眼珠', 'The great eye that is watching'), sound: 'shout', from: [-0.4, -10.9], lines: [l('你感到一个邪恶的存在正在看着你……', 'You feel an evil presence watching you…'), l('（它眨了一下）', '(it blinks)'), l('血月升起来了，今晚别钓鱼', 'The blood moon is rising. No fishing tonight')] },
  { id: 'guide', x: 3.7, z: -10.6, yaw: -0.35, r: 0.4, h: 2.3, name: l('不会关门的向导', 'The guide who leaves the door open'), sound: 'pop', lines: [l('血月的时候一定要关好门！（门开着）', 'Keep the door shut in a blood moon! (it is open)'), l('我死了会有新的我搬进来', 'If I die, a new me moves in'), l('挖到最底下的时候别把我的娃娃丢进岩浆', 'Do not drop my doll in the lava')] },
  { id: 'zombie', x: -4, z: -10.4, yaw: 0.35, r: 0.4, h: 2.2, name: l('来敲门的僵尸', 'The zombie at the door'), sound: 'bark', lines: [l('呃啊……（在敲门）', 'Uuuuh… (knocks)'), l('呃啊……（门是开的，还在敲）', 'Uuuuh… (the door is open; still knocking)')] },
]
const blocks: Block[] = [
  { x: 0, z: 0, r: 1.5 }, ...PILLARS.map(([x, z]) => ({ x, z, r: 0.75 })), LAVA, ...SHROOMS.map(([x, z, s]) => ({ x, z, r: s * 0.3 })), ...TREES.map(([x, z]) => ({ x, z, r: 0.3 })),
  ...VILLAINS.filter((f) => f.r).map((f) => ({ x: f.x, z: f.z, r: f.r })),
  { x: 12.6, z: 0.4, r: 0.45 }, { x: 4.9, z: -11, w: 1.1, d: 0.4 }, { x: -17, z: 1, w: 1.4, d: 4 }, { x: -11.4, z: -8.6, w: 3.4, d: 1.2 }, { x: 8.4, z: 3.9, w: 0.1, d: 0.1 },
]
const say = (id: string, x: number, z: number, r: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r, h, name, act: { say: lines } })
export const dark: AreaRules = {
  id: 'dark', name: l('反面世界', 'The other side'), half: [EDGE, EDGE], disc: EDGE, spawn: [0, 15, Math.PI], blocks,
  // pillars, and the thing that flies round them
  over: (x, y, z) => PILLARS.some(([a, c, h]) => y < h + 1.6 && Math.hypot(x - a, z - c) < 0.85) || (Math.hypot(x, z) < 1.7 && y < 4),
  spots: [
    { id: 'home', x: 0, z: 2.2, r: 0.75, h: 2.6, name: l('跳进星星里回飞船', 'Jump into the stars, back to the ship'), act: { go: 'ship' }, at: { x: 0, z: 0, w: 1.3, d: 1.3, h: 1.2 } },
    ...spotsOf(VILLAINS),
    { ...say('egg', -1.9, -1.9, 0.5, 4.6, l('喷泉顶上的龙蛋', 'The egg on top of the fountain'), l('你伸手去拿，它「啪」地一下跑到了别的地方。', 'You reach for it. It goes “pop” and is somewhere else.'), l('然后又回来了。它只是不想被你拿。', 'Then it comes back. It just does not want to be yours.')), at: { x: 0, z: 0, w: 0.3, d: 0.3, h: 4.4 } },
    { ...say('fire', 11.6, 1.6, 0.4, 1.4, l('快灭的营火', 'A fire that is nearly out'), l('你往里面丢了一根树枝。旁边的影子往后退了一步。', 'You throw in a twig. The shadow next to you takes one step back.'), l('只退了一步。', 'Only one.')), at: { x: 12.6, z: 0.4, w: 0.45, d: 0.45, h: 0.9 } },
    { ...say('chest', -11.4, -7.2, 0.5, 1.7, l('下界要塞的箱子', 'The chest in the fortress'), l('一个马鞍。又是一个马鞍。', 'A saddle. Another saddle.'), l('这里根本没有马。', 'There is not a horse in the whole place.')), at: { x: -11.4, z: -8.2, w: 0.5, d: 0.4, h: 1 } },
    { ...say('mirror', 0, 11.4, 0.55, 2.2, l('地上的裂缝', 'The crack in the ground'), l('裂缝那边是你来的地方。那边的你正往这边看。', 'Through it is the place you came from. The you over there is looking this way.'), l('他比你先挥了手。', 'They waved first.')), quiet: true },
  ],
}
