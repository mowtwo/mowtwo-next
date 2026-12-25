import { type Piece, Tune } from '../island/tune'
import type { AreaId } from './game'

/** Our own loops, one per place. Written once and laid end to end for long enough. */
const LOOPS = 24
const loop = (p: Omit<Piece, 'from' | 'drumsFrom'>): Piece => ({ ...p, from: 0, drumsFrom: 0, chords: Array(LOOPS).fill(p.chords).join(' '), melody: Array(LOOPS).fill(p.melody).flat() })
const PIECES: Record<AreaId, Piece> = {
  ship: loop({ bpm: 96, chords: 'Am F C G Am F G Em', lead: 'pluck', drums: 'd.s.t.s.', melody: ['a4 . e5 . d5 c5 . e5', 'f4 . c5 . a4 . c5 .', 'e5 . g5 . e5 d5 c5 .', 'd5 . b4 . g4 . . .', 'a4 . e5 . a5 g5 . e5', 'f5 . e5 . c5 . a4 .', 'b4 . d5 . g5 . f5 .', 'e5 . . . b4 . . .'] }),
  isle: loop({ bpm: 112, chords: 'C G Am F C G F C', lead: 'both', drums: 'd.t.d.t.', melody: ['e5 . g5 . e5 . c5 .', 'd5 . b4 . g4 . b4 .', 'c5 . e5 . a5 . g5 .', 'f5 e5 d5 . c5 . . .', 'e5 . g5 . c6 . g5 .', 'b5 . a5 . g5 . d5 .', 'f5 . a5 . g5 e5 d5 .', 'c5 . . . c5 . . .'] }),
  cards: loop({ bpm: 104, chords: 'Em C D Em Am C D Em', lead: 'pluck', drums: 'd..td.t.', melody: ['e5 . . g5 e5 . d5 .', 'e5 . c5 . g4 . . .', 'a4 . d5 . a5 . g5 .', 'e5 . . . b4 . . .', 'c5 . e5 . a5 . . g5', 'e5 . g5 . c6 . g5 .', 'a5 . f#5 . d5 . a4 .', 'e5 . . . . . . .'] }),
  pets: loop({ bpm: 124, chords: 'D A Bm G D A G A', lead: 'both', drums: 'd.t.d.tt', melody: ['f#5 . a5 . d6 . a5 .', 'e5 . a5 . c#6 . b5 a5', 'd5 . f#5 . b5 . a5 .', 'g5 . b5 . a5 g5 d5 .', 'f#5 a5 d6 . e6 . d6 .', 'c#6 . a5 . e5 . a5 .', 'b5 . g5 . d5 . g5 b5', 'a5 . . . e5 . . .'] }),
  quay: loop({ bpm: 84, chords: 'G D Em C G D C G', lead: 'box', drums: 's...s...', melody: ['b4 . d5 . g5 . d5 .', 'a4 . d5 . f#5 . . .', 'g5 . e5 . b4 . e5 .', 'e5 . d5 . c5 . . .', 'b4 . d5 . g5 . b5 .', 'a5 . f#5 . d5 . . .', 'e5 . g5 . e5 d5 b4 .', 'g4 . . . . . . .'] }),
}
export const tuneFor = (id: AreaId) => new Tune(PIECES[id])
