import { Band, type Section, type Song } from './band.ts'
import { DANCE_BPM } from './rites.ts'
import type { AreaId } from './game.ts'

/**
 * One song per place. Each borrows the manner of two or three games that belong there: tempo,
 * instruments, kind of harmony. The melodies are our own.
 */
const lines = (s: string) => s.trim().split('\n').map((l) => l.trim())
const part = (style: Section['style'], voice: Section['voice'], chords: string, lead: string, more: Partial<Section> = {}): Section => ({ style, voice, chords, lead: lines(lead), ...more })

/** brass over running synths: a Saturday-morning space crew, with a robot-show charge in the middle */
const ship: Song = {
  bpm: 126,
  order: 'A Z B Z C A Z',
  parts: {
    A: part('space', 'brass', 'Dm Bb F C Dm Bb C A', `
      d5 - - e5 f5 - a5 -
      g5 - - f5 d5 - - -
      c5 - - d5 f5 - c6 -
      a5 - g5 - - - e5 -
      d5 - - e5 f5 - a5 -
      bb5 - - a5 g5 - f5 -
      g5 - - e5 g5 - c6 -
      c#6 - - - a5 - - -`),
    B: part('rock', 'brass', 'Bb C Am Dm Gm C F A7', `
      d6 - - c6 bb5 - f5 -
      c6 - - bb5 g5 - - e5
      a5 - - g5 e5 - c5 -
      f5 - - e5 d5 - - -
      bb5 - a5 g5 - - d5 -
      e5 - g5 c6 - - bb5 -
      a5 - - - c6 - a5 -
      a5 - g5 - e5 - c#5 -`, { double: 'square' }),
    Z: part('space', 'brass', 'Gm C Dm Dm', `
      bb5 - a5 g5 - - d5 -
      g5 - e5 - c5 - e5 -
      d5 - - - - - - -
      . . . . a4 - c5 -`),
    C: part('space', 'flute', 'Bb F Gm Dm Bb F Gm A', `
      f5 - - - d5 - - -
      a5 - - - f5 - c5 -
      d5 - - - bb4 - d5 -
      f5 - e5 - d5 - - -
      f5 - - - bb5 - - -
      a5 - - - c6 - a5 -
      g5 - - f5 d5 - g5 -
      e5 - - - c#5 - e5 -`, { double: 'bell' }),
  },
}
/** a lazy island guitar and whistle; in between, the music box of a school for magic */
const isle: Song = {
  bpm: 104,
  swing: 0.28,
  order: 'A A B A C',
  parts: {
    A: part('bossa', 'flute', 'Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7 G7', `
      e5 - g5 . a5 g5 . e5
      c5 - - - . . a4 b4
      c5 - d5 . f5 e5 . d5
      b4 - - - . . g4 a4
      b4 - d5 . g5 - e5 -
      e5 - c#5 - - . a4 -
      f5 - e5 . d5 c5 . a4
      b4 - d5 - g4 - - -`),
    B: part('bossa', 'bell', 'Fmaj7 G Em7 Am F Fm C G7', `
      a5 - c6 - e6 - c6 -
      b5 - g5 - d5 - - -
      g5 - b5 - d6 - b5 -
      c6 - a5 - e5 - - -
      a5 - g5 - f5 - c5 -
      ab5 - g5 - f5 - c5 -
      e5 - g5 - c6 - - -
      b5 - a5 - g5 - f5 -`, { double: 'pluck' }),
    C: part('bossa', 'pluck', 'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7 G7', `
      a4 - c5 e5 - c5 a4 -
      g4 - b4 d5 - b4 g4 -
      f4 - a4 c5 - d5 f5 -
      e5 - - - g5 - - -
      a5 - g5 e5 - c5 a4 -
      g5 - e5 d5 - b4 g4 -
      a4 - c5 d5 - f5 a5 -
      g5 - - - . . . .`, { double: 'flute' }),
  },
}
/** war drums and zither for the generals, a jig for the tavern, an organ for the duel */
const cards: Song = {
  bpm: 112,
  order: 'A A B B C',
  parts: {
    A: part('war', 'fiddle', 'Em Em C D Em G D Em', `
      e5 - g5 - a5 - b5 -
      a5 g5 e5 - d5 - e5 -
      g5 - - a5 g5 - e5 -
      d5 - - - a4 - b4 d5
      e5 - g5 - a5 - b5 -
      d6 - b5 - a5 g5 a5 -
      a5 - - g5 e5 - d5 -
      e5 - - - - - - -`, { double: 'pluck' }),
    B: part('jig', 'fiddle', 'G D Em C G D C D', `
      g5 - a5 b5 - d6 b5 - g5 a5 - b5
      a5 - f#5 d5 - f#5 a5 - b5 a5 - f#5
      g5 - e5 b4 - e5 g5 - a5 b5 - g5
      e5 - g5 c6 - b5 a5 - g5 e5 - g5
      g5 - a5 b5 - d6 b5 - g5 a5 - b5
      a5 - f#5 d5 - f#5 a5 - d6 a5 - f#5
      e5 - g5 c6 - e6 d6 - c6 b5 - a5
      a5 - f#5 d5 - e5 f#5 - - - - -`, { double: 'flute' }),
    C: part('duel', 'brass', 'Em F Em F Am B7 Em B7', `
      b5 - - - g5 - e5 -
      a5 - - - f5 - c5 -
      b5 - - - e6 - b5 -
      c6 - - b5 a5 - f5 -
      c6 - b5 a5 - - e5 -
      b5 - a5 f#5 - - d#5 -
      e5 - g5 - b5 - e6 -
      d#6 - - - b5 - - -`),
  },
}
/** a marching band leaving the first town, and the rock song that starts when somebody evolves */
const pets: Song = {
  bpm: 138,
  order: 'A A B C B',
  parts: {
    A: part('march', 'brass', 'D A Bm G D G A A', `
      d5 - f#5 a5 - f#5 a5 -
      c#6 - b5 a5 - - e5 -
      d6 - c#6 b5 - - f#5 -
      g5 - a5 b5 - a5 g5 -
      f#5 - a5 d6 - - a5 -
      b5 - - a5 g5 - e5 -
      a5 - - b5 c#6 - e6 -
      a5 - - - - - . .`, { double: 'flute' }),
    B: part('rock', 'brass', 'Bm G D A Bm G Em A', `
      f#6 - e6 d6 - - b5 -
      d6 - - b5 g5 - - -
      a5 - d6 f#6 - - d6 -
      e6 - d6 c#6 - - a5 -
      d6 - - c#6 b5 - f#5 -
      g5 - b5 d6 - - e6 -
      e6 - d6 b5 - - g5 -
      a5 - b5 - c#6 - e6 -`, { double: 'fiddle' }),
    C: part('march', 'flute', 'G D Em Bm G D A A', `
      b5 - - g5 d5 - g5 -
      a5 - - - f#5 - d5 -
      g5 - - e5 b4 - e5 -
      f#5 - - - d5 - b4 -
      b4 - d5 g5 - - b5 -
      a5 - f#5 d5 - - f#5 -
      e5 - a5 - c#6 - b5 -
      a5 - - - - - - -`, { double: 'bell' }),
  },
}
/** the front page's organ and clock, gone home for the evening */
const quay: Song = {
  bpm: 76,
  loud: 1.05,
  order: 'A A B A',
  parts: {
    A: part('harbour', 'bell', 'G D/F# Em C G D C Cadd9', `
      d5 - - - b4 - - -
      a4 - - - - - f#4 -
      g4 - - b4 e5 - - -
      e5 - d5 c5 g4 - - -
      b4 - - d5 g5 - - -
      f#5 - e5 - d5 - a4 -
      e5 - - - d5 - c5 -
      g4 - - - - - - -`, { double: 'keys' }),
    B: part('harbour', 'flute', 'Am Em C G Am Em F D', `
      c5 - - e5 a5 - - -
      g5 - - - e5 - b4 -
      c5 - e5 - g5 - - -
      d5 - - - b4 - - -
      a5 - - b5 c6 - - -
      b5 - g5 - e5 - - -
      a5 - - g5 f5 - c5 -
      d5 - - - f#5 - a5 -`, { double: 'bell' }),
  },
}
/** what comes out of the old console */
const arcade: Song = {
  bpm: 150,
  loud: 0.8,
  order: 'A A B',
  parts: {
    A: part('chip', 'square', 'C F G C Am F G G', `
      c5 . e5 . g5 . e5 g5
      a5 . f5 . c5 . f5 .
      g5 . f5 . d5 . b4 d5
      e5 . c5 . . . g4 .
      a4 . c5 . e5 . c5 e5
      f5 . a5 . g5 . f5 .
      g5 . b5 . d6 . b5 .
      g5 . . . g5 g5 . .`),
    B: part('chip', 'square', 'F C F C Dm Am F G', `
      a5 - f5 - c6 - a5 -
      g5 - e5 - c5 - - -
      a5 - f5 - c6 - d6 -
      c6 - g5 - e5 - - -
      f5 . a5 . d6 . a5 .
      e5 . a5 . c6 . a5 .
      a5 . g5 . f5 . a5 .
      b5 - - - d6 - . .`),
  },
}
/** drums before a battle, a guitar round the fire of a dark camp, then the charge */
const arena: Song = {
  bpm: 118,
  order: 'A A B C B',
  parts: {
    A: part('war', 'brass', 'Am Am F G Am C G E', `
      a4 - - e5 - - d5 e5
      c5 - b4 - a4 - - -
      f5 - - c5 - - a4 c5
      d5 - e5 - b4 - - -
      a4 - c5 e5 - - a5 -
      g5 - - e5 c5 - - -
      b4 - d5 - g5 - f5 -
      e5 - - - g#5 - - -`),
    B: part('rock', 'brass', 'Am F C G Am F Dm E', `
      a5 - - e5 a5 - b5 -
      c6 - - a5 f5 - - -
      g5 - - e5 g5 - c6 -
      b5 - - d5 g5 - - -
      a5 - c6 - e6 - c6 -
      a5 - - f5 c5 - f5 -
      d5 - f5 - a5 - f5 -
      g#5 - - - b5 - - -`, { double: 'square' }),
    C: part('war', 'pluck', 'Am G F E Am G F E', `
      a4 . c5 e5 . c5 e5 a5
      g4 . b4 d5 . b4 d5 g5
      f4 . a4 c5 . a4 c5 f5
      e5 - - d5 b4 - g#4 -
      e5 . c5 a4 . c5 e5 c6
      d5 . b4 g4 . b4 d5 b5
      c5 . a4 f4 . a4 c5 a5
      g#5 - - - e5 - - -`, { double: 'flute' }),
  },
}
/** slow synths and a small bell: a long walk with nobody about, then the rover */
const planet: Song = {
  bpm: 92,
  order: 'A B A C',
  parts: {
    A: part('space', 'bell', 'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Am G', `
      c5 - - - a4 - e5 -
      d5 - - - b4 - - -
      a4 - - - f4 - c5 -
      b4 - - - g4 - - -
      c5 - e5 - a5 - - -
      g5 - - - d5 - b4 -
      c5 - - - e5 - - -
      d5 - - - - - . .`),
    B: part('space', 'flute', 'Am F C G Am F Dm G', `
      e5 - - d5 c5 - a4 -
      a4 - c5 - f5 - - -
      e5 - - - g5 - e5 -
      d5 - - - b4 - - -
      e5 - - d5 c5 - e5 -
      f5 - - - a5 - f5 -
      d5 - f5 - a5 - - -
      g5 - - - d5 - - -`, { double: 'bell' }),
    C: part('bossa', 'pluck', 'Fmaj7 G Em7 Am Dm7 G7 Cmaj7 Cmaj7', `
      a4 . c5 . e5 . c5 .
      b4 . d5 . g5 . d5 .
      b4 . d5 . e5 . g5 .
      a5 - - - e5 - c5 -
      f5 . d5 . a4 . d5 .
      f5 . d5 . b4 . g4 .
      e5 - g5 - b5 - g5 -
      e5 - - - . . . .`, { double: 'bell' }),
  },
}
/** half past seven, dinner on your knees: a guitar opening, a walk in the rain, the last charge */
const city: Song = {
  bpm: 144,
  order: 'A B A C B',
  parts: {
    A: part('rock', 'brass', 'Em C D Em Em C D B', `
      e5 - - g5 b5 - a5 -
      g5 - e5 - c5 - - -
      d5 - - f#5 a5 - f#5 -
      e5 - - - b4 - - -
      e5 - - g5 b5 - d6 -
      c6 - b5 - g5 - e5 -
      f#5 - a5 - d6 - a5 -
      b5 - - - d#5 - f#5 -`, { double: 'square' }),
    B: part('rock', 'brass', 'C D Bm Em C D Em Em', `
      g5 - - - e5 - g5 -
      a5 - - - f#5 - a5 -
      b5 - a5 - f#5 - d5 -
      e5 - - - g5 - - -
      c6 - b5 - g5 - e5 -
      d6 - c6 - a5 - f#5 -
      e6 - - - b5 - - -
      e5 - - - - - . .`, { double: 'flute' }),
    C: part('space', 'flute', 'Am Em C D Am Em C B', `
      c5 - - - e5 - a5 -
      g5 - - - e5 - b4 -
      c5 - e5 - g5 - e5 -
      f#5 - - - d5 - - -
      a5 - - - c6 - a5 -
      b5 - - - g5 - e5 -
      e5 - g5 - c6 - g5 -
      f#5 - - - d#5 - - -`, { double: 'bell' }),
  },
}
/** a silly walk: a plucked bass line with hiccups, and a middle part that nearly takes itself seriously */
const gold: Song = {
  bpm: 126,
  swing: 0.3,
  order: 'A A B A C',
  parts: {
    A: part('bossa', 'pluck', 'C Am F G C Am Dm G', `
      c5 . c5 e5 . g5 . e5
      a5 . . a5 e5 . e5 .
      f5 . f5 a5 . f5 . d5
      g5 . . . b4 . d5 .
      c5 . c5 e5 . g5 . e5
      a5 . c6 . a5 . e5 .
      f5 . d5 . a4 . d5 .
      g5 . g5 . g5 - - .`, { double: 'bell' }),
    B: part('bossa', 'flute', 'F G Em Am F G C C', `
      a5 - - f5 c6 - a5 -
      b5 - - g5 d5 - - .
      g5 - e5 . b4 . e5 .
      a5 - - - . . e5 .
      f5 . a5 . c6 . a5 .
      b5 . d6 . b5 . g5 .
      c6 - g5 - e5 - g5 -
      c6 - - - . . . .`),
    C: part('march', 'brass', 'C G Am Em F C D G', `
      e5 - - c5 g5 - - -
      d5 - - b4 g5 - - -
      c5 - e5 - a5 - - -
      g5 - - - e5 - - -
      f5 - a5 - c6 - a5 -
      g5 - - - e5 - c5 -
      f#5 - a5 - d6 - a5 -
      g5 . g5 . g5 - - .`),
  },
}
/** a Sunday with nothing to do: a guitar on a crate, and somebody whistling two gardens away */
const toys: Song = {
  bpm: 88,
  swing: 0.3,
  order: 'A A B A C',
  parts: {
    A: part('bossa', 'pluck', 'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7 G7', `
      a4 . c5 . e5 . c5 .
      b4 - - . g4 . . .
      a4 . d5 . f5 . e5 d5
      e5 - - - . . . .
      a5 . g5 . e5 . c5 .
      d5 - - . b4 . g4 .
      f5 . e5 . d5 . a4 .
      b4 - - - . . g4 .`, { double: 'bell' }),
    B: part('bossa', 'flute', 'Am7 Dm7 G7 Cmaj7 Fmaj7 Dm7 G7 G7', `
      c5 - - e5 g5 - e5 -
      f5 - - - d5 - . .
      d5 - - f5 b5 - g5 -
      e5 - - - . . . .
      a5 - - g5 e5 - c5 -
      d5 - - f5 a5 - f5 -
      g5 - - - f5 - d5 -
      b4 - - - . . . .`),
    C: part('bossa', 'bell', 'Cmaj7 Fmaj7 Cmaj7 Fmaj7 Em7 Am7 Dm7 G7', `
      e5 . g5 . b5 . g5 .
      a5 - - . e5 . . .
      e5 . g5 . c6 . b5 .
      a5 - - - . . . .
      g5 . e5 . b4 . d5 .
      c5 . e5 . g5 . e5 .
      f5 . d5 . a4 . c5 .
      b4 - d5 - g5 - - .`, { double: 'flute' }),
  },
}
/** what plays in the lift of a castle where nobody is going anywhere */
const fairy: Song = {
  bpm: 104,
  swing: 0.18,
  order: 'A B A C',
  parts: {
    A: part('bossa', 'bell', 'Gmaj7 Em7 Cmaj7 D7 Gmaj7 Em7 Am7 D7', `
      d5 . g5 . b5 . a5 g5
      b5 - - . g5 . e5 .
      e5 . g5 . c6 . b5 g5
      a5 - - - . . f#5 .
      d5 . g5 . b5 . d6 .
      b5 - g5 - e5 . . .
      c6 . b5 . a5 . g5 .
      f#5 - - - a5 - . .`, { double: 'flute' }),
    B: part('bossa', 'flute', 'Cmaj7 D7 Bm7 Em7 Am7 D7 G G', `
      e5 - g5 - c6 - b5 a5
      a5 - f#5 - d5 - . .
      d5 - f#5 - b5 - a5 f#5
      g5 - - - e5 - . .
      c5 . e5 . a5 . g5 e5
      f#5 . a5 . d6 . c6 a5
      b5 - - - - - . .
      . . d5 . g5 . b5 .`),
    C: part('chip', 'bell', 'C D Bm Em C D G G', `
      g5 . e5 . g5 . c6 .
      a5 . f#5 . a5 . d6 .
      b5 . f#5 . d5 . f#5 .
      g5 - - . e5 . . .
      e5 g5 c6 . e5 g5 c6 .
      f#5 a5 d6 . f#5 a5 d6 .
      g5 - b5 - d6 - b5 -
      g5 - - - . . . .`, { double: 'pluck' }),
  },
}
/** thirty-two beats to change to, and one bar to stand still in; see rites.ts */
export const DANCE: Song = {
  bpm: DANCE_BPM,
  order: 'A B',
  loud: 1.15,
  parts: {
    A: part('chip', 'bell', 'C Am F G C Am Dm G', `
      g5 . g5 a5 g5 . e5 .
      e5 . e5 g5 e5 . c5 .
      f5 . f5 g5 a5 . c6 .
      b5 - a5 - g5 - . .
      c6 . g5 . e5 g5 c6 .
      a5 . a5 b5 c6 - - -
      d6 - c6 - a5 - f5 -
      g5 a5 b5 c6 d6 - - -`, { double: 'flute' }),
    B: part('march', 'brass', 'C', `
      c6 . c6 . c6 - - -`, { double: 'bell' }),
  },
}
export const SONGS: Record<AreaId | 'arcade', Song> = { farm: isle, foot: quay, stadium: arena, ship, room: ship, isle, cards, pets, quay, arena, planet, city, gold, toys, fairy, peak: quay, dorm: quay, dorm4: quay, lesson: quay, canteen: gold, library: isle, studio: ship, gym: arena, club: city, bench: ship, mall: gold, desk: quay, clinic: isle, b117: quay, castle: isle, lab: planet, couch: gold, den: gold, dark: arena, street: city, side: gold, road: arena, deep: quay, hat: pets, tent: cards, cafe: gold, arcade }
export const danceTune = () => new Band(DANCE)
export const tuneFor = (id: AreaId | 'arcade') => new Band(SONGS[id])
