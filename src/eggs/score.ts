/**
 * The synth behind every egg's music: a handful of struck / bowed voices, a reverb and a
 * limiter, no audio files. A festival adds its own `play(n, t)`.
 *
 * It has no timer of its own: the scene calls sync(t) every frame, so the music always
 * follows the picture, even when sound is switched on halfway through.
 */
const LOOKAHEAD = 0.25
const LEVEL = 1.25
export const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

export abstract class Score {
  protected ctx: BaseAudioContext
  private master: GainNode
  protected bus: GainNode
  protected noise: AudioBuffer
  private base = 0 // context time of scene time 0
  private next = 0 // next eighth to schedule
  private synced = false

  private eighth: number
  private total: number

  constructor(beat: number, bars: number, ctx: BaseAudioContext = new AudioContext()) {
    this.eighth = beat / 2
    this.total = bars * 8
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
  protected strike(freq: number, t: number, vel: number, partials: [number, number, number][]) {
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

  protected musicBox(midi: number, t: number, vel: number) {
    this.strike(hz(midi), t, vel, [[1, 1, 1.5], [2, 0.3, 0.8], [4.02, 0.16, 0.35], [6.8, 0.05, 0.12]])
  }

  protected towerBell(midi: number, t: number, vel: number) {
    this.strike(hz(midi), t, vel, [[0.5, 0.5, 5], [1, 1, 4], [1.19, 0.5, 3], [1.5, 0.35, 2.4], [2, 0.45, 2], [2.74, 0.2, 1.2], [3.76, 0.1, 0.8]])
  }

  protected pluck(midi: number, t: number, vel: number) {
    this.strike(hz(midi), t, vel, [[1, 1, 0.5], [2, 0.45, 0.3], [3, 0.15, 0.15]])
  }

  /** the main score's organ, voiced as a quiet pad */
  protected pad(midi: number, t: number, dur: number, vel: number) {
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

  protected sleighBells(t: number, vel: number) {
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

  /** everything that starts on eighth `n` */
  protected abstract play(n: number, t: number): void

  /** follow the scene clock; call once per frame */
  sync(t: number) {
    if (this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    if (!this.synced || Math.abs(now - this.base - t) > 0.12) {
      this.base = now - t
      this.synced = true
    }
    while (this.next < this.total) {
      const when = this.base + this.next * this.eighth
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
