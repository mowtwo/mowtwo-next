import type { L } from '../../i18n/types.ts'
import type { Aim, FoodId, Level, SauceId } from './emblem.ts'
import { SAUCE_IDS } from './emblem.ts'
import { dice, pick, shuffled, type Who } from './troop.ts'

/** The story, told with a straight face; and the roads through the endless pot, which are different every time. */
const l = (zh: string, en: string): L => ({ zh, en })
/** who says it: you, somebody who joined, something out of the fridge, or nobody in particular */
export type Line = { by: 'you' | Who | FoodId | null; say: L }
export type Chapter = Level & { before: Line[]; after: Line[]; /** joins before the fight */ join?: Who[]; level: number }
const foes = (lv: number, ...xs: [FoodId, number, number, boolean?][]): Level['foes'] => xs.map(([who, x, z, still]) => ({ who, at: [x, z] as [number, number], lv, ...(still ? { still } : {}) }))
export const TALE: Chapter[] = [
  {
    name: l('第一章 锅底失窃', 'One: Who took the soup base'), level: 1, aim: { rout: true }, join: ['nova', 'tin'],
    rows: ['..T....T..', '.....H....', '..~~...T..', '..~~......', '.....P....', '.T......T.', '...@@.....', '....@@....'],
    foes: foes(1, ['ball', 3, 0], ['ball', 6, 1], ['tofu', 8, 2, true], ['ball', 8, 4]),
    before: [
      { by: null, say: l('传说火锅大陆的中央，有一口永远不关火的锅。锅底里镇着一块「火锅纹章」。', 'In the middle of the Hotpot Continent stands a pot whose fire never goes out. At the bottom of it lies the Hotpot Crest.') },
      { by: null, say: l('今天早上，火灭了。原因是：没人交燃气费。', 'This morning the fire went out. The reason: nobody had paid the gas bill.') },
      { by: 'nova', say: l('不好了！纹章也不见了！锅里只剩一根葱！', 'Terrible news! The Crest is gone! There is one spring onion left in the pot!') },
      { by: 'you', say: l('……我只是来吃饭的。', '…I only came for dinner.') },
      { by: 'nova', say: l('太好了！那你就是预言里「那个来吃饭的人」！', 'Then you are the One Who Came for Dinner, as foretold!') },
      { by: 'ball', say: l('站住！食材们已经起义了！从今天起，轮到我们涮你！', 'Halt! The ingredients have risen! From today, it is we who dip you!') },
    ],
    after: [{ by: 'tin', say: l('审过了。鱼丸说是上面有人指使。我问哪个上面，它说货架第二层。', 'I questioned it. The fishball says the orders came from above. Above where? The second shelf.') }, { by: 'you', say: l('所以我现在可以吃饭了吗？', 'So may I eat now?') }, { by: 'nova', say: l('不行，锅没火。', 'No. No fire.') }],
  },
  {
    name: l('第二章 自助两小时', 'Two: Two hours, all you can eat'), level: 2, aim: { hold: 6 }, join: ['elf'],
    rows: ['..........', '.T..HH..T.', '..........', '..#.FF.#..', '..#@@@@#..', '..#.PP.#..', '...####...', '..........'],
    foes: foes(2, ['ball', 1, 0], ['ball', 8, 0], ['enoki', 4, 0]),
    late: [{ turn: 2, who: 'ball', at: [0, 3], lv: 2 }, { turn: 2, who: 'egg', at: [9, 3], lv: 1 }, { turn: 3, who: 'beef', at: [5, 0], lv: 2 }, { turn: 4, who: 'enoki', at: [0, 0], lv: 2 }, { turn: 4, who: 'ball', at: [9, 0], lv: 2 }, { turn: 5, who: 'tofu', at: [4, 0], lv: 2 }],
    before: [
      { by: null, say: l('一行人躲进了一家自助餐厅。墙上写着：限时两小时，浪费加收三十。', 'The party took shelter in a buffet. On the wall: TWO HOURS. LEFTOVERS WILL BE CHARGED.') },
      { by: 'elf', say: l('你们也是来躲食材的？我在这儿坐了一小时五十八分了。', 'Hiding from the food too? I have been here one hour and fifty eight minutes.') },
      { by: 'you', say: l('那我们坐你旁边，算同一桌吗？', 'If we sit next to you, are we one table?') },
      { by: 'elf', say: l('算！快守住这张桌子！撑过六回合，店家就得给我们续杯！', 'We are! Hold this table! Six turns, and they must refill the drinks!') },
      { by: 'enoki', say: l('我们会回来的。明天见。', 'We shall be back. See you tomorrow.') },
    ],
    after: [{ by: 'elf', say: l('守住了！他们还送了果盘！', 'We held! They even gave us fruit!') }, { by: 'nova', say: l('果盘里有张纸条：「纹章在冰柜最里面。别告诉别人是我说的。——西瓜」', 'There is a note in it: THE CREST IS AT THE BACK OF THE FREEZER. YOU DID NOT HEAR IT FROM ME. SIGNED, WATERMELON.') }],
  },
  {
    name: l('第三章 冰柜深处', 'Three: The back of the freezer'), level: 3, aim: { boss: true }, join: ['mole'],
    rows: ['####..####', '#........#', '#..#..#..#', '#..#PP#..#', '#........#', '##.#..#.##', '#........#', '#..#..#..#', '#.@@..@@.#', '####..####'],
    foes: foes(3, ['freezer', 4, 1, true], ['tofu', 2, 4], ['tofu', 7, 4], ['ball', 4, 6], ['egg', 8, 1], ['garlic', 1, 1, true]),
    before: [
      { by: 'mole', say: l('你们也要进冰柜？我挖地铁挖歪了，出来就在这儿。', 'Going into the freezer? I was digging a tunnel, took a wrong turn, and here I was.') },
      { by: 'you', say: l('你在这里面待多久了？', 'How long have you been in there?') },
      { by: 'mole', say: l('保质期到明年三月。', 'I am good until March.') },
      { by: 'freezer', say: l('谁开的门！知不知道一度电多少钱！', 'Who opened that door! Do you know what electricity costs!') },
    ],
    after: [{ by: 'freezer', say: l('纹章……早就被一个绿油油的家伙拿走了……请随手关门……', 'The Crest… somebody green took it, long ago… please shut the door behind you…') }, { by: 'tin', say: l('绿油油的？葱？', 'Green? Spring onion?') }, { by: 'nova', say: l('比葱可怕得多。', 'Far worse.') }],
  },
  {
    name: l('第四章 鸳鸯锅的边境', 'Four: The border of the split pot'), level: 5, aim: { boss: true }, join: ['biker'],
    rows: ['.T...~...T..', '.....~......', '..H..~..H...', '.....P......', '.....~......', '..T..~..T...', '.....~......', '@@...P....F.', '@@...~...FF.', '.@...~......'],
    foes: foes(5, ['referee', 10, 8, true], ['beef', 7, 1], ['garlic', 8, 3], ['noodle', 9, 5], ['ball', 6, 4], ['tofu', 7, 7]),
    late: [{ turn: 4, who: 'egg', at: [0, 0], lv: 4 }],
    before: [
      { by: null, say: l('红汤国与清汤国以一片铁皮为界，和平共处了三百年。直到有人把筷子伸过了线。', 'The Spicy and Clear kingdoms lived in peace for three hundred years either side of a strip of tin. Then somebody’s chopsticks crossed it.') },
      { by: 'biker', say: l('我是红汤的，我对象是清汤的。我们每次吃饭都像走私。', 'I am Spicy. My other half is Clear. Dinner feels like smuggling.') },
      { by: 'referee', say: l('越界！你们一个个都越界！', 'Over the line! The lot of you!') },
      { by: 'you', say: l('我就路过。', 'Just passing through.') },
      { by: 'referee', say: l('路过也要看 VAR！', 'Then we shall review the footage!') },
    ],
    after: [{ by: 'referee', say: l('……行吧，平局。那绿家伙往「等位区」去了。', '…Fine. A draw. The green one went to the waiting area.') }, { by: 'biker', say: l('他连号都没取？真是无法无天！', 'Without taking a number? Is there no law!') }],
  },
  {
    name: l('第五章 前面还有 387 桌', 'Five: 387 tables ahead of you'), level: 7, aim: { reach: true }, join: ['goggles'],
    rows: ['.....#..G.', '.###.#....', '...#...##.', '.T.####...', '...#...T..', '##...H..#.', '....#...#.', '.#.P#.T...', '.#..#..##.', '@@@.......', '@@@..T....'],
    foes: foes(6, ['beef', 5, 7], ['egg', 7, 5], ['noodle', 6, 2], ['garlic', 4, 0], ['tofu', 9, 2, true], ['enoki', 1, 4], ['waiter', 7, 0, true]),
    late: [{ turn: 5, who: 'beef', at: [0, 4], lv: 6 }, { turn: 7, who: 'beef', at: [9, 9], lv: 6 }],
    before: [
      { by: 'goggles', say: l('别挤！我从上周五排到现在，已经从 402 排到 387 了！', 'No pushing! I have queued since last Friday. I was 402. Now I am 387!') },
      { by: 'waiter', say: l('您好，过号作废哦。', 'Hello! Miss your number and you start again.') },
      { by: 'you', say: l('香菜大王是不是从这里过去了？', 'Did the Coriander King come through here?') },
      { by: 'waiter', say: l('他是会员。', 'He is a member.') },
      { by: 'goggles', say: l('太过分了！冲过去！冲到出口就算我们叫到号了！', 'Outrageous! Run for it! Reach the exit and we have been called!') },
    ],
    after: [{ by: 'waiter', say: l('……您好，请问几位？', '…Hello, table for how many?') }, { by: 'you', say: l('一锅。', 'One pot.') }],
  },
  {
    name: l('终章 香菜大王', 'Last: The Coriander King'), level: 9, aim: { boss: true }, join: ['gold'],
    rows: ['....TT.....', '..T....T...', '....FF.....', '~~..FF..~~~', '~~~....~~~~', '.....P.....', '..H.....H..', '.....T.....', '...........', '..@@.@@....', '...@..@....'],
    foes: foes(6, ['parsley', 4, 2, true], ['garlic', 2, 1], ['enoki', 7, 1], ['beef', 1, 5], ['beef', 9, 5], ['noodle', 5, 4], ['tofu', 4, 4, true], ['egg', 8, 6]),
    late: [{ turn: 4, who: 'ball', at: [0, 0], lv: 5 }, { turn: 4, who: 'ball', at: [10, 0], lv: 5 }],
    before: [
      { by: 'parsley', say: l('三百年了！每一次点单，都有人说「不要香菜」！', 'Three hundred years! And at every order somebody says: no coriander!') },
      { by: 'parsley', say: l('今天，我要用纹章之力，把全大陆的调料碗里都撒满我！', 'Today, by the power of the Crest, I shall be in every bowl on the continent!') },
      { by: 'nova', say: l('太恐怖了……', 'How horrible…') },
      { by: 'gold', say: l('其实我挺爱吃的。', 'I rather like it, actually.') },
      { by: null, say: l('空气突然安静。', 'It went very quiet.') },
      { by: 'you', say: l('先打完，再讨论这个问题。', 'We fight first. Then we talk about that.') },
    ],
    after: [
      { by: 'parsley', say: l('为什么……为什么就是不肯给我一个机会……', 'Why… why will nobody give me a chance…') },
      { by: 'you', say: l('单独放一碟，谁爱吃谁加，不就行了？', 'Put it in its own dish. Whoever wants some takes some.') },
      { by: 'parsley', say: l('……', '…') }, { by: 'parsley', say: l('我怎么没想到。', 'Why did I not think of that.') },
      { by: null, say: l('纹章归位，锅重新开了。燃气费是 AA 的。', 'The Crest went back and the pot boiled again. They split the gas bill.') },
      { by: 'you', say: l('所以我现在，可以吃饭了吗？', 'So. May I eat now?') }, { by: null, say: l('全剧终。无尽火锅里，还有人等着开锅。', 'The end. In the endless pot, somebody is waiting for you to start.') },
    ],
  },
]
export const aimText = (a: Aim): L => ('rout' in a ? l('打倒所有敌人', 'Down them all') : 'boss' in a ? l('打倒头目', 'Down the boss') : 'hold' in a ? l(`守住 ${a.hold} 个回合`, `Hold out for ${a.hold} turns`) : l('有一个人走到出口', 'Get one of you to the way out'))

/* ------------------------------------------------------------- the endless pot -- */
export type Stop = 'fight' | 'hard' | 'rest' | 'shop' | 'odd' | 'boss'
export const STOPS: Record<Stop, { name: L; does: L }> = {
  fight: { name: l('开涮', 'A fight'), does: l('打一场，三选一', 'Win, and pick one of three') }, hard: { name: l('加辣', 'Extra spicy'), does: l('更难，必得一种蘸料', 'Harder; a sauce for certain') }, rest: { name: l('中场休息', 'A break'), does: l('捞回洗碗的人，或者全队升一级', 'Fetch whoever is washing up, or a level for everybody') },
  shop: { name: l('小料台', 'The sauce counter'), does: l('用火锅币换蘸料和人手', 'Coins for sauces and hands') }, odd: { name: l('怪事', 'Something odd'), does: l('谁知道呢', 'Who can say') }, boss: { name: l('头目', 'A boss'), does: l('躲不掉的', 'No way round') },
}
export const FLOORS = 10
/** two or three ways on from here */
export function ways(seed: number, floor: number): Stop[] {
  if (floor === 4 || floor === FLOORS - 1) return ['boss']
  if (!floor) return ['fight']
  const r = dice(seed * 31 + floor * 977)
  return ['fight', ...shuffled<Stop>(floor === 3 || floor === 8 ? ['rest', 'shop'] : ['hard', 'odd', 'shop', 'rest'], r).slice(0, 2)]
}
/** a board nobody has seen before, with a way across it */
export function board(seed: number, floor: number, stop: Stop): Level {
  const r = dice(seed * 7919 + floor * 131 + 5)
  const [w, h] = [10 + Math.floor(r() * 3), 9 + Math.floor(r() * 2)]
  let rows: string[][] = []
  for (let go = 0; go < 40; go++) {
    rows = Array.from({ length: h }, () => Array.from({ length: w }, () => '.'))
    const blob = (c: string, n: number, size: number) => { for (let i = 0; i < n; i++) { let [x, z] = [Math.floor(r() * w), 1 + Math.floor(r() * (h - 4))]; for (let k = 0; k < size; k++) { if (rows[z]?.[x]) rows[z][x] = c; if (r() < 0.5) x += r() < 0.5 ? 1 : -1; else z = Math.max(0, Math.min(h - 4, z + (r() < 0.5 ? 1 : -1))) } } }
    blob(r() < 0.5 ? '~' : '#', 2, 4); blob('T', 4, 2); blob('H', 2, 2); blob('F', 1, 2); blob('P', 1, 1)
    const mid = Math.floor(w / 2) - 2
    for (let i = 0; i < 6; i++) rows[h - 2 + Math.floor(i / 3)][mid + (i % 3)] = '@'
    // can it be walked, from the bottom to every open square at the top?
    const seen = new Set([`${mid},${h - 2}`]); const open = [[mid, h - 2]]
    while (open.length) { const [x, z] = open.pop()!; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = rows[z + dz]?.[x + dx]; const k = `${x + dx},${z + dz}`; if (c && c !== '~' && c !== '#' && !seen.has(k)) { seen.add(k); open.push([x + dx, z + dz]) } } }
    if (rows.every((row, z) => row.every((c, x) => c === '~' || c === '#' || seen.has(`${x},${z}`)))) break
  }
  const lv = 1 + Math.floor(floor * 0.85) + (stop === 'hard' ? 1 : 0)
  const free = shuffled(rows.flatMap((row, z) => row.flatMap((c, x): [number, number][] => (z < Math.ceil(h / 2) && c !== '~' && c !== '#' ? [[x, z]] : []))), r)
  const some: FoodId[] = floor < 2 ? ['ball', 'ball', 'tofu', 'enoki'] : floor < 5 ? ['ball', 'tofu', 'enoki', 'beef', 'egg', 'noodle'] : ['beef', 'noodle', 'garlic', 'egg', 'tofu', 'enoki']
  const n = Math.min(8, 3 + Math.floor(floor * 0.45) + (stop === 'hard' ? 1 : stop === 'boss' ? -1 : 0))
  const foes: Level['foes'] = Array.from({ length: n }, (_, i) => ({ who: pick(some, r), at: free[i], lv, ...(i % 3 === 2 ? { still: true } : {}) }))
  if (stop === 'boss') foes.push({ who: floor === FLOORS - 1 ? 'parsley' : pick(['freezer', 'referee', 'waiter'] as const, r), at: free[n], lv: Math.max(1, lv - 3), still: true })
  return { name: l(`无尽火锅 · 第 ${floor + 1} 锅`, `The endless pot · ${floor + 1}`), rows: rows.map((x) => x.join('')), foes, aim: stop === 'boss' ? { boss: true } : { rout: true } }
}
export type Odd = { say: L; a: { name: L; gives: Gift; then: L }; b: { name: L; gives: Gift; then: L } }
export type Gift = { coin?: number; sauce?: true; level?: true; back?: true; hurt?: true }
export const ODDS: Odd[] = [
  { say: l('四个服务员推着蛋糕冲过来，非说今天是你生日。', 'Four waiters charge at you with a cake. They insist it is your birthday.'), a: { name: l('跟着唱', 'Sing along'), gives: { level: true }, then: l('唱完所有人都升了一级，除了你的尊严。', 'Everybody went up a level, except your dignity.') }, b: { name: l('说不是我', 'Say it is not'), gives: { coin: 6 }, then: l('他们道歉，并赔了六个火锅币。', 'They apologised, and gave you six coins.') } },
  { say: l('隔壁桌的小孩盯着你的虾滑，已经三分钟没眨眼。', 'The child at the next table has been staring at your shrimp for three minutes without blinking.'), a: { name: l('分他一个', 'Give him one'), gives: { sauce: true }, then: l('他妈妈感动得送来一碟独门蘸料。', 'His mother, moved, sends over a sauce of her own.') }, b: { name: l('盯回去', 'Stare back'), gives: { coin: 5 }, then: l('你赢了。桌上多了五个币，他的零花钱。', 'You won. Five coins: his pocket money.') } },
  { say: l('地上有一双筷子，一长一短。', 'On the floor: a pair of chopsticks, one long, one short.'), a: { name: l('捡起来', 'Pick them up'), gives: { sauce: true, hurt: true }, then: l('烫！是刚从锅里掉的。但长的那根有点东西。', 'Hot! Straight out of the pot. But the long one is rather special.') }, b: { name: l('叫服务员', 'Call the waiter'), gives: { coin: 4 }, then: l('服务员说你素质真高，给了四个币。', 'Such manners, says the waiter. Four coins.') } },
  { say: l('后厨传来哭声。推门一看，倒下的伙伴正在洗碗，已经洗到第 214 个。', 'Somebody is crying in the kitchen. It is your fallen friend, on plate 214.'), a: { name: l('一起洗', 'Help wash up'), gives: { back: true }, then: l('洗完了。所有人都回来了，手很香。', 'Done. Everybody is back, and smells of lemon.') }, b: { name: l('加油打气', 'Shout encouragement'), gives: { coin: 8 }, then: l('老板觉得你很有管理才能，给了八个币。', 'The owner thinks you are management material. Eight coins.') } },
  { say: l('自动贩卖机上写着：投币有惊喜。旁边有人写：没有。', 'A vending machine says: SURPRISE INSIDE. Somebody has added: THERE IS NOT.'), a: { name: l('踹一脚', 'Kick it'), gives: { coin: 9 }, then: l('掉出来九个币。惊喜是真的。', 'Nine coins fall out. There was one after all.') }, b: { name: l('抱一抱', 'Hug it'), gives: { level: true }, then: l('它亮了一下。大家都觉得自己变强了。', 'It lit up. Everybody feels stronger.') } },
]
/** three things to choose from after a fight */
export type Prize = { join: Who } | { sauce: SauceId } | { coin: number }
export function prizes(seed: number, floor: number, stop: Stop, cast: Who[], team: Who[], had: readonly SauceId[]): Prize[] {
  const r = dice(seed * 613 + floor * 59 + 1)
  const people = shuffled(cast.filter((x) => !team.includes(x)), r); const sauces = shuffled(SAUCE_IDS.filter((x) => !had.includes(x)), r)
  const out: Prize[] = stop === 'fight' ? [...people.slice(0, 2).map((join) => ({ join })), ...(sauces[0] ? [{ sauce: sauces[0] }] : [])] : sauces.slice(0, 3).map((sauce) => ({ sauce }))
  while (out.length < 3) out.push({ coin: 6 + out.length })
  return out
}
