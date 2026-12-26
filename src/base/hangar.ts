import { l } from './cast.ts'
import type { Block, Spot } from './game.ts'

/** Behind the teleport deck: four bays, and a door straight on to space. */
export const DECK = 7
export const BACK = 19
export const DOOR = { w: 2.6, h: 2.85 }
export const BAYS: { id: string; x: number; z: number; r: number; name: Spot['name']; act: Spot['act']; h: number }[] = [
  { id: 'saucer', x: -6.1, z: 10.7, r: 1.65, h: 2.6, name: l('老爷的飞碟', 'Grandpa’s flying saucer'), act: { say: [l('用垃圾桶、车大灯和一整卷胶带拼出来的，能去任何一个宇宙。', 'Bins, headlamps and a whole roll of tape. It can reach any universe there is.'), l('仪表盘上写着：「二十分钟就回来，冒险一下。」日期是六年前。', 'A note on the dash: “In and out, twenty minutes.” Dated six years ago.'), l('别碰后座那个箱子。它会替你开车，而且比你有主见。', 'Leave the box on the back seat alone. It drives, and it has opinions.'), l('后座底下有个活板门，通向一间车库。下去看看？', 'There is a hatch under the seat, and a garage under the hatch. Go down?')], then: 'lab' } },
  { id: 'eighty8', x: 6.1, z: 10.7, r: 1.65, h: 2.3, name: l('会穿越的银色轿车', 'The silver car that is early'), act: { say: [l('时速到 88 才会出发。机库只有十二米长，所以它从来没迟到过，也没出发过。', 'It leaves at eighty-eight. The hangar is twelve metres long, so it has never been late, or left.'), l('地上两道火是下周二留下的。', 'The two lines of fire on the floor are from next Tuesday.'), l('我们要去的地方，不需要路。但是需要停车费。', 'Where we are going, we need no roads. We do need change for the meter.')] } },
  { id: 'wings', x: -6.1, z: 15.6, r: 1.7, h: 2.5, name: l('四片翅膀的战机', 'The fighter with four wings'), act: { say: [l('翅膀打开是战斗模式，合上是因为停车位不够宽。', 'Wings open for battle. Wings shut because the bay is narrow.'), l('旁边那颗球在说：哔——啵。意思是「导航电脑没用，靠感觉」。', 'The ball beside it says “bee-boo”: the targeting computer is no use, go by feel.')] } },
  { id: 'box', x: 6.3, z: 15.7, r: 0.95, h: 3.4, name: l('蓝色电话亭', 'The blue telephone box'), act: { say: [l('门上写着：里面比外面大。', 'A sign on the door: bigger on the inside.'), l('推门看看？', 'Push the door and see?')], then: 'room' } },
]
export const HANGAR_BLOCKS: Block[] = [
  { x: 0, z: -12.9, w: 20, d: 12.6 }, ...[-1, 1].map((s) => ({ x: s * 6.3, z: DECK + 0.12, w: 7.4, d: 0.3 })), ...BAYS.map((b) => ({ x: b.x, z: b.z, r: b.r })), { x: -2.6, z: 18, r: 0.55 }, { x: -7, z: 13.2, r: 0.3 },
]
export const HANGAR_SPOTS: Spot[] = [
  ...BAYS.map((b): Spot => ({ id: b.id, x: b.x - Math.sign(b.x) * (b.r + 0.6), z: b.z, r: 0.6, h: b.h, name: b.name, act: b.act, at: { x: b.x, z: b.z, w: b.r * 0.8, d: b.r * 0.8, h: b.h - 0.6 }, see: { look: [b.x, b.id === 'box' ? 1.5 : 0.85, b.z], eye: [b.x - Math.sign(b.x) * 4.4, 2.1, b.z + 2.6] } })),
  { id: 'field', x: 0.8, z: 17.6, r: 0.8, h: 2.4, name: l('机库大门', 'The bay door'), act: { say: [l('外面就是宇宙。这层蓝光挡得住陨石，挡不住好奇心。', 'Space starts here. The blue light stops meteors. It does not stop curiosity.'), l('请在黄线内等候。上一位没等，现在是一颗卫星。', 'Wait behind the yellow line. The last one did not, and is now a moon.')] }, at: { x: 0.8, z: 18.8, w: 2, d: 0.2, h: 2.6 } },
]
