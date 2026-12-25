import type { L } from '../i18n/types'
import type { Look } from './Hero'
import type { FormId } from './game'
import { FIREFLY, FLOWER, MOTH, STAG, STOVE, TOWER, WHEAT } from './people3d'
import type { V3 } from './shape'

/** Seven shapes to turn into. All made up here: whatever keeps people warm, lit or fed. */
export const FORMS: Record<FormId, { name: L; color: V3; hex: string; look: () => Look }> = {
  flame: { name: { en: 'Captain Stove', zh: '炉火大将' }, color: [2.9, 1.1, 0.3], hex: '#ff8a3c', look: STOVE },
  light: { name: { en: 'Moonlight Moth', zh: '月光蛾信使' }, color: [1.3, 1.7, 2.9], hex: '#b8c8ff', look: MOTH },
  beetle: { name: { en: 'Firefly on Night Duty', zh: '萤火夜巡' }, color: [1.7, 2.6, 0.5], hex: '#c8f05a', look: FIREFLY },
  giant: { name: { en: 'The Lamp Tower', zh: '灯塔来客' }, color: [2.9, 2.4, 1.1], hex: '#ffe08a', look: TOWER },
  sun: { name: { en: 'Sunflower Rider', zh: '向日葵骑手' }, color: [1.4, 2.6, 0.7], hex: '#a8e05a', look: FLOWER },
  horn: { name: { en: 'Stag of the Old Wood', zh: '老林鹿角人' }, color: [0.6, 2.5, 1.6], hex: '#6fe0a8', look: STAG },
  gold: { name: { en: 'Wheat Baker', zh: '麦浪面包师' }, color: [3, 2.2, 0.5], hex: '#ffd23d', look: WHEAT },
}
