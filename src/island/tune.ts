import { Score } from '../eggs/score'

/**
 * Music for the shorter eggs, written as text: one string per bar, eight eighths each
 * (`c5`, `f#4`, or `.` for nothing). All tunes are original.
 */
export type Piece = {
  bpm: number
  /** one chord per bar, e.g. 'C', 'Am' */
  chords: string
  /** bar the melody starts in, and its bars */
  from: number
  melody: string[]
  lead?: 'box' | 'pluck' | 'both'
  /** eight eighths, repeated: d big drum, t small drum, s shaker, . nothing */
  drums?: string
  drumsFrom?: number
  /** tower bell / big hit at these bars */
  bells?: number[]
}
const STEP: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }
const midi = (s: string) => STEP[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + (Number(s.at(-1)) + 1) * 12
const CHORDS: Record<string, number[]> = {
  C: [48, 64, 67, 72], G: [43, 62, 67, 71], F: [41, 65, 69, 72], D: [50, 62, 66, 69], A: [45, 64, 69, 73], E: [40, 64, 68, 71],
  Am: [45, 64, 69, 72], Em: [40, 64, 67, 71], Dm: [50, 62, 65, 69], Bm: [47, 62, 66, 71], Gm: [43, 62, 67, 70], Cm: [48, 63, 67, 72], Ab: [44, 63, 68, 72], Bb: [46, 65, 70, 74], Fm: [41, 65, 68, 72],
}

export class Tune extends Score {
  private p: Piece
  private chords: string[]
  constructor(p: Piece) {
    const chords = p.chords.split(' ')
    super(60 / p.bpm, chords.length)
    this.p = p
    this.chords = chords
  }
  protected play(n: number, t: number) {
    const { p } = this
    const bar = Math.floor(n / 8)
    const pos = n % 8
    const [bass, ...tones] = CHORDS[this.chords[bar]] ?? CHORDS.C
    const barLen = 240 / p.bpm
    if (pos === 0) for (const m of tones) this.pad(m - 12, t, barLen * 0.92, 0.026)
    if (pos === 0) this.pluck(bass, t, 0.26)
    if (pos === 4) this.pluck(bass + 7, t, 0.18)
    const line = p.melody[bar - p.from]?.trim().split(/\s+/)
    const note = line?.[pos]
    if (note && note !== '.') {
      const m = midi(note)
      if (p.lead !== 'pluck') this.musicBox(m, t, 0.2)
      if (p.lead === 'pluck' || p.lead === 'both') this.pluck(m, t, p.lead === 'both' ? 0.12 : 0.24)
    } else if (!line && pos % 2 === 0) this.musicBox(tones[(pos / 2) % 3] + 12, t, 0.07)
    else if (line && pos % 2 === 1) this.pluck(tones[(n >> 1) % 3] + 12, t, 0.03)
    const hit = bar >= (p.drumsFrom ?? 1) && bar < this.chords.length - 1 ? p.drums?.[pos] : undefined
    if (hit === 'd') this.strike(62, t, 0.55, [[1, 1, 0.42], [1.6, 0.4, 0.16], [2.4, 0.2, 0.06]])
    if (hit === 't') this.strike(170, t, 0.2, [[1, 1, 0.14], [1.7, 0.5, 0.07]])
    if (hit === 's') this.sleighBells(t, 0.07)
    if (pos === 0 && p.bells?.includes(bar)) this.towerBell(60, t, 0.28)
  }
}
