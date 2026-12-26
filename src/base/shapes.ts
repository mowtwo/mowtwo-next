import type { L } from '../i18n/types.ts'
import type { FormId } from './game.ts'

/** The shapes within a change: the same warrior, another way of moving. Pure data; the first is where you begin. */
export type Shape = { name: L; hex?: string; /** times walking speed */ quick: number; flies?: true; /** water does not slow it */ swims?: true; /** on four feet: nobody rides, nothing in the hands */ four?: true }
const plain: Shape = { name: { en: 'First shape', zh: '初始形' }, quick: 1.35 }
export const SHAPES: Record<FormId, Shape[]> = {
  flame: [{ name: { en: 'Human shape', zh: '人形' }, quick: 1.35 }, { name: { en: 'Beast shape', zh: '兽形' }, hex: '#ff4a2c', quick: 1.5, flies: true }],
  light: [{ name: { en: 'Human shape', zh: '人形' }, quick: 1.35 }, { name: { en: 'Beast shape', zh: '兽形' }, hex: '#9fd0ff', quick: 2.1, four: true }],
  beetle: [plain, { name: { en: 'Gale shape', zh: '疾风形' }, hex: '#4a86ea', quick: 2 }, { name: { en: 'Thunder shape', zh: '雷霆形' }, hex: '#f2cc5a', quick: 1.35 }],
  sun: [plain, { name: { en: 'Machine shape', zh: '机械形' }, hex: '#ff8a2c', quick: 1.1 }, { name: { en: 'Water shape', zh: '流水形' }, hex: '#4a90f0', quick: 1.8, swims: true }],
  giant: [{ ...plain, name: { en: 'Mixed type', zh: '复合型' }, flies: true }, { name: { en: 'Power type', zh: '强力型' }, hex: '#ff5a4a', quick: 1.2, flies: true }, { name: { en: 'Sky type', zh: '空中型' }, hex: '#8a8cff', quick: 2, flies: true }],
  horn: [{ ...plain, flies: true }],
  armor: [
    { name: { en: 'Fire dragon', zh: '火龙' }, quick: 1.4 }, { name: { en: 'Wind eagle', zh: '飞鹰' }, hex: '#5a9aff', quick: 1.8, flies: true }, { name: { en: 'Black rhino', zh: '铁犀' }, hex: '#b4c0d0', quick: 1.15, swims: true },
    { name: { en: 'Earth tiger', zh: '猛虎' }, hex: '#f0a83a', quick: 1.6 }, { name: { en: 'Snow hound', zh: '雪犬' }, hex: '#bfe8ff', quick: 1.7 }, { name: { en: 'The Emperor', zh: '帝王' }, hex: '#ffd84a', quick: 2, flies: true, swims: true },
  ],
  asura: [{ name: { en: 'Fire', zh: '火相' }, hex: '#ff6a3a', quick: 1.5 }, { name: { en: 'Wind', zh: '风相' }, hex: '#5ae0b0', quick: 2.1 }, { name: { en: 'Thunder', zh: '雷相' }, hex: '#b08aff', quick: 1.7, flies: true }],
  mask: [{ name: { en: 'Half in control', zh: '面具' }, quick: 1.9 }, { name: { en: 'Not in control', zh: '全虚化' }, hex: '#ff8a2c', quick: 2.2, flies: true }],
  fairy: [{ name: { en: 'Pink slacker', zh: '摸仙小粉' }, quick: 1.4, flies: true }, { name: { en: 'Blue slacker', zh: '摸仙小蓝' }, hex: '#6ab4ff', quick: 1.7, flies: true }, { name: { en: 'Black slacker', zh: '黑摸仙' }, hex: '#b06aff', quick: 1.4, flies: true }],
  gold: [{ ...plain, name: { en: 'Golden hair', zh: '金发' }, flies: true }, { name: { en: 'Hair to the waist', zh: '长发' }, quick: 1.6, flies: true }, { name: { en: 'Blue hair', zh: '蓝发' }, hex: '#4fd0ff', quick: 1.9, flies: true }],
}
export type Modes = Partial<Record<FormId, number>>
export const shapeOf = (form: FormId, modes: Modes): Shape => SHAPES[form][modes[form] ?? 0] ?? SHAPES[form][0]
export const nextShape = (form: FormId, modes: Modes): Modes => ({ ...modes, [form]: ((modes[form] ?? 0) + 1) % SHAPES[form].length })
export function cleanModes(x: unknown): Modes {
  const s = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>
  return Object.fromEntries((Object.keys(SHAPES) as FormId[]).filter((f) => Number.isInteger(s[f]) && (s[f] as number) > 0 && (s[f] as number) < SHAPES[f].length).map((f) => [f, s[f]]))
}
