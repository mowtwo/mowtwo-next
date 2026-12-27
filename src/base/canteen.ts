import { PERSON } from './person.ts'
import type { AreaRules, Block, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** The canteen: six windows, one of them shut, and a race to get here. */
export const MH = { x: 14.4, far: -9, south: 6, h: 3.9 }
export const COUNTER = -6.3
/** the windows along the back, left to right */
export const HATCH = [-11.2, -6.8, -2.3, 2.3, 6.8, 11.2]
export const TABLES: [number, number][] = [-9.4, -4.2, 4.2, 9.4].flatMap((x) => [-2.2, 1.4].map((z): [number, number] => [x, z]))
export const WHEEL = { x: -13.3, z: 4.1 }

export const DINERS: Folk[] = [
  { id: 'darkchef', x: HATCH[1], z: -7.3, yaw: 0, r: 0.45, h: 2.5, from: [HATCH[1], -5], name: l('黑暗料理窗口的大厨', 'The chef at the dark-arts window'), sound: 'boom', lines: [l('今日新品：草莓炒西红柿，红上加红！', 'New today: strawberries fried with tomatoes. Red on red!'), l('月饼炒辣椒，月饼是去年中秋的', 'Mooncake with chillies. The mooncakes are last year’s'), l('别问，问就是创新', 'Do not ask. It is called innovation'), l('有人吃完说看见了光。那是急诊室的灯', 'One student said they saw a light. It was the ambulance')] },
  { id: 'kindaunt', x: HATCH[2], z: -7.3, yaw: 0, r: 0.45, h: 2.4, from: [HATCH[2], -5], name: l('传说中不抖勺的阿姨', 'The canteen lady whose hand is steady'), sound: 'clang', lines: [l('（满满一勺，稳稳落进你的盘子）', '(a full ladle, and all of it lands on your plate)'), l('够不够？不够阿姨再给你加一块！', 'Is that enough? Here, have another piece!'), l('隔壁都说我坏了规矩', 'The other windows say I am breaking the rules')] },
  { id: 'wok', x: HATCH[4], z: -7.3, yaw: 0, r: 0.42, h: 2.2, from: [HATCH[4], -5], name: l('做菜会发光的小厨师', 'The boy whose cooking glows'), sound: 'beam', lines: [l('盖子一掀，别眨眼！', 'When the lid comes off, do not blink!'), l('（一道金光冲上天花板）', '(a golden light hits the ceiling)'), l('这不是普通的蛋炒饭，这是会发光的蛋炒饭', 'This is not egg fried rice. This is egg fried rice that glows'), l('料理是给人带来幸福的！八块一份', 'Cooking is there to make people happy! Eight a plate')] },
  { id: 'eater', x: 4.2, z: -3.02, yaw: 0, r: 0.45, h: 2, from: [4.2, -4.4], name: l('把食堂吃空的橙衣武者', 'The fighter in orange, eating the place empty'), sound: 'pop', lines: [l('再来二十碗！', 'Twenty more bowls, please!'), l('吃饱了，头发就会变金色', 'When I am full my hair goes gold'), l('这顿谁请？我身上只有几颗带星星的珠子', 'Who is paying? All I have is some balls with stars in'), l('（碗又摞高了一层）', '(the pile of bowls goes up by one)')] },
  { id: 'sprint', x: 0.2, z: -3.7, yaw: 2.5, r: 0.42, h: 2, name: l('下课铃一响就到的同学', 'First out when the bell goes'), sound: 'swing', lines: [l('让一让！最后一块红烧肉是我的！', 'Out of the way! The last piece of pork is mine!'), l('四百米，五十一秒，端着盘子', 'Four hundred metres, fifty-one seconds, with a tray'), l('体育课？体育课我跑不动', 'PE? No, I cannot run in PE')] },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.55, h, name, act: { say: lines } })
export const canteen: AreaRules = {
  id: 'canteen', folk: PERSON, name: l('第一食堂', 'The canteen'), half: [MH.x - 0.3, 8.8], south: MH.south, roof: MH.h - 0.3, spawn: [0, 3.6, Math.PI],
  blocks: [
    { x: 0, z: MH.south + 2.5, w: 30, d: 5 }, { x: 0, z: -7.6, w: 30, d: 3.4 },
    ...TABLES.map(([x, z]): Block => ({ x, z, w: 4, d: 2.1 })),
    { x: 0.2, z: -3.7, r: 0.34 }, { x: WHEEL.x, z: WHEEL.z, w: 0.7, d: 1.6 }, { x: 13.7, z: 1.2, w: 1, d: 3 },
  ],
  spots: [
    { id: 'home', x: 0, z: 5, r: 0.7, h: 2.5, name: l('出食堂', 'Back outside'), act: { go: 'peak' } },
    ...spotsOf(DINERS),
    { ...say('hotpot', HATCH[0], -5, 2.4, l('麻辣烫窗口', 'The spicy hotpot window'), l('选菜五分钟，称重两秒钟，心疼一整天。', 'Five minutes to choose, two seconds to weigh, all day to get over the price.'), l('微辣是给外地同学的，中辣是给本地同学的，特辣是给隔壁诊所的。', 'Mild is for visitors, medium for locals, and extra hot for the clinic next door.')), at: { x: HATCH[0], z: -6.4, w: 1.2, d: 0.5, h: 2.2 } },
    { ...say('staffwin', HATCH[3], -5, 2.4, l('教职工窗口', 'The staff window'), l('永远关着。但是里面一直有香味。', 'Always shut. There is always a very good smell behind it.'), l('卷帘门上贴着：本窗口明天开放。这张纸是黄的。', 'The note says: opening tomorrow. The note has gone yellow.')), at: { x: HATCH[3], z: -6.4, w: 1.2, d: 0.5, h: 2.2 } },
    { ...say('soup', HATCH[5], -5, 2, l('免费汤', 'Free soup'), l('一整桶水里，有一片蛋花。', 'A whole barrel of water, and one wisp of egg.'), l('捞到它的人可以许一个愿。上一个人许的愿是：想喝汤。', 'Whoever catches it gets a wish. The last one wished for soup.')), at: { x: HATCH[5], z: -6.3, w: 0.7, d: 0.5, h: 1.6 }, see: { look: [HATCH[5], 1.1, -6.3], eye: [HATCH[5] + 0.5, 2.5, -4.9] } },
    { id: 'wheel', x: -12.1, z: WHEEL.z, r: 0.6, h: 2.6, name: l('今天吃什么', 'What shall we eat?'), at: { x: WHEEL.x, z: WHEEL.z, w: 0.3, d: 0.8, h: 2.3 }, act: { draw: [
      l('转盘说：随便。', 'The wheel says: ANYTHING.'), l('转盘说：和昨天一样。', 'The wheel says: SAME AS YESTERDAY.'), l('转盘说：都行，听你的。', 'The wheel says: UP TO YOU.'), l('转盘说：麻辣烫。你又转了一次，还是麻辣烫。', 'The wheel says: HOTPOT. You spin again. HOTPOT.'), l('转盘说：减肥。指针自己往旁边挪了一格。', 'The wheel says: DIET. The needle shuffles along one.'), l('转盘说：点外卖。食堂阿姨在看着你。', 'The wheel says: ORDER IN. The canteen lady is watching you.'), l('转盘说：先别吃，作业写了吗？', 'The wheel says: HAVE YOU DONE YOUR HOMEWORK?'),
    ] } },
    { ...say('saver', -9.4, 3, 1.7, l('被占的座位', 'Seats, taken'), l('一包纸巾，占了八个位子。', 'One packet of tissues is saving eight seats.'), l('纸巾上写着：人马上回来。纸巾已经空了。', 'It says: BACK IN A SECOND. The packet is empty.')), at: { x: -9.4, z: 1.4, w: 0.8, d: 0.4, h: 1.1 } },
    { ...say('trays', 12.4, 1.2, 1.9, l('餐盘回收处', 'Where the trays go'), l('墙上写着：谁知盘中餐。', 'On the wall: every grain was somebody’s work.'), l('下面有人补了一句：真的没人知道这是什么菜。', 'Added underneath: honestly, nobody knows what this was.')), at: { x: 13.7, z: 1.2, w: 0.5, d: 1.4, h: 1.6 } },
    { ...say('telly', -13.2, -2.2, 3, l('食堂的电视', 'The canteen television'), l('遥控器丢了三年，所以只有一个台。', 'The remote has been lost for three years, so there is one channel.'), l('球赛进球的那一刻，信号刚好断了。', 'The signal goes just as somebody scores.')), at: { x: -14.3, z: -2.2, w: 0.1, d: 1, h: 3 } },
  ],
}
