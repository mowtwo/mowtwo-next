import type { L } from '../i18n/types'

/** in cycle order: index = (year - 4) % 12 */
export const ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'] as const
export type Animal = (typeof ANIMALS)[number]

export const NAMES: Record<Animal, L> = {
  rat: { en: 'Rat', zh: '鼠' },
  ox: { en: 'Ox', zh: '牛' },
  tiger: { en: 'Tiger', zh: '虎' },
  rabbit: { en: 'Rabbit', zh: '兔' },
  dragon: { en: 'Dragon', zh: '龙' },
  snake: { en: 'Snake', zh: '蛇' },
  horse: { en: 'Horse', zh: '马' },
  goat: { en: 'Goat', zh: '羊' },
  monkey: { en: 'Monkey', zh: '猴' },
  rooster: { en: 'Rooster', zh: '鸡' },
  dog: { en: 'Dog', zh: '狗' },
  pig: { en: 'Pig', zh: '猪' },
}

/**
 * First day of the lunar year (Beijing time), one full cycle of animals. Written down on purpose:
 * the browser's own Chinese calendar is a day off when the new moon falls near midnight
 * (it says 7 Feb for 2027 and 2 Feb for 2030).
 */
export const NEW_YEAR = ['2027-2-6', '2028-1-26', '2029-2-13', '2030-2-3', '2031-1-23', '2032-2-11', '2033-1-31', '2034-2-19', '2035-2-8', '2036-1-28', '2037-2-15', '2038-2-4']

export const animalOf = (year: number): Animal => ANIMALS[(((year - 4) % 12) + 12) % 12]

/** the lunar year the festival is about: from mid-December on, the coming one */
export const festivalYear = (d = new Date()) => d.getFullYear() + (d.getMonth() > 5 ? 1 : 0)
