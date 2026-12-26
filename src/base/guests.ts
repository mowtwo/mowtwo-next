import type { L } from '../i18n/types.ts'
import { GEAR_IDS, type GearId, isVehicle, type Vehicle } from './gear.ts'

/**
 * People you can only become by knowing a word. Neither the words nor who answers to them are here:
 * the server reads that list from a private place (see api/base). This side has looks, and numbers for them.
 */
export const GUEST_IDS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10', 'g11', 'g12', 'g13', 'g14', 'g15', 'g16', 'g17', 'g18', 'g19'] as const
export type GuestId = (typeof GUEST_IDS)[number]
export type Guest = { id: GuestId; name: L; say: L; gear: GearId[] }
export const isGuestId = (x: unknown): x is GuestId => (GUEST_IDS as readonly unknown[]).includes(x)
const line = (x: unknown, most: number): L | null => {
  const q = x as Partial<L> | null
  return typeof q?.zh === 'string' && typeof q.en === 'string' && q.zh.length <= most && q.en.length <= most ? { zh: q.zh, en: q.en } : null
}
export function cleanGuest(x: unknown): Guest | null {
  const g = x as Partial<Guest> | null
  // g6 to g8 stand in for people who have not said yet what they want to be; no word opens them either
  const [name, say] = [line(g?.name, 40), line(g?.say, 120)]
  return g && isGuestId(g.id) && name && say ? { id: g.id, name, say, gear: GEAR_IDS.filter((i) => Array.isArray(g.gear) && g.gear.includes(i)).slice(0, 3) } : null
}
/** what they arrive in, where there are roads */
export const carOf = (g: Guest | null): Vehicle | null => g?.gear.find(isVehicle) ?? null

/** somebody, nobody, too many tries, or no answer at all */
export async function askWord(word: string): Promise<Guest | 'no' | 'wait' | 'off'> {
  try {
    const r = await fetch('/api/base/word', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ word }), signal: AbortSignal.timeout(9000) })
    if (r.status === 429) return 'wait'
    if (r.status === 404) return 'no'
    return (r.ok && cleanGuest(((await r.json()) as { guest: unknown }).guest)) || 'off'
  } catch {
    return 'off'
  }
}
