import { type Folk, l, spotsOf } from './cast.ts'
import type { AreaRules, Spot } from './game.ts'
import { CAVE, DEN, END } from './sideways.ts'

export const SCROLLERS: Folk[] = [
  { id: 'greenbro', x: -39.6, z: -1.5, yaw: 0.2, r: 0, h: 2.6, name: l('永远第二个出场的绿帽子弟弟', 'The brother in green, always second'), sound: 'boing', from: [-39.6, 0], lines: [l('按空格跳！头顶问号，别用手', 'Space to jump! Hit the question marks with your head'), l('我哥先走了。他总是先走', 'My brother has gone ahead. He always has'), l('我跳得比他高。没人问过', 'I jump higher than he does. Nobody has ever asked')] },
  { id: 'toadling', x: -14, z: -1.5, yaw: 0.2, r: 0, h: 2.2, name: l('城堡门口的蘑菇头', 'The mushroom head at the castle'), sound: 'pop', from: [-14, 0], lines: [l('谢谢你！但是公主在另一座城堡里', 'Thank you! But our princess is in another castle'), l('另一座城堡在哪？不知道，我只会说这一句', 'Which one? No idea. That is the only line I have'), l('（他其实会说三句）', '(he has three)')] },
  { id: 'digger', x: -2, z: -1.4, yaw: 0.3, r: 0, h: CAVE + 2.5, name: l('挖到天亮的矿工', 'The miner who forgot it was morning'), sound: 'drill', from: [-2, 0], lines: [l('就再挖一格', 'Just one more block'), l('我下来找铁的，已经三天了', 'I came down for iron. Three days ago'), l('千万别往脚底下直着挖', 'Never dig straight down')] },
  { id: 'referee', x: 27, z: -1.6, yaw: 0.2, r: 0, h: 2.6, name: l('只会喊两个词的裁判', 'The referee with two words'), sound: 'shout', from: [27, 0], lines: [l('第一回合——开打！', 'Round one. FIGHT!'), l('他举手的时候往后退，他喘气的时候你再打', 'Step back when he raises his fist. Hit him while he catches his breath'), l('旁边那辆车？那是奖励关，随便打', 'The car? Bonus stage. Help yourself')] },
  { id: 'redbro', x: -27.2, z: -1.5, yaw: 0.2, r: 0, h: DEN + 2.6, name: l('从来没休过假的红帽子哥哥', 'The brother in red, never had a day off'), sound: 'boing', from: [-27.2, 0], lines: [l('公主？我是来修水管的', 'Princess? I came about the pipes'), l('楼上那个绿帽子的，是我弟。他还是第二个出场吗？', 'The one in green upstairs is my brother. Still second?'), l('墙上的金币随便拿，我天天顶砖头，不缺', 'Help yourself to the wall. I hit bricks for a living'), l('花盆别站！那花咬人', 'Not on the flower pot! It bites'), l('地下室月租三枚金币，还送一条命', 'Three coins a month for the basement, one life included')] },
]
const floor = (h: number) => (h < -15 ? DEN : h < 0 ? CAVE : 0)
/** from the side as well, only nearer */
const see = (x: number, y: number): Spot['see'] => ({ look: [x + 0.4, y + 1.15, -0.8], eye: [x + 0.9, y + 1.6, 5] })
const say = (id: string, x: number, y: number, r: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z: 0, y, r, h: y + h, name, see: see(x, y), act: { say: lines } })
export const side: AreaRules = {
  id: 'side', name: l('只能横着走的世界', 'The world that only goes sideways'), half: [END, 2.4], side: true, spawn: [-45, 0, Math.PI / 2], blocks: [],
  nofly: [{ x: 0, z: 0, r: 99 }],
  spots: [
    { id: 'home', x: -46.6, z: 0, r: 0.7, h: 2.6, name: l('回飞船', 'Back to the ship'), act: { go: 'ship' } },
    // straight to the fight: one by the way in, one in the ring for whoever has just won
    { id: 'bout', x: -44.7, z: 0, r: 0.5, h: 2.7, name: l('传送阵：直达格斗赛', 'Straight to the fight'), act: { say: [l('嗡——', 'Hmmm')] } },
    { id: 'bout2', x: 34, z: 0, r: 0.6, h: 2.7, name: l('再打一场', 'Fight again'), act: { say: [l('嗡——', 'Hmmm')] } },
    ...spotsOf(SCROLLERS).map((s) => ({ ...s, y: floor(s.h), r: 0.9, see: see(s.x, floor(s.h)) })),
...([['pipe', -25.2, 2.1, '钻进绿色水管', 'Into the green pipe'], ['pipe2', -37.2, 1.5, '钻进绿色水管', 'Into the green pipe'], ['pipe3', -37.5, DEN + 1.4, '钻回地面', 'Back up the pipe'], ['pipe4', -20, DEN + 1.4, '钻回地面', 'Back up the pipe']] as const).map(([id, x, y, zh, en]) => say(id, x, y, 0.55, 1.6, l(zh, en), l('（咕咚）', '(gulp)'))),
    say('ore', 2.6, CAVE, 0.7, 2.4, l('发亮的矿石', 'A shining ore'), l('你的镐等级不够。', 'Your pickaxe is not good enough.'), l('做更好的镐，需要先挖到这块矿。', 'For a better pickaxe you need this ore.')),
    { id: 'home2', x: 46.6, z: 0, r: 0.7, h: 2.6, name: l('通关了，回飞船', 'All done. Back to the ship'), act: { go: 'ship' } },
  ],
}
