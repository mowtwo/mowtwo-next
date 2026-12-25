import type { L } from '../i18n/types'

/** kept apart from skins.ts so the main bundle can name the faces without loading three.js */
export const SKIN_IDS = ['m2', 'cat', 'rabbit', 'tiger'] as const
export type SkinId = (typeof SKIN_IDS)[number]
export const SKIN_NAMES: Record<SkinId, L> = {
  m2: { en: 'M2', zh: 'M2' },
  cat: { en: 'the cat', zh: '猫' },
  rabbit: { en: 'the rabbit', zh: '兔' },
  tiger: { en: 'the tiger', zh: '虎' },
}
