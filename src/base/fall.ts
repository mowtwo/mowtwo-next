import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'

/** What comes out of the meteors. None of it goes in the backpack: it is only there to be looked at. */
export type Find = { id: FindId; tier: 3 | 4 | 5; name: L; say: L }
export type FindId = 'sock' | 'pebble' | 'remote' | 'duck' | 'letter' | 'clock' | 'nugget' | 'reply' | 'again'
export const FINDS: Find[] = [
  { id: 'sock', tier: 3, name: l('一只袜子', 'One sock'), say: l('另一只在平行宇宙，也有人在找', 'The other is in a parallel universe. Somebody there is looking too') },
  { id: 'pebble', tier: 3, name: l('石头里的石头', 'A stone, from inside a stone'), say: l('飞了四十亿年，就为了砸在这里', 'Four billion years on the road, to land here') },
  { id: 'remote', tier: 3, name: l('没电的遥控器', 'A remote with flat batteries'), say: l('也许它能关掉太阳。先别换电池', 'It might turn off the sun. Leave the batteries out') },
  { id: 'duck', tier: 4, name: l('宇航小黄鸭', 'Space duck'), say: l('嘎。（翻译：任务完成）', 'Quack. (Mission accomplished)') },
  { id: 'letter', tier: 4, name: l('银河系推销信', 'Galactic junk mail'), say: l('「我们一直在联系您，关于您飞船的保修」', '“We have been trying to reach you about your ship’s warranty”') },
  { id: 'clock', tier: 4, name: l('五分钟前响过的闹钟', 'An alarm that went off five minutes ago'), say: l('光速有限，请谅解', 'Blame the speed of light') },
  { id: 'nugget', tier: 5, name: l('金色的石头', 'A golden stone'), say: l('出金了！……歪了', 'Gold! …Not the one you wanted') },
  { id: 'reply', tier: 5, name: l('宇宙的回信', 'An answer from space'), say: l('等了五千年，对方：已读', 'After five thousand years: “Seen”') },
  { id: 'again', tier: 5, name: l('一张眼熟的卡', 'A card you have seen before'), say: l('酒馆里那张。它跟过来了', 'The one from the tavern. It followed you') },
]
/** gold for certain by this many; purple or better every tenth */
export const SURE = 30
/** how long the whole thing takes: the stones wake, the sky falls, it lands, it opens */
export const WAKE = 1.1
export const LAND = 2.7
export const OPEN = 3.7
export const DONE = 7.2
/** n: how many times before; dry: how many since the last gold */
export function draw(n: number, dry: number, a: number, b: number): Find {
  const tier = dry + 1 >= SURE || a < 0.06 ? 5 : a < 0.26 || (n + 1) % 10 === 0 ? 4 : 3
  const of = FINDS.filter((f) => f.tier === tier)
  return of[Math.min(of.length - 1, Math.floor(b * of.length))]
}
