/**
 * Christmas score — procedural like the site's main score (AudioEngine), no audio files.
 *
 * Tune: the "Jingle Bells" chorus (J. Pierpont, 1857, public domain). The arrangement,
 * intro and ending are original: music box lead, the site's drawbar organ as a soft pad,
 * plucked bass, sleigh bells, and a tower bell when the star lands.
 *
 * It has no timer of its own: the scene calls sync(t) every frame, so the music always
 * follows the picture, even when sound is switched on halfway through.
 */
import { BAR, BEAT, CUE } from './timeline'

const EIGHTH = BEAT / 2
const LOOKAHEAD = 0.25
const LEVEL = 1.25
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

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
const LAST_EIGHTH = CHORDS.length * 8

export class XmasScore {
  private ctx: BaseAudioContext
  private master: GainNode
  private bus: GainNode
  private noise: AudioBuffer
  private base = 0 // context time of scene time 0
  private next = 0 // next eighth to schedule
  private synced = false

  constructor(ctx: BaseAudioContext = new AudioContext()) {
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = LEVEL
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -8
    limiter.ratio.value = 8
    this.master.connect(limiter).connect(ctx.destination)

    this.bus = ctx.createGain()
    const dry = ctx.createGain()
    dry.gain.value = 0.8
    const wet = ctx.createGain()
    wet.gain.value = 0.32
    const verb = ctx.createConvolver()
    verb.buffer = this.makeNoise(3.4, 3)
    this.bus.connect(dry).connect(this.master)
    this.bus.connect(verb).connect(wet).connect(this.master)
    this.noise = this.makeNoise(0.2, 0)
  }

  private makeNoise(seconds: number, decay: number) {
    const len = Math.floor(this.ctx.sampleRate * seconds)
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
    }
    return buf
  }

  // --- voices ---

  /** struck sine partials: [ratio, level, decay seconds] */
  private strike(freq: number, t: number, vel: number, partials: [number, number, number][]) {
    for (const [ratio, level, decay] of partials) {
      const o = this.ctx.createOscillator()
      o.frequency.value = freq * ratio
      const g = this.ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vel * level, t + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
      o.connect(g).connect(this.bus)
      o.start(t)
      o.stop(t + decay + 0.05)
    }
  }

  private musicBox(midi: number, t: number, vel: number) {
    this.strike(hz(midi), t, vel, [[1, 1, 1.5], [2, 0.3, 0.8], [4.02, 0.16, 0.35], [6.8, 0.05, 0.12]])
  }

  private towerBell(midi: number, t: number, vel: number) {
    this.strike(hz(midi), t, vel, [[0.5, 0.5, 5], [1, 1, 4], [1.19, 0.5, 3], [1.5, 0.35, 2.4], [2, 0.45, 2], [2.74, 0.2, 1.2], [3.76, 0.1, 0.8]])
  }

  private pluck(midi: number, t: number, vel: number) {
    this.strike(hz(midi), t, vel, [[1, 1, 0.5], [2, 0.45, 0.3], [3, 0.15, 0.15]])
  }

  /** the main score's organ, voiced as a quiet pad */
  private pad(midi: number, t: number, dur: number, vel: number) {
    const env = this.ctx.createGain()
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(vel, t + 0.25)
    env.gain.setValueAtTime(vel, t + dur)
    env.gain.linearRampToValueAtTime(0, t + dur + 0.6)
    env.connect(this.bus)
    for (const [mult, level] of [[1, 1], [2, 0.4], [3, 0.14]]) {
      const o = this.ctx.createOscillator()
      o.frequency.value = hz(midi) * mult
      o.detune.value = mult * 3 - 5
      const g = this.ctx.createGain()
      g.gain.value = level
      o.connect(g).connect(env)
      o.start(t)
      o.stop(t + dur + 0.7)
    }
  }

  private sleighBells(t: number, vel: number) {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    const hp = this.ctx.createBiquadFilter()
    hp.type = 'bandpass'
    hp.frequency.value = 8200
    hp.Q.value = 1.4
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(vel, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
    src.connect(hp).connect(g).connect(this.bus)
    src.start(t)
    this.strike(5200, t, vel * 0.12, [[1, 1, 0.12], [1.13, 0.8, 0.1], [1.31, 0.7, 0.09]])
  }

  // --- arrangement ---

  /** everything that starts on eighth `n` */
  play(n: number, t: number) {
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

  /** follow the scene clock; call once per frame */
  sync(t: number) {
    if (this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    if (!this.synced || Math.abs(now - this.base - t) > 0.12) {
      this.base = now - t
      this.synced = true
    }
    while (this.next < LAST_EIGHTH) {
      const when = this.base + this.next * EIGHTH
      if (when > now + LOOKAHEAD) break
      if (when > now - 0.03) this.play(this.next, Math.max(now, when)) // too late = skipped, not bunched up
      this.next++
    }
  }

  // --- live context only ---

  get audible() {
    return this.ctx.state === 'running'
  }
  /** browsers only allow this to succeed after a click / key / tap */
  resume() {
    return (this.ctx as AudioContext).resume()
  }
  setMuted(muted: boolean) {
    this.master.gain.setTargetAtTime(muted ? 0 : LEVEL, this.ctx.currentTime, 0.08)
  }
  /** fade out, then release the context */
  stop() {
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25)
    window.setTimeout(() => void (this.ctx as AudioContext).close(), 1300)
  }
}
