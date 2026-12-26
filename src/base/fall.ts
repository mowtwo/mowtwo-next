import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'

/** Ten at a time, and every one of them a piece of something. None of it goes in the backpack. */
export type ThingId = 'sock' | 'pebble' | 'remote' | 'duck' | 'letter' | 'clock' | 'nugget' | 'reply' | 'noodle' | 'slipper' | 'plug' | 'spoon' | 'bulb' | 'umbrella'
export type PrizeId = 'sword' | 'crown' | 'chest' | 'egg'
export type Bit = { id: ThingId; tier: 3 | 4; name: L }
export type Prize = { id: PrizeId; tier: 5; name: L; /** what you do to it, what there is then, and what that is worth */ open: L; after: L; say: L }
export type Find = Bit | Prize
const bit = (id: ThingId, tier: 3 | 4, zh: string, en: string): Bit => ({ id, tier, name: l(`${zh}的碎片`, `A piece of ${en}`) })
export const BITS: Bit[] = [
  bit('sock', 3, '袜子', 'a sock'), bit('pebble', 3, '石头', 'a stone'), bit('remote', 3, '没电遥控器', 'a dead remote'), bit('noodle', 3, '泡面桶', 'a noodle cup'),
  bit('slipper', 3, '左脚拖鞋', 'a left slipper'), bit('plug', 3, '充电头', 'a charger'), bit('spoon', 3, '勺子', 'a spoon'), bit('bulb', 3, '灯泡', 'a light bulb'), bit('umbrella', 3, '雨伞', 'an umbrella'),
  bit('duck', 4, '宇航小黄鸭', 'a space duck'), bit('letter', 4, '银河推销信', 'galactic junk mail'), bit('clock', 4, '闹钟', 'an alarm clock'), bit('nugget', 4, '金色石头', 'a golden stone'), bit('reply', 4, '宇宙已读回执', 'a “seen” from space'),
]
export const PRIZES: Prize[] = [
  { id: 'sword', tier: 5, name: l('天外圣剑', 'The Sword from the Stars'), open: l('拔出来', 'Draw it'), after: l('圣剑的碎片', 'A piece of the Sword'), say: l('只有剑柄。剑身要另外抽', 'Only the hilt. The blade is sold separately') },
  { id: 'crown', tier: 5, name: l('群星王冠', 'The Crown of Stars'), open: l('戴上', 'Put it on'), after: l('王冠的碎片', 'A piece of the Crown'), say: l('纸做的，生日餐厅送的那种', 'Paper. The kind they give you with a birthday meal') },
  { id: 'chest', tier: 5, name: l('远古宝箱', 'The Ancient Chest'), open: l('打开', 'Open it'), after: l('宝箱的碎片', 'A piece of the Chest'), say: l('里面装着这个宝箱的碎片', 'Inside it: a piece of this chest') },
  { id: 'egg', tier: 5, name: l('巨龙之蛋', 'The Dragon Egg'), open: l('敲开', 'Crack it'), after: l('蛋壳的碎片', 'A piece of eggshell'), say: l('是咸鸭蛋，已经有人吃过了', 'A salted duck egg. Somebody has eaten it') },
]
/** the stones wake for this long; then the sky takes over, for this long */
export const WAKE = 1.2
export const SKY = 6
export const DONE = 9
/** nine pieces, two or three of them purple, and one that looks like something. It is never the first */
export function ten(rnd: () => number): Find[] {
  const some = <T,>(from: T[], n: number) => { const a = [...from]; return Array.from({ length: n }, () => a.splice(Math.min(a.length - 1, Math.floor(rnd() * a.length)), 1)[0]) }
  const purple = rnd() < 0.5 ? 2 : 3
  const out: Find[] = some([...some(BITS.filter((b) => b.tier === 3), 9 - purple), ...some(BITS.filter((b) => b.tier === 4), purple)], 9)
  out.splice(3 + Math.min(6, Math.floor(rnd() * 7)), 0, some(PRIZES, 1)[0])
  return out
}
