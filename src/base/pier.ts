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
  { id: 'board', x: 2.3, z: 12.9, r: 0.6, h: 2.6, name: l('海上节日表：挑一个彩排', 'What is on, and when: rehearse one'), at: { x: 2.3, z: 12.1, w: 0.7, d: 0.15, h: 2 }, act: { show: null } },
  { id: 'fu', x: -1.1, z: 12.5, r: 0.5, h: 3.2, name: l('倒着的福：彩排春节', 'The upside-down 福: rehearse New Year'), at: { x: 0, z: 11.8, w: 1.7, d: 0.15, h: 3 }, act: { show: 'spring' } },
  { id: 'dragon', x: -1.05, z: 9, r: 0.5, h: 2, name: l('龙舟：彩排端午', 'The dragon boat: rehearse the races'), at: { x: -4.1, z: 8, w: 0.6, d: 2.2, h: 1.4, y: -0.4 }, act: { show: 'dragonboat' } },
  say('light', -3.6, 13.5, 3, { x: -5, z: 13.1, w: 0.7, d: 0.7, h: 4 }, l('灯塔', 'The lighthouse'), l('给晚归的船照路，也给半夜还在改样式的人照一照。', 'It lights the way for boats coming home late, and for people still fixing the CSS at midnight.')),
  { id: 'moon', x: 3.4, z: 13.5, r: 0.6, h: 2.6, name: l('正在充电的月亮：彩排中秋', 'The moon, on charge: rehearse mid-autumn'), at: { x: 4.7, z: 13, w: 0.6, d: 0.6, h: 2 }, act: { show: 'midautumn' } },
  { id: 'tree', x: -3.2, z: 15.6, r: 0.6, h: 2.6, name: l('浮球圣诞树：彩排圣诞', 'A tree of floats: rehearse Christmas'), at: { x: -4.4, z: 16, w: 0.5, d: 0.5, h: 2 }, act: { show: 'xmas' } },
  say('bench', 0.2, 15.7, 1.5, { x: 0.2, z: 16.5, w: 0.8, d: 0.2, h: 0.8 }, l('坐下看海', 'Sit and look at the sea'), l('风很大，手机信号很小。正好。', 'Plenty of wind and hardly any signal. Just right.')),
]
