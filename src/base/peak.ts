import type { AreaRules, Block, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** A school on top of a mountain. Not on the star map: you have to come across the way up. */
export const PEAK: [number, number] = [15.6, 11.2]
export const CAMPUS: Folk[] = [
  { id: 'guard', x: -2.6, z: 9.7, yaw: 2.6, r: 0.45, h: 2, name: l('门口的保安大爷', 'The old man at the gate'), sound: 'shout', lines: [l('你是谁？你从哪里来？你要到哪里去？', 'Who are you? Where do you come from? Where are you going?'), l('这三个问题，哲学系四年都没答上来', 'Philosophy have had four years and still cannot answer those'), l('外卖放这里。奶茶我帮你看着（少了一口）', 'Leave deliveries here. I will mind your tea (it is one sip short)')] },
  { id: 'late', x: 3.4, z: 1.2, yaw: 3.6, r: 0.42, h: 2, name: l('叼着面包赶早八的同学', 'Late for eight o’clock, toast in mouth'), sound: 'swing', lines: [l('唔唔唔！（早八要迟到了）', 'Mmf mmf mmf! (late for the eight o’clock)'), l('据说在拐角撞到人，就会开始一段故事', 'They say if you bump into somebody at a corner, a story starts'), l('我撞了三年，只撞到过保安', 'Three years of corners. I have only ever hit the guard')] },
  { id: 'ace', x: -10.6, z: 1.6, yaw: 0.9, r: 0.45, h: 2.1, name: l('自称天才的红头发 10 号', 'Number ten, red hair, self-declared genius'), sound: 'shout', lines: [l('因为我是天才！', 'Because I am a genius!'), l('左手只是辅助', 'The left hand is only there to help'), l('两万个球？这点小事，今天投完', 'Twenty thousand shots? I will have it done by tonight')] },
  { id: 'ladle', x: 10.4, z: -3.2, yaw: -0.5, r: 0.48, h: 2, name: l('食堂打菜的阿姨', 'The canteen lady'), sound: 'clang', lines: [l('（勺子舀起满满一勺，抖了三下）', '(a full ladle. She shakes it three times)'), l('我手没抖，是勺子它自己有想法', 'I am not shaking. The ladle has views'), l('孩子，多吃点！（还是那两块肉）', 'Eat up, dear! (it is the same two pieces of meat)')] },
  { id: 'cat', x: 7, z: 3.4, yaw: -1.1, r: 0.4, h: 1, name: l('全校最胖的学长（猫）', 'The largest senior on campus (a cat)'), sound: 'hum', lines: [l('喵。（它在这里读了八年）', 'Meow. (eighth year here)'), l('喵？（没有火腿肠就别摸）', 'Meow? (no sausage, no stroking)'), l('（它翻了个身，挡住了整条路）', '(it rolls over and blocks the path)')] },
]
const PEAK_BLOCKS: Block[] = [
  { x: 0, z: -9.6, w: 20, d: 4.2 }, { x: -12.6, z: -7.4, r: 3.5 }, { x: 13, z: -7.2, w: 5.8, d: 7.4 },
  { x: 13.5, z: 1.4, w: 4.2, d: 7 }, { x: 0, z: -2.6, r: 0.75 }, { x: 8.6, z: 2.2, r: 0.95 },
  { x: -3.5, z: 11, r: 0.35 }, { x: 3.5, z: 11, r: 0.35 }, { x: -12.6, z: -0.6, w: 0.4, d: 1.6 },
  // the club stall, the bicycles, two benches
  { x: -6.6, z: -4.6, w: 2.6, d: 0.9 }, { x: 6.2, z: -5.6, w: 4, d: 1.2 }, { x: -4.4, z: 4.4, w: 0.6, d: 2 }, { x: 4.6, z: 6.6, w: 0.6, d: 2 },
  ...CAMPUS.map((f) => ({ x: f.x, z: f.z, r: f.r * 0.85 })),
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, act: { say: lines } })
const PEAK_SPOTS: Spot[] = [
  { id: 'home', x: -12.4, z: 8.4, r: 0.9, h: 2.2, name: l('回飞船', 'Back to the ship'), act: { go: 'ship' } },
  { id: 'hall', x: 0, z: -6.1, r: 0.8, h: 2.9, name: l('进第一教学楼', 'Into the first teaching building'), act: { go: 'lesson' }, at: { x: 0, z: -7.9, w: 0.9, d: 0.2, h: 2.7 } },
  { id: 'dorm', x: 10.7, z: 1.9, r: 0.55, h: 2.6, name: l('进东区宿舍', 'Into the east dormitory'), act: { go: 'dorm' }, at: { x: 11.5, z: 1.9, w: 0.25, d: 0.8, h: 2.3 } },
  { id: 'eat', x: 11.4, z: -2.75, r: 0.5, h: 2.7, name: l('进食堂', 'Into the canteen'), act: { go: 'canteen' }, at: { x: 11.7, z: -3.55, w: 0.8, d: 0.15, h: 2.3 } },
  { id: 'books', x: -10.15, z: -3.65, r: 0.6, h: 2.9, name: l('进图书馆', 'Into the library'), act: { go: 'library' }, at: { x: -10.9, z: -4.8, w: 0.8, d: 0.5, h: 2.5 } },
  { ...say('stairs', 0, 9.9, 1.6, l('往下看', 'Look down'), l('两百五十六级台阶。画在上面的锦鲤，每天都比你先到山顶。', 'Two hundred and fifty-six steps. The carp painted on them gets to the top before you, every day.'), l('下山买早饭十分钟，上山吃完早饭一小时。', 'Ten minutes down for breakfast. An hour back up, and you are hungry again.')), see: { look: [0, -8.5, 25], eye: [0.9, 5.2, 11.6] } },
  { ...say('banyan', 8.6, 3.9, 3, l('大榕树', 'Banyan'), l('榕城的树，胡子比谁都长。', 'Trees round here have longer beards than anybody.'), l('考试前拍三下树干，据说有用。树皮已经秃了一块。', 'Pat it three times before an exam. One side has gone bald.')), at: { x: 8.6, z: 2.2, w: 1, d: 1, h: 2.6 } },
  { ...say('clubs', -6.6, -3.2, 2.3, l('社团招新', 'Join a club'), l('睡觉社：报名的人都没来。他们通过了考核。', 'The Sleeping Society: nobody who signed up came. They all passed.'), l('摸鱼社：社长今天也不在。', 'The Slacking Society: the president is not in today either.'), l('变身研究会：活动时间是满月，活动地点是电话亭。', 'The Transformation Circle: meets at full moon, in a phone box.')), at: { x: -6.6, z: -4.6, w: 1.2, d: 0.4, h: 1.9 } },
  { ...say('bikes', 6, -4.2, 1.6, l('车棚', 'The bicycle shed'), l('一共六辆车，五辆没有坐垫。', 'Six bicycles. Five have no saddle.'), l('学校在山顶。没人知道它们是怎么上来的。', 'The school is on top of a mountain. Nobody knows how they got here.')), at: { x: 6.2, z: -5.6, w: 1.8, d: 0.5, h: 1.2 } },
  { ...say('flag', 0, -1.2, 2.2, l('校训石', 'The school motto'), l('石头上刻着四个字：来都来了。', 'Cut into the stone: WELL, YOU ARE HERE NOW.'), l('背面还有四个字：早点睡吧。', 'And on the back: GO TO BED.')), at: { x: 0, z: -2.4, w: 0.9, d: 0.3, h: 1.2 } },
  { ...say('view', 13.6, 9.4, 1.6, l('看江', 'The river'), l('江边那座小石塔，几百年来一直在给船指路。', 'The little stone tower has been telling ships where to go for centuries.'), l('雾大的时候，全校都住在天上。', 'When the mist comes in, the whole school lives in the sky.')), see: { look: [30, -9, 46], eye: [12.6, 2.4, 8.2] } },
  ...spotsOf(CAMPUS),
]
export const peak: AreaRules = { id: 'peak', name: l('高山上的神秘学府', 'The school in the clouds'), half: PEAK, spawn: [0, 7.6, Math.PI], blocks: PEAK_BLOCKS, spots: PEAK_SPOTS }
