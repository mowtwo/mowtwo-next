import { type Bag, fresh, SLOTS } from '../chess/cellar'

/** what you found down there, kept in this browser */
const KEY = 'm2.cellar'
export function loadBag(): Bag {
  try {
    const b = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Bag | null
    if (b?.v === 1 && Array.isArray(b.bag) && b.on && Number.isFinite(b.lv + b.xp + b.coins + b.deep)) { for (const s of Object.keys(b.on)) if (!(SLOTS as readonly string[]).includes(s)) delete b.on[s as (typeof SLOTS)[number]]; return b }
  } catch { /* start again */ }
  return fresh()
}
export const saveBag = (b: Bag) => { try { localStorage.setItem(KEY, JSON.stringify(b)) } catch { /* only for today */ } }
