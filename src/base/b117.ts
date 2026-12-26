import { l } from './cast.ts'
import type { AreaRules, Spot } from './game.ts'

/** Another school, by the sea: six beds, six desks, nobody home. */
export const B = { x: 3.5, z: 5.4, h: 3.1 }
/** door to balcony; -1 is on your left as you come in */
export const BEDS: { id: string; s: 1 | -1; z: number; food?: true; mine?: true; name: Spot['name']; say: Spot['name'][] }[] = [
  { id: 'left1', s: -1, z: 2.9, name: l('左边靠门的床位', 'Left, by the door'), say: [l('他曾经不怎么出现在宿舍里。', 'He was hardly ever in.'), l('现在他应该还在努力地工作吧。', 'He is probably still hard at work.')] },
  { id: 'left2', s: -1, z: 0, name: l('左边中间的床位', 'Left, in the middle'), say: [l('他曾经努力过，现在也还在为了梦想努力中。', 'He worked for it then. He is still working for the dream now.')] },
  { id: 'left3', s: -1, z: -2.9, name: l('左边最里面的床位', 'Left, at the back'), say: [l('也许 505 宿舍的那个人曾经睡在这里。', 'Maybe that somebody from 505 used to sleep here.'), l('他很喜欢玩游戏。', 'He was very fond of games.')] },
  { id: 'right1', s: 1, z: 2.9, food: true, name: l('右边第一个床位', 'Right, the first one'), say: [l('他现在正在自己的家乡维护着交通秩序。', 'He keeps the traffic in order now, back in his home town.')] },
  { id: 'right2', s: 1, z: 0, food: true, mine: true, name: l('右边中间的床位', 'Right, in the middle'), say: [l('这个床位的主人，好像是这个网站的主人。', 'Whoever had this bed seems to be whoever owns this website.')] },
  { id: 'right3', s: 1, z: -2.9, food: true, name: l('右边最后面的床位', 'Right, at the back'), say: [l('他回到了自己老家最繁华的地方，', 'He went back to the busiest part of his home town,'), l('但是他并不知道自己接下来应该做一些什么。', 'but he does not know what he ought to do next.')] },
]
export const FOOD_AT = 0.72
export const b117: AreaRules = {
  id: 'b117', name: l('神秘宿舍', 'The mystery dormitory'), half: [B.x - 0.3, B.z - 0.3], roof: 2.9, spawn: [0, 3.5, Math.PI],
  blocks: BEDS.flatMap((b) => [{ x: b.s * (B.x - 0.55), z: b.z, w: 1.15, d: 2.4 }, { x: b.s * (B.x - 1.2), z: b.z - 0.25, r: 0.27 }]),
  spots: [
    { id: 'home', x: 0, z: 4.3, r: 0.7, h: 2.3, name: l('回东区宿舍', 'Back to the east dormitory'), act: { go: 'dorm' } },
    { id: 'note', x: 1.5, z: 4.75, r: 0.45, h: 2.3, name: l('门后的纸条', 'The note behind the door'), act: { say: [l('鹭岛软件学院 B117，六人间。', 'Egret Island School of Software, B117. Six beds.'), l('现在，六个人已经全部离开了。', 'All six of them have left now.')] }, at: { x: 1.5, z: 5.3, w: 0.4, d: 0.1, h: 1.9 } },
    ...BEDS.flatMap((b): Spot[] => [
      { id: b.id, x: b.s * 1.55, z: b.z - 0.35, r: 0.5, h: 2.35, name: b.name, act: { say: b.say }, at: { x: b.s * (B.x - 0.6), z: b.z - 0.35, w: 0.5, d: 0.75, h: 2.2 }, see: { look: [b.s * (B.x - 0.4), 1.25, b.z], eye: [b.s * 0.35, 1.75, b.z + 0.7] } },
      ...(b.food ? [{ id: `food${b.id}`, x: b.s * 1.95, z: b.z + FOOD_AT, r: 0.4, h: 1.25, name: l('水煮和爆浆鸡排', 'Hotpot in a bowl, and a molten chicken cutlet'), act: { say: [l('哎，这曾经是这个宿舍里面大部分人都爱吃的外卖。', 'Ah. This was the takeaway nearly everybody in this room loved.')] }, at: { x: b.s * (B.x - 0.75), z: b.z + FOOD_AT, w: 0.35, d: 0.35, h: 1.05 }, see: { look: [b.s * (B.x - 0.75), 0.82, b.z + FOOD_AT], eye: [b.s * 1.75, 1.55, b.z + FOOD_AT + 0.25] } } satisfies Spot] : []),
    ]),
    { id: 'sea', x: 0, z: -4.6, r: 0.6, h: 2.2, name: l('阳台外面', 'Out past the balcony'), act: { say: [l('海还是那片海，白鹭还是那么早起。', 'The same sea. The egrets still get up as early.')] }, at: { x: 0, z: -5.3, w: 1, d: 0.1, h: 2.2 } },
  ],
}
