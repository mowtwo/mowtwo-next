import type { AreaRules, Block, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** The east dormitory: a corridor with eight doors, one of which opens. Four is flooded, six is not for you. */
export const HALL = { x: 13, z: 1.35, h: 3 }
/** rooms on the far side at these x; the open one is third */
export const DOORS = [-9.6, -3.2, 3.2, 9.6]
export const OURS = { x: 3.2, w: 6.3, back: -8.3, front: -1.5 }
export const MATES: Folk[] = [
  { id: 'me', x: 1.95, z: -3.1, yaw: 0.9, r: 0.42, h: 2.1, name: l('我', 'Me'), sound: 'pop', lines: [l('再打一把就睡。（说了四年）', 'One more game, then bed. (Four years running)'), l('明天早八？那今晚就不睡了', 'Class at eight? Then I will just stay up'), l('这个网站就是从这张桌子开始的', 'This website started at this very desk'), l('谁把我泡面里的蛋吃了', 'Who ate the egg out of my noodles')] },
  { id: 'coder', x: 1.75, z: -6.2, yaw: 1.1, r: 0.42, h: 1.9, name: l('会编程的猫', 'The cat who codes'), sound: 'pick', lines: [l('在我电脑上是好的，喵', 'It works on my machine, meow'), l('不是 bug，是我踩到键盘了', 'Not a bug. I walked over the keyboard'), l('先别动！它现在能跑', 'Touch nothing! It runs'), l('鼠标是用来抓的，不是用来点的', 'A mouse is for catching, not for clicking')] },
  { id: 'lifter', x: 4.75, z: -3.2, yaw: -0.9, r: 0.55, h: 2.3, name: l('会举重的鼠', 'The mouse who lifts'), sound: 'boing', lines: [l('最后一组！（第七个最后一组）', 'Last set! (The seventh last set)'), l('楼下又来敲门了，说天花板在震', 'Downstairs knocked again. Their ceiling is moving'), l('耳朵大是天生的，胳膊粗是练的', 'The ears I was born with. The arms I earned'), l('奶酪？那叫蛋白质', 'It is not cheese. It is protein')] },
  { id: 'cop', x: 4.6, z: -6.15, yaw: -0.75, r: 0.72, h: 2.2, name: l('爱开坦克的交警', 'The traffic officer with a tank'), sound: 'drill', lines: [l('你好，请出示驾照。我的？我开的是坦克', 'Licence, please. Mine? I drive a tank'), l('宿舍限速五公里，履带车除外', 'Speed limit in the room is five. Tracks excepted'), l('停车位不够？压过去就有了', 'Nowhere to park? There is now'), l('红灯停，绿灯行，坦克看心情', 'Red is stop, green is go, tanks are flexible')] },
  { id: 'upstairs', x: 3.2, z: -7.35, yaw: 0, r: 0.42, h: 2.2, name: l('自称来自六楼的瞌睡天才', 'The sleepy genius who says they live on six'), sound: 'rift', lines: [l('Zzz……（屏幕上：胜利）', 'Zzz… (on the screen: VICTORY)'), l('嗯？又赢了？我刚刚睡着了', 'Hm? Won again? I was asleep'), l('我住六楼。困了就下来睡，六楼太吵', 'I live on six. I come down here to sleep. It is noisy up there'), l('这关我梦里打过，左边有隐藏门', 'I played this level in a dream. Hidden door on the left'), l('段位？六楼没有段位，只有名次', 'My rank? There are no ranks on six. Only places'), l('……你们五楼，也有 505 吗？Zzz', '…So there is a 505 down here as well? Zzz')] },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.5, h, name, act: { say: lines } })
const SHUT: Record<string, Spot['name']> = {
  '501': l('501：门上贴着「谢绝推销」，字是推销员写的。', '501: the “no salesmen” sign is in a salesman’s handwriting.'),
  '503': l('503：里面在唱歌，每一句都差半个音。', '503: somebody is singing, half a note off, every note.'),
  '507': l('507：外卖堆了三天，都是同一家的。', '507: three days of takeaway, all from the same place.'),
  '502': l('502：门锁换过五次，钥匙都在里面。', '502: five new locks so far. All the keys are inside.'),
  '504': l('504：敲门没人应，但灯刚刚关掉。', '504: nobody answers, but the light just went out.'),
  '506': l('506：据说住着全校起得最早的人，没人见过他。', '506: home of the earliest riser in school. Nobody has ever been up to see it.'),
  '508': l('508：离开水房最近，所以门口永远是湿的。', '508: nearest the hot-water room, so the doorstep is never dry.'),
}
const north = (n: number): Spot[] => DOORS.flatMap((x, i) => { const id = `${n}0${i * 2 + 1}`; return SHUT[id] ? [{ ...say(`r${id}`, x, -0.75, 2.3, l(id, id), SHUT[id]), at: { x, z: -1.45, w: 0.55, d: 0.15, h: 2.1 } }] : [] })
const south = (n: number): Spot[] => DOORS.flatMap((x, i) => { const id = `${n}0${i * 2 + 2}`; return SHUT[id] ? [{ ...say(`r${id}`, x + 1.5, 0.75, 2.3, l(id, id), SHUT[id]), at: { x: x + 1.5, z: 1.45, w: 0.55, d: 0.15, h: 2.1 } }] : [] })
const bed = (x: number, z: number): Block => ({ x, z, w: 1.15, d: 2.3 })
export const dorm: AreaRules = {
  id: 'dorm', name: l('东区宿舍 · 五楼', 'East dormitory, fifth floor'), half: [HALL.x - 0.4, 7.9], roof: 2.85, spawn: [10.6, 0, -Math.PI / 2],
  blocks: [
    { x: 0, z: 4.9, w: 27, d: 7 }, { x: -6.5, z: -5, w: 13.2, d: 7.1 }, { x: 9.8, z: -5, w: 6.7, d: 7.1 },
    // our own front wall, with the door left out
    { x: 1.3, z: -1.5, w: 2.7, d: 0.2 }, { x: 5.1, z: -1.5, w: 2.7, d: 0.2 },
    bed(0.75, -3.1), bed(0.75, -6.2), bed(5.65, -3.1), bed(5.65, -6.2), ...MATES.map((f) => ({ x: f.x, z: f.z, r: f.r * 0.85 })),
  ],
  spots: [
    { id: 'home', x: 12, z: 0, r: 0.6, h: 2.2, name: l('下楼，出宿舍', 'Down and out'), act: { go: 'peak' } },
    { ...say('six', -11.7, -0.62, 2.3, l('上六楼', 'Up to six'), l('前面的区域，以后再来解锁吧！', 'You can unlock this area later!'), l('（楼上传来拖椅子的声音。六楼没有椅子。）', '(Somebody drags a chair upstairs. There are no chairs on six.)')), at: { x: -12.8, z: -0.68, w: 0.3, d: 0.5, h: 2.2 } },
    { id: 'four', x: -11.7, z: 0.66, r: 0.5, h: 1.6, name: l('下四楼', 'Down to four'), act: { go: 'dorm4' }, at: { x: -12.8, z: 0.7, w: 0.3, d: 0.5, h: 1.2 } },
    ...north(5), ...south(5), ...spotsOf(MATES),
    { ...say('owl', 3.2, -2.45, 2.7, l('505 的门后', 'Behind the door of 505'), l('猫头鹰送来的不是录取通知书，是外卖。', 'The owl did not bring a letter of admission. It brought dinner.'), l('门后立着一把扫帚。轮到谁扫地，谁就说它是飞行课教具。', 'A broom by the door. Whoever’s turn it is says it is for flying lessons.')), quiet: true },
  ],
}
export const dorm4: AreaRules = {
  id: 'dorm4', name: l('东区宿舍 · 四楼', 'East dormitory, fourth floor'), half: [HALL.x - 0.4, 1.05], roof: 2.85, spawn: [-10.4, 0, Math.PI / 2],
  blocks: [{ x: 5.2, z: 0, w: 15.2, d: 3 }],
  spots: [
    { id: 'up', x: -11.7, z: -0.62, r: 0.5, h: 2.3, name: l('回五楼', 'Back up to five'), act: { go: 'dorm' }, at: { x: -12.8, z: -0.68, w: 0.3, d: 0.5, h: 2.2 } },
    { ...say('pile', -3, 0, 2.2, l('过不去', 'No way through'), l('四楼水管爆了，床垫、桌子全堆在走廊上晾着。', 'A pipe burst on four. Everybody’s mattress is out here drying.'), l('告示：预计明天修好。日期是去年写的。', 'Notice: fixed by tomorrow. Dated last year.')), at: { x: -2, z: 0, w: 0.5, d: 1, h: 1.8 } },
    { ...say('r401', -9.6, -0.7, 2.3, l('401', '401'), l('401：地上有水，水里有拖鞋，拖鞋里有一条小鱼。', '401: water on the floor, a slipper in the water, a small fish in the slipper.')), at: { x: -9.6, z: -1.45, w: 0.55, d: 0.15, h: 2.1 } },
  ],
}
