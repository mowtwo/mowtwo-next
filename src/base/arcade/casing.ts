import type { L } from '../../i18n/types'

/** The same three levels, in whichever box he is in the mood for: two to hold, two for under the television. */
export type Casing = { id: 'brick' | 'grips' | 'telly' | 'tower'; hand: boolean; name: L }
export const CASINGS: Casing[] = [
  { id: 'brick', hand: true, name: { en: 'the grey brick', zh: '灰砖掌机' } },
  { id: 'grips', hand: true, name: { en: 'the two-tone handheld', zh: '双拼色掌机' } },
  { id: 'telly', hand: false, name: { en: 'the red and white console', zh: '红白主机 + 老电视' } },
  { id: 'tower', hand: false, name: { en: 'the tower and the big telly', zh: '客厅主机 + 大电视' } },
]
const KEY = 'm2.base.casing'
export const readCasing = () => { try { const n = Number(localStorage.getItem(KEY)); return n > 0 && n < CASINGS.length ? Math.floor(n) : 0 } catch { return 0 } }
export const saveCasing = (n: number) => { try { localStorage.setItem(KEY, String(n)) } catch { /* private window */ } }
