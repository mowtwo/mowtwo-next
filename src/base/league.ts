import type { Block } from './game.ts'
import { type Folk, l } from './cast.ts'

/** South of the city: the square of the league that saves you, whether you asked or not. */
export const SQUARE = { x: 0, z: 16.4 }
export const LEAGUE: Folk[] = [
  { id: 'homeland', x: 0, z: 12.2, yaw: 0, r: 0.6, h: 2.7, name: l('超能国民队长', 'Captain Everybody'), sound: 'beam', lines: [l('我能做任何我想做的事。（微笑）', 'I can do whatever I want. (smiles)'), l('粉丝们，我爱你们。真的。你们最好也是', 'I love you all. Really. You had better love me'), l('盾牌、披风、激光眼，我全都要', 'Shield, cape, laser eyes. I will have all three'), l('今天的喝彩声，比昨天少了两秒', 'The applause was two seconds shorter today')] },
  { id: 'ironbat', x: -4.3, z: 13, yaw: 0.25, r: 0.55, h: 2.4, name: l('钢铁蝠侠', 'Iron Bat'), sound: 'whirr', lines: [l('我的超能力是有钱', 'My power is money'), l('（压低声音）我是……有钱人', '(low voice) I am… rich'), l('这套是第八十七代，只在晚上穿', 'Mark eighty-seven. Evenings only'), l('先生，您的蝙蝠快递到了', 'Sir, your bat has been delivered')] },
  { id: 'thunder', x: 4.3, z: 13, yaw: -0.25, r: 0.55, h: 2.4, name: l('雷神奇侠', 'Wonder Thunder'), sound: 'boom', lines: [l('锤子举不起来？那是你人品的问题', 'Cannot lift the hammer? That says something about you'), l('被套索捆住就得说实话：我没看过前三十六部', 'The lasso makes you honest: I have not seen the first thirty-six films'), l('打雷不是我，是隔壁在搬家', 'That thunder was not me. Next door is moving house')] },
  { id: 'greenbig', x: -8.2, z: 15.2, yaw: 0.6, r: 0.95, h: 3, name: l('绿光大块头', 'The Big Green Light'), sound: 'boing', lines: [l('绿光！砸！', 'GREEN LIGHT! SMASH!'), l('不要惹我生气。戒指快没电了', 'Do not make me angry. The ring is nearly flat'), l('裤子永远不会破，这才是超能力', 'The trousers never rip. That is the real power')] },
  { id: 'runner', x: 8, z: 15.2, yaw: -0.6, r: 0.55, h: 2.3, name: l('闪电特快', 'The Express'), sound: 'mark', lines: [l('我早就到了，又走了，又回来了', 'I arrived, left, and came back'), l('今天已经拯救世界四次，都没人看见', 'Saved the world four times today. Nobody saw'), l('撞到人了？没有吧……（快速离开）', 'Did I hit somebody? No… (leaves quickly)')] },
  { id: 'deep', x: -10.6, z: 19.6, yaw: 0.9, r: 0.7, h: 2.4, name: l('海底人', 'The one from the sea'), sound: 'splash', lines: [l('章鱼是我朋友。真的只是朋友', 'The octopus is a friend. Just a friend'), l('在水里我很强的。这里没有水', 'I am very strong in water. There is no water here'), l('他们开会又没叫我', 'They had the meeting without me again')] },
  { id: 'tiny', x: 4.6, z: 19.4, yaw: -0.3, r: 0.4, h: 1.5, name: l('火柴盒上的那位', 'The one on the matchbox'), sound: 'pop', lines: [l('（很小声）我也是主力队员！', '(very small voice) I am a founding member!'), l('别踩！', 'Mind your feet!'), l('我可以变得很大。今天不想', 'I can also be enormous. Not today')] },
  { id: 'coat', x: 11.3, z: 19.4, yaw: -1, r: 0.75, h: 2.3, name: l('黑大衣老哥', 'The man in the black coat'), sound: 'bark', lines: [l('哟，又来一个穿披风的', 'Oi oi. Another one in a cape'), l('没有超能力，只有撬棍和一条狗', 'No powers. A crowbar and a dog'), l('你看他笑得那么假，你信？', 'Look at that smile. You believe it?'), l('狗比他们靠谱', 'The dog is worth more than the lot of them')] },
  { id: 'snap', x: SQUARE.x, z: SQUARE.z, yaw: 0, r: 0.6, h: 2.1, name: l('镶了六颗宝石的手套', 'A glove with six stones'), sound: 'rift', lines: [l('啪！', 'SNAP!'), l('鸽子少了一半，广场干净多了', 'Half the pigeons. A much cleaner square'), l('别急，五年后会回来的（五秒）', 'They come back in five years (five seconds)')] },
  { id: 'poster', x: -4.9, z: 21.4, yaw: 0, r: 0, h: 3, name: l('电影海报', 'Film poster'), sound: 'pop', from: [-4.9, 20.2], lines: [l('第三十七部：《集合：大家怎么又来了》', 'Part 37: “Assemble: You Lot Again”'), l('片尾有彩蛋。彩蛋后面还有彩蛋', 'There is a scene after the credits. And one after that'), l('本片没有外星人从天上的洞里掉下来（骗你的）', 'No aliens fall out of a hole in the sky (that is a lie)')] },
]
export const LEAGUE_BLOCKS: Block[] = [
  ...LEAGUE.filter((f) => f.r).map((f) => ({ x: f.x, z: f.z, r: f.r * 0.85 })), { x: -4.9, z: 21.5, w: 2.6, d: 0.4 }, { x: 12.6, z: 21.2, w: 1.9, d: 2.6 },
  // the edges of the old streets, seen from the new square
  { x: 0, z: -17, w: 28, d: 14.6 }, { x: -10.3, z: 9.8, w: 7, d: 0.6 }, { x: 10.3, z: 9.8, w: 7, d: 0.6 },
  { x: -13.4, z: 13, r: 0.3 }, { x: 13.4, z: 13, r: 0.3 }, { x: -13.4, z: 22.6, r: 0.3 }, { x: 0, z: 22.9, r: 0.3 },
]
