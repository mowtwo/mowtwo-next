import { PERSON } from './person.ts'
import type { AreaRules, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** A student studio: one room, one long desk, and a deadline. Two of those who used to be here come back to show off. */
export const SX = 7
export const SZ = 5
export const DESK = { x: -2.2, z: -1.4, w: 4.6, d: 1.8 }
export const BENCH = { x: 4.8, z: -4.2 }
export const GO = { x: 4.5, z: 1.9 }
export const STUDIO: Folk[] = [
  { id: 'jetman', x: 4.8, z: -2.7, yaw: 0, r: 0.42, h: 2.1, name: l('给车模装喷口的学长', 'The one fitting jets to a model car'), sound: 'shout', lines: [l('车为什么不能跳？说不出理由，那就是能', 'Why should a car not jump? If you cannot say, then it should'), l('风洞？我用的是宿舍的吹风机，已经跳闸三次了', 'A wind tunnel? I used a hair dryer. It has blown the fuse three times'), l('别碰那个按钮……好吧，你碰吧', 'Do not touch that button… oh, go on then')] },
  { id: 'caller', x: 5.75, z: 1.9, yaw: -Math.PI / 2, r: 0.42, h: 2.1, from: [5.75, 3.2], name: l('下棋要喊招的学长', 'The one who calls his moves out loud'), sound: 'pick', lines: [l('棋可以输，招式名不能不喊', 'You may lose the game. You may not skip the name of the move'), l('坐。让你九子，但是你要陪我喊', 'Sit. Nine stones to you, but you have to shout along'), l('工作室的项目我也这么命名，所以没人看得懂', 'I named our projects the same way. Nobody can tell what they do')] },
  { id: 'crash', x: -5.95, z: 1.9, yaw: Math.PI / 2, r: 0.55, h: 1.7, name: l('睡在沙发上的人', 'Somebody asleep on the sofa'), sound: 'hum', lines: [l('……我没睡……我在编译……', '…not asleep… compiling…'), l('能跑就别动它……也别动我……', 'If it runs, do not touch it… or me…'), l('（翻了个身，说了一句分号）', '(rolls over, says “semicolon”)')] },
  { id: 'typist', x: -1.5, z: 1.15, yaw: 0, r: 0.42, h: 2.1, name: l('抱着机械键盘的学长', 'The one hugging a mechanical keyboard'), sound: 'pop', lines: [l('你听这个声音。再听这个。不一样吧？', 'Listen to this one. Now this one. Different, right?'), l('青轴在宿舍打过一次，就一次', 'I used the blue ones in a dorm. Once'), l('磁轴 0.1 毫米触发，我呼吸重一点它就打字', 'Triggers at a tenth of a millimetre. It types when I breathe')] },
  { id: 'client', x: 1.9, z: 1.7, yaw: -0.35, r: 0.42, h: 2.1, name: l('抱着需求来的人', 'The one with the requirements'), sound: 'pop', lines: [l('很简单的，就改一个小地方', 'It is very simple. One small change'), l('五彩斑斓的黑，你们做过吗？', 'Black, but in every colour. Have you done that before?'), l('还是第一版好', 'You know what? The first version was better')] },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, act: { say: lines } })
export const studio: AreaRules = {
  id: 'studio', folk: PERSON, name: l('学生工作室', 'The student studio'), half: [SX, SZ], roof: 3.2, spawn: [0, 3.7, Math.PI],
  blocks: [
    { x: DESK.x, z: DESK.z, w: DESK.w, d: 3 }, { x: BENCH.x, z: BENCH.z - 0.1, w: 3.6, d: 1.2 }, { x: GO.x, z: GO.z, r: 0.62 }, { x: -6.3, z: 1.9, w: 1.4, d: 2.8 },
    { x: -6.4, z: -4.3, w: 1.2, d: 1.2 }, { x: -6.5, z: -1.6, w: 0.9, d: 1.5 }, { x: 4.8, z: -2.7, r: 0.36 }, { x: 5.75, z: 1.9, r: 0.36 }, { x: 1.9, z: 1.7, r: 0.36 }, { x: -1.5, z: 1.15, r: 0.36 },
  ],
  spots: [
    { id: 'home', x: 0, z: 4.6, r: 0.7, h: 2.4, name: l('出工作室', 'Back outside'), act: { go: 'peak' } },
    ...spotsOf(STUDIO),
    { id: 'goban', x: 3.3, z: 1.9, r: 0.6, h: 1.6, name: l('跟他下一盘围棋', 'Play him at Go'), at: { x: GO.x, z: GO.z, w: 0.5, d: 0.5, h: 0.9 }, act: { table: 'go' } },
    { id: 'keys', x: -3.4, z: 0.75, r: 0.6, h: 1.6, name: l('坐下练打字', 'Sit down and type'), at: { x: -3.4, z: -0.75, w: 0.5, d: 0.3, h: 1 }, act: { table: 'typing' } },
    { ...say('board', -2.2, -3.9, 2.8, l('白板', 'The whiteboard'), l('上线时间：明天。前面六个日期都划掉了，写的也是明天。', 'Launch: tomorrow. The six dates above it are crossed out. They all say tomorrow as well.'), l('右下角有一行小字：擦掉这行的人请客。它在这里三年了。', 'In small letters, bottom right: whoever wipes this off buys dinner. It has been there three years.')), at: { x: -2.2, z: -5.3, w: 1.5, d: 0.15, h: 2.3 }, see: { look: [-2.2, 1.65, -5.4], fit: { w: 3.2, h: 1.7, from: [0, 0, 1] } } },
    { ...say('duck', 0.95, -1.4, 1.7, l('小黄鸭', 'The rubber duck'), l('把问题从头讲给它听，讲到一半你就会自己发现错在哪。', 'Explain the problem to it from the beginning. Halfway through, you will see what you did wrong.'), l('它是工作室里唯一没有写过错误的成员。', 'The only member of this studio who has never written a bug.')), at: { x: -0.2, z: -1.4, w: 0.4, d: 0.4, h: 1.2 } },
    { id: 'rack', x: -5.1, z: -3.8, r: 0.6, h: 2.5, name: l('重启一下服务器', 'Turn it off and on again'), at: { x: -6.4, z: -4.3, w: 0.6, d: 0.6, h: 2 }, act: { draw: [
      l('重启成功。原来的问题没了，多了两个新的。', 'Restarted. The old problem is gone. There are two new ones.'), l('机柜上贴着一张符：别动，它在跑。', 'A charm is taped to it: LEAVE IT. IT IS RUNNING.'), l('日志只有一行：你也睡不着吗？', 'One line in the log: you cannot sleep either?'), l('风扇停了三秒。沙发上的人立刻醒了。', 'The fan stopped for three seconds. The one on the sofa woke up at once.'), l('它说：在我的机器上是好的。', 'It says: works on my machine.'),
    ] } },
    { ...say('noodles', -5.4, -1.6, 2.2, l('泡面墙', 'The wall of noodles'), l('按项目分类。红烧牛肉是比赛，老坛酸菜是毕业设计。', 'Filed by project. Braised beef: competitions. Pickled cabbage: the final thesis.'), l('最上面一桶写着：上线再吃。生产日期已经看不清了。', 'The one on top says: open when we launch. The date on it can no longer be read.')), at: { x: -6.5, z: -1.6, w: 0.45, d: 0.7, h: 1.9 } },
    { ...say('awards', 6.2, -0.6, 2.4, l('奖状墙', 'The wall of awards'), l('参与奖，优秀参与奖，最佳参与奖，连续参与奖。', 'Took Part. Took Part Well. Best at Taking Part. Took Part Again.'), l('中间空着一个框，下面写着：下次一定。', 'One frame is empty. Under it: next time, definitely.')), at: { x: 7.25, z: -0.6, w: 0.15, d: 1.3, h: 2.3 }, see: { look: [7.35, 1.7, -0.6], fit: { w: 2.9, h: 1.7, from: [-1, 0, 0] } } },
    { ...say('switch', -2.2, 4.3, 1.7, l('灯的开关', 'The light switch'), l('最后走的人请关灯。开关上落了灰：从来没有最后一个人。', 'Last one out, lights off. The switch is dusty: there has never been a last one.')) },
  ],
}
