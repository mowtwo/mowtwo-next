import { PERSON } from './person.ts'
import type { AreaRules, Block, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** The east dormitory: a corridor with eleven doors, four of which open. Four is flooded, six is not for you. */
/** wide enough for two people with buckets to pass, and a third asleep on a camp bed */
/** `x`: how far it goes west, and how far east on the fourth floor; `e`: how far east on the fifth */
export const HALL = { x: 16.6, z: 2.4, h: 3.1, e: 32.4 }
/** rooms on the far side at these x; the open one is third */
export const DOORS = [-12, -4, 4, 12, 20, 28]
/** even numbers are across the corridor, and there is no 512: that is where the taps are */
export const across = (n: 4 | 5) => (n === 5 ? DOORS.slice(0, 5) : DOORS.slice(0, 4)).map((x) => x + 1.8)
export const number = (floor: number, i: number, back: boolean) => `${floor}${String(i * 2 + (back ? 2 : 1)).padStart(2, '0')}`
/** three more that open. `back`: on the south side, so everything is turned round */
export type Dig = { n: string; x: number; back: boolean }
export const DIGS: Dig[] = [{ n: '501', x: -12, back: false }, { n: '502', x: -10.2, back: true }, { n: '503', x: -4, back: false }]
/** a place in one of them, given as if it were ours */
const inDig = (d: Dig, x: number, z: number): [number, number] => (d.back ? [d.x - x, -z] : [d.x + x, z])
/** `back` is the glass; the balcony goes on to `rail` */
export const OURS = { x: 4, w: 7.8, back: -10.4, front: -2.55, rail: -13.1 }
/** the only one ever in; the other four have beds and are out */
export const MATES: Folk[] = [
  { id: 'upstairs', x: 5.65, z: -9.35, yaw: -0.4, r: 0.42, h: 2.2, name: l('自称来自六楼的瞌睡天才', 'The sleepy genius who says they live on six'), sound: 'rift', lines: [l('Zzz……（屏幕上：胜利）', 'Zzz… (on the screen: VICTORY)'), l('嗯？又赢了？我刚刚睡着了', 'Hm? Won again? I was asleep'), l('我住六楼。困了就下来睡，六楼太吵', 'I live on six. I come down here to sleep. It is noisy up there'), l('这关我梦里打过，左边有隐藏门', 'I played this level in a dream. Hidden door on the left'), l('段位？六楼没有段位，只有名次', 'My rank? There are no ranks on six. Only places'), l('……你们五楼，也有 505 吗？Zzz', '…So there is a 505 down here as well? Zzz')] },
]
/** left from the door, then right: whose is whose */
const OWNERS: { id: string; s: 1 | -1; z: number; name: Spot['name']; lines: Spot['name'][] }[] = [
  { id: 'coder', s: -1, z: -4.2, name: l('左边靠门的床位', 'Left, by the door'), lines: [l('这个床位住着一只会编程的猫。', 'A cat who codes lives here.'), l('屏幕上贴着便条：「在我电脑上是好的，喵。」', 'A note on the screen: “Works on my machine, meow.”')] },
  { id: 'me', s: -1, z: -7.6, name: l('左边靠里的床位', 'Left, at the back'), lines: [l('粉红色的沙发，全宿舍就这一张。', 'A pink sofa. The only one in the building.'), l('这个床位的主人，后来做了这个网站。', 'Whoever had this bed went on to make this website.')] },
  { id: 'lifter', s: 1, z: -7.6, name: l('右边靠里的床位', 'Right, at the back'), lines: [l('这个床位住着一只会举重的鼠。', 'A mouse who lifts lives here.'), l('地上的哑铃没人搬得动，扫地都绕着走。', 'Nobody else can shift the dumbbell. The broom goes round it.')] },
  { id: 'cop', s: 1, z: -4.2, name: l('右边靠门的床位', 'Right, by the door'), lines: [l('这个床位住着一位喜欢开坦克的交警。', 'A traffic officer with a soft spot for tanks lives here.'), l('桌上的坦克停得很正，压着一张空白罚单。', 'The tank on the desk is parked dead straight, on top of a blank ticket.')] },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.5, h, name, act: { say: lines } })
const SHUT: Record<string, Spot['name']> = {
  '507': l('507：外卖堆了三天，都是同一家的。', '507: three days of takeaway, all from the same place.'),
  '504': l('504：敲门没人应，但灯刚刚关掉。', '504: nobody answers, but the light just went out.'),
  '506': l('506：据说住着全校起得最早的人，没人见过他。', '506: home of the earliest riser in school. Nobody has ever been up to see it.'),
  '509': l('509：门缝里塞着七张寻物启事，找的都是同一只袜子。', '509: seven notices under the door, all looking for the same sock.'),
  '510': l('510：里面在开黑，每隔两分钟喊一次“我的我的”。', '510: a team game is on. Every two minutes somebody shouts “my bad, my bad”.'),
  '511': l('511：走廊尽头，信号最差，所以这间的人成绩最好。', '511: end of the corridor, no signal at all. Best marks on the floor.'),
  '508': l('508：离开水房最近，所以门口永远是湿的。', '508: nearest the hot-water room, so the doorstep is never dry.'),
}
const north = (n: number): Spot[] => DOORS.flatMap((x, i) => { const id = number(n, i, false); return SHUT[id] ? [{ ...say(`r${id}`, x, -1.8, 2.3, l(id, id), SHUT[id]), at: { x, z: -2.5, w: 0.55, d: 0.15, h: 2.1 } }] : [] })
const south = (n: number): Spot[] => across(5).flatMap((x, i) => { const id = number(n, i, true); return SHUT[id] ? [{ ...say(`r${id}`, x, 1.8, 2.3, l(id, id), SHUT[id]), at: { x, z: 2.5, w: 0.55, d: 0.15, h: 2.1 } }] : [] })
const bed = (x: number, z: number): Block => ({ x, z, w: 1.15, d: 2.3 })
/** what people leave outside their doors */
export const KERB = [{ id: 'shoes', x: -6.2, z: 2.1, w: 1.5 }, { id: 'shoes', x: 0, z: -2.1, w: 1.5 }, { id: 'water', x: 1.8, z: 2.1, w: 1 }, { id: 'loot', x: 9.8, z: 2.1, w: 1.7 }, { id: 'bike', x: -8, z: -2.05, w: 1.7 }, { id: 'hose', x: 8, z: -2.25, w: 0.9 }, { id: 'shoes', x: 16.4, z: -2.1, w: 1.5 }, { id: 'shoes', x: 25, z: 2.1, w: 1.5 }, { id: 'bike', x: 24, z: -2.05, w: 1.7 }]
/** the two beds somebody has told us about, and a word on the rest */
const lodgers = (d: Dig): Spot[] => {
  const spot = (id: string, x: number, z: number, h: number, name: Spot['name'], thing: [number, number, number, number], ...lines: Spot['name'][]): Spot => { const [a, b] = inDig(d, x, z); const [p, q] = inDig(d, thing[0], thing[1]); return { ...say(id, a, b, h, name, ...lines), at: { x: p, z: q, w: thing[2], d: thing[3], h: 2 } } }
  if (d.n === '503') return [
    spot('deep503', -1.7, -7.3, 2.3, l('503 · 左边靠里的床位', '503 · left, at the back'), [-3.2, -7.6, 0.5, 1.1], l('这个床位住着一位开深海蓝轿车的人。墙上的钥匙按一下，楼下会呱一声。', 'Somebody with a deep blue car sleeps here. Press the key on the wall and something downstairs goes ribbit.'), l('桌上的车模也有两挡：一挡跑得飞快，一挡怪叫。', 'The model on the desk has two gears as well: one is quick, one makes a noise.')),
    spot('cans503', 0.75, -8.6, 1.7, l('罐子塔', 'A tower of cans'), [0.75, -9.75, 1, 0.3], l('左边金罐，右边蓝罐，中间是还没睡的人。', 'Gold on the left, blue on the right, and in between, people who have not slept.'), l('谁碰倒谁去楼下买一箱。塔已经三个月没倒过，也没人敢开窗。', 'Whoever knocks it over buys the next crate. It has stood for three months. Nobody dares open the window.')),
    spot('sing503', 1.7, -4.2, 2.3, l('503 的麦霸', 'The singer of 503'), [3.2, -4.2, 0.5, 1.1], l('人不在，伴奏还在放。每一句都差半个音，说明上次录的就是他。', 'He is out; the backing track is not. Every line is half a note off, so that must be him on it.'), l('隔壁 501 送来一箱泡面，附言：求你们睡觉。', 'A box of noodles from 501 next door, with a note: please, sleep.')),
  ]
  return d.n === '502'
    ? [
      spot('feather', -1.7, -7.3, 2.3, l('502 · 左边靠里的床位', '502 · left, at the back'), [-3.2, -7.6, 0.5, 1.1], l('这个床位住着一位随时能开一局羽毛球的人。墙上三把拍子，每把都有名字。', 'Somebody who can start a game of badminton anywhere sleeps here. Three rackets on the wall, each with a name.'), l('桌上的车模擦得比桌子干净。', 'The model car on the desk is a good deal cleaner than the desk.')),
      spot('net502', 0.3, -9.2, 1.7, l('宿舍里的球网', 'A net, indoors'), [0.33, -9.95, 1.2, 0.1], l('规则：打到吊扇算得分，打到人算道歉。', 'House rules: the fan is a point, a person is an apology.'), l('楼下上来敲过三次门。第三次他带了拍子。', 'Downstairs has come up to complain three times. The third time he brought a racket.')),
      spot('r502', 1.7, -4.2, 2.3, l('502 的室友', 'The others in 502'), [3.2, -4.2, 0.5, 1.1], l('都出去打球了。床上留着一张排队表，排到了下周四。', 'All out playing. There is a rota on the bed, full until Thursday week.')),
    ]
    : [
      spot('sights', 1.7, -4, 2.3, l('501 · 右边靠门的床位', '501 · right, by the door'), [3.2, -4.2, 0.5, 1.1], l('这个床位住着一位开镜之前先憋气的人。', 'Somebody who holds their breath before aiming sleeps here.'), l('桌上两个头盔：一个打仗戴，一个骑电动车戴。', 'Two helmets on the desk: one for the war, one for the scooter.')),
      spot('crate', -0.9, -8.7, 1.7, l('战地补给箱', 'A supply crate'), [-0.9, -9.6, 0.45, 0.35], l('里面是泡面。这在 501 就是弹药。', 'Instant noodles. In 501 that counts as ammunition.'), l('箱底贴着一张纸：战场开了，星图上「彩弹战场」。四对四，缺你一个。', 'A slip at the bottom: the paint yard is open, it is on the star map. Four a side, and they are one short.')),
      spot('charge', 0.7, -3.5, 1.4, l('正在充电的电瓶', 'A battery, charging'), [1.2, -3.1, 0.2, 0.2], l('门口贴着“禁止飞线充电”。这根线确实没有飞，它是爬进来的。', 'The notice says no flying leads. This one did not fly. It crawled.')),
    ]
}
export const dorm: AreaRules = {
  id: 'dorm', folk: PERSON, name: l('东区宿舍 · 五楼', 'East dormitory, fifth floor'), half: [HALL.e - 0.4, 12.75], north: 12.9, south: 3.8, roof: 2.95, spawn: [14.2, 0, -Math.PI / 2],
  blocks: [
    // everything that is not corridor, 501, 502, 503 or ours
    { x: -24.4, z: 0, w: 16.4, d: 27 }, { x: -15.2, z: 7.7, w: 2.2, d: 10.5 }, { x: 13.2, z: 7.7, w: 39, d: 10.5 }, { x: -16.4, z: -7.8, w: 1, d: 10.5 }, { x: -8, z: -7.8, w: 0.2, d: 10.5 }, { x: 0, z: -7.8, w: 0.2, d: 10.5 }, { x: 20.4, z: -7.8, w: 25, d: 10.5 },
    ...DIGS.flatMap((d) => ([[-2.3, -2.55, 3.2, 0.2], [2.3, -2.55, 3.2, 0.2], [-2.45, -10.4, 3, 0.16], [2.45, -10.4, 3, 0.16], [-3.2, -4.2, 1.15, 2.3], [-3.2, -7.6, 1.15, 2.3], [3.2, -4.2, 1.15, 2.3], [3.2, -7.6, 1.15, 2.3], ...(d.back ? [[0.33, -9.95, 2.5, 0.12]] : d.n === '503' ? [[0.75, -9.8, 2, 0.4], [-1.1, -9.7, 0.6, 0.5]] : [[-0.9, -9.6, 0.8, 0.5], [1.55, -9.7, 1.9, 0.36]])] as const).map(([x, z, w, h]): Block => { const [a, b] = inDig(d, x, z); return { x: a, z: b, w, d: h } })),
    // our own front wall with the door left out, and the glass with the balcony door open
    { x: 1.7, z: -2.55, w: 3.2, d: 0.2 }, { x: 6.3, z: -2.55, w: 3.2, d: 0.2 }, { x: 1.55, z: -10.4, w: 3, d: 0.16 }, { x: 6.45, z: -10.4, w: 3, d: 0.16 },
    // on the balcony: washing machine, basins, and the smallest room
    { x: 0.7, z: -12.4, w: 1.1, d: 1.1 }, { x: 0.5, z: -11.2, w: 0.75, d: 1.1 }, { x: 6.95, z: -11.8, w: 2, d: 2.6 },
    // along the corridor
    ...KERB.map(({ x, z, w }) => ({ x, z, w, d: 0.5 })),
    bed(0.78, -4.2), bed(0.78, -7.6), bed(7.22, -4.2), bed(7.22, -7.6), ...MATES.map((f) => ({ x: f.x, z: f.z, r: f.r * 0.85 })),
    ...[[1.55, -4.2, 0.27], [1.67, -7.6, 0.38], [6.45, -4.2, 0.27], [6.45, -7.6, 0.27]].map(([x, z, r]) => ({ x, z, r })),
  ],
  spots: [
    { id: 'home', x: 15.4, z: 0, r: 0.6, h: 2.2, name: l('下楼，出宿舍', 'Down and out'), act: { go: 'peak' } },
    { ...say('six', -15.3, -1.2, 2.3, l('上六楼', 'Up to six'), l('前面的区域，以后再来解锁吧！', 'You can unlock this area later!'), l('（楼上传来拖椅子的声音。六楼没有椅子。）', '(Somebody drags a chair upstairs. There are no chairs on six.)')), at: { x: -16.4, z: -1.2, w: 0.3, d: 0.9, h: 2.2 } },
    { id: 'four', x: -15.3, z: 1.2, r: 0.5, h: 1.6, name: l('下四楼', 'Down to four'), act: { go: 'dorm4' }, at: { x: -16.4, z: 1.2, w: 0.3, d: 0.9, h: 1.2 } },
    { id: 'ring', x: 4, z: -5.9, r: 0.55, h: 1.6, name: l('地上的神秘传送阵', 'A strange circle on the floor'), act: { say: [l('地砖下面在发光。瞌睡天才说：那是通往另一间宿舍的。', 'The tiles are glowing. The sleepy one says it goes to another dormitory.')], then: 'b117' }, quiet: true, see: { look: [4, 0.1, -6.1], eye: [4, 2.4, -3.4] } },
    ...OWNERS.map((o): Spot => ({ id: o.id, x: 4 + o.s * 1.7, z: o.z + 0.2, r: 0.45, h: 2.3, name: o.name, act: { say: o.lines }, at: { x: 4 + o.s * 3.2, z: o.z, w: 0.5, d: 1.1, h: 2.1 }, see: { look: [4 + o.s * 3.1, 1.1, o.z], eye: [4 + o.s * 0.2, 1.8, o.z + (o.z > -5 ? -1 : 1.1)] } })),
    ...north(5), ...south(5), ...spotsOf(MATES), ...DIGS.flatMap(lodgers),
    { ...say('scoot', 24, -1.2, 1.7, l('停在走廊的车', 'Parked in the corridor'), l('墙上贴着：电动车禁止上楼。旁边画了个箭头：自行车也是。', 'A notice: no scooters upstairs. An arrow, added later: nor bicycles.'), l('车主留言：它是自己骑上来的。', 'A note from the owner: it came up by itself.')), at: { x: 24, z: -2.05, w: 0.8, d: 0.3, h: 1.2 } },
    { ...say('owl', 4, -3.45, 2.7, l('505 的门后', 'Behind the door of 505'), l('猫头鹰送来的不是录取通知书，是外卖。', 'The owl did not bring a letter of admission. It brought dinner.'), l('门后立着一把扫帚。轮到谁扫地，谁就说它是飞行课教具。', 'A broom by the door. Whoever’s turn it is says it is for flying lessons.')), quiet: true },
    // the balcony, as every dormitory has one
    { ...say('washer', 1.75, -12.35, 1.5, l('洗衣机', 'The washing machine'), l('剩余时间：1 分钟。这一分钟已经显示了二十分钟。', 'Time left: one minute. It has said that for twenty minutes.'), l('盖子上贴着：洗完请及时拿走。下面有人回：先把你的拿走。', 'A note on the lid: take your washing out. Underneath: you first.')), at: { x: 0.7, z: -12.4, w: 0.5, d: 0.5, h: 1.1 } },
    { ...say('basin', 1.65, -11.2, 1.6, l('洗漱台', 'The basins'), l('四个杯子，五把牙刷。没人承认第五把是谁的。', 'Four cups, five toothbrushes. Nobody will own up to the fifth.')), at: { x: 0.5, z: -11.2, w: 0.35, d: 0.5, h: 1.5 } },
    { ...say('loo', 5.25, -11.75, 2.3, l('独立卫浴', 'The bathroom'), l('门锁着，里面在放歌，还是单曲循环。', 'Locked. There is a song on in there, over and over.'), l('“马上好！”他二十分钟前也是这么说的。', '“Nearly done!” That is also what he said twenty minutes ago.')), at: { x: 6, z: -11.75, w: 0.2, d: 0.6, h: 2.1 } },
    { ...say('night', 3.5, -12.4, 1.7, l('阳台外面', 'Out over the rail'), l('山下的灯是夜市。楼上有人用绳子吊下来一个篮子，里面写着：帮带一份炒粉。', 'The lights down there are the night market. A basket comes down on a string from upstairs. The note says: fried noodles, please.'), l('晾着的衣服滴着水，正好滴在四楼的被子上。', 'The washing drips. It lands exactly on the fourth floor’s quilt.')), see: { look: [3.6, 0.3, -20], eye: [3.6, 1.9, -11.9] } },
    // and what is out in the corridor
    { ...say('water', 1.8, 1.15, 1.7, l('饮水机', 'The water machine'), l('热水：0 度。冷水：也是 0 度。', 'Hot: nought degrees. Cold: also nought.'), l('桶空了三天，大家都说自己刚换过。', 'Empty for three days. Everybody says they changed it last.')), at: { x: 1.8, z: 2.2, w: 0.4, d: 0.3, h: 1.4 } },
    { ...say('loot', 9.8, 1.15, 1.8, l('宿管阿姨没收的东西', 'What the warden took away'), l('小火锅、电饭煲、卷发棒，还有一台电磁炉。底下写着：放假来领。', 'A hotpot, a rice cooker, curling tongs, an induction hob. The label says: collect at the end of term.'), l('电饭煲是热的。阿姨说她只是检查一下。', 'The rice cooker is warm. She says she was only checking it.')), at: { x: 9.8, z: 2.2, w: 0.8, d: 0.3, h: 1.4 } },
  ],
}
export const dorm4: AreaRules = {
  id: 'dorm4', name: l('东区宿舍 · 四楼', 'East dormitory, fourth floor'), half: [HALL.x - 0.4, 2.05], north: 5.4, south: 5.3, roof: 2.95, spawn: [-13.9, 0, Math.PI / 2],
  blocks: [{ x: 7, z: 0, w: 18.8, d: 6 }],
  spots: [
    { id: 'up', x: -15.3, z: -1.2, r: 0.5, h: 2.3, name: l('回五楼', 'Back up to five'), act: { go: 'dorm' }, at: { x: -16.4, z: -1.2, w: 0.3, d: 0.9, h: 2.2 } },
    { ...say('pile', -3, 0, 2.2, l('过不去', 'No way through'), l('四楼水管爆了，床垫、桌子全堆在走廊上晾着。', 'A pipe burst on four. Everybody’s mattress is out here drying.'), l('告示：预计明天修好。日期是去年写的。', 'Notice: fixed by tomorrow. Dated last year.')), at: { x: -2, z: 0, w: 0.5, d: 1, h: 1.8 } },
    { ...say('r401', -12, -1.7, 2.3, l('401', '401'), l('401：地上有水，水里有拖鞋，拖鞋里有一条小鱼。', '401: water on the floor, a slipper in the water, a small fish in the slipper.')), at: { x: -12, z: -2.5, w: 0.55, d: 0.15, h: 2.1 } },
  ],
}
