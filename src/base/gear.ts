import type { L } from '../i18n/types.ts'

/** What the people behind the words bring along: something to ride, or something to do. */
export const VEHICLES = ['forme', 'sedan', 'ev', 'bike', 'tank', 'share', 'suv', 'scoot', 'navy', 'volt', 'yu', 'zero', 'roll'] as const
export type Vehicle = (typeof VEHICLES)[number]
export const GEAR_IDS = [...VEHICLES, 'gate', 'jets', 'hook', 'army', 'sack', 'bed', 'deck', 'racket', 'can', 'rifle', 'wingkit', 'goban', 'cash', 'console', 'casing', 'keys', 'agent', 'print', 'axe', 'sins', 'emblem'] as const
export type GearId = (typeof GEAR_IDS)[number]
export const isVehicle = (x: unknown): x is Vehicle => (VEHICLES as readonly unknown[]).includes(x)
/** how high you sit, and times walking speed */
export const RIDE: Record<Vehicle, { seat: number; quick: number; size: number }> = {
  forme: { seat: 0.2, quick: 2.5, size: 0.7 }, sedan: { seat: 0.16, quick: 2.3, size: 0.7 }, ev: { seat: 0.16, quick: 2.4, size: 0.7 }, bike: { seat: 0.36, quick: 2.6, size: 0.95 }, tank: { seat: 0.34, quick: 1.5, size: 1 }, share: { seat: 0.34, quick: 2, size: 0.95 },
  suv: { seat: 0.24, quick: 2.7, size: 0.74 }, scoot: { seat: 0.3, quick: 2.2, size: 0.95 }, navy: { seat: 0.18, quick: 2.6, size: 0.72 }, volt: { seat: 0.18, quick: 2.8, size: 0.72 },
  yu: { seat: 0.22, quick: 2.8, size: 0.74 }, zero: { seat: 0.24, quick: 2.3, size: 0.74 }, roll: { seat: 0.3, quick: 3, size: 0.86 },
}
const CAR = 'M3 15v-3l3-1 2-4h8l3 4 2 1v3M3 15h18M7 18a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3M17 18a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3'
export const GEAR: Record<GearId, { name: L; say: L; d: string; color: string }> = {
  forme: { name: { en: 'The lotus car', zh: '莲花牌 SUV「给我」' }, say: { en: 'For whom? For me.', zh: '这车叫什么？叫「给我」。给谁？给我。' }, d: CAR, color: '#ffd83a' },
  sedan: { name: { en: 'The lucky star saloon', zh: '吉星高照牌轿车' }, say: { en: 'Barbell in the boot. The back end hangs low.', zh: '后备箱放着杠铃，车屁股有点沉。' }, d: CAR, color: '#8ab8e8' },
  ev: { name: { en: 'Duck brother electric', zh: '比鸭弟电车' }, say: { en: 'Fully charged. It quacks when it reverses.', zh: '电已充满。倒车的时候会嘎嘎叫。' }, d: CAR, color: '#5ae0c8' },
  bike: { name: { en: 'The patrol bike', zh: '警务铁骑' }, say: { en: 'Helmet on? Then off we go.', zh: '头盔戴好了吗？戴好就出发。' }, d: 'M6 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 15l4-5h5l3 5M10 10 8 7H6M15 10l-1-4h3', color: '#6af08a' },
  tank: { name: { en: 'A tank, desk size', zh: '桌子那么大的坦克' }, say: { en: 'It has right of way. Ask anybody.', zh: '它有优先通行权，不信你问别人。' }, d: 'M4 17h16l1-3H3ZM7 14v-3h8v3M15 12h6M6 20h12', color: '#a8c06a' },
  share: { name: { en: 'A bicycle for hire', zh: '共享单车' }, say: { en: 'Scan, click, off you go. The one that still has a saddle', zh: '扫码成功，骑走吧！这辆居然还有坐垫' }, d: 'M6 18a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M18 18a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M6 14.500 9 8h7l2 6.500M9 8l3.500 6.500L16 8M8 6.500h3M16 8l-.500-3H18', color: '#5ad0ff' },
  suv: { name: { en: 'The geek seven', zh: '极客 7 号大电车' }, say: { en: 'The strip on its nose can write. It says: MAKE WAY', zh: '车头那条灯带会写字，现在写的是：让一让' }, d: CAR, color: '#a8c8e8' },
  scoot: { name: { en: 'The scooter everybody’s mum has', zh: '哎妈电动小绵羊' }, say: { en: 'Battery: 1%. It has been 1% for three days', zh: '电量还剩 1%。它已经靠这 1% 骑了三天' }, d: 'M6.500 19a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M17.500 19a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M9 16.500h6L16.500 6H19M5 13h6v-2H5ZM15.800 11 17.500 14', color: '#ffa0c0' },
  navy: { name: { en: 'The deep blue fastback', zh: '深海蓝溜背轿车' }, say: { en: 'SL something. Two gears: quick, and strange', zh: 'SL 什么来着……反正有两挡：加速，和怪怪的怠速' }, d: CAR, color: '#5a8aff' },
  racket: { name: { en: 'A racket, and a court with it', zh: '随身羽毛球拍' }, say: { en: 'Court!', zh: '开场！' }, d: 'M15 3a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11M11 12.500 4 20M12 5l6.500 6.500M10 8l5 5.500M15 3l5 5M18 4l-7.500 7.500M20 7l-6 6.500', color: '#6af0c0' },
  volt: { name: { en: 'Number three, no door handles', zh: '特四拉 3 号' }, say: { en: 'Zero to a hundred before you have found the handle', zh: '零百加速很快，找门把手很慢' }, d: CAR, color: '#ff5a5a' },
  wingkit: { name: { en: 'The cold air kit', zh: '喷气套件（装上 / 起跳翻转）' }, say: { en: 'No wings. Eight nozzles', zh: '没有翅膀，只有喷口' }, d: 'M4 10v-1.500l3-3.500h8l3 3.500 2 1V11H4M7 14v5M10 14v3M14 14v3M17 14v5', color: '#ffd24a' },
  goban: { name: { en: 'A Go board, always on him', zh: '随身围棋（会喊招）' }, say: { en: 'One stone, one stroke', zh: '落子，出招' }, d: 'M4 4h16v16H4ZM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16M9.300 11.500a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400M14.700 16.900a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400', color: '#e0b46c' },
  yu: { name: { en: 'The big rice seven', zh: '大米 鱼 7' }, say: { en: 'Long nose, short tail, and a queue for it. Z: the old one', zh: '车头很长，排队更长。按 Z 换回旧车' }, d: CAR, color: '#3ad08a' },
  zero: { name: { en: 'The zero one, from back then', zh: '零克 01（怀旧）' }, say: { en: 'The first one. It still starts first time', zh: '第一台车，一打就着，全是回忆' }, d: CAR, color: '#6a9ae8' },
  roll: { name: { en: 'The hamster wrecking ball', zh: '变身：仓鼠破坏球' }, say: { en: 'Ten seconds of it. Space bounces, Q is the pile driver', zh: '能滚 10 秒，空格能跳，Q 是重力坠击' }, d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M8 4a14 14 0 0 0 0 16M16 4a14 14 0 0 1 0 16M10.500 9h.1M13.500 9h.1', color: '#f0a02a' },
  print: { name: { en: 'Print a tree (five to a place, a minute each)', zh: '3D 打印一棵树（同场景最多 5 棵，活 60 秒）' }, say: { en: 'Good for the planet. For a minute', zh: '为地球出一份力，保质期 60 秒' }, d: 'M4 3v18M20 3v18M3 21h18M4 5h16M12 5v3l-1.500 2h3L12 8M12 21v-4M8 17h8M9 14.500h6', color: '#8af0a0' },
  axe: { name: { en: 'Straight to a tree of your own, and down with it', zh: '传送到自己种的树旁，砍掉' }, say: { en: 'I planted it. I may', zh: '我种的，我砍，有问题吗' }, d: 'M6 21 15 7M12.500 5.500c2-3 5-3.500 7.500-2-.500 3.500-1.500 6-4.500 7.500Z', color: '#ff4a5a' },
  sins: { name: { en: 'Seven sins (77 seconds each, then 7 of rest)', zh: '七宗罪（每个 77 秒，歇 7 秒）' }, say: { en: 'Pick a bad habit', zh: '挑一个毛病' }, d: 'M12 3l2.200 5 5.300-1.500-2.500 5 3.500 4-5.300.500L14 21l-2-4-2 4-1.200-5L3.500 15.500l3.500-4-2.500-5L9.800 8Z', color: '#ff4a5a' },
  emblem: { name: { en: 'The Hotpot Crest (a war of turns)', zh: '火锅纹章（战棋，随时开打）' }, say: { en: 'The pot is on', zh: '开锅！' }, d: 'M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6ZM2 11h20M9 8c-1-1.500 1-2.500 0-4M14 8c-1-1.500 1-2.500 0-4', color: '#ff7a3a' },
  agent: { name: { en: 'Make the helper clever', zh: '助手变 AI（开聊）' }, say: { en: 'Thinking…', zh: '思考中……' }, d: 'M4 5h16v11H11l-5 4v-4H4ZM8.500 10.500h.1M12 10.500h.1M15.500 10.500h.1', color: '#ffb45a' },
  keys: { name: { en: 'A mechanical keyboard', zh: '机械键盘（练打字）' }, say: { en: 'Click', zh: '咔嗒' }, d: 'M2 7h20v11H2ZM5 10h.1M8 10h.1M11 10h.1M14 10h.1M17 10h2M5 12.500h.1M8 12.500h.1M11 12.500h.1M14 12.500h.1M17 12.500h2M7 15.300h10', color: '#a58aff' },
  console: { name: { en: 'A game, anywhere', zh: '随身游戏机' }, say: { en: 'One more go', zh: '再来一把就睡' }, d: 'M7 8h10a4 4 0 0 1 4 4.500c0 4-2.500 5.500-4.500 3L15 14H9l-1.500 1.500C5.500 18 3 16.500 3 12.500A4 4 0 0 1 7 8ZM8 10v3M6.500 11.500h3M15.500 11h.1M17.500 12.500h.1', color: '#ff9ac8' },
  casing: { name: { en: 'Another console', zh: '换一台游戏机' }, say: { en: 'Same game, another box', zh: '换壳不换命' }, d: 'M4 5h16v10H4ZM9 19h6M12 15v4M8 8.500 6.500 10 8 11.500M16 8.500 17.500 10 16 11.500M10.500 12l3-4', color: '#8ad8ff' },
  cash: { name: { en: 'Make it rain', zh: '美元雨' }, say: { en: 'It is raining money', zh: '下钱啦！快捡' }, d: 'M3 7h18v10H3ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 10v4M18 10v4M8 3v2M16 3v2M12 2v3', color: '#8ae08a' },
  can: { name: { en: 'Two cans: gold crown, blue silver', zh: '能量罐（金罐 / 蓝罐）' }, say: { en: 'Glug', zh: '吨吨吨' }, d: 'M8 5h8l1 2v11l-1 2H8l-1-2V7ZM7 8h10M12.500 10l-2 3.500h3l-2 3.500', color: '#ffd24a' },
  rifle: { name: { en: 'Iron sights', zh: '机瞄老步枪' }, say: { en: 'Fire, swap it, or take it to the paint yard: the three buttons beside it', zh: '枪在手：旁边三个键是开火、换枪、进枪战世界' }, d: 'M3 12h13l1-2h4M8 12v4M12 12l1 5h2l-1-5M5 12v2H3M19 10V8M10 10h4', color: '#c8d08a' },
  deck: { name: { en: 'A pack of cards', zh: '随身牌局' }, say: { en: 'Sit down, landlord', zh: '地主，坐' }, d: 'M9 5h9v14H9ZM9 7 5 8.500 8.500 19M13.500 9l2 3-2 3-2-3Z', color: '#ffb0a0' },
  gate: { name: { en: 'The pass to everywhere', zh: '万能传送器' }, say: { en: 'Any place there is, including the ones with no address', zh: '哪儿都能去，包括没有地址的地方' }, d: 'M12 3a5 9 0 1 0 0 18 5 9 0 0 0 0-18M12 8v8M9.500 12h5', color: '#5fe6ff' },
  jets: { name: { en: 'Rocket suit', zh: '火箭喷气甲' }, say: { en: 'Justice will— and down again', zh: '正义从天……哎，掉下来了' }, d: 'M9 3h6v9H9ZM7 6v5M17 6v5M10 12l-1 4M14 12l1 4M10 18l-.500 3M14 18l.500 3', color: '#ffb84a' },
  hook: { name: { en: 'Grappling claw', zh: '猫爪钩索' }, say: { en: 'Got it!', zh: '抓住了，喵！' }, d: 'M4 20 14 10M14 10l-1-5M14 10l5 1M14 10l5-5', color: '#ff9a5a' },
  army: { name: { en: 'Call my brother', zh: '叫我哥来' }, say: { en: 'Who touched my little brother? Everybody: FIRE!', zh: '谁动我弟？兄弟们，给我轰！' }, d: 'M5 20h9M7 20l7-11M10 20l7-9.500M13 7l5 4M19 3v3M22 5l-2 2M22.500 9H20', color: '#ff8a4a' },
  sack: { name: { en: 'The bag with no bottom (always on)', zh: '无底背包（被动）' }, say: { en: 'There is always room for one more', zh: '再塞一个也塞得下' }, d: 'M7 10a5 5 0 0 1 10 0v10H7ZM9.500 5V4a2.500 2.500 0 0 1 5 0v1M9 15c1.500-2 4.500 2 6 0s-4.500-2-6 0', color: '#c8a8ff' },
  bed: { name: { en: 'A bed, right here: nothing touches a sleeper; any move wakes you, and then it is 12 s to the next nap', zh: '原地睡觉（睡着时无敌；一动、一出招就醒，醒后 12 秒才能再睡）' }, say: { en: 'Zzz… (Nobody sees you, nothing hurts)', zh: 'Zzz……（无敌，谁都当你不存在）' }, d: 'M3 18V8M3 15h18v3M21 15v-2a3 3 0 0 0-3-3h-8v5M6.500 13a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3', color: '#a8c8ff' },
}

/** always on, so there is no key for it */
export const PASSIVE: readonly GearId[] = ['sack']
