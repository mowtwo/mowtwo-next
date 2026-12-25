/**
 * How an article looks, decided from what it already has: the topic picks one of the main
 * site's eras (colour and drawing), the robots take turns in order of publication.
 * New articles go at the end, so they never change the look of older ones.
 */
export const FACES = { m2: 'M2', cat: 'the cat', rabbit: 'the rabbit', tiger: 'the tiger' } as const
export type Face = keyof typeof FACES
export const ERAS = { forge: '#ff9a4a', clockwork: '#f2c46a', circuit: '#4dffb8', neural: '#5fe6ff', orbit: '#c4a0ff', signal: '#8ff0ff' } as const
export type EraName = keyof typeof ERAS

const BY_TOPIC: Record<string, EraName> = { Agents: 'neural', RAG: 'orbit', WebGL: 'forge', SEO: 'signal', Frontend: 'circuit', Backend: 'clockwork', Electron: 'circuit', Plugins: 'clockwork' }
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0, 2166136261)
const pick = <T>(list: T[], n: number) => list[n % list.length]

export type Look = { face: Face; era: EraName }
/** `n`: how many articles came before this one */
export function lookOf(slug: string, tags: string[], n: number): Look {
  return { face: pick(Object.keys(FACES) as Face[], n), era: BY_TOPIC[tags[0]] ?? pick(Object.keys(ERAS) as EraName[], hash(slug)) }
}
