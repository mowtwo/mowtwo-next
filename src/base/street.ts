import { type Folk, l, spotsOf } from './cast.ts'
import { ROPE } from './beat.ts'
import { FOES } from './clash.ts'
import { RIVALS } from './meet.ts'
import { PERSON } from './person.ts'
import type { AreaRules, Block, Spot } from './game.ts'

/** The street outside every school at half past four: tops, marbles, yo-yos, and one dish for all of them. */
export const DISH = { x: 0, z: -1.6, r: 2.7 }
export const HALF: [number, number] = [14.4, 11.4]
export const PLAYERS: Folk[] = [
  { id: 'capkid', x: -4.6, z: 0.6, yaw: 1.15, r: 0.4, h: 2.2, name: l('反戴帽子的陀螺少年', 'The boy with the cap on backwards'), sound: 'whirr', lines: [l('三、二、一，发射！', 'Three, two, one, LET IT GO!'), l('我的陀螺里住着一条龙', 'A dragon lives in my top'), l('输了？那是因为你没喊', 'Lost? You did not shout')] },
  { id: 'whirl', x: -8, z: -3.2, yaw: 0.9, r: 0.5, h: 2.5, name: l('会附体的战魂使', 'The one the spirits speak through'), sound: 'beam', lines: [l('战魂，附体！', 'Spirit, ARISE!'), l('变身要四十秒，你先坐', 'The change takes forty seconds. Have a seat'), l('我们村为了这个停了三次电', 'We have had three power cuts over this')] },
  { id: 'grandpa', x: -10.8, z: 3.2, yaw: 1.1, r: 0.45, h: 2.3, name: l('公园里抽陀螺的大爷', 'The old man with the whip'), sound: 'slap', lines: [l('（啪！）', '(crack!)'), l('让一让啊，鞭子不长眼', 'Mind yourself. A whip has no eyes'), l('我这个能转一上午', 'Mine goes on until lunch')] },
  { id: 'marble', x: 4.6, z: 0.6, yaw: -1.15, r: 0.4, h: 2.2, name: l('弹珠会变成怪兽的少年', 'The boy whose marble is a monster'), sound: 'pop', lines: [l('爆——丸，出击！', 'Ball… OPEN!'), l('我口袋里有七颗，走路哗啦哗啦的', 'Seven in my pocket. I rattle'), l('它说它饿了', 'It says it is hungry')] },
  { id: 'mask', x: 8, z: -3.2, yaw: -0.9, r: 0.4, h: 2.4, name: l('戴面具的弹珠高手', 'The masked one with the marbles'), sound: 'rift', lines: [l('你们都太弱了（披风飘起来）', 'You are all too weak (cape billows)'), l('没有风，披风是我自己甩的', 'There is no wind. I do the cape myself')] },
  { id: 'string', x: 9.4, z: 3, yaw: -1.1, r: 0.4, h: 2.3, name: l('火力全开的悠悠球少年', 'The yo-yo boy at full power'), sound: 'swing', lines: [l('火力，全开！', 'FULL! POWER!'), l('这一招叫「月光天鹅」，绳子已经打结了', 'This one is Moonlight Swan. The string is knotted'), l('我们全校都在练，老师收了一箱子', 'The whole school has one. The teacher has a box of them')] },
  { id: 'square', x: 11.8, z: -1.6, yaw: -1.1, r: 0.4, h: 2.2, name: l('挖了一夜矿的方块勇者', 'The square hero who mined all night'), sound: 'drill', lines: [l('（十九个悠悠球合成一个）', '(nineteen yo-yos into one)'), l('（他只要按住就行，线有三十格长）', '(just hold the button; the string is thirty tiles long)'), l('（他家没有门，只有一块木板）', '(his house has no door. A platform)')] },
  { id: 'stare', x: -5.4, z: 5.8, yaw: 0.8, r: 0.4, h: 2.1, name: l('等着跟你对视的短裤小子', 'The boy in shorts, waiting for eye contact'), sound: 'shout', lines: [l('（！）', '(!)'), l('短裤，穿着又舒服又方便！', 'I like shorts! They are comfy and easy to wear!'), l('我每天都站在这里，只走这三步', 'I stand here every day. I only know these three steps')] },
  { id: 'turn', x: ROPE.x - ROPE.reach, z: ROPE.z, yaw: Math.PI / 2, r: 0.3, h: 2, name: l('甩长绳的小胖', 'The boy turning the rope'), sound: 'pop', from: [ROPE.x - ROPE.reach - 0.3, ROPE.z + 1.3], lines: [l('进来啊！站中间！', 'Come on in! In the middle!'), l('我负责甩，我从来不跳', 'I turn it. I never jump'), l('体育老师说这个中考要考', 'The PE teacher says it is in the exam')] },
  { id: 'turner', x: ROPE.x + ROPE.reach, z: ROPE.z, yaw: -Math.PI / 2, r: 0.3, h: 2, name: l('数数的马尾辫', 'The girl who does the counting'), sound: 'pick', from: [ROPE.x + ROPE.reach + 0.3, ROPE.z + 1.3], lines: [l('小皮球，香蕉梨，马兰开花二十一！', 'Little ball, banana, pear, flowers open, twenty-one!'), l('我数到一百零八过，然后上课了', 'I got to a hundred and eight once. Then the bell went'), l('越跳越快的，不怪我', 'It gets faster. Not my fault')] },
  { id: 'aunt', x: 3.1, z: -7.1, yaw: 0, r: 0, h: 2.4, name: l('小卖部阿姨', 'The lady from the corner shop'), sound: 'coin', from: [3.1, -5.2], lines: [l('五毛一包，不许挑', 'Fifty cents a pack, no choosing'), l('要「再来一个」的瓶盖自己找', 'Winning bottle tops? Look for yourself'), l('放学了还不回家？你妈来过了', 'School is out. Your mother was here')] },
]
const blocks: Block[] = [
  { x: DISH.x, z: DISH.z, r: DISH.r + 0.1 }, ...PLAYERS.filter((f) => f.r).map((f) => ({ x: f.x, z: f.z, r: f.r })),
  { x: 0, z: -9.6, w: 11, d: 4.2 }, { x: -11.4, z: -8, r: 1.9 }, { x: 11.4, z: -8, r: 1.9 }, { x: 13, z: 6.4, r: 0.35 }, { x: -13.2, z: 7.4, r: 0.35 }, { x: 6.4, z: 7.6, w: 2.4, d: 0.8 }, { x: -9.8, z: 9, w: 2.6, d: 0.7 }, { x: -7.1, z: -7.8, w: 2.2, d: 0.8 },
]
const say = (id: string, x: number, z: number, r: number, h: number, at: Spot['at'], name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r, h, name, at, act: { say: lines } })
export const street: AreaRules = {
  id: 'street', folk: PERSON, name: l('放学后的小卖部', 'The corner shop after school'), half: HALF, hops: Array.from({ length: 6 }, (_, i) => ({ x: 2.885, z: 9.695 - i * 0.82, feet: i % 3 === 2 ? 2 : 1 })), spawn: [0, 7.6, Math.PI], blocks,
  over: (x, y, z) => z < -7 && Math.abs(x) < 5.9 && y < 4.6,
  spots: [
    { id: 'home', x: 0, z: 9.8, r: 0.9, h: 2.2, name: l('回飞船', 'Back to the ship'), act: { go: 'ship' } },
    // whoever has something to throw will throw it
    ...spotsOf(PLAYERS).map((s): Spot => (s.id in FOES ? { ...s, act: { duel: s.id } } : s.id in RIVALS ? { ...s, act: { rival: s.id } } : s)),
    say('giant', -9.4, -6.6, 0.5, 4.2, { x: -11.4, z: -8, w: 1.4, d: 1.4, h: 4 }, l('会转的大陀螺', 'The great top'), l('广告牌陀螺，从 2001 年转到现在，没人按过开始。', 'It has been advertising itself since 2001. Nobody ever switched it on.'), l('它停下来的那天，大家就长大了。', 'The day it stops, everybody will have grown up.')),
    say('shell', 9.4, -6.6, 0.5, 4, { x: 11.4, z: -8, w: 1.4, d: 1.4, h: 3.4 }, l('过一会儿就打开的大弹珠', 'The great marble that opens now and then'), l('里面睡着一条龙，每隔一会儿打个哈欠。', 'A dragon sleeps inside, and yawns every so often.'), l('它合上的时候，你会听见「咔」的一声，整条街都安静了。', 'When it shuts, it goes “clack”, and the whole street is quiet.')),
    say('capsules', -7.1, -6.6, 0.5, 2.3, { x: -7.1, z: -7.8, w: 1.1, d: 0.4, h: 1.7 }, l('扭蛋机', 'The capsule machines'), l('你投了一块钱，扭出来一个你已经有的。', 'You put a coin in. Out comes one you have.'), l('你又投了一块钱。', 'You put another coin in.')),
    say('fridge', 6.6, -6.6, 0.45, 2.3, { x: 5, z: -7.4, w: 0.5, d: 0.4, h: 1.9 }, l('冰柜', 'The ice-cream freezer'), l('最底下有一根三年前的绿豆冰棍，和你小时候一样大。', 'At the very bottom, a three-year-old mung bean lolly, as big as it was when you were small.'), l('现在的变小了。', 'The new ones have shrunk.')),
  ],
}
