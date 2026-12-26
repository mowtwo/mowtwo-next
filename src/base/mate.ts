import type { L } from '../i18n/types.ts'

/**
 * Who flies at your shoulder. The face is the one the visitor wears on the rest of the site; the body and
 * the paint are chosen here. The four who started all this have always had their own, and keep it.
 */
export const BODIES = ['tin', 'mole', 'elf', 'nova'] as const
export type BodyId = (typeof BODIES)[number]
export const BODY_NAMES: Record<BodyId, L> = {
  tin: { en: 'Hover ring', zh: '悬浮环' }, mole: { en: 'Copter', zh: '竹蜻蜓' }, elf: { en: 'Owl', zh: '猫头鹰' }, nova: { en: 'Star ring', zh: '星环' },
}
export const COATS = ['own', 'night', 'pink', 'mint', 'lava', 'gold', 'china'] as const
export type CoatId = (typeof COATS)[number]
/** null: the colours it came in */
export const COAT: Record<CoatId, { name: L; paint: { shell: string; trim: string; accent: string; eye: string } | null }> = {
  own: { name: { en: 'As it came', zh: '原色' }, paint: null },
  night: { name: { en: 'Night shift', zh: '夜班黑' }, paint: { shell: '#2a3040', trim: '#55607a', accent: '#7a5ad8', eye: '#c79bff' } },
  pink: { name: { en: 'Blossom', zh: '樱花粉' }, paint: { shell: '#f7c4d4', trim: '#c88a9e', accent: '#ff6f9c', eye: '#ff9ac0' } },
  mint: { name: { en: 'Mint', zh: '薄荷绿' }, paint: { shell: '#bfeedd', trim: '#6fae9c', accent: '#2fa88a', eye: '#7affd8' } },
  lava: { name: { en: 'Lava', zh: '熔岩红' }, paint: { shell: '#b8332a', trim: '#3a2a2c', accent: '#ff8a2a', eye: '#ffb04a' } },
  gold: { name: { en: 'Solid gold', zh: '纯金' }, paint: { shell: '#f0c04a', trim: '#a8782a', accent: '#d8322e', eye: '#fff0a0' } },
  china: { name: { en: 'Blue and white', zh: '青花瓷' }, paint: { shell: '#f2f5f8', trim: '#2f56a8', accent: '#2f56a8', eye: '#7ab8ff' } },
}
export type Mate = { body: BodyId | null; coat: CoatId }
export const NEW_MATE: Mate = { body: null, coat: 'own' }
/** these come with their own, and nobody separates them */
export const bound = (hero: string, guest: boolean) => !guest && (BODIES as readonly string[]).includes(hero)
export function cleanMate(x: unknown): Mate {
  const m = (typeof x === 'object' && x ? x : {}) as Record<string, unknown>
  return { body: BODIES.find((b) => b === m.body) ?? null, coat: COATS.find((c) => c === m.coat) ?? 'own' }
}
/** what is really worn: `own` is the body this person would have by themselves */
export const wornBy = (mate: Mate, own: BodyId, tied: boolean): { body: BodyId; coat: CoatId } => (tied ? { body: own, coat: 'own' } : { body: mate.body ?? own, coat: mate.coat })
