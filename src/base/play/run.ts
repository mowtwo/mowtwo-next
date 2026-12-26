import type { Sound } from '../life'
import type { V3 } from '../shape'
import { type Beat, type Match, newMatch, type Pad, PONG, type Sport } from './sports'

/** One match being played: what the picture and the buttons over it share. */
export class Run {
  match: Match
  pad: Pad = { x: 0, z: 0, hold: false, px: 0, py: -3 }
  /** where the pointer is, -1 … 1 both ways; null until it has moved */
  mouse: { x: number; y: number } | null = null
  touch = false
  /** where the match is laid out */
  at: V3
  sport: Sport
  /** not on a court anybody built: one that comes up round you, with its own sky */
  pocket = false
  bar: HTMLElement | null = null
  breath: HTMLElement | null = null
  /** the figures or the words have changed */
  onNews: () => void = () => {}
  ding: (s: Sound) => void = () => {}
  private seen = ''
  constructor(sport: Sport, at: V3) { this.sport = sport; this.at = at; this.match = newMatch(sport); this.wire() }
  again() { this.match = newMatch(this.sport); this.pad.hold = this.pad.run = false; this.wire(); this.onNews() }
  private wire() {
    this.pad.py = this.sport === 'pong' ? 1 : -3
    this.match.on = (b, power) => { const s = this.sound(b, power ?? 0); if (s) this.ding(s) }
  }
  private sound(b: Beat, power: number): Sound | null {
    const s = this.sport
    if (b === 'hit') return s === 'pong' ? 'pick' : 'slap'
    if (b === 'smash') return 'clang'
    if (b === 'bounce') return s === 'pong' ? 'pick' : 'boing'
    if (b === 'kick') return s === 'kick' && power > 0.6 ? 'clang' : 'slap'
    return ({ net: 'miss', point: 'coin', lost: 'miss', won: 'win', over: 'doh', steal: 'slap', swish: 'gold', rim: 'clang', goal: 'horn', save: 'boing', whiff: 'swing', slide: 'swing', block: 'boing' } as Partial<Record<Beat, Sound>>)[b] ?? null
  }
  step(dt: number) {
    const m = this.match
    m.step(Math.min(dt, 0.05), this.pad)
    if (this.bar) { const k = m.men[0].load; this.bar.style.setProperty('--k', String(k)); this.bar.dataset.on = k > 0 ? '1' : '' }
    if (this.breath) { this.breath.style.setProperty('--k', String(m.puff)); this.breath.dataset.on = m.puff < 0.99 ? '1' : '' }
    const key = `${m.score}|${m.phase}|${m.turn}|${m.word?.n}`
    if (key !== this.seen) { this.seen = key; this.onNews() }
  }
}
export const TABLE_Y = PONG.h
