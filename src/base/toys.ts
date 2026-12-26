import { type Folk, l, spotsOf } from './cast.ts'
import { DOCKS } from './flight.ts'
import type { AreaRules, Block, Spot } from './game.ts'
import type { L } from '../i18n/types.ts'

/**
 * The island of toys: Giggle Lab's home page, as a place you can walk about in. The coast, the
 * lots and the houses are the ones from that page; its numbers are used here times SIZE.
 */
export const SIZE = 1.25
type P = [number, number]
export const COAST: P[] = [[-17.4, -8.6], [-13, -11.6], [-6, -12.3], [0.5, -11.4], [7, -12.3], [13.5, -11.5], [17.6, -8.4], [17.9, -3.5], [18, 2.2], [17.2, 8], [13.6, 11.7], [8.5, 11.4], [4.5, 12.3], [-1, 11.6], [-6.5, 12.4], [-12.5, 11.8], [-16.4, 9.6], [-17.6, 3], [-18.1, -3]]
export const PIER = { x: -15.1, w: 1.3, from: 9, to: 13.7 }
export const RIVER: P[] = [[3.6, -11.6], [3.3, -8.8], [3.7, -7], [3.4, -4.9], [3.2, -2], [3.8, 0.8], [3.5, 3.6], [4.2, 6.4], [3.9, 9], [4.15, 11.55]]
export const BRIDGES: P[] = [[3.4, -4.7], [3.55, 3.45]]
const LAB = 'https://giggle-lab.mowtwo.com'
export type Lot = { id: string; x: number; z: number; name?: L; say?: L }
export const LOTS: Lot[] = [
  { id: 'heart-card-editor', x: -12.4, z: -7.6, name: l('爱心小方块编辑器', 'Heart Block Editor'), say: l('把字和照片拼成一颗很直白的爱心。', 'Words and a photo, piled into a very obvious heart.') },
  { id: 'power-on-detector', x: -6.2, z: -8, name: l('开机检测器', 'Power-on Detector'), say: l('按一下，它会严肃地告诉你：这台设备开着机。', 'Press it, and it will tell you, gravely, that this device is on.') },
  { id: 'qr-file-beam', x: 0, z: -7.6, name: l('二维码文件光束', 'QR File Beam'), say: l('把文件切成一串二维码，用另一台设备扫回来。', 'A file goes out as a string of QR codes, and another device reads it back.') },
  { id: 'magic-camera', x: 6.9, z: -8, name: l('魔法摄像头', 'Magic Camera'), say: l('对着镜头比个手势，就会冒出魔法。', 'Make a sign at the lens and magic comes out.') },
  { id: 'mini-office-web', x: 13, z: -7.6, name: l('迷你 Office Web', 'Mini Office Web'), say: l('文档不上传，直接在本地打开看。', 'Opens your papers right here. Nothing is uploaded.') },
  { id: 'github-danmaku', x: -13.8, z: 0.4, name: l('GitHub 时间弹幕', 'GitHub Timeline Danmaku'), say: l('按一天二十四小时飘过去的弹幕。', 'Remarks that drift past at the hour somebody made them.') },
  { id: 'minesweeper', x: -7.4, z: 0, name: l('动森扫雷', 'Meadow Minesweeper'), say: l('草坪很好看，别乱踩。', 'A lovely lawn. Do not step on it.') },
  { id: 'island-juice-sort', x: -1.2, z: 0.4, name: l('岛屿果汁整理', 'Island Juice Sort'), say: l('把混在一起的果汁倒回各自的瓶子里。', 'Pour the juices back to where each belongs.') },
  { id: 'adou-duel', x: 7.6, z: 0, name: l('脚软的阿斗', 'Wobbly Adou'), say: l('城门后面有个人站不稳，拜托你守一下。', 'Somebody behind the gate cannot stand up. Please hold it.') },
  { id: 'gif-editor', x: 14, z: 0.4, name: l('GIF 编辑器', 'GIF Editor'), say: l('抠背景、剪长短，再转回会动的图。', 'Take out the background, trim it, and round it goes again.') },
  { id: 'pocket-phone', x: -11.8, z: 7.6, name: l('口袋手机', 'Pocket Phone'), say: l('一台假手机，装得还挺像。', 'A phone that is not a phone, and keeps a straight face.') },
  { id: 'screen-recorder', x: -5.4, z: 7.9, name: l('屏幕录制', 'Screen Recorder'), say: l('录下屏幕，停下来就是一个视频。', 'It records the screen. Stop, and you have a film.') },
  { id: 'schulte-hive', x: 0.6, z: 7.9, name: l('舒尔特蜂巢', 'Schulte Hive'), say: l('按顺序点数字，蜜蜂在旁边计时。', 'Tap the numbers in order. The bees are timing you.') },
  { id: 'tent', x: 7.4, z: 7.9 },
  { id: 'plot', x: 13.2, z: 7.5 },
]
export const FOLK: Folk[] = [
  { id: 'dodo', x: -17.75, z: 16.1, yaw: -Math.PI / 2, r: 0.45, h: 2, name: l('嘟嘟机长', 'Captain Dodo'), sound: 'quack', lines: [l('嘟嘟航空，准点起飞，时间由我定', 'Dodo Air. We leave on time. I say what time'), l('我自己不会飞，所以才开飞机', 'I cannot fly. Hence the plane'), l('行李？你背包里那只算随身', 'Luggage? The one in your pack goes as hand luggage')] },
  { id: 'boss', x: -3.9, z: 5.5, yaw: 0.15, r: 0.55, h: 2, name: l('狸老板', 'The landlord'), sound: 'coin', lines: [l('房子先住，贷款慢慢还嘛', 'Move in first. The loan can wait. It will wait right behind you'), l('没有利息！……扩建除外', 'No interest! …Unless you want a second room'), l('还清了？太好了，那我们来谈谈二楼', 'All paid? Wonderful. Now, about an upstairs')] },
  { id: 'twins', x: -11.5, z: 5.2, yaw: 0.1, r: 0.75, h: 1.6, name: l('小狸兄弟', 'The two in the shop'), sound: 'coin', lines: [l('欢迎光临！……光临！', 'Welcome! …Come!'), l('什么都收！……都收！', 'We buy anything! …Anything!'), l('这个嘛，十块！……十块！', 'For that? Ten! …Ten!')] },
  { id: 'clerk', x: 13.4, z: 5.3, yaw: -0.2, r: 0.5, h: 2, name: l('扎小揪的秘书', 'The secretary with the topknot'), sound: 'bark', lines: [l('早上好！今天的岛内新闻是：没有新闻', 'Good morning! Today on the island: nothing'), l('我昨天找到一只袜子，不是我的', 'I found a sock yesterday. It is not mine'), l('小岛评价三颗星，差在杂草', 'The island has three stars. It is the weeds')] },
  { id: 'singer', x: 1.6, z: 5.6, yaw: 0, r: 0.6, h: 1.9, name: l('弹吉他的白狗', 'The white dog with a guitar'), sound: 'bass', lines: [l('（弹了一段，刚好没有歌词）', '(plays; it happens to have no words)'), l('周六晚上八点，老地方', 'Saturday at eight, where I always sit'), l('点什么都行，我会唱成同一首', 'Ask for anything. It comes out as the same song')] },
  { id: 'owl', x: 13.3, z: -4.3, yaw: 0, r: 0.55, h: 2.1, name: l('白天在睡觉的馆长', 'The curator, asleep by day'), sound: 'hum', lines: [l('呼……呼……啊！失礼了', 'Hoo… hoo… oh! Forgive me'), l('化石可以，虫子请放远一点', 'Fossils, gladly. Kindly hold the insect further away'), l('博物馆？还在图纸上。你站的地方是大厅', 'The museum is still on paper. You are standing in the hall')] },
]
const at = (x: number, z: number): P => [x * SIZE, z * SIZE]
/** on the island, or on the pier */
const within = (x: number, z: number, pad: number) => {
  const [a, b] = [x / SIZE, z / SIZE]
  if (Math.abs(a - PIER.x) < PIER.w - pad / SIZE && b > PIER.from && b < PIER.to - pad / SIZE) return true
  let odd = false
  for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
    const [[xi, zi], [xj, zj]] = [COAST[i], COAST[j]]
    if (zi > b !== zj > b && a < ((xj - xi) * (b - zi)) / (zj - zi) + xi) odd = !odd
  }
  return odd
}
/** the river, a yard at a time, with gaps where the bridges are */
const water: Block[] = RIVER.slice(1).flatMap(([x, z], i): Block[] => {
  const [px, pz] = RIVER[i]
  return Array.from({ length: 5 }, (_, k): P => [px + ((x - px) * k) / 5, pz + ((z - pz) * k) / 5])
    .filter(([, b]) => BRIDGES.every((q) => Math.abs(b - q[1]) > 1.05))
    .map(([a, b]) => { const [w, d] = at(a, b); return { x: w, z: d, r: 0.85 } })
})
export const TREES: [number, number, number, 'round' | 'cedar' | 'palm', string?][] = [
  [-16, -7.2, 1, 'round', '#ff8a4a'], [-9.4, -10.2, 1.05, 'cedar'], [-3.1, -10.4, 1, 'round', '#ff8a4a'], [2, -10.2, 0.9, 'cedar'], [10, -10.4, 1.05, 'round', '#ffb03a'], [15.9, -8.2, 0.95, 'cedar'],
  [-16.6, -2.6, 0.8, 'round', '#ff6a5a'], [-10.7, -2.6, 0.8, 'round', '#ffb03a'], [-4.3, -2.2, 0.86, 'cedar'], [1.6, -2.4, 0.8, 'round', '#ff9ac0'], [5, -1.7, 0.78, 'round', '#ff6a5a'], [11, -2.8, 0.85, 'cedar'], [16.7, -2.4, 0.8, 'round', '#ffb03a'],
  [-16.2, 5.4, 0.8, 'round', '#ff9ac0'], [16.4, 5, 0.85, 'round', '#ff6a5a'], [5.7, 5.5, 0.75, 'cedar'], [10.4, 8.6, 0.8, 'round', '#ffb03a'], [-8.6, 9.6, 0.8, 'cedar'],
  [-13.2, 10.7, 0.95, 'palm'], [15, 9.8, 1, 'palm'], [1.8, 11.2, 0.8, 'palm'],
]
export const LAMPS: P[] = [[-5.2, 2.6], [5.9, 2.4], [-9.7, 4.7], [11.7, 4.6], [-3.4, -5.4], [9.9, -5.3], [-9.3, -5.4], [2.2, 4.9], [-13.3, 9.4]]
const homes: Spot[] = LOTS.map(({ id, x, z, name, say }) => {
  const [a, b] = at(x, z)
  const box = { x: a, z: b - 0.1, w: 2.2, d: 1.5, h: id === 'plot' ? 2 : 4 }
  const act: Spot['act'] = say ? { href: `${LAB}/${id}`, about: say }
    : { say: id === 'tent' ? [l('刚搬来的，还没拆箱。门帘上贴着：在睡觉，别敲布。', 'Just moved in and still in boxes. A note on the flap: asleep, please do not knock on the cloth.')] : [l('一块空地，插着牌子：下一个玩具还没想好。', 'An empty lot with a sign: no idea yet what goes here.')] }
  return { id, x: a, z: b + 2.45, r: 0.8, h: id === 'plot' ? 2.6 : 3, name: name ?? (id === 'tent' ? l('新搬来的帐篷', 'A tent, just moved in') : l('空地', 'An empty lot')), at: box, act }
})
const dock = DOCKS.toys!
export const toys: AreaRules = {
  id: 'toys',
  name: l('小玩具岛', 'The island of toys'),
  half: [22.8, 17.4],
  within,
  spawn: [PIER.x * SIZE, 12.6, Math.PI],
  blocks: [
    ...LOTS.map(({ id, x, z }): Block => { const [a, b] = at(x, z); return { x: a, z: b, w: id === 'plot' ? 4.7 : 4.9, d: id === 'plot' ? 2.2 : 3.2 } }),
    ...FOLK.map((f) => ({ x: f.x, z: f.z, r: f.r * 0.9 })),
    ...TREES.map(([x, z, s]) => { const [a, b] = at(x, z); return { x: a, z: b, r: s * 0.36 } }),
    ...LAMPS.map(([x, z]) => { const [a, b] = at(x, z); return { x: a, z: b, r: 0.14 } }),
    ...water,
  ],
  spots: [
    { id: 'home', x: -20, z: 9.6, r: 0.8, h: 2.2, name: l('回飞船', 'Back to the ship'), act: { go: 'ship' } },
    { id: 'plane', x: dock.step[0], z: dock.step[1], r: 0.7, h: 2.4, name: l('坐飞机回码头', 'Fly back to the quay'), at: { x: dock.x, z: dock.z, w: 2, d: 2, h: 1.6, y: -1 }, act: { fly: 'quay' } },
    ...spotsOf(FOLK),
    ...homes,
  ],
}
