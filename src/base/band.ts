/**
 * A small band made of oscillators. A song is text: sections of bars, each bar a row of steps
 * (`d5` a note, `-` hold it, `.` silence); eight steps to a bar is usual, twelve makes a jig.
 */
export type Voice = 'brass' | 'flute' | 'pluck' | 'bell' | 'fiddle' | 'square' | 'guitar' | 'keys'
export type Style = 'space' | 'bossa' | 'war' | 'jig' | 'duel' | 'march' | 'rock' | 'harbour' | 'chip'
export type Section = {
  style: Style
  chords: string
  lead: string[]
  voice: Voice
  /** sung along an octave or so away, softer */
  double?: Voice
  /** a second line of its own */
  under?: string[]
  underVoice?: Voice
}
export type Song = { bpm: number; swing?: number; loud?: number; parts: Record<string, Section>; order: string }

const STEP: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }
export const midi = (s: string) => {
  const m = /^([a-g])([#b]?)(\d)$/.exec(s)
  if (!m) throw new Error(`not a note: ${s}`)
  return STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12
}
const KINDS: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 10, 7], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus: [0, 5, 7], add9: [0, 4, 7, 14] }
export function chord(name: string) {
  const m = /^([A-G])([#b]?)(maj7|m7|m|7|sus|add9)?(?:\/([A-G][#b]?))?$/.exec(name)
  if (!m) throw new Error(`not a chord: ${name}`)
  const pc = (l: string, a: string) => (STEP[l.toLowerCase()] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + 12) % 12
  const root = pc(m[1], m[2])
  const low = m[4] ? pc(m[4][0], m[4][1] ?? '') : root
  // everything close around middle C, so the chords walk instead of jumping
  const tones = KINDS[m[3] ?? ''].map((k) => 55 + ((root + k - 55 + 120) % 12)).sort((a, b) => a - b)
  return { bass: 36 + ((low - 4 + 12) % 12) + 4, fifth: 7, tones, set: new Set(KINDS[m[3] ?? ''].map((k) => (root + k) % 12)) }
}
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12)

/** what the rhythm section does, in sixteenths: K kick, S snare, s light snare, H hat, h light hat, T big drum, t small drum, C clap, W block, R shaker */
const DRUMS: Record<Style, string[]> = {
  space: ['K . h . S . h . K . K . S . h h'],
  bossa: ['R . r . W . r r R . r W . . W .'],
  war: ['T . . t . . T . T . t . T t t .'],
  jig: ['T . t W . t T . t W . t'],
  duel: ['K . H . K . H . K . H . S . H h'],
  march: ['K . s s S . s . K . s s S . S s'],
  rock: ['K . H . S . H K . K H . S . H .'],
  harbour: ['w . . . . . . . . . . . . . . .'],
  chip: ['K . h . S . h . K . h K S . h .'],
}
/** bass: steps from the root, in eighths (or twelfths) */
const BASS: Record<Style, string> = {
  space: '0 0 7 0 12 0 7 0',
  bossa: '0 . . 7 7 . . 0',
  war: '0 . . 0 . . 7 .',
  jig: '0 . . 7 . . 0 . . 7 . .',
  duel: '0 0 0 0 0 0 12 0',
  march: '0 . 7 . 0 . 7 5',
  rock: '0 0 0 0 0 0 7 12',
  harbour: '0 . . . . . . .',
  chip: '0 . 12 . 7 . 12 .',
}

export class Band {
  private ctx: BaseAudioContext | null = null
  private out!: GainNode
  private room!: GainNode
  private hiss!: AudioBuffer
  private strings = new Map<number, AudioBuffer>()
  private bars: { s: Section; bar: number; name: string }[]
  private muted = false
  private bar = 0
  private at = 0
  private timer = 0
  private over = false
  readonly song: Song
  constructor(song: Song) {
    this.song = song
    this.bars = song.order.split(' ').flatMap((name) => song.parts[name].lead.map((_, bar) => ({ s: song.parts[name], bar, name })))
  }
  get length() {
    return this.bars.length
  }
  get barTime() {
    return 240 / this.song.bpm
  }
  private build(ctx: BaseAudioContext) {
    this.ctx = ctx
    const squeeze = ctx.createDynamicsCompressor()
    squeeze.threshold.value = -16
    squeeze.ratio.value = 3
    squeeze.connect(ctx.destination)
    this.out = ctx.createGain()
    this.out.gain.value = this.muted ? 0 : this.level
    this.out.connect(squeeze)
    // a room to play in
    const verb = ctx.createConvolver()
    const len = Math.floor(ctx.sampleRate * 1.7)
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    }
    verb.buffer = ir
    this.room = ctx.createGain()
    this.room.gain.value = 0.2
    this.room.connect(verb).connect(this.out)
    this.hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const h = this.hiss.getChannelData(0)
    for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1
  }
  private get level() {
    return 0.62 * (this.song.loud ?? 1)
  }
  /** needs a click or a key first; safe to call again and again */
  async resume() {
    if (this.over) return
    if (!this.ctx) this.build(new AudioContext())
    const ctx = this.ctx as AudioContext
    if (ctx.state === 'suspended') await ctx.resume().catch(() => {})
    if (this.over || this.timer || ctx.state !== 'running') return
    this.at = Math.max(this.at, ctx.currentTime + 0.08)
    const tick = () => {
      if (this.at < ctx.currentTime) this.at = ctx.currentTime + 0.05
      // a bar at a time, a little ahead
      while (this.at < ctx.currentTime + 0.7) {
        this.playBar(this.bar % this.bars.length, this.at)
        this.bar++
        this.at += this.barTime
      }
    }
    tick()
    this.timer = window.setInterval(tick, 200)
  }
  /** quiet while the page is out of sight */
  rest() {
    window.clearInterval(this.timer)
    this.timer = 0
    if (this.ctx instanceof AudioContext) void this.ctx.suspend().catch(() => {})
  }
  private low = false
  /** step back while something else has to be heard */
  hush(on: boolean) {
    if (this.low === on || !this.ctx) return
    this.low = on
    if (!this.muted) this.out.gain.setTargetAtTime(this.level * (on ? 0.22 : 1), this.ctx.currentTime, on ? 0.08 : 0.5)
  }
  setMuted(m: boolean) {
    this.muted = m
    if (this.ctx) this.out.gain.setTargetAtTime(m ? 0 : this.level * (this.low ? 0.22 : 1), this.ctx.currentTime, 0.12)
  }
  stop() {
    this.over = true
    window.clearInterval(this.timer)
    this.timer = 0
    const c = this.ctx
    if (!(c instanceof AudioContext)) return
    this.out.gain.setTargetAtTime(0, c.currentTime, 0.15)
    window.setTimeout(() => void c.close(), 700)
    this.ctx = null
  }
  /** the whole song into a buffer, to listen to with numbers */
  async render(bars = this.length) {
    const c = new OfflineAudioContext(2, Math.ceil((bars * this.barTime + 1.5) * 22050), 22050)
    this.build(c)
    for (let i = 0; i < bars; i++) this.playBar(i % this.length, 0.05 + i * this.barTime)
    return c.startRendering()
  }

  private playBar(i: number, t: number) {
    const { s, bar } = this.bars[i]
    const T = this.barTime
    const ch = chord(s.chords.split(' ')[bar])
    const swing = (k: number, n: number) => (k / n + (this.song.swing && n === 8 && k % 2 ? this.song.swing / 8 : 0)) * T
    const line = (text: string, f: (m: number, at: number, len: number) => void) => {
      const w = text.trim().split(/\s+/)
      w.forEach((x, k) => {
        if (x === '-' || x === '.') return
        let n = 1
        while (w[k + n] === '-') n++
        const a = swing(k, w.length)
        f(midi(x), t + a, (k + n >= w.length ? T : swing(k + n, w.length)) - a)
      })
    }
    line(s.lead[bar], (m, at, len) => {
      this.sing(s.voice, m, at, len, 1, -0.08)
      if (s.double) this.sing(s.double, s.double === 'bell' ? m + 12 : m, at, len, 0.4, 0.3)
    })
    if (s.under) line(s.under[bar], (m, at, len) => this.sing(s.underVoice ?? 'flute', m, at, len, 0.5, 0.35))
    this.back(s.style, ch, t, T, bar, swing)
    const low = BASS[s.style].split(' ')
    low.forEach((x, k) => x !== '.' && this.bass(ch.bass + Number(x), t + swing(k, low.length), (T / low.length) * (s.style === 'harbour' ? 7 : 0.9), s.style))
    const d = DRUMS[s.style][bar % DRUMS[s.style].length].split(' ')
    // the last bar of a section rolls into the next
    const fill = bar === s.lead.length - 1 && d.length === 16 && !['bossa', 'harbour'].includes(s.style)
    d.forEach((x, k) => this.drum(fill && k > 11 ? (s.style === 'war' ? 'T' : 'S') : x, t + (k / d.length) * T + (this.song.swing && k % 4 === 2 ? this.song.swing * T / 8 : 0)))
    if (bar === 0 && !['bossa', 'harbour', 'chip'].includes(s.style)) this.drum('X', t)
  }
  /** chords, each style in its own way */
  private back(st: Style, ch: ReturnType<typeof chord>, t: number, T: number, bar: number, swing: (k: number, n: number) => number) {
    const n = ch.tones
    const pad = (v: number, soft = 900) => n.forEach((m, i) => this.pad(m, t, T, v, soft, (i - 1) * 0.35))
    if (st === 'space') {
      pad(0.03, 1300)
      for (let k = 0; k < 16; k++) this.sing('square', n[[0, 1, 2, 1][k % 4] % n.length] + (k % 8 > 3 ? 24 : 12), t + (k / 16) * T, T / 20, 0.13, k % 2 ? 0.5 : -0.5)
    } else if (st === 'bossa') {
      pad(0.016, 700)
      for (const k of [0, 3, 6]) n.forEach((m, i) => this.sing('pluck', m, t + swing(k, 8) + i * 0.012, T / 5, 0.3, 0.25))
      if (bar % 2) for (const k of [2, 5, 7]) this.sing('bell', n[k % n.length] + 24, t + swing(k, 8), T / 6, 0.12, -0.4)
    } else if (st === 'war') {
      pad(0.03, 800)
      ;[0, 1, 2, 1, 2, 1, 0, 1].forEach((x, k) => this.sing('pluck', n[x % n.length] + (k > 3 ? 12 : 0), t + (k / 8) * T, T / 4, 0.32, 0.4))
    } else if (st === 'jig') {
      pad(0.014, 900)
      for (let k = 0; k < 12; k += 3) for (const [i, m] of n.entries()) this.sing('guitar', m, t + (k / 12) * T + i * 0.01, T / 6, 0.2, 0.35)
    } else if (st === 'duel') {
      pad(0.04, 1500)
      for (let k = 0; k < 16; k++) this.sing('keys', n[[0, 2, 1, 2][k % 4] % n.length] + 12, t + (k / 16) * T, T / 18, 0.16, k % 2 ? 0.4 : -0.4)
    } else if (st === 'march') {
      pad(0.026, 1100)
      for (const k of [1, 3, 5, 7]) n.forEach((m) => this.sing('brass', m, t + (k / 8) * T, T / 14, 0.13, 0.3))
    } else if (st === 'rock') {
      pad(0.03, 1500)
      for (const k of [0, 1.5, 3, 4, 5.5, 7]) [ch.bass + 12, ch.bass + 19].forEach((m, i) => this.sing('guitar', m, t + (k / 8) * T, T / 6, 0.3, i ? 0.55 : -0.55))
    } else if (st === 'harbour') {
      pad(0.045, 850)
      ;[0, 2, 1, 2, 0, 2, 1, 2].forEach((x, k) => this.sing('keys', n[x % n.length] + 12, t + (k / 8) * T, T / 5, 0.17, k % 2 ? 0.25 : -0.25))
    } else {
      for (let k = 0; k < 16; k++) this.sing('square', n[k % n.length] + 12, t + (k / 16) * T, T / 22, 0.11, 0.3)
    }
  }

  /* -------------------------------------------------- instruments -- */
  private env(peak: number, at: number, len: number, a: number, r: number, pan: number, wet = 0.5) {
    const c = this.ctx!
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(peak, at + a)
    g.gain.setTargetAtTime(peak * 0.72, at + a, 0.12)
    g.gain.setTargetAtTime(0, at + Math.max(a, len), r)
    const p = c.createStereoPanner()
    p.pan.value = pan
    g.connect(p)
    p.connect(this.out)
    if (wet) {
      const w = c.createGain()
      w.gain.value = wet
      p.connect(w).connect(this.room)
    }
    return g
  }
  private osc(type: OscillatorType, f: number, at: number, end: number, to: AudioNode, gain = 1, cents = 0, wobble = 0) {
    const c = this.ctx!
    const o = c.createOscillator()
    o.type = type
    o.frequency.value = f
    o.detune.value = cents
    const g = c.createGain()
    g.gain.value = gain
    o.connect(g).connect(to)
    if (wobble) {
      const [l, d] = [c.createOscillator(), c.createGain()]
      l.frequency.value = 5.4
      d.gain.setValueAtTime(0, at)
      d.gain.linearRampToValueAtTime(wobble, at + 0.35)
      l.connect(d).connect(o.detune)
      l.start(at)
      l.stop(end)
    }
    o.start(at)
    o.stop(end)
    return o
  }
  private sing(v: Voice, m: number, at: number, len: number, loud: number, pan: number) {
    const c = this.ctx!
    const f = hz(m)
    if (v === 'pluck' || v === 'guitar') return this.string(m, at, len, loud, pan, v === 'guitar')
    if (v === 'bell') {
      const end = at + 1.3
      const g = this.env(0.085 * loud, at, 0.02, 0.003, 0.32, pan, 0.8)
      this.osc('sine', f, at, end, g)
      this.osc('sine', f * 3.01, at, end, g, 0.22)
      this.osc('sine', f * 5.4, at, at + 0.25, g, 0.07)
      return
    }
    if (v === 'keys') {
      const end = at + len + 0.9
      const g = this.env(0.15 * loud, at, Math.min(len, 0.25), 0.004, 0.22, pan, 0.6)
      this.osc('triangle', f, at, end, g)
      this.osc('sine', f * 2, at, end, g, 0.35)
      this.osc('sine', f * 4, at, at + 0.15, g, 0.08)
      return
    }
    if (v === 'square') {
      const g = this.env(0.055 * loud, at, len * 0.9, 0.003, 0.02, pan, 0.15)
      this.osc('square', f, at, at + len + 0.12, g)
      return
    }
    if (v === 'flute') {
      const end = at + len + 0.3
      const g = this.env(0.16 * loud, at, len * 0.93, 0.045, 0.06, pan, 0.7)
      this.osc('sine', f, at, end, g, 1, 0, 9)
      this.osc('triangle', f, at, end, g, 0.3, 4, 9)
      const [n, b, a] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
      n.buffer = this.hiss
      b.type = 'bandpass'
      b.frequency.value = f * 2
      b.Q.value = 3
      a.gain.value = 0.09
      n.connect(b).connect(a).connect(g)
      n.start(at, 0, Math.min(0.9, len))
      return
    }
    // brass and fiddle: saws behind a filter that opens with the note
    const brass = v === 'brass'
    const end = at + len + 0.3
    const g = this.env((brass ? 0.1 : 0.085) * loud, at, len * 0.92, brass ? 0.03 : 0.05, 0.05, pan, 0.55)
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.Q.value = brass ? 0.8 : 2
    lp.frequency.setValueAtTime(f * 1.5, at)
    lp.frequency.linearRampToValueAtTime(Math.min(7000, f * (brass ? 5 : 4) + 600), at + (brass ? 0.06 : 0.09))
    lp.frequency.setTargetAtTime(f * 3 + 400, at + 0.1, 0.25)
    lp.connect(g)
    this.osc('sawtooth', f, at, end, lp, 0.6, -6, brass ? 7 : 16)
    this.osc('sawtooth', f, at, end, lp, 0.6, 6, brass ? 7 : 16)
    if (brass) this.osc('square', f / 2, at, end, lp, 0.25)
  }
  /** a plucked string: noise going round and round a short loop */
  private string(m: number, at: number, len: number, loud: number, pan: number, rough: boolean) {
    const c = this.ctx!
    let b = this.strings.get(m)
    if (!b) {
      const n = Math.round(c.sampleRate * 1.5)
      const p = Math.max(2, Math.round(c.sampleRate / hz(m) - 0.5))
      b = c.createBuffer(1, n, c.sampleRate)
      const d = b.getChannelData(0)
      for (let i = 0; i < p; i++) d[i] = Math.random() * 2 - 1
      const keep = 0.996 - Math.max(0, m - 60) * 0.00012
      for (let i = p; i < n; i++) d[i] = keep * 0.5 * (d[i - p] + d[Math.max(0, i - p - 1)])
      this.strings.set(m, b)
    }
    const s = c.createBufferSource()
    s.buffer = b
    // the loop is a whole number of samples; put the pitch right
    s.playbackRate.value = (hz(m) * (Math.max(2, Math.round(c.sampleRate / hz(m) - 0.5)) + 0.5)) / c.sampleRate
    const g = this.env((rough ? 0.22 : 0.4) * loud, at, len, 0.002, 0.1, pan, 0.4)
    if (rough) {
      const lp = c.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 2600
      s.connect(lp).connect(g)
    } else s.connect(g)
    s.start(at)
    s.stop(at + Math.min(1.4, len + 0.5))
  }
  private pad(m: number, at: number, len: number, loud: number, bright: number, pan: number) {
    const g = this.env(loud, at, len * 0.9, 0.12, 0.16, pan, 0.8)
    const lp = this.ctx!.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = bright
    lp.connect(g)
    this.osc('sawtooth', hz(m), at, at + len + 0.6, lp, 0.7, -8)
    this.osc('sawtooth', hz(m), at, at + len + 0.6, lp, 0.7, 8)
  }
  private bass(m: number, at: number, len: number, st: Style) {
    const chip = st === 'chip'
    const g = this.env(chip ? 0.16 : st === 'bossa' || st === 'harbour' ? 0.24 : 0.2, at, len * 0.85, 0.006, 0.05, 0, 0)
    this.osc('triangle', hz(m), at, at + len + 0.3, g)
    if (chip || st === 'bossa' || st === 'harbour') return
    const lp = this.ctx!.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 520
    lp.connect(g)
    this.osc('sawtooth', hz(m), at, at + len + 0.3, lp, 0.6)
  }
  private drum(k: string, at: number) {
    const c = this.ctx!
    const boom = (a: number, b: number, len: number, loud: number) => {
      const [o, g] = [c.createOscillator(), c.createGain()]
      o.frequency.setValueAtTime(a, at)
      o.frequency.exponentialRampToValueAtTime(b, at + len * 0.5)
      g.gain.setValueAtTime(loud, at)
      g.gain.exponentialRampToValueAtTime(0.0006, at + len)
      o.connect(g).connect(this.out)
      if (loud > 0.3) g.connect(this.room)
      o.start(at)
      o.stop(at + len)
    }
    const noise = (type: BiquadFilterType, f: number, len: number, loud: number, q = 0.8) => {
      const [s, b, g] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
      s.buffer = this.hiss
      b.type = type
      b.frequency.value = f
      b.Q.value = q
      g.gain.setValueAtTime(loud, at)
      g.gain.exponentialRampToValueAtTime(0.0005, at + len)
      s.connect(b).connect(g).connect(this.out)
      s.start(at, Math.random() * 0.4, len + 0.02)
    }
    if (k === 'K') boom(140, 46, 0.22, 0.42)
    else if (k === 'S') { noise('highpass', 1500, 0.15, 0.13); boom(210, 150, 0.1, 0.13) }
    else if (k === 's') noise('highpass', 1900, 0.07, 0.05)
    else if (k === 'H') noise('highpass', 7500, 0.05, 0.055)
    else if (k === 'h') noise('highpass', 8000, 0.03, 0.028)
    else if (k === 'T') { boom(120, 52, 0.42, 0.5); noise('lowpass', 400, 0.08, 0.18) }
    else if (k === 't') boom(230, 130, 0.16, 0.14)
    else if (k === 'W') boom(1150, 980, 0.05, 0.07)
    else if (k === 'w') boom(880, 860, 0.04, 0.035)
    else if (k === 'R') noise('bandpass', 5600, 0.07, 0.05, 1.2)
    else if (k === 'r') noise('bandpass', 6200, 0.04, 0.025, 1.2)
    else if (k === 'X') noise('highpass', 4800, 1.1, 0.07)
  }
}
