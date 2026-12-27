import { PERSON } from './person.ts'
import type { AreaRules, Block, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** The first teaching building, ground floor: a wide corridor, a classroom on the left, a room full of computers on the right. */
export const LH = { x: 15, z: 2.4, h: 3.3 }
/** both rooms: x from … to, and where the way in is */
export const ROOM_A = { l: -14.8, r: -0.6, door: -12.4 }
export const ROOM_B = { l: -0.4, r: 14.8, door: 1.1 }
export const NEAR = -2.55
export const FAR = -11.6
/** desks face the blackboard, which is on the left; the back row is on the right */
export const COLS = [-9.4, -7.2, -5, -2.8]
export const ROWS = [-4.1, -6.1, -8.1, -10.2]
/** long tables of computers, one screen after another */
export const LONG = [-4.9, -7.5, -10.1]
export const SCREENS = [4.6, 6.4, 8.2, 10, 11.8]

export const PUPILS: Folk[] = [
  { id: 'teacher', x: -12.7, z: -7.2, yaw: Math.PI / 2, r: 0.45, h: 2.1, name: l('还没讲完的老师', 'The teacher who has nearly finished'), sound: 'shout', lines: [l('我再讲两分钟', 'Two more minutes'), l('这是一道送分题', 'This one is free marks'), l('体育老师今天有事，这节课上数学', 'PE is off today. We are doing maths'), l('整栋楼就你们班最吵！', 'Yours is the noisiest class in the whole building!'), l('不要看窗外，窗外有答案吗？', 'Is the answer outside the window? Then stop looking there')] },
  { id: 'spy', x: -4, z: -1.75, yaw: Math.PI, r: 0.42, h: 2, from: [-5.1, -1.4], name: l('后门玻璃上的那张脸', 'The face at the back window'), sound: 'rift', lines: [l('……（他已经在这里站了十分钟）', '… (they have been standing here for ten minutes)'), l('嘘，我看看是谁在玩手机', 'Shh. I am seeing who is on their phone'), l('别出声，第四排那个要抬头了', 'Quiet. Row four is about to look up')] },
  { id: 'nap', x: -4.35, z: -8.1, yaw: -Math.PI / 2, r: 0.4, h: 1.6, from: [-4.4, -7.1], name: l('用书挡着睡觉的同学', 'The one asleep behind a book'), sound: 'hum', lines: [l('Zzz……选 C……', 'Zzz… the answer is C…'), l('我没睡，我在用眼皮思考', 'I am not asleep. I am thinking with my eyelids'), l('老师来了叫我', 'Wake me if the teacher comes')] },
  { id: 'brain', x: -8.75, z: -6.1, yaw: -Math.PI / 2, r: 0.4, h: 1.6, from: [-8.8, -5.1], name: l('说自己没复习的学霸', 'Top of the class, who did not revise'), sound: 'pick', lines: [l('完了，我昨晚一点都没看', 'I am finished. I did not look at it once'), l('这次肯定考砸了（98 分）', 'I have blown it this time (98 out of 100)'), l('最后两分？字写得不好看', 'The other two marks? Handwriting')] },
  { id: 'note', x: -6.55, z: -4.1, yaw: -Math.PI / 2, r: 0.4, h: 1.6, from: [-6.6, -3.2], name: l('帮忙传纸条的同学', 'The one who passes the notes'), sound: 'pop', lines: [l('帮忙往后传一下', 'Pass it back'), l('我没看啊。中午吃麻辣烫', 'I did not read it. It is hotpot for lunch'), l('这张已经传了三节课，没人知道是谁写的', 'This one has been going round for three lessons. Nobody knows who wrote it')] },
  { id: 'fixer', x: 13.1, z: -3.7, yaw: -0.7, r: 0.42, h: 2, name: l('格子衫机房管理员', 'The one in the checked shirt'), sound: 'whirr', lines: [l('重启试试', 'Have you tried turning it off and on again?'), l('你先别动，我什么都没干它就好了', 'Hold on. I did nothing and now it works'), l('这台不能关。没人知道它在跑什么', 'Never switch that one off. Nobody knows what it runs'), l('鞋套呢？', 'Shoe covers?')] },
  { id: 'gamer', x: 6.4, z: -6.7, yaw: Math.PI, r: 0.4, h: 1.6, from: [7.3, -6.45], name: l('切屏很快的同学', 'Fastest window-switcher in the school'), sound: 'pop', lines: [l('我在写代码（屏幕上有只苦力怕）', 'I am coding (there is a creeper on the screen)'), l('Alt 加 Tab，零点一秒', 'Alt-Tab. A tenth of a second'), l('老师能看到我们的屏幕？你怎么不早说', 'The teacher can see our screens? You might have said')] },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.55, h, name, act: { say: lines } })
const front = (r: { l: number; r: number; door: number }): Block[] => { const [a, b, c, d] = [r.l - 0.2, r.door - 0.65, r.door + 0.65, r.r + 0.2]; return [{ x: (a + b) / 2, z: NEAR, w: b - a, d: 0.2 }, { x: (c + d) / 2, z: NEAR, w: d - c, d: 0.2 }] }
export const lesson: AreaRules = {
  id: 'lesson', folk: PERSON, name: l('第一教学楼 · 一楼', 'First teaching building, ground floor'), half: [LH.x - 0.4, 11.3], south: 3.4, roof: LH.h - 0.2, spawn: [0, 0.6, Math.PI],
  blocks: [
    { x: 0, z: 7.4, w: 31, d: 9.9 }, { x: -0.5, z: -7.1, w: 0.2, d: 9.2 }, ...front(ROOM_A), ...front(ROOM_B),
    // the teacher's desk, then a desk and a chair for each
    { x: -11.6, z: -7.2, w: 0.8, d: 1.7 }, ...COLS.flatMap((x) => ROWS.map((z): Block => ({ x: x + 0.3, z, w: 1.25, d: 0.95 }))),
    ...LONG.map((z): Block => ({ x: 8.2, z: z + 0.32, w: 9, d: 1.45 })), { x: 13.9, z: -5.6, w: 1, d: 1.9 },
    ...PUPILS.filter((f) => ['teacher', 'spy', 'fixer'].includes(f.id)).map((f) => ({ x: f.x, z: f.z, r: f.r * 0.8 })),
    { x: 6.6, z: 2.15, w: 1, d: 0.5 }, { x: -6.4, z: 2.15, w: 2.2, d: 0.5 }, { x: 8.2, z: -2.2, w: 1.6, d: 0.45 },
  ],
  spots: [
    { id: 'home', x: 0, z: 1.5, r: 0.7, h: 2.5, name: l('出教学楼', 'Back outside'), act: { go: 'peak' } },
    ...spotsOf(PUPILS),
    { ...say('board', -13.6, -4.7, 2.6, l('黑板', 'The blackboard'), l('距离期末考试还有：负 3 天。', 'Days until the final exam: minus three.'), l('左下角写着“勿擦”。这两个字比学校还老。', 'In the corner: DO NOT WIPE. Those words are older than the school.')), at: { x: -14.8, z: -6.2, w: 0.1, d: 1.6, h: 2.3 }, see: { look: [-14.8, 1.75, -7.2], eye: [-10.6, 2.1, -7] } },
    { ...say('zao', -9.1, -9.15, 1.5, l('刻着字的课桌', 'A desk with a word cut into it'), l('桌角刻着一个“早”字。', 'Somebody has cut one word into the corner: EARLY.'), l('旁边还有一行小字：然而我还是迟到了。', 'And under it, smaller: and yet I was late.')), at: { x: -9.4, z: -10.2, w: 0.4, d: 0.4, h: 1 }, see: { look: [-9.45, 0.8, -10.1], eye: [-8.7, 1.85, -9.5] } },
    { ...say('seat', -1.45, -10.2, 1.7, l('靠窗倒数第一排', 'The window seat, last row'), l('这是主角的座位。', 'This is where the main character sits.'), l('坐下来看着窗外，就会有转学生走进来。座位一直空着，因为主角还没到校。', 'Look out of the window from here and a transfer student walks in. It is empty: the main character is running late.')), at: { x: -2.6, z: -10.2, w: 0.6, d: 0.4, h: 1.3 } },
    { ...say('master', 12.6, -5.7, 1.7, l('教师机', 'The teacher’s computer'), l('屏幕上有一个红色按钮：全体锁屏。', 'One red button on the screen: LOCK EVERYBODY.'), l('你按了一下，全机房同时发出了一声叹气。', 'You press it. The whole room sighs at once.')), at: { x: 13.9, z: -5.6, w: 0.4, d: 0.8, h: 1.5 } },
    { ...say('cable', 3, -8.8, 1.6, l('没插网线的那台', 'The one with no cable'), l('只有这台上不了网。', 'The only one that is not online.'), l('所以它是整个机房里唯一有人在做作业的电脑。', 'So it is the only computer in the room anybody does homework on.')), at: { x: 4.4, z: -10.1, w: 0.4, d: 0.3, h: 1.3 } },
    { ...say('lift', 13.6, 0, 2.4, l('电梯', 'The lift'), l('正在维修。它建好的那天就在维修。', 'Out of order. It was out of order the day they built it.'), l('按钮上贴着：教职工专用。教职工也在走楼梯。', 'A sign says: staff only. The staff are on the stairs as well.')), at: { x: 14.9, z: 0, w: 0.1, d: 0.9, h: 2.3 } },
    { ...say('fame', -13.6, 0, 2.3, l('光荣榜', 'The honours board'), l('第一名的照片被借走了，借条写着：拿去拜一拜。', 'The top photo is missing. The slip says: borrowed, for luck.'), l('最后一格贴着食堂阿姨，理由是“手很稳”。同学们不认同。', 'The last frame is the canteen lady, for “a steady hand”. The students dispute this.')), at: { x: -14.9, z: 0, w: 0.1, d: 1.2, h: 2.2 } },
    { ...say('tap', 6.6, 1.1, 1.6, l('开水机', 'The hot tap'), l('下课十分钟，排队九分钟，水烫一分钟。上课了。', 'Ten minutes’ break: nine in the queue, one for it to cool. There goes the bell.')), at: { x: 6.6, z: 2.2, w: 0.4, d: 0.3, h: 1.4 } },
    { ...say('covers', 8.2, -1.2, 1.4, l('鞋套箱', 'The box of shoe covers'), l('全是左脚的。', 'All of them are for the left foot.')), at: { x: 8.2, z: -2.25, w: 0.7, d: 0.25, h: 1 } },
  ],
}
