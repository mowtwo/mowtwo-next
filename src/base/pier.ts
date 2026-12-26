import { l } from './cast.ts'
import type { Block, Spot } from './game.ts'

/** A long walk out over the water from the quay, and a deck at the end where the festivals are kept between times. */
export const PIER = { w: 1.6, from: 4.4, deck: 11.5, end: 17, dx: 6.5 }
export const PIER_BLOCKS: Block[] = [
  { x: 0, z: -10.5, w: 20, d: 12.6 }, ...[-1, 1].flatMap((s) => [{ x: s * 5.2, z: 7.9, w: 7.2, d: 7.4 }, { x: s * 7.75, z: 14.3, w: 2.6, d: 6 }]),
  { x: -5, z: 13.1, r: 0.95 }, { x: 4.7, z: 13, r: 0.75 }, { x: -4.4, z: 16, r: 0.7 }, { x: 2.3, z: 12.1, w: 1.3, d: 0.25 }, { x: 0.2, z: 16.5, w: 1.7, d: 0.5 }, ...[-1, 1].map((s) => ({ x: s * 1.72, z: 11.8, r: 0.14 })),
]
const say = (id: string, x: number, z: number, h: number, at: Spot['at'], name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, at, act: { say: lines } })
export const PIER_SPOTS: Spot[] = [
  { id: 'plane', x: 1.05, z: 7.7, r: 0.6, h: 2.5, name: l('水上飞机：去小玩具岛', 'Seaplane to the island of toys'), at: { x: 4.9, z: 7.7, w: 2, d: 2, h: 1.6, y: -0.4 }, act: { fly: 'toys' } },
  say('board', 2.3, 12.9, 2.6, { x: 2.3, z: 12.1, w: 0.7, d: 0.15, h: 2 }, l('海上节日表', 'What is on, and when'), l('官网的节日都排在这块板上。日子一到，码头那边就开拍。', 'Every festival on the site is on this board. When the day comes, they film it on the quay.'), l('没有「加班节」。它每天都过，排不进去。', 'Overtime Day is not on it. It is every day, so there was no room.')),
  say('light', -3.6, 13.5, 3, { x: -5, z: 13.1, w: 0.7, d: 0.7, h: 4 }, l('灯塔', 'The lighthouse'), l('给晚归的船照路，也给半夜还在改样式的人照一照。', 'It lights the way for boats coming home late, and for people still fixing the CSS at midnight.')),
  say('moon', 3.4, 13.5, 2.6, { x: 4.7, z: 13, w: 0.6, d: 0.6, h: 2 }, l('中秋的月亮', 'The mid-autumn moon'), l('平时收在这里充电，八月十五再挂回天上去。', 'Kept here on charge. It goes back up on the fifteenth of the eighth.')),
  say('tree', -3.2, 15.6, 2.6, { x: -4.4, z: 16, w: 0.5, d: 0.5, h: 2 }, l('用浮球挂的圣诞树', 'A Christmas tree hung with floats'), l('岛上没有松树，就用渔网和浮球搭了一棵，顶上是海星。', 'No firs on the island, so it is fishing net and floats, with a starfish on top.')),
  say('bench', 0.2, 15.7, 1.5, { x: 0.2, z: 16.5, w: 0.8, d: 0.2, h: 0.8 }, l('坐下看海', 'Sit and look at the sea'), l('风很大，手机信号很小。正好。', 'Plenty of wind and hardly any signal. Just right.')),
]
