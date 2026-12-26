import type { L } from '../../i18n/types.ts'
import type { FormId, HeroId } from '../game.ts'
import type { Guest } from '../guests.ts'
import { type KitId as Fight, KITS as MOVES, kitFor } from '../kits.ts'
import { FORM_NAMES, PEOPLE } from '../people.ts'
import type { KitId } from './kits.ts'

/** Which set of powers somebody brings through the gate: by what sort of fighter they are. Their name and the name of the big one are their own. */
const KIND: Record<HeroId | FormId, KitId> = {
  tin: 'vet', mole: 'hammer', elf: 'scope', nova: 'comet', goggles: 'vet', catcher: 'flash', duel: 'scope', sage: 'scope', biker: 'flash', scout: 'comet', jumper: 'hammer', sword: 'blade', pioneer: 'vet', carton: 'hammer', sheet: 'flash', frog: 'blade', cube: 'hammer', doc: 'comet', boy: 'vet',
  sin: 'comet', flame: 'hammer', light: 'blade', beetle: 'blade', giant: 'comet', sun: 'flash', horn: 'comet', gold: 'comet', armor: 'hammer', asura: 'blade', fairy: 'flash', mask: 'blade', drake: 'blade', tails: 'flash', gears: 'hammer', moon: 'blade',
}
const BY: [Guest['gear'][number], KitId][] = [['roll', 'ball'], ['army', 'nap'], ['axe', 'hammer'], ['rifle', 'vet'], ['hook', 'scope'], ['tank', 'hammer'], ['jets', 'comet'], ['wingkit', 'comet'], ['deck', 'scope'], ['goban', 'scope'], ['navy', 'hammer']]
export type Person = { kit: KitId; name: L; ult: L | null; /** what they shout with it */ cry: L | null }
export function personOf(hero: HeroId, form: FormId | null, guest: Guest | null, mode = 0): Person {
  const big = MOVES[kitFor(hero, form, guest?.id ?? null, mode) as Fight].ult
  const kit = form ? KIND[form] : guest ? BY.find(([g]) => guest.gear.includes(g))?.[1] ?? 'flash' : KIND[hero]
  return { kit, name: form ? FORM_NAMES[form] : guest?.name ?? PEOPLE[hero].name, ult: big.name ?? null, cry: big.name ?? null }
}
/** whom the others look like */
export const FACES = ['mole', 'elf', 'nova', 'goggles', 'catcher', 'duel', 'biker', 'scout', 'jumper', 'sword', 'pioneer', 'carton', 'sheet', 'frog', 'cube', 'doc', 'boy', 'tin', 'mask', 'drake', 'tails', 'gears', 'gold', 'moon'] as const satisfies readonly (HeroId | FormId)[]
export const kindOf = (id: (typeof FACES)[number]): KitId => KIND[id]
