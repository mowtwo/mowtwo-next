import type { Block, Spot } from './game.ts'
import { l } from './cast.ts'

/** A school on top of a mountain. Not on the star map: you have to come across the way up. Still being fitted out. */
export const PEAK: [number, number] = [15.6, 11.2]
export const CRATES: { x: number; z: number; s: number; turn: number }[] = [{ x: -6.8, z: -3.6, s: 1.3, turn: 0.2 }, { x: -8.3, z: -3.9, s: 1, turn: -0.3 }, { x: -7.4, z: -5.1, s: 1.1, turn: 0.6 }, { x: 5.6, z: -3.9, s: 1.2, turn: -0.15 }, { x: 11.6, z: 6.6, s: 1.1, turn: 0.4 }]
export const PEAK_BLOCKS: Block[] = [
  { x: 0, z: -9.6, w: 20, d: 4.2 }, { x: -12.6, z: -7.4, r: 3.5 }, { x: 13, z: -7.2, w: 5.6, d: 7.4 },
  ...CRATES.map((c) => ({ x: c.x, z: c.z, r: c.s * 0.62 })),
  { x: 13.5, z: 1.4, w: 4.2, d: 7 }, { x: 0, z: -2.6, r: 0.4 }, { x: 8.6, z: 2.2, r: 0.95 }, { x: -9.6, z: 7.9, r: 0.3 },
  // the board across the way in, and the top of the stairs
  { x: 0, z: 2.6, w: 3, d: 0.5 }, { x: -3.5, z: 11, r: 0.35 }, { x: 3.5, z: 11, r: 0.35 }, { x: -12.6, z: -0.6, w: 0.4, d: 1.6 },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, act: { say: lines } })
export const PEAK_SPOTS: Spot[] = [
  { id: 'home', x: -12.4, z: 8.4, r: 0.9, h: 2.2, name: l('回飞船', 'Back to the ship'), act: { go: 'ship' } },
  { ...say('board', 0, 3.6, 2.5, l('施工告示', 'Notice'), l('本学府还没有装修完。', 'This school is not finished yet.'), l('老师和同学正在运来的路上，快递显示：已到达山脚。', 'The teachers and students are on their way up. Tracking says: arrived at the foot of the hill.'), l('预计完工时间：下学期。每个学期都这么写。', 'Expected to open: next term. It says that every term.')), at: { x: 0, z: 2.6, w: 1.5, d: 0.3, h: 2 } },
  { ...say('stairs', 0, 9.9, 1.6, l('往下看', 'Look down'), l('两百五十六级台阶。画在上面的锦鲤，每天都比你先到山顶。', 'Two hundred and fifty-six steps. The carp painted on them gets to the top before you, every day.'), l('下山买早饭十分钟，上山吃完早饭一小时。', 'Ten minutes down for breakfast. An hour back up, and you are hungry again.')), see: { look: [0, -8.5, 25], eye: [0.9, 5.2, 11.6] } },
  { ...say('banyan', 8.6, 3.9, 3, l('大榕树', 'Banyan'), l('榕城的树，胡子比谁都长。', 'Trees round here have longer beards than anybody.'), l('考试前拍三下树干，据说有用。树皮已经秃了一块。', 'Pat it three times before an exam. One side has gone bald.')), at: { x: 8.6, z: 2.2, w: 1, d: 1, h: 2.6 } },
  { ...say('crate', -6.6, -2.2, 1.8, l('还没拆的箱子', 'Unopened crates'), l('箱子上写着：人物，轻放，朝上。', 'It says: PEOPLE. FRAGILE. THIS WAY UP.'), l('里面有人在背书，声音很小。', 'Somebody inside is reciting something, very quietly.')), at: { x: -7.4, z: -4.1, w: 1.4, d: 1, h: 1.3 } },
  { id: 'dorm', x: 10.7, z: 1.9, r: 0.55, h: 2.6, name: l('进东区宿舍', 'Into the east dormitory'), act: { go: 'dorm' }, at: { x: 11.5, z: 1.9, w: 0.25, d: 0.8, h: 2.3 } },
  { ...say('hall', 3.2, -6.8, 2.6, l('教学楼', 'The main building'), l('钟永远停在七点五十九分。上课永远还差一分钟。', 'The clock always says 7:59. There is always one minute left.'), l('电梯正在维修。它建好的那天就在维修。', 'The lift is out of order. It was out of order the day they built it.')), at: { x: 3.2, z: -8, w: 1.5, d: 0.5, h: 2.6 } },
  { ...say('view', 13.6, 9.4, 1.6, l('看江', 'The river'), l('江边那座小石塔，几百年来一直在给船指路。', 'The little stone tower has been telling ships where to go for centuries.'), l('雾大的时候，全校都住在天上。', 'When the mist comes in, the whole school lives in the sky.')), see: { look: [30, -9, 46], eye: [12.6, 2.4, 8.2] } },
]
