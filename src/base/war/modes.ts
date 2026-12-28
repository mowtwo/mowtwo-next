import type { L } from '../../i18n/types.ts'
import type { GroundId } from './ground.ts'

/** Four ways to play, and none of them borrows the rules of another. What you choose beforehand is different in each: who you are, which gun, what to buy, or nothing at all. */
export type ModeId = 'hero' | 'team' | 'rounds' | 'royale'
export type Mode = {
  id: ModeId; name: L; rule: L; /** what it is about */ about: L; color: string; d: string; ground: GroundId; /** everybody for themselves */ alone?: true; men: number
  /** times walking speed, times what a hit takes off, how good the others are, how far they notice you */
  pace: number; hurt: number; sharp: number; see: number; /** what they take off each other, so that something is left for you */ among: number
  /** how you get there: over the side of a ship, straight down from the sky, down a rope, or through a door */
  enter: 'ship' | 'pod' | 'rope' | 'door'
  /** seconds before it starts, seconds it lasts, what it takes to win, seconds until you are back (none: you are not) */
  wait: number; left: number; to: number; again: number | null
  /** Q, E and X are what your character can do; otherwise Q and E look round a corner */
  /** for a keeper's spark: won once is enough */ dare?: true
  /** how far the ground slopes your side's way: they hit that much harder and take that much less */ lean?: number
  powers?: true; loot?: true; pay?: true; /** something on wheels to be brought to the other end, by each side in turn */ cart?: true; /** wounds close by themselves */ mends?: true
}
const l = (zh: string, en: string): L => ({ zh, en })
export const MODES: Record<ModeId, Mode> = {
  hero: { id: 'hero', name: l('英雄突击', 'Heroes'), about: l('选人', 'Who you are'), rule: l('推车图，两局换边：先轮到你这边推，把车护到底；下一局换对面推，你来拦。车推得更远的一边赢。你是谁就用谁的技能。', 'A cart, and two halves: first your side brings it down the road, then theirs does and you stop them. Whoever got it further wins. You fight as whoever you are.'), color: '#ffa02a', d: 'M12 2.500 14.300 9 21 9.300 15.700 13.400 17.600 20 12 16.200 6.400 20 8.300 13.400 3 9.300 9.700 9Z', ground: 'route', cart: true, enter: 'pod', men: 8, pace: 1, hurt: 1, sharp: 0.42, see: 60, among: 1, wait: 4, left: 100, to: 100, again: 4.5, powers: true, mends: true },
  team: { id: 'team', name: l('小镇团战', 'Town battle'), about: l('选枪', 'Which gun'), rule: l('五对五，没有技能，先放倒 30 个的一边赢。连着放倒 3 个有侦察机，5 个来空投。', 'Five a side, no powers, first to 30. Three in a row calls a scout plane, five a crate.'), color: '#7ad0ff', d: 'M3 9h15l3-1.500V12h-8l-1.500 3H9l-1 4H4.500l1.500-7H3Z', ground: 'town', enter: 'rope', men: 10, pace: 0.8, hurt: 0.8, sharp: 0.3, see: 34, among: 0.5, wait: 5, left: 480, to: 30, again: 4, mends: true },
  rounds: { id: 'rounds', name: l('一局一命', 'One life a round'), about: l('攒钱买枪', 'What you can afford'), rule: l('四对四，倒下就等下一局，先赢 5 局。每局开头用赢来的钱买枪和护甲。', 'Four a side. Down is down until the next round; first to five rounds. Buy your gun and armour with what you won.'), color: '#ffd23a', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v10M15 9c-1-1.500-6-1.500-6 .8 0 2.700 6 1.700 6 4.400 0 2.300-5 2.300-6 .8', ground: 'town', enter: 'door', men: 8, pace: 0.78, hurt: 0.95, sharp: 0.3, see: 34, among: 0.6, wait: 12, left: 110, to: 5, again: null, pay: true },
  royale: { id: 'royale', name: l('荒野吃鸡', 'Last one standing'), about: l('搜装备', 'What you find'), rule: l('十二个人各打各的，坐魔法飞船进场，自己挑地方跳。进屋搜枪和护甲，跟着圈走，活到最后。', 'Twelve people, everybody alone. Jump off the magic ship wherever you like, with nothing in your hands. Search the houses, stay inside the ring, be the last.'), color: '#7ae08a', d: 'M4 13h16M6 13a6 6 0 0 1 12 0M4 13l1 4h14l1-4M12 7V4M9 4h6', ground: 'wild', enter: 'ship', alone: true, men: 12, pace: 0.9, hurt: 0.75, sharp: 0.22, see: 26, among: 0.16, wait: 4, left: 900, to: 1, again: null, loot: true },
}
export const MODE_IDS = Object.keys(MODES) as ModeId[]
