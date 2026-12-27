import { PERSON } from './person.ts'
import type { AreaRules, Block, Spot } from './game.ts'
import type { Sport } from './play/sports.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** The stadium: four courts side by side, three stone tables, and a crowd that came for free. */
export const GROUND: [number, number] = [20, 11]
/** the middle of each court, in the order they stand */
export const COURTS: Record<Sport, [number, number, number]> = { hoops: [-13.6, 0, -2.4], badminton: [-3.6, 0, -2.2], pong: [4.2, 0, -2.6], kick: [13.4, 0, -1.6] }
export const BOARDS: { id: 'xiangqi' | 'go' | 'gomoku'; x: number; z: number }[] = [{ id: 'xiangqi', x: -6.2, z: 7 }, { id: 'gomoku', x: 3, z: 7 }, { id: 'go', x: 6.2, z: 7 }]
export const FANS: Folk[] = [
  { id: 'whistle', x: 0.9, z: 1.2, yaw: 0.2, r: 0.42, h: 2.1, name: l('口哨不离嘴的裁判', 'The referee with a whistle for a mouth'), sound: 'whirr', lines: [l('哔！你站着也犯规！', 'PEEP! You are standing in a foul manner!'), l('哔哔哔！（翻译：晚饭吃什么）', 'Peep peep peep! (translation: what is for dinner?)'), l('黄牌？那是我的饭卡，拿错了', 'A yellow card? No, that is my lunch card')] },
  { id: 'cheer', x: 8.2, z: 3.4, yaw: -0.5, r: 0.45, h: 2.1, name: l('谁进球都欢呼的啦啦队长', 'The cheerleader who cheers for everybody'), sound: 'giggle', lines: [l('加油加油！（你俩都加油）', 'Go, go! (both of you)'), l('输了也没关系，姿势赢了！', 'You lost, but in what style!'), l('我不懂球，我懂气氛', 'I know nothing about sport. I know about atmosphere')] },
  { id: 'elder', x: -8.1, z: 8.1, yaw: 2, r: 0.42, h: 1.9, name: l('观棋必语的大爷', 'The old man who must tell you your move'), sound: 'doh', lines: [l('跳马！跳马！哎呀你怎么不跳马！', 'The horse! Move the HORSE! Oh, why not the horse!'), l('观棋不语真君子。我不是君子', 'A gentleman watches in silence. I am no gentleman'), l('下棋不靠脑子，靠旁边有我', 'You do not need a brain. You have me')] },
  { id: 'water', x: 0, z: 5.1, yaw: 0, r: 0.5, h: 2.2, name: l('场边卖水的小哥', 'Water, at the side of the pitch'), sound: 'water', lines: [l('开水免费，盖子两块', 'The water is free. The lid is two coins'), l('打一局喝三瓶，我靠你们买房', 'Three bottles a match. You lot are paying for my flat'), l('冰的没有，心静自然凉', 'Nothing cold. A calm mind is cool enough')] },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, act: { say: lines } })
const [B, P, H, K] = [COURTS.badminton, COURTS.pong, COURTS.hoops, COURTS.kick]
const blocks: Block[] = [
  { x: P[0], z: P[2], w: 1.7, d: 2.9 }, { x: B[0], z: B[2], w: 4.7, d: 0.12 }, { x: H[0], z: H[2] - 5.4, r: 0.45 }, { x: K[0], z: K[2] - 7, w: 2.9, d: 0.8 }, { x: K[0], z: K[2] + 7, w: 2.9, d: 0.8 },
  { x: K[0] - 4.4, z: K[2], w: 0.12, d: 9.6 }, { x: K[0] + 4.4, z: K[2], w: 0.12, d: 13 },
  ...BOARDS.map(({ x, z }): Block => ({ x, z, r: 0.72 })), ...FANS.map((f) => ({ x: f.x, z: f.z, r: f.r * 0.85 })),
]
const court = (id: Sport, dz: number, name: Spot['name'], h: number, w: number): Spot => { const [x, , z] = COURTS[id]; return { id, x, z: z + dz, r: 0.9, h, name, act: { match: id }, at: { x, z: z + (id === 'pong' ? 0 : -1), w, d: id === 'pong' ? 1.4 : 0.6, h: id === 'pong' ? 0.9 : 1.6 } } }
export const stadium: AreaRules = {
  id: 'stadium', folk: PERSON, name: l('全民体育场', 'The stadium'), half: GROUND, spawn: [0, 7.6, Math.PI], blocks,
  spots: [
    { id: 'home', x: 0, z: 9.7, r: 0.9, h: 2.2, name: l('回飞船', 'Back to the ship'), act: { go: 'ship' } },
    court('badminton', 5.4, l('打一局羽毛球', 'A game of badminton'), 1.7, 1), court('pong', 2.6, l('打一局乒乓球', 'A game of table tennis'), 1.8, 0.8),
    court('hoops', 4.9, l('单挑篮球', 'Basketball, one on one'), 1.7, 1), { ...court('kick', 5.7, l('踢一场足球', 'A game of football'), 1.7, 1), x: K[0] - 5.2, z: K[2] + 5 },
    ...BOARDS.map(({ id, x, z }): Spot => ({ id, x, z: z + 1.25, r: 0.75, h: 1.8, name: id === 'go' ? l('下一盘围棋', 'A game of Go') : id === 'gomoku' ? l('下一盘五子棋', 'Five in a row') : l('下一盘象棋', 'A game of Chinese chess'), at: { x, z, w: 0.65, d: 0.65, h: 0.95 }, act: { table: id } })),
    ...spotsOf(FANS),
    { ...say('stand', 0, -8.6, 2.6, l('看台上的观众', 'The stands'), l('前排卖票，后排也卖票。大家坐的是中间那排。', 'They sell the front row and the back row. Everybody sits in the middle.'), l('有一位观众从开馆坐到现在。大家以为他很热情，其实他睡着了。', 'One of them has been here since the doors opened. People call it devotion. He is asleep.')), at: { x: 0, z: -11.2, w: 5, d: 1, h: 2.4 } },
    { ...say('cup', 11.2, 7.2, 2, l('奖杯柜', 'The trophy case'), l('第一名：全体。第二名：也是全体。', 'First place: everybody. Second place: also everybody.'), l('中间那个空位写着你的名字，铅笔写的。', 'The empty space in the middle has your name on it. In pencil.')), at: { x: 12.3, z: 7.4, w: 0.8, d: 0.4, h: 1.7 } },
  ],
}
stadium.blocks.push({ x: 12.3, z: 7.4, w: 1.8, d: 0.9 })
