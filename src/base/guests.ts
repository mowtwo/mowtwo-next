import type { L } from '../i18n/types.ts'

/**
 * People you can only become by knowing a word. The words are not here, and nor is who answers to
 * them: the server keeps that list (see api/base). This side has looks, and numbers for them.
 */
export const GUEST_IDS = ['g1', 'g2', 'g3', 'g4'] as const
export type GuestId = (typeof GUEST_IDS)[number]
export type Guest = { id: GuestId; name: L; say: L }
export const isGuestId = (x: unknown): x is GuestId => (GUEST_IDS as readonly unknown[]).includes(x)
/** what each of them looks like, for whoever keeps the list */
export const LOOKS: Record<GuestId, L> = {
  g1: { en: 'Mouse with a barbell', zh: '举杠铃的老鼠' }, g2: { en: 'Orange cat with a laptop', zh: '抱着电脑的橘猫' }, g3: { en: 'M on the shirt, controller in hand', zh: '胸前有 M、拿手柄的人' }, g4: { en: 'Traffic officer in a tiny tank', zh: '开小坦克的交警' },
}
const line = (x: unknown, most: number): L | null => {
  const q = x as Partial<L> | null
  return typeof q?.zh === 'string' && typeof q.en === 'string' && q.zh.length <= most && q.en.length <= most ? { zh: q.zh, en: q.en } : null
}
export function cleanGuest(x: unknown): Guest | null {
  const g = x as Partial<Guest> | null
  const [name, say] = [line(g?.name, 40), line(g?.say, 120)]
  return g && isGuestId(g.id) && name && say ? { id: g.id, name, say } : null
}

export type Entry = { word: string; who: GuestId; name: string; say: string }
const call = (method: string, path: string, body?: unknown) => fetch(`/api/base/${path}`, { method, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(9000) })
/** somebody, nobody, too many tries, or no answer at all */
export async function askWord(word: string): Promise<Guest | 'no' | 'wait' | 'off'> {
  try {
    const r = await call('POST', 'word', { word })
    if (r.status === 429) return 'wait'
    if (r.status === 404) return 'no'
    return (r.ok && cleanGuest(((await r.json()) as { guest: unknown }).guest)) || 'off'
  } catch {
    return 'off'
  }
}
export async function readWords(): Promise<Entry[] | null> {
  try {
    const r = await call('GET', 'words')
    return r.ok ? ((await r.json()) as { words: Entry[] }).words : null
  } catch {
    return null
  }
}
export const keepWord = (e: Entry) => call('PUT', 'words', e).then((r) => r.ok, () => false)
export const dropWord = (word: string) => call('DELETE', 'words', { word }).then((r) => r.ok, () => false)
