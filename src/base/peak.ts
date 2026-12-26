import type { AreaRules, Block, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'
import { AXIS, BOOKS, COMB, DRUM, EAST, EAT, HOOPS, HOUSES, out, POOLS, slant, SOUTH, TRACK } from './campus.ts'

/** A school on top of a mountain. Not on the star map: you have to come across the way up. */
export const PEAK: [number, number] = [28, 18.8]
export const CAMPUS: Folk[] = [
  { id: 'guard', x: -15.6, z: 17.4, yaw: 2.6, r: 0.45, h: 2, name: l('门口的保安大爷', 'The old man at the gate'), sound: 'shout', lines: [l('你是谁？你从哪里来？你要到哪里去？', 'Who are you? Where do you come from? Where are you going?'), l('这三个问题，哲学系四年都没答上来', 'Philosophy have had four years and still cannot answer those'), l('外卖放这里。奶茶我帮你看着（少了一口）', 'Leave deliveries here. I will mind your tea (it is one sip short)')] },
  { id: 'late', x: -11.9, z: 8.6, yaw: 3.6, r: 0.42, h: 2, name: l('叼着面包赶早八的同学', 'Late for eight o’clock, toast in mouth'), sound: 'swing', lines: [l('唔唔唔！（早八要迟到了）', 'Mmf mmf mmf! (late for the eight o’clock)'), l('据说在拐角撞到人，就会开始一段故事', 'They say if you bump into somebody at a corner, a story starts'), l('我撞了三年，只撞到过保安', 'Three years of corners. I have only ever hit the guard')] },
  { id: 'ace', x: -5.6, z: -3.6, yaw: 0.9, r: 0.45, h: 2.1, name: l('自称天才的红头发 10 号', 'Number ten, red hair, self-declared genius'), sound: 'shout', lines: [l('因为我是天才！', 'Because I am a genius!'), l('左手只是辅助', 'The left hand is only there to help'), l('两万个球？这点小事，今天投完', 'Twenty thousand shots? I will have it done by tonight')] },
  { id: 'ladle', x: 14.7, z: -6.9, yaw: -0.5, r: 0.48, h: 2, name: l('食堂打菜的阿姨', 'The canteen lady'), sound: 'clang', lines: [l('（勺子舀起满满一勺，抖了三下）', '(a full ladle. She shakes it three times)'), l('我手没抖，是勺子它自己有想法', 'I am not shaking. The ladle has views'), l('孩子，多吃点！（还是那两块肉）', 'Eat up, dear! (it is the same two pieces of meat)')] },
  { id: 'cat', x: -12.1, z: 12.2, yaw: -1.1, r: 0.4, h: 1, name: l('全校最胖的学长（猫）', 'The largest senior on campus (a cat)'), sound: 'hum', lines: [l('喵。（它在这里读了八年）', 'Meow. (eighth year here)'), l('喵？（没有火腿肠就别摸）', 'Meow? (no sausage, no stroking)'), l('（它翻了个身，挡住了整条路）', '(it rolls over and blocks the path)')] },
  { id: 'laps', x: 0.7, z: 7.2, yaw: 0.6, r: 0.42, h: 2, name: l('跑八百米的同学', 'Eight hundred metres, last lap'), sound: 'swing', lines: [l('还有……几圈……（才跑了半圈）', 'How many… more… (this is half of the first)'), l('校园跑软件说我现在在海里', 'The running app says I am in the sea'), l('我不是在跑步，我是在追食堂最后一份红烧肉', 'I am not running. I am after the last plate of braised pork')] },
]
const inComb = (x: number, z: number) => out(COMB, x, z)
const PEAK_BLOCKS: Block[] = [
  ...HOUSES.flatMap((h) => slant(h.x, h.z, h.w, h.d, h.turn)), BOOKS, { x: DRUM.x, z: DRUM.z, r: DRUM.r }, EAT, EAST,
  ...((): Block[] => { const [x, z] = inComb(-2.3, 0); return slant(x, z, 1.3, COMB.long, COMB.turn) })(),
  ...COMB.teeth.flatMap((t) => { const [x, z] = inComb(0.3, t); return slant(x, z, 4, 1.4, COMB.turn) }),
  ...((): Block[] => { const [x, z] = [POOLS.x, POOLS.z]; return [-0.85, 0.85].flatMap((k) => { const [a, b] = out({ x, z, turn: POOLS.turn }, k, 0); return slant(a, b, POOLS.w / 2, POOLS.d, POOLS.turn) }) })(),
  // the stand along the west side of the track
  ...((): Block[] => { const [x, z] = out(TRACK, -4.6, -0.6); return slant(x, z, 1, 6, TRACK.turn) })(),
  // the ponds, the flagpole, the banyan, the hoop
  { x: AXIS + 4, z: 11.2, w: 3.6, d: 0.9 }, { x: AXIS - 2.9, z: 11.2, w: 1.6, d: 0.9 }, { x: AXIS, z: 6.6, r: 0.7 }, { x: -7, z: 1.4, r: 0.95 }, { x: HOOPS.x - 2.6, z: HOOPS.z, w: 0.4, d: 1.4 },
  // gateposts, south and east
  { x: AXIS - 2.7, z: SOUTH, r: 0.4 }, { x: AXIS + 2.7, z: SOUTH, r: 0.4 }, { x: 24.6, z: 15.4, r: 0.45 }, { x: 26.6, z: 11.6, r: 0.45 },
  // the club stall, the bicycles
  { x: -10, z: 5.1, w: 2.2, d: 0.8 }, { x: 19, z: -3.6, w: 0.9, d: 3.4 },
  ...CAMPUS.map((f) => ({ x: f.x, z: f.z, r: f.r * 0.85 })),
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, act: { say: lines } })
const [inX, inZ] = inComb(3.1, 0)
const [doorX, doorZ] = inComb(2.32, 0)
const PEAK_SPOTS: Spot[] = [
  { id: 'home', x: 23.4, z: 14.6, r: 0.9, h: 2.2, name: l('东大门：回飞船', 'East gate: back to the ship'), act: { go: 'ship' } },
  { id: 'down', x: AXIS + 1.2, z: 17.9, r: 0.6, h: 1.7, name: l('走台阶下山', 'Down the stairs'), act: { go: 'foot' } },
  { id: 'hall', x: inX, z: inZ, r: 0.7, h: 2.9, name: l('进第一教学楼', 'Into the first teaching building'), act: { go: 'lesson' }, at: { x: doorX, z: doorZ, w: 0.7, d: 0.7, h: 2.6 } },
  { id: 'dorm', x: EAST.x - 3.3, z: EAST.z, r: 0.6, h: 2.6, name: l('进东区宿舍', 'Into the east dormitory'), act: { go: 'dorm' }, at: { x: EAST.x - 2.6, z: EAST.z, w: 0.25, d: 0.8, h: 2.3 } },
  { id: 'eat', x: EAT.x + 1, z: -7, r: 0.6, h: 2.7, name: l('进食堂', 'Into the canteen'), act: { go: 'canteen' }, at: { x: EAT.x + 1, z: -7.75, w: 0.8, d: 0.15, h: 2.3 } },
  { id: 'books', x: AXIS, z: 3.7, r: 0.7, h: 2.9, name: l('进图书馆', 'Into the library'), act: { go: 'library' }, at: { x: AXIS, z: 2.9, w: 0.9, d: 0.2, h: 2.6 } },
  { id: 'studio', x: -8.5, z: 9.75, r: 0.6, h: 2.6, name: l('进学生工作室', 'Into the student studio'), act: { go: 'studio' }, at: { x: -8.5, z: 9.02, w: 0.7, d: 0.15, h: 2.2 } },
  { ...say('stairs', AXIS - 1.1, 17.9, 1.6, l('往下看', 'Look down'), l('两百五十六级台阶。画在上面的锦鲤，每天都比你先到山顶。', 'Two hundred and fifty-six steps. The carp painted on them gets to the top before you, every day.'), l('下山买早饭十分钟，上山吃完早饭一小时。', 'Ten minutes down for breakfast. An hour back up, and you are hungry again.')), see: { look: [AXIS, -8.5, 33], eye: [AXIS + 0.9, 5.2, 19.4] } },
  { ...say('banyan', -7, 2.9, 3, l('大榕树', 'Banyan'), l('榕城的树，胡子比谁都长。', 'Trees round here have longer beards than anybody.'), l('考试前拍三下树干，据说有用。树皮已经秃了一块。', 'Pat it three times before an exam. One side has gone bald.')), at: { x: -7, z: 1.4, w: 1, d: 1, h: 2.6 } },
  { ...say('clubs', -10, 4.4, 2.3, l('社团招新', 'Join a club'), l('睡觉社：报名的人都没来。他们通过了考核。', 'The Sleeping Society: nobody who signed up came. They all passed.'), l('摸鱼社：社长今天也不在。', 'The Slacking Society: the president is not in today either.'), l('变身研究会：活动时间是满月，活动地点是电话亭。', 'The Transformation Circle: meets at full moon, in a phone box.')), at: { x: -10, z: 5.1, w: 1, d: 0.4, h: 1.9 } },
  { ...say('bikes', 20.2, -3.6, 1.6, l('车棚', 'The bicycle shed'), l('一共六辆车，五辆没有坐垫。', 'Six bicycles. Five have no saddle.'), l('学校在山顶。没人知道它们是怎么上来的。', 'The school is on top of a mountain. Nobody knows how they got here.')), at: { x: 19, z: -3.6, w: 0.5, d: 1.6, h: 1.2 } },
  { ...say('flag', AXIS, 7.8, 2.2, l('校训石', 'The school motto'), l('石头上刻着四个字：来都来了。', 'Cut into the stone: WELL, YOU ARE HERE NOW.'), l('背面还有四个字：早点睡吧。', 'And on the back: GO TO BED.')), at: { x: AXIS, z: 6.7, w: 0.9, d: 0.3, h: 1.2 } },
  { ...say('pond', AXIS + 2.6, 12.2, 1.3, l('中轴线上的水池', 'The pond on the axis'), l('锦鲤三条，硬币两百多枚。期末前会再涨一波。', 'Three carp, two hundred-odd coins. The price goes up before finals.'), l('水面能照出整座图书馆。照不出你欠的书。', 'It reflects the whole library. Not the books you owe it.')), at: { x: AXIS + 4, z: 11.2, w: 1.4, d: 0.5, h: 0.4 } },
  { ...say('pool', 2.1, 0.4, 2, l('露天泳池', 'The swimming pools'), l('两个泳池，一个深一个浅，两个都写着“暂停开放”。', 'Two pools, one deep and one shallow, both of them “temporarily closed”.'), l('救生员在白棚子下面等夏天。', 'The lifeguard is under the white awning, waiting for summer.')), at: { x: 0.9, z: 1.2, w: 0.8, d: 1.2, h: 1.6 } },
  { ...say('field', 4.6, 11.4, 1.4, l('斜着的操场', 'The field that is not straight'), l('整个操场是斜的，因为山只给了这么大一块地。', 'The whole field lies at an angle: this is all the flat ground the mountain would give.'), l('弯道外面就是山崖。边线球要下山捡。', 'Beyond the bend is the drop. Throw-ins are taken from the bottom of the hill.')) },
  { ...say('round', -4.4, -8.6, 1.4, l('圆形小广场', 'The round terrace'), l('弯弯的楼抱着一个圆圆的台。跟人约在这里见面，两个人会绕着它互相找。', 'A bent building round a round terrace. Arrange to meet here and you will follow each other in circles.')) },
  { ...say('view', 9.6, 17.6, 1.6, l('看江', 'The river'), l('江边那座小石塔，几百年来一直在给船指路。', 'The little stone tower has been telling ships where to go for centuries.'), l('雾大的时候，全校都住在天上。', 'When the mist comes in, the whole school lives in the sky.')), see: { look: [38, -19, 60], eye: [9.6, 4.6, 18.4], fov: 40 } },
  ...spotsOf(CAMPUS),
]
export const peak: AreaRules = { id: 'peak', name: l('高山上的神秘学府', 'The school in the clouds'), half: PEAK, spawn: [AXIS, 16.4, Math.PI], blocks: PEAK_BLOCKS, spots: PEAK_SPOTS }

/** At the bottom of the 256 steps, where you can see all of it at once. */
export const FOOT: [number, number] = [17, 6.6]
export const LOWS: Folk[] = [
  { id: 'aunt', x: -7.4, z: -3.6, yaw: 0.3, r: 0.5, h: 2, name: l('山脚卖锅边糊的阿姨', 'Breakfast, at the bottom of the hill'), sound: 'clang', lines: [l('锅边糊配海蛎饼，吃完才有力气上山', 'Rice-batter soup and an oyster fritter. You will want them for the stairs'), l('上面的同学每天都说下来吃，一学期下来三次', 'They all say they will come down every day. Three times a term'), l('外卖？我不送。送上去就凉了，人也凉了', 'Deliver? No. It would be cold by the top, and so would I')] },
  { id: 'case', x: 2.6, z: -4.6, yaw: 2.9, r: 0.45, h: 2, name: l('拖着行李箱的新生', 'First day, one suitcase'), sound: 'swing', lines: [l('报到须知上写的是“步行可达”', 'The letter said “within walking distance”'), l('我数到一百二十级，然后忘了，从头开始数', 'I got to a hundred and twenty, forgot, and started again'), l('（箱子的轮子已经先放弃了）', '(the wheels gave up first)')] },
  { id: 'biker', x: 9.4, z: 1.6, yaw: -0.6, r: 0.5, h: 2, name: l('摩的师傅', 'Motorbike, for hire'), sound: 'shout', lines: [l('上山五块，下山也五块，后悔十块', 'Five up, five down, ten if you change your mind'), l('从东大门走盘山路，三分钟。坐稳', 'Round the back by the east gate, three minutes. Hold on')] },
]
const FOOT_SPOTS: Spot[] = [
  { id: 'climb', x: 0, z: -5.7, r: 0.8, h: 2.4, name: l('爬 256 级台阶', 'Climb the 256 steps'), act: { go: 'peak' }, at: { x: 0, z: -7, w: 1.6, d: 0.3, h: 1.6 } },
  { ...say('up', 0, 1.8, 1.7, l('抬头看整座山', 'Look up at all of it'), l('从台阶到图书馆的圆顶，整座学校都挂在山上。', 'From the steps to the glass dome, the whole school hangs on the mountain.'), l('晚上看更好看，那是还没写完作业的灯。', 'Better at night. Those are the lights of people who have not finished.')), see: { look: [4.5, 11.5, -30], eye: [2, 3.4, 11], fov: 48 } },
  { id: 'home', x: -13.4, z: 3.6, r: 0.9, h: 2.2, name: l('回小岛', 'Back to the island'), act: { go: 'isle' } },
  { ...say('stop', 13.6, -2.8, 2.3, l('256 路公交站', 'Bus stop, line 256'), l('下一班：刚走。', 'Next bus: just left.'), l('末班车九点半。之后就只剩台阶了。', 'The last one is at half past nine. After that, stairs.')), at: { x: 13.6, z: -4, w: 1.6, d: 0.4, h: 2.2 } },
  ...spotsOf(LOWS),
]
export const foot: AreaRules = {
  id: 'foot', name: l('神秘学府的山脚下', 'The foot of the mountain'), half: FOOT, spawn: [0, 3.4, Math.PI],
  blocks: [{ x: -7.4, z: -4.8, w: 3, d: 0.9 }, { x: 13.6, z: -4.2, w: 3.6, d: 0.8 }, { x: -2.6, z: -6.2, r: 0.45 }, { x: 2.6, z: -6.2, r: 0.45 }, { x: 10.6, z: 1.6, w: 0.7, d: 1.5 }, ...LOWS.map((f) => ({ x: f.x, z: f.z, r: f.r * 0.85 }))],
  spots: FOOT_SPOTS,
}
