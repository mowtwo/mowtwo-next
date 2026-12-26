import type { L } from '../i18n/types.ts'
import type { FormId } from './game.ts'

/**
 * Who you are has three layers: a person, what they have turned into, and what a trick of theirs is
 * doing to them just now. Everything that swaps one of the three asks here first, so that no two are
 * ever changing at once. Pure: no pictures, no page.
 */
export type Now = {
  form: FormId | null
  /** the show is still on */
  morph: boolean
  /** the big move, or a move with a costume of its own (a rabbit with an axe) */
  cast: boolean
  act: string | null
  /** rolled up into a ball: that is a shape too, only it comes out of a pocket */
  rolled: boolean
  /** on the end of a rope, or of two flames */
  flung: boolean
  /** sitting on or in something */
  seated: boolean
  up: boolean
}
/** key: F. change: any other way into a kept change. shape: the next shape of it. sin: one of the seven. back: out of it. person: somebody else. hands: a thing out of the bag. ride: up on somebody, or into something */
export type Want = 'key' | 'change' | 'shape' | 'sin' | 'back' | 'person' | 'hands' | 'ride'
const l = (zh: string, en: string): L => ({ zh, en })
const WAIT = l('正在变，等这段演完', 'Halfway there. Let it finish')
export const DRESSED = ['plant', 'chop']
export function mayNot(want: Want, n: Now, four = false): L | null {
  // nobody becomes anybody in the middle of becoming somebody
  if (n.morph) return WAIT
  if (want === 'person') return null
  // on loan is on loan: the key stays out of it, and nothing goes on top
  if (n.form === 'sin' && (want === 'key' || want === 'change')) return l('七宗罪还在身上：再点一次它的图标解除，或者等 77 秒到', 'One of the seven has you. Pick it again to be rid of it, or wait out the 77 seconds')
  if (n.form === 'sin' && (want === 'hands' || want === 'ride')) return l('七宗罪上身，只能用它自己的本事。先解除，或者等 77 秒到', 'While one of the seven has you, you have only what it can do. Be rid of it first')
  if (want === 'back' || want === 'hands' || want === 'ride') return null
  if (n.cast) return l('大招放完再变', 'Finish the big one first')
  if (n.act && DRESSED.includes(n.act)) return l('手上的活干完再变', 'Finish what you are doing first')
  if (n.rolled) return l('先从球里出来，再变身', 'Out of the ball first')
  if (n.flung) return l('先落地，再变身', 'Land first')
  if (four && n.seated && n.up) return l('先落地再说', 'Land first')
  return null
}
