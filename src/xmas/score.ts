/**
 * Christmas score — procedural like the site's main score (AudioEngine), no audio files.
 *
 * Tune: the "Jingle Bells" chorus (J. Pierpont, 1857, public domain). The arrangement,
 * intro and ending are original: music box lead, the site's drawbar organ as a soft pad,
 * plucked bass, sleigh bells, and a tower bell when the star lands.
 */
import { Score } from '../eggs/score'
import { BAR, BEAT, CUE } from './timeline'

/** [midi, length in eighths] */
type Note = [number, number]
const [C, D, E, F, G] = [72, 74, 76, 77, 79]
const PHRASE: Note[] = [
  [E, 2], [E, 2], [E, 4],
  [E, 2], [E, 2], [E, 4],
  [E, 2], [G, 2], [C, 3], [D, 1],
  [E, 8],
  [F, 2], [F, 2], [F, 3], [F, 1],
  [F, 2], [E, 2], [E, 2], [E, 1], [E, 1],
]
const HALF: Note[] = [[E, 2], [D, 2], [D, 2], [E, 2], [D, 4], [G, 4]]
const FULL: Note[] = [[G, 2], [G, 2], [F, 2], [D, 2], [C, 8]]

/** eighth-note position → melody note */
const MELODY = new Map<number, Note>()
{
  let pos = CUE.lights * 8
  for (const n of [...PHRASE, ...HALF, ...PHRASE, ...FULL]) {
    MELODY.set(pos, n)
    pos += n[1]
  }
}

const CH = {
  C: [48, 64, 67, 72],
  Am: [45, 64, 69, 72],
  F: [41, 65, 69, 72],
  G: [43, 62, 67, 71],
  G7: [43, 65, 67, 71],
  C7: [48, 64, 67, 70],
  D7: [50, 62, 66, 72],
  Fm: [41, 65, 68, 72],
}
/** one chord per bar: [bass, ...pad] */
const CHORDS = [
  CH.C, CH.Am, CH.F, CH.G7, // intro
  CH.C, CH.C, CH.C, CH.C7, CH.F, CH.C, CH.D7, CH.G7,
  CH.C, CH.C, CH.Am, CH.C7, CH.F, CH.C, CH.G7, CH.C,
  CH.F, CH.Fm, CH.C, CH.C, // the star has landed
]

export class XmasScore extends Score {
  constructor() {
    super(BEAT, CHORDS.length)
  }

  protected play(n: number, t: number) {
    const bar = Math.floor(n / 8)
    const pos = n % 8
    const chord = CHORDS[bar]
    if (!chord) return
    const [bass, ...tones] = chord
    const tune = bar >= CUE.lights && bar < CUE.star
    const second = bar >= CUE.hat

    if (pos === 0) for (const m of tones) this.pad(m - (second ? 0 : 12), t, BAR * 0.92, 0.028)

    // sleigh bells: quarters from bar 2, eighths once the hat is on
    if (bar >= 2 && bar < CUE.star + 2 && (pos % 2 === 0 || second)) this.sleighBells(t, pos % 4 === 2 ? 0.17 : pos % 2 ? 0.06 : 0.1)

    if (tune) {
      const note = MELODY.get(n)
      if (note) {
        this.musicBox(note[0], t, 0.24)
        if (second) this.musicBox(note[0] + 12, t, 0.09)
      }
      if (pos === 0) this.pluck(bass, t, 0.3)
      if (pos === 4) this.pluck(bass + (bass > 47 ? -5 : 7), t, 0.24)
      if (pos % 4 === 2) for (const m of tones) this.pluck(m, t, 0.05)
      if (second && pos % 2 === 1) this.musicBox(tones[(n >> 1) % 3] + 12, t, 0.045)
    } else if (bar < CUE.lights) {
      // the main score's pendulum figure, in major, on the music box
      this.musicBox(tones[[0, 2, 1, 2, 0, 2, 1, 2][pos]] + 12, t, pos % 2 ? 0.08 : 0.13)
    } else if (bar < CUE.star + 2) {
      this.musicBox(tones[pos % 3] + 12 * (1 + (pos >> 2)), t, 0.12)
    } else if (bar === CUE.star + 2 && pos % 2 === 0) {
      this.musicBox([72, 76, 79, 84][pos / 2], t, 0.18)
    }

    if (n === CUE.star * 8) this.towerBell(60, t, 0.3)
    if (n === (CUE.star + 2) * 8) this.towerBell(60, t, 0.24)
    if (n === (CUE.star + 3) * 8) this.musicBox(96, t, 0.14)
  }
}
