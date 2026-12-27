import type { L } from '../i18n/types.ts'

/**
 * One clock for everything that takes real time: what hour it is outdoors, and when the bank pays.
 * It is the player's own, put right once against the clock of the server that sent the page, so
 * that a watch running fast does not make anybody rich.
 */
const KEY = 'm2.base.clock'
export type Clock = { /** when it was last put right */ at: number; /** how far the device is off, in ms: true time minus its own */ skew: number; zone: string }
const zoneNow = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' } catch { return 'UTC' } }
const read = (): Clock | null => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Clock | null
    return c && Number.isFinite(c.at) && Number.isFinite(c.skew) && typeof c.zone === 'string' ? c : null
  } catch { return null }
}
let kept: Clock | null = typeof localStorage === 'undefined' ? null : read()
/** nobody has set it yet, or it was set somewhere else in the world */
export const unset = () => !kept || kept.zone !== zoneNow()
export const clock = () => kept
export const zone = zoneNow
/** true time */
export const now = () => Date.now() + (kept?.skew ?? 0)
/** hours into the day where you are, with a fraction: 14.5 is half past two */
export const hourOf = (ms: number) => { const d = new Date(ms); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600 }
/** days since the first of January 1970, by the calendar on your wall */
export const dayOf = (ms: number) => { const d = new Date(ms); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000) }
/** ask what time it is; null when there is nobody to ask, and then the device is believed */
export async function ask(): Promise<number | null> {
  try {
    const from = Date.now()
    const r = await fetch('/', { method: 'HEAD', cache: 'no-store' })
    const said = Date.parse(r.headers.get('date') ?? '')
    // the header has whole seconds only: anything under three is as good as right
    const skew = said + 500 - (from + Date.now()) / 2
    return Number.isFinite(skew) ? (Math.abs(skew) < 3000 ? 0 : Math.round(skew)) : null
  } catch { return null }
}
export function set(skew: number): Clock {
  kept = { at: Date.now(), skew, zone: zoneNow() }
  try { localStorage.setItem(KEY, JSON.stringify(kept)) } catch { /* only until the page is closed */ }
  return kept
}
const l = (zh: string, en: string): L => ({ zh, en })
export const offBy = (skew: number): L => {
  if (!skew) return l('你的钟很准', 'Your clock is right')
  const s = Math.abs(skew) / 1000
  const n = s < 90 ? [`${Math.round(s)} 秒`, `${Math.round(s)} s`] : s < 5400 ? [`${Math.round(s / 60)} 分钟`, `${Math.round(s / 60)} min`] : [`${Math.round(s / 3600)} 小时`, `${Math.round(s / 3600)} h`]
  return skew > 0 ? l(`你的钟慢了 ${n[0]}，这里已经按准的走`, `Your clock is ${n[1]} slow. In here it is right`) : l(`你的钟快了 ${n[0]}，这里已经按准的走`, `Your clock is ${n[1]} fast. In here it is right`)
}
