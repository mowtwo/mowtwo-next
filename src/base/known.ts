import { askWord, cleanGuest, type Guest, type GuestId } from './guests.ts'

/** Hidden people you have already been. Kept on this device and nowhere else: not in the save, so not in the cloud either. */
const KEY = 'm2.base.known'
export type Known = { guest: Guest; word: string }
export function known(): Known[] {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(all)) return []
    const seen = new Set<GuestId>()
    return all.flatMap((k: { guest?: unknown; word?: unknown } | null) => {
      const guest = cleanGuest(k?.guest)
      if (!guest || seen.has(guest.id)) return []
      seen.add(guest.id)
      return [{ guest, word: typeof k?.word === 'string' ? k.word.slice(0, 40) : '' }]
    })
  } catch {
    return []
  }
}
/** once somebody has answered, they need not be called twice */
export function remember(guest: Guest, word = '') {
  const all = known()
  const was = all.find((k) => k.guest.id === guest.id)
  const now = { guest, word: word.trim() || was?.word || '' }
  if (was && JSON.stringify(was) === JSON.stringify(now)) return
  try { localStorage.setItem(KEY, JSON.stringify(was ? all.map((k) => (k === was ? now : k)) : [...all, now])) } catch { /* private window: only for today */ }
}
/** the list may have changed since: ask again behind the scenes. Null when there is nothing new */
export async function refresh(id: GuestId): Promise<Guest | null> {
  const k = known().find((x) => x.guest.id === id)
  if (!k?.word) return null
  const r = await askWord(k.word)
  if (typeof r !== 'object' || r.id !== id || JSON.stringify(r) === JSON.stringify(k.guest)) return null
  remember(r, k.word)
  return r
}
