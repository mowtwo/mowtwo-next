/**
 * Spring Festival score. An original tune on the five-note scale (C D E G A): plucked
 * zither lead, big drum and small cymbals, a gong on the turns, crackling firecrackers.
 */
import { hz, Score } from '../eggs/score'
import { BAR, BEAT, CUE, SHELLS } from './timeline'

/** [midi, length in eighths]; 0 = rest */
type Note = [number, number]
const [C, D, E, G, A, c, d, e] = [72, 74, 76, 79, 81, 84, 86, 88]
const OPEN: Note[] = [[A, 1], [c, 1], [A, 1], [G, 1], [E, 2], [G, 2], [A, 1], [G, 1], [E, 1], [D, 1], [C, 4]]
const TUNE: Note[] = [
  ...OPEN, [D, 1], [E, 1], [G, 2], [A, 1], [c, 1], [A, 2], [G, 2], [E, 1], [G, 1], [D, 4],
  ...OPEN, [D, 1], [E, 1], [G, 1], [A, 1], [c, 2], [A, 1], [G, 1], [c, 6], [0, 2],
  [e, 2], [d, 1], [c, 1], [A, 2], [c, 2], [d, 1], [c, 1], [A, 1], [G, 1], [A, 4],
  [c, 2], [A, 1], [G, 1], [E, 2], [G, 2], [D, 1], [E, 1], [G, 1], [A, 1], [d, 4],
  ...OPEN, [D, 1], [E, 1], [G, 1], [A, 1], [c, 1], [d, 1], [e, 1], [d, 1], [c, 8],
]
const MELODY = new Map<number, Note>()
{
  let pos = CUE.tune * 8
  for (const n of TUNE) {
    if (n[0]) MELODY.set(pos, n)
    pos += n[1]
  }
}
/** bass and open fifths, one per bar, no thirds: keeps the old sound */
const ROOTS = [
  36, 36, 43, // drums alone
  45, 48, 43, 43, 45, 48, 41, 48, 45, 41, 48, 43, 45, 48, 43, 48,
  41, 43, 45, 43, 48, // finale
]
const BOOMS = new Map(SHELLS.map((s) => [Math.round(s.bar * 8), s.size]))

export class SpringScore extends Score {
  constructor() {
    super(BEAT, ROOTS.length)
  }

  /** zither string: bright attack that sags slightly in pitch */
  private zither(midi: number, t: number, vel: number) {
    for (const [ratio, level, decay] of [[1, 1, 1.1], [2, 0.5, 0.6], [3, 0.28, 0.35], [4.01, 0.14, 0.2], [6.02, 0.06, 0.1]]) {
      const o = this.ctx.createOscillator()
      o.type = ratio === 1 ? 'triangle' : 'sine'
      o.frequency.setValueAtTime(hz(midi) * ratio * 1.012, t)
      o.frequency.exponentialRampToValueAtTime(hz(midi) * ratio, t + 0.06)
      this.shape(o, t, vel * level, decay)
    }
  }
  private shape(src: AudioScheduledSourceNode, t: number, vel: number, decay: number, through?: AudioNode) {
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vel, t + 0.003)
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    if (through) src.connect(through).connect(g)
    else src.connect(g)
    g.connect(this.bus)
    src.start(t)
    src.stop(t + decay + 0.05)
  }
  private hiss(t: number, vel: number, decay: number, freq: number, type: BiquadFilterType = 'bandpass') {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true
    const f = this.ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = 0.9
    this.shape(src, t, vel, decay, f)
  }
  private drum(t: number, vel: number, freq = 78) {
    const o = this.ctx.createOscillator()
    o.frequency.setValueAtTime(freq * 2.1, t)
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.07)
    this.shape(o, t, vel, 0.5)
    this.hiss(t, vel * 0.25, 0.05, 900)
  }
  private cymbal(t: number, vel: number, decay = 0.16) {
    this.hiss(t, vel, decay, 6200, 'highpass')
    this.strike(1180, t, vel * 0.12, [[1, 1, decay], [1.47, 0.8, decay], [2.09, 0.6, decay]])
  }
  private gong(t: number, vel: number) {
    this.strike(116, t, vel, [[1, 1, 4.5], [1.52, 0.7, 3.4], [2.03, 0.6, 2.8], [2.74, 0.4, 2], [3.9, 0.22, 1.2], [5.3, 0.12, 0.7]])
    this.hiss(t, vel * 0.18, 1.2, 2400)
  }
  /** a shell far away: a low thump, then crackle */
  private boom(t: number, size: number) {
    this.hiss(t, 0.1 * size, 0.7, 150, 'lowpass')
    for (let i = 0; i < 9; i++) this.hiss(t + 0.35 + Math.random() * 0.8, 0.018, 0.04, 5200)
  }

  protected play(n: number, t: number) {
    const bar = Math.floor(n / 8)
    const pos = n % 8
    const root = ROOTS[bar]
    if (root === undefined) return
    const finale = bar >= CUE.finale
    const tune = bar >= CUE.tune && !finale
    const eighth = BEAT / 2

    // drums: a lone pulse, then the lion-dance pattern (long, long, short-short-long)
    if (bar < CUE.tune) {
      if (pos % 4 === 0 || bar === 2) this.drum(t, 0.22 + bar * 0.08 + (pos % 4 === 0 ? 0.1 : 0))
      if (bar === 2 && pos >= 4) this.drum(t + eighth / 2, 0.24)
    } else if (bar < 23) {
      if (pos === 0 || pos === 3 || pos === 4 || pos === 6) this.drum(t, pos === 0 ? 0.42 : 0.27)
      if (pos % 2 === 0) this.cymbal(t, pos % 4 === 2 ? 0.05 : 0.026)
    }
    if (bar === 0 && pos === 0) this.gong(t, 0.13)
    if (n === CUE.tune * 8 || n === CUE.crackers * 8 || n === CUE.finale * 8 || n === 23 * 8) this.gong(t, 0.17)

    if (tune || finale) {
      if (pos === 0) {
        for (const m of [root + 12, root + 19, root + 24]) this.pad(m, t, BAR * 0.92, 0.024)
        this.pluck(root, t, 0.32)
      }
      if (pos === 4) this.pluck(root + 7, t, 0.24)
    }
    const note = tune && MELODY.get(n)
    if (note) {
      this.zither(note[0], t, 0.17)
      if (bar >= 11) this.musicBox(note[0] + 12, t, 0.05)
      // long notes are rolled, the way a zither holds them
      if (note[1] >= 4) for (let i = 1; i < note[1] * 2; i++) this.zither(note[0], t + (i * eighth) / 2, 0.055)
    }
    if (finale && bar < 23) {
      const run = [C, D, E, G, A, c, d, e]
      this.zither(run[(pos + bar) % 2 ? 7 - pos : pos], t, 0.13)
      this.musicBox(run[pos] + 12, t, 0.05)
    }
    if (bar === 23 && pos === 0) for (const [i, m] of [60, 67, 72, 79, 84, 91].entries()) this.zither(m, t + i * 0.05, 0.14)

    if (bar >= CUE.crackers && bar < CUE.crackersEnd) for (let i = 0; i < 4; i++) this.hiss(t + Math.random() * eighth, 0.05 + Math.random() * 0.09, 0.035, 1400 + Math.random() * 2600)
    const size = BOOMS.get(n)
    if (size) this.boom(t, size)
  }
}
