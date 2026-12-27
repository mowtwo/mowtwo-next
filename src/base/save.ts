import { type AreaId, CHANGES, CREW, type FormId, type HeroId, HEROES, type PetId, PETS, type View } from './game.ts'
import { cleanModes, type Modes } from './shapes.ts'
import { cleanPals, FOXES } from './pals.ts'
import { cleanGuest, type Guest } from './guests.ts'
import { cleanLife, type Life, NEW_LIFE } from './life.ts'

/** The save: kept in this browser, exportable as a file, and in the cloud for those who sign in. */
export type Save = {
  v: 1
  hero: HeroId
  /** who waits in the four pods on the ship */
  crew: HeroId[]
  /** the changes you have learnt, and the one you are in; clothes are another matter */
  forms: FormId[]
  form: FormId | null
  /** somebody you know the word for */
  guest: Guest | null
  /** the shape each change was last in */
  modes: Modes
  pet: PetId | null
  /** the partner pack, up to six */
  pals: PetId[]
  /** the partners now in their second form */
  grown: PetId[]
  /** what the fox became, see FOXES */
  fox: number
  view: View
  area: AreaId
  muted: boolean
  life: Life
  /** when it last changed; 0 = never touched */
  at: number
  /** `at` of the cloud copy this one agrees with; 0 = never synced */
  synced: number
}
const KEY = 'm2.base'
export const FRESH: Save = { v: 1, hero: 'tin', crew: CREW, forms: [], form: null, guest: null, modes: {}, pet: null, pals: [], grown: [], fox: 0, view: 'classic', area: 'ship', muted: false, life: NEW_LIFE, at: 0, synced: 0 }

const one = <T extends string>(all: readonly T[], x: unknown, or: T): T => all.find((a) => a === x) ?? or
const when = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0)
const MOVED: Record<string, FormId | undefined> = { ninja: 'tails', pirate: 'gears', fighter: 'gold', crimson: 'moon', reaper: 'mask', frost: 'drake' }
/** files and servers can hold anything: keep what we know, drop the rest */
export function clean(x: unknown): Save | null {
  if (typeof x !== 'object' || x === null) return null
  const s = x as Record<string, unknown>
  if (typeof s.hero !== 'string') return null
  const pet = PETS.find((p) => p === s.pet) ?? null
  const grown = PETS.filter((p) => Array.isArray(s.grown) && s.grown.includes(p))
  // six of the people became changes: whoever was one of them still is
  const was = MOVED[s.hero]
  return {
    v: 1,
    hero: one(HEROES, s.hero, FRESH.hero),
    crew: cleanCrew(s.crew),
    // in the order they were last used
    forms: Array.isArray(s.forms) ? [...new Set(s.forms as unknown[])].filter((f): f is FormId => CHANGES.some((c) => c === f)) : [],
    form: CHANGES.find((f) => f === s.form) ?? was ?? null,
    guest: cleanGuest(s.guest),
    modes: cleanModes(s.modes),
    pet,
    pals: cleanPals(s.pals, pet, grown),
    grown,
    fox: Math.max(0, FOXES.findIndex((_, i) => i === s.fox)),
    view: one(['classic', 'third', 'first'] as const, s.view, FRESH.view),
    area: one(['farm', 'foot', 'stadium', 'ship', 'room', 'isle', 'quay', 'cards', 'pets', 'arena', 'planet', 'city', 'gold', 'peak', 'dorm', 'dorm4', 'lesson', 'canteen', 'library', 'studio', 'gym', 'club', 'bench', 'mall', 'desk', 'clinic', 'b117', 'castle', 'hat', 'tent', 'cafe', 'lab', 'couch', 'den', 'dark', 'street', 'side', 'toys', 'fairy', 'road', 'deep'] as const, /** where that hall is now */ s.area === 'front' ? 'arena' : s.area, FRESH.area),
    muted: s.muted === true,
    life: cleanLife(s.life),
    at: when(s.at),
    synced: when(s.synced),
  }
}
function cleanCrew(x: unknown): HeroId[] {
  const four = Array.isArray(x) ? HEROES.filter((h) => x.includes(h)).sort((a, b) => x.indexOf(a) - x.indexOf(b)) : []
  return four.length === 4 ? four : CREW
}
export function readSave(): Save {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? FRESH
  } catch {
    return FRESH
  }
}
export function writeSave(s: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* private mode: it lasts as long as the page */
  }
}
export const sameGame = (a: Save, b: Save) => (['hero', 'form', 'pet', 'fox', 'view', 'area', 'muted'] as const).every((k) => a[k] === b[k]) && a.guest?.id === b.guest?.id && a.guest?.name.zh === b.guest?.name.zh && a.grown.join() === b.grown.join() && a.pals.join() === b.pals.join() && JSON.stringify(cleanModes(a.modes)) === JSON.stringify(cleanModes(b.modes)) && a.crew.join() === b.crew.join() && a.forms.join() === b.forms.join() && JSON.stringify(cleanLife(a.life)) === JSON.stringify(cleanLife(b.life))

/** which copy wins when this browser meets the cloud */
export function meet(local: Save, cloud: Save | null): 'push' | 'pull' | 'ask' | 'same' {
  if (!cloud) return 'push'
  if (local.synced === cloud.at) return local.at === cloud.at ? 'same' : 'push'
  if (local.at === 0 || local.at === local.synced) return 'pull' // nothing new here
  return sameGame(local, cloud) ? 'pull' : 'ask'
}
