import { BLOCKS, loop, SPEEDS } from './engine.ts'
import type { Blow, Engine, Hum } from './motor'
import type { Noise } from './arcade/run'
import type { Switch } from './typing/switches'
import type { AreaId, FormId, HeroId } from './game'
import type { Sound } from './life'

/** Small sounds: feet on different floors, and the beeps of the old console. */
export type Floor = 'metal' | 'grass' | 'wood' | 'cloth' | 'sand' | 'stone' | 'water'
/** centre frequency, sharpness, length, loudness, and the ring of what lies under it */
const FLOORS: Record<Floor, [number, number, number, number, number]> = {
  metal: [1500, 2.2, 0.055, 0.2, 310],
  grass: [3300, 0.7, 0.1, 0.13, 0],
  wood: [650, 1.6, 0.06, 0.32, 135],
  cloth: [420, 0.8, 0.08, 0.3, 0],
  sand: [2100, 0.5, 0.13, 0.13, 0],
  stone: [1050, 1.3, 0.05, 0.25, 190],
  water: [620, 0.6, 0.22, 0.2, 0],
}
/** what is on the feet: pitch, length, loudness, and a ring of its own (0: none) */
type Shoe = [number, number, number, number]
const SHOES = {
  sneaker: [1, 1, 1, 0],
  tin: [1.5, 1, 1.05, 880],
  boot: [0.62, 1.35, 1.35, 92],
  soft: [0.8, 1.2, 0.5, 0],
  clog: [0.95, 0.8, 1.15, 520],
  flap: [0.5, 1.7, 1.05, 210],
  paper: [2.1, 1.3, 0.8, 0],
  block: [0.75, 0.7, 1.25, 165],
  armour: [1.15, 1.4, 1.35, 240],
} satisfies Record<string, Shoe>
const WEARS: Partial<Record<HeroId, keyof typeof SHOES>> = { tin: 'tin', mole: 'boot', elf: 'soft', nova: 'boot', sage: 'clog', biker: 'boot', scout: 'boot', sword: 'boot', pioneer: 'boot', carton: 'paper', sheet: 'soft', frog: 'flap', cube: 'block' }
export function floorAt(area: AreaId, x: number, z: number): Floor {
  if (area === 'ship') return 'metal'
  if (area === 'quay' || area === 'room' || area === 'hat' || area === 'cafe' || area === 'couch' || area === 'den') return 'wood'
  if (area === 'deep') return 'sand'
  if (area === 'fairy') return 'cloth'
  if (area === 'toys') return z > 12.2 && x < -17 ? 'wood' : 'grass'
  if (area === 'cards') return z > 12 ? 'grass' : z > 7.2 ? 'wood' : 'cloth'
  if (area === 'isle' && x > 11 && Math.abs(z - 2) < 5.5) return x < 14.2 ? 'wood' : 'sand'
  if (area === 'isle') return Math.hypot(x, z) > 11.9 ? 'water' : Math.hypot(x, z) > 9.9 ? 'sand' : 'grass'
  if (area === 'city') return x > 4.6 && z < 1.2 ? 'sand' : 'stone'
  if (area === 'studio' || area === 'club' || area === 'gym') return 'wood'
  if (area === 'library') return Math.hypot(x, z) < 1.9 || (Math.abs(x) < 0.8 && z > 0) ? 'cloth' : 'wood'
  if (area === 'stadium') return Math.abs(x - 13.4) < 4.4 && Math.abs(z + 1.6) < 6.8 ? 'grass' : Math.abs(x + 13.6) < 4.8 && z < 2.2 ? 'wood' : 'cloth'
  if (area === 'peak') return (Math.abs(x + 13) < 2 && z > 3) || (x > 19 && z < 0) ? 'stone' : 'grass'
  if (area === 'canteen' || area === 'bench' || area === 'mall' || area === 'desk' || area === 'clinic' || area === 'foot' || area === 'dorm' || area === 'dorm4' || area === 'lesson' || area === 'b117' || area === 'castle' || area === 'lab' || area === 'dark' || area === 'street' || area === 'side') return 'stone'
  if (area === 'gold') return Math.abs(x) < 1.6 && z > 3 ? 'stone' : 'grass'
  if (area === 'planet') return Math.abs(x + 9.6) < 4 && Math.abs(z - 6.6) < 4 ? 'grass' : 'sand'
  if (area === 'arena') {
    if (z > 11.5) return z < 15.5 ? 'metal' : 'stone'
    const a = (Math.atan2(x, z) * 180) / Math.PI
    return Math.hypot(x, z) < 3.7 ? 'metal' : Math.abs(a) > 150 ? 'stone' : a > 72 ? 'cloth' : a < -72 ? 'sand' : 'stone'
  }
  if (Math.hypot(x, z) < 4) return 'stone'
  // the six slices of partner land, by the angle they lie at (see Partners)
  const SLICES: Record<number, Floor> = { [-30]: 'grass', 30: 'sand', 90: 'grass', 150: 'stone', [-150]: 'stone', [-90]: 'sand' }
  const deg = (Math.atan2(x, z) * 180) / Math.PI
  const to = Math.round((deg - 30) / 60) * 60 + 30
  return SLICES[to > 180 ? to - 360 : to] ?? 'stone'
}
const BEEPS: Record<Noise, [number, number, number, OscillatorType][]> = {
  jump: [[300, 620, 0.13, 'square']],
  loose: [[240, 150, 0.07, 'triangle']],
  gear: [[988, 988, 0.05, 'square'], [1319, 1319, 0.14, 'square']],
  crate: [[220, 160, 0.06, 'square'], [784, 1175, 0.14, 'square']],
  stomp: [[260, 90, 0.12, 'triangle']],
  spring: [[200, 900, 0.22, 'triangle']],
  lamp: [[523, 523, 0.07, 'square'], [784, 784, 0.07, 'square'], [1047, 1047, 0.16, 'square']],
  down: [[440, 110, 0.4, 'sawtooth']],
  won: [[523, 523, 0.1, 'square'], [659, 659, 0.1, 'square'], [784, 784, 0.1, 'square'], [1047, 1047, 0.1, 'square'], [1319, 1319, 0.35, 'square']],
}
const DINGS: Record<Sound, [number, number, number, OscillatorType][]> = {
  plant: [[240, 180, 0.07, 'triangle'], [330, 300, 0.1, 'triangle']],
  water: [[900, 520, 0.07, 'sine'], [1100, 600, 0.07, 'sine'], [820, 480, 0.12, 'sine']],
  pick: [[520, 780, 0.07, 'triangle'], [780, 1040, 0.12, 'triangle']],
  coin: [[1047, 1047, 0.07, 'triangle'], [1568, 1568, 0.22, 'triangle']],
  shake: [[190, 120, 0.09, 'triangle'], [210, 130, 0.09, 'triangle'], [660, 440, 0.12, 'triangle']],
  splash: [[700, 180, 0.16, 'sine'], [420, 260, 0.1, 'sine']],
  bite: [[620, 300, 0.07, 'triangle'], [620, 300, 0.07, 'triangle'], [620, 300, 0.09, 'triangle']],
  miss: [[330, 300, 0.12, 'triangle'], [247, 220, 0.2, 'triangle']],
  moon: [[523, 523, 0.11, 'triangle'], [659, 659, 0.11, 'triangle'], [880, 880, 0.11, 'triangle'], [784, 784, 0.11, 'triangle'], [1175, 1175, 0.45, 'triangle']],
  doh: [[330, 250, 0.1, 'square'], [240, 150, 0.22, 'sawtooth']],
  bass: [[82, 78, 0.3, 'sawtooth'], [110, 104, 0.22, 'sawtooth'], [98, 58, 0.5, 'sawtooth']],
  suck: [[90, 150, 0.16, 'sawtooth'], [150, 260, 0.18, 'triangle']],
  swing: [[900, 180, 0.16, 'triangle'], [420, 90, 0.2, 'sawtooth']],
  hum: [[110, 190, 0.18, 'sawtooth'], [190, 95, 0.42, 'sawtooth'], [220, 380, 0.2, 'triangle']],
  clang: [[1320, 1290, 0.5, 'triangle'], [2090, 2050, 0.35, 'square'], [523, 510, 0.6, 'triangle']],
  door: [[95, 150, 0.22, 'sawtooth'], [150, 118, 0.2, 'sawtooth'], [118, 210, 0.3, 'sawtooth'], [70, 45, 0.25, 'sine']],
  slap: [...[523, 659, 784, 988, 1175].map((f): [number, number, number, OscillatorType] => [f, f * 1.02, 0.13, 'square']), [392, 392, 0.2, 'sine'], [90, 40, 0.35, 'sawtooth'], [220, 1760, 0.7, 'sawtooth'], [880, 880, 0.3, 'triangle'], [1319, 1319, 0.3, 'triangle'], [1760, 1760, 0.8, 'triangle']],
  morph: [...[262, 330, 392, 523, 392, 523, 659, 784, 659, 784, 1047].map((f): [number, number, number, OscillatorType] => [f, f * 1.01, 0.24, 'triangle']), [131, 1047, 0.4, 'sawtooth'], [1047, 1047, 0.7, 'triangle']],
  loot: [[180, 260, 0.09, 'triangle'], [523, 540, 0.08, 'triangle'], [784, 800, 0.2, 'triangle']],
  gold: [[180, 260, 0.09, 'triangle'], [659, 659, 0.1, 'triangle'], [988, 988, 0.1, 'triangle'], [1319, 1319, 0.5, 'triangle']],
  drill: [[90, 210, 0.35, 'sawtooth'], [120, 260, 0.35, 'sawtooth'], [160, 340, 0.3, 'sawtooth']],
  launch: [[440, 440, 0.3, 'triangle'], [440, 440, 0.3, 'triangle'], [440, 440, 0.3, 'triangle'], [60, 180, 2.2, 'sawtooth']],
  mark: [[660, 660, 0.06, 'triangle'], [990, 990, 0.16, 'triangle']],
  boom: [[160, 38, 0.7, 'sawtooth'], [523, 523, 0.12, 'triangle'], [784, 784, 0.12, 'triangle'], [1047, 1047, 0.5, 'triangle']],
  beam: [[300, 1500, 0.5, 'triangle'], [1500, 1200, 1.3, 'sawtooth'], [140, 40, 0.8, 'sawtooth']],
  whirr: [[150, 420, 0.22, 'triangle'], [300, 640, 0.3, 'triangle']],
  rift: [[900, 140, 0.18, 'sawtooth'], [180, 720, 0.35, 'triangle'], [720, 660, 0.4, 'triangle']],
  moo: [[150, 196, 0.18, 'sawtooth'], [196, 130, 0.55, 'sawtooth']],
  horn: [[196, 196, 0.22, 'sawtooth'], [294, 294, 0.4, 'sawtooth']],
  win: [[392, 392, 0.13, 'triangle'], [523, 523, 0.13, 'triangle'], [659, 659, 0.13, 'triangle'], [784, 784, 0.26, 'triangle'], [659, 659, 0.13, 'triangle'], [1047, 1047, 0.6, 'triangle']],
  standby: [0, 1, 2, 3].flatMap((): [number, number, number, OscillatorType][] => [[1175, 1175, 0.08, 'triangle'], [880, 880, 0.12, 'triangle']]),
  giggle: [[620, 560, 0.07, 'triangle'], [700, 620, 0.07, 'triangle'], [620, 540, 0.07, 'triangle'], [760, 660, 0.07, 'triangle'], [560, 460, 0.14, 'triangle']],
  shout: [[420, 760, 0.1, 'sawtooth'], [820, 980, 0.3, 'triangle']],
  boing: [[130, 300, 0.12, 'sine'], [300, 150, 0.12, 'sine'], [150, 240, 0.12, 'sine'], [240, 160, 0.2, 'sine']],
  quack: [[420, 300, 0.09, 'sawtooth'], [380, 260, 0.14, 'sawtooth']],
  bark: [[300, 180, 0.08, 'sawtooth'], [520, 300, 0.12, 'triangle']],
  back: [[784, 392, 0.2, 'triangle'], [392, 196, 0.3, 'triangle']],
  pop: [[180, 900, 0.12, 'triangle'], [600, 1200, 0.1, 'triangle']],
}
export class Sfx {
  muted = false
  hero: HeroId = 'tin'
  private ctx: AudioContext | null = null
  private hiss: AudioBuffer | null = null
  private left = false
  /** call from a click or a key: browsers want one first */
  wake() {
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.hiss = this.ctx.createBuffer(1, this.ctx.sampleRate / 2, this.ctx.sampleRate)
      const d = this.hiss.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
  }
  private get live() {
    return !this.muted && this.ctx?.state === 'running' ? this.ctx : null
  }
  foot(floor: Floor, form: FormId | null) {
    const c = this.live
    if (!c || !this.hiss) return
    const [f0, q, len0, loud0, ring] = FLOORS[floor]
    const [pitch, long, weight, own] = SHOES[form ? 'armour' : (WEARS[this.hero] ?? 'sneaker')]
    // the band filter eats most of the noise, hence the large number: a step has to be heard over the music
    const [f, len, loud] = [f0 * pitch, len0 * long, loud0 * weight * 3.4]
    const at = c.currentTime
    this.left = !this.left
    const pan = c.createStereoPanner()
    pan.pan.value = this.left ? -0.18 : 0.18
    pan.connect(c.destination)
    const [src, band, g] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
    src.buffer = this.hiss
    band.type = 'bandpass'
    band.frequency.value = f * (this.left ? 0.92 : 1.06) * (0.92 + Math.random() * 0.16)
    band.Q.value = q
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(loud * (0.8 + Math.random() * 0.4), at + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0005, at + len)
    src.connect(band).connect(g).connect(pan)
    src.start(at, Math.random() * 0.3, len + 0.02)
    for (const [i, hz] of [ring, own].entries()) {
      if (!hz) continue
      const [o, h] = [c.createOscillator(), c.createGain()]
      o.type = i ? 'triangle' : 'sine'
      o.frequency.setValueAtTime(hz * (this.left ? 1 : 1.07), at)
      o.frequency.exponentialRampToValueAtTime(hz * 0.7, at + 0.07)
      h.gain.setValueAtTime(i ? 0.09 * weight : loud * 0.2, at)
      h.gain.exponentialRampToValueAtTime(0.0005, at + 0.09)
      o.connect(h).connect(pan)
      o.start(at)
      o.stop(at + 0.1)
    }
  }
  beep(n: Noise) {
    this.play(BEEPS[n])
  }
  /** one key: `far` is how many millimetres down it counts, for the kind with a magnet in it */
  clack(s: Switch, down: boolean, big = false, far = 2) {
    const c = this.live
    if (!c || !this.hiss) return
    const at = c.currentTime + 0.002
    const luck = 0.94 + Math.random() * 0.12
    const tap = (when: number, hz: number, q: number, loud: number, len: number) => {
      const [src, band, g] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
      src.buffer = this.hiss; band.type = 'bandpass'; band.frequency.value = hz * luck; band.Q.value = q
      g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, loud), when + 0.0012); g.gain.exponentialRampToValueAtTime(0.0002, when + len)
      src.connect(band).connect(g).connect(c.destination); src.start(when, Math.random() * 0.3, len + 0.01)
    }
    const thud = (when: number, hz: number, loud: number, len: number) => {
      const [o, g] = [c.createOscillator(), c.createGain()]
      o.type = 'sine'; o.frequency.setValueAtTime(hz * luck, when); o.frequency.exponentialRampToValueAtTime(hz * 0.7, when + len)
      g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, loud), when + 0.002); g.gain.exponentialRampToValueAtTime(0.0002, when + len)
      o.connect(g).connect(c.destination); o.start(when); o.stop(when + len + 0.02)
    }
    const low = big ? 0.68 : 1
    if (!down) { tap(at, s.edge * 1.25 * low, 1.6, s.loud * s.up * 0.8, 0.018); if (s.click) tap(at + 0.004, 4600, 3, 0.35, 0.007); return }
    if (s.click) { tap(at, 5200, 4, 0.9, 0.006); tap(at + 0.003, 3600, 3, 0.6, 0.008) }
    if (s.bump) tap(at, s.edge * 0.8, 2, s.loud * s.bump * 0.7, 0.01)
    // the rest of the way down; a magnet that counts early has further to go afterwards
    const floor = at + (s.magnet ? ((3.4 - far) / 3.4) * 0.03 : 0.014)
    if (s.magnet) tap(at, 6800, 6, 0.1, 0.004)
    tap(floor, s.edge * low, 1.1, s.loud * 1.7, 0.022 + s.ring * 0.3)
    thud(floor, s.body * low, s.loud * 0.42, s.ring * (big ? 1.7 : 1))
    // a plate that rings a little, wires under the long ones that rattle
    if (s.magnet) thud(floor, s.body * 2.9, 0.07, 0.05)
    if (big) { tap(floor + 0.009, 2100, 5, s.loud * 0.4, 0.012); tap(floor + 0.021, 1700, 5, s.loud * 0.25, 0.012) }
  }
  /** the island's little noises */
  /** two tones at once, the way keys on a phone have always sounded */
  key(k: string) {
    const i = '123456789'.indexOf(k)
    const [low, high] = k === '0' ? [941, 1336] : i < 0 ? [k === 'call' ? 660 : 380, k === 'call' ? 990 : 420] : [[697, 770, 852][Math.floor(i / 3)], [1209, 1336, 1477][i % 3]]
    this.play([[low, low, 0.09, 'sine']])
    this.play([[high, high, 0.09, 'sine']])
  }
  /** a blow you can feel: a crack of noise on top, a drum that drops underneath. 0: only air */
  hit(weight: 0 | 1 | 2 | 3, guard = false) {
    const c = this.live
    if (!c || !this.hiss) return
    const at = c.currentTime
    const [src, band, g] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
    src.buffer = this.hiss
    band.type = weight ? 'lowpass' : 'bandpass'
    band.frequency.setValueAtTime(guard ? 5200 : weight ? 3400 - weight * 500 : 900, at)
    band.frequency.exponentialRampToValueAtTime(weight ? 220 : 2600, at + 0.12)
    const loud = weight ? 0.3 + weight * 0.12 : 0.12
    g.gain.setValueAtTime(weight ? loud : 0.001, at)
    if (!weight) g.gain.linearRampToValueAtTime(loud, at + 0.05)
    g.gain.exponentialRampToValueAtTime(0.0005, at + 0.09 + weight * 0.05)
    src.connect(band).connect(g).connect(c.destination)
    src.start(at, Math.random() * 0.2, 0.3)
    if (!weight) return
    const [o, h] = [c.createOscillator(), c.createGain()]
    o.type = guard ? 'triangle' : 'sine'
    o.frequency.setValueAtTime(guard ? 760 : 210 - weight * 25, at)
    o.frequency.exponentialRampToValueAtTime(guard ? 420 : 42, at + 0.1 + weight * 0.05)
    h.gain.setValueAtTime(guard ? 0.12 : 0.25 + weight * 0.12, at)
    h.gain.exponentialRampToValueAtTime(0.0005, at + 0.14 + weight * 0.07)
    o.connect(h).connect(c.destination)
    o.start(at)
    o.stop(at + 0.45)
  }
  /** a gun going off: a crack, the thump under it, and the yard answering. How loud, how deep, and from which side */
  bang(deep: number, loud: number, side = 0) {
    const c = this.live
    if (!c || !this.hiss || loud < 0.02) return
    const at = c.currentTime
    const pan = c.createStereoPanner()
    pan.pan.value = Math.max(-0.8, Math.min(0.8, side))
    pan.connect(c.destination)
    for (const [type, from, to, v, len, after] of [['highpass', 1900 / deep, 900, 0.34, 0.05, 0], ['lowpass', 2600 / deep, 180, 0.6, 0.11 + deep * 0.04, 0], ['bandpass', 700, 300, 0.09, 0.32 + deep * 0.1, 0.05]] as const) {
      const [src, f, g] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
      src.buffer = this.hiss; f.type = type; f.frequency.setValueAtTime(from, at + after); f.frequency.exponentialRampToValueAtTime(to, at + after + len)
      g.gain.setValueAtTime(v * loud, at + after); g.gain.exponentialRampToValueAtTime(0.0004, at + after + len)
      src.connect(f).connect(g).connect(pan); src.start(at + after, Math.random() * 0.1, len + 0.02)
    }
    const [o, h] = [c.createOscillator(), c.createGain()]
    o.frequency.setValueAtTime(170 / deep, at); o.frequency.exponentialRampToValueAtTime(38, at + 0.09 * deep)
    h.gain.setValueAtTime(0.4 * loud, at); h.gain.exponentialRampToValueAtTime(0.0005, at + 0.12 * deep)
    o.connect(h).connect(pan); o.start(at); o.stop(at + 0.13 * deep + 0.02)
  }
  /** a wooden bar, struck */
  tone(hz: number, len = 0.5, loud = 1) {
    const c = this.live
    if (!c) return
    const at = c.currentTime
    for (const [k, v, l] of [[1, 0.2, 1], [3.98, 0.05, 0.3]]) {
      const [o, g] = [c.createOscillator(), c.createGain()]
      o.frequency.value = hz * k
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(v * loud, at + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0005, at + len * l)
      o.connect(g).connect(c.destination)
      o.start(at)
      o.stop(at + len * l + 0.02)
    }
  }
  /** “ha!”, sung: some breath, then an open mouth. Sour: not that one, not now */
  ha(hz: number, long: number, sour = false) {
    const c = this.live
    if (!c || !this.hiss) return
    const at = c.currentTime
    const len = Math.min(0.8, 0.16 + long * 0.5)
    const [src, h] = [c.createBufferSource(), c.createGain()]
    src.buffer = this.hiss
    h.gain.setValueAtTime(0.09, at)
    h.gain.exponentialRampToValueAtTime(0.0005, at + 0.09)
    const out = c.createGain()
    out.gain.setValueAtTime(0.0001, at)
    out.gain.linearRampToValueAtTime(sour ? 0.16 : 0.3, at + 0.05)
    out.gain.setValueAtTime(sour ? 0.16 : 0.3, at + len * 0.6)
    out.gain.exponentialRampToValueAtTime(0.0005, at + len)
    out.connect(c.destination)
    // the two notes that make it an “a”
    for (const [f, q] of [[820, 5], [1250, 7]]) {
      const band = c.createBiquadFilter()
      band.type = 'bandpass'
      band.frequency.value = f
      band.Q.value = q
      band.connect(out)
      src.connect(h).connect(band)
      // three of them, none quite in tune
      for (const off of sour ? [0.94, 1.03] : [0.996, 1, 1.005]) {
        const o = c.createOscillator()
        o.type = 'sawtooth'
        o.frequency.setValueAtTime(hz * off, at)
        if (sour) o.frequency.linearRampToValueAtTime(hz * off * 0.8, at + len)
        o.connect(band)
        o.start(at)
        o.stop(at + len + 0.02)
      }
    }
    src.start(at, Math.random() * 0.3, 0.12)
  }
  ding(n: Sound) {
    this.play(DINGS[n])
  }
  private play(list: [number, number, number, OscillatorType][]) {
    const c = this.live
    if (!c) return
    let at = c.currentTime
    for (const [a, b, len, type] of list) {
      const [o, g] = [c.createOscillator(), c.createGain()]
      o.type = type
      o.frequency.setValueAtTime(a, at)
      o.frequency.exponentialRampToValueAtTime(b, at + len)
      g.gain.setValueAtTime(type === 'triangle' ? 0.19 : 0.07, at)
      g.gain.exponentialRampToValueAtTime(0.0006, at + len)
      o.connect(g).connect(c.destination)
      o.start(at)
      o.stop(at + len)
      at += len * 0.9
    }
  }
  /** guà — guà guà: a rattle in the throat, and two mouths to shape it */
  frog() { this.throat([[0, 0.34, 1], [0.46, 0.2, 1.1], [0.7, 0.3, 1.04]], 150, 34, [760, 1500]) }
  /** meeeh, meh-eh: higher, and it shakes slowly */
  goat() { this.throat([[0, 0.62, 1], [0.78, 0.26, 1.12], [1.08, 0.46, 1.06]], 330, 11, [900, 2100]) }
  private throat(says: [number, number, number][], low: number, shake: number, mouth: number[]) {
    const c = this.live
    if (!c) return
    for (const [after, len, pitch] of says) {
      const at = c.currentTime + after
      const [o, am, amp, out] = [c.createOscillator(), c.createOscillator(), c.createGain(), c.createGain()]
      o.type = 'sawtooth'
      o.frequency.setValueAtTime(low * pitch, at)
      o.frequency.linearRampToValueAtTime(low * 1.43 * pitch, at + len * 0.4)
      o.frequency.linearRampToValueAtTime(low * 0.87 * pitch, at + len)
      am.type = 'square'
      am.frequency.value = shake
      const depth = c.createGain()
      depth.gain.value = 0.5
      amp.gain.value = 0.5
      am.connect(depth).connect(amp.gain)
      out.gain.setValueAtTime(0.0001, at)
      out.gain.exponentialRampToValueAtTime(1.5, at + 0.025)
      out.gain.setValueAtTime(1.5, at + len * 0.7)
      out.gain.exponentialRampToValueAtTime(0.0005, at + len)
      o.connect(amp)
      for (const f of mouth) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 4; b.frequency.setValueAtTime(f * 0.7, at); b.frequency.linearRampToValueAtTime(f * 1.25, at + len * 0.35); b.frequency.linearRampToValueAtTime(f * 0.8, at + len); amp.connect(b).connect(out) }
      out.connect(c.destination)
      for (const q of [o, am]) { q.start(at); q.stop(at + len + 0.02) }
    }
  }
  /** a horn, a bell, the noise of being locked */
  blow(list: Blow[]) {
    const c = this.live
    if (!c) return
    for (const b of list) {
      const at = c.currentTime + b.at
      const [g, tone] = [c.createGain(), c.createBiquadFilter()]
      tone.type = 'lowpass'
      tone.frequency.value = b.ring ? 9000 : 2600
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(b.loud, at + (b.ring ? 0.004 : 0.018))
      if (!b.ring) g.gain.setValueAtTime(b.loud, at + Math.max(0.02, b.len - 0.04))
      g.gain.exponentialRampToValueAtTime(0.0002, at + b.len)
      tone.connect(g).connect(c.destination)
      b.f.forEach((f, i) => {
        const o = c.createOscillator()
        o.type = b.wave
        o.frequency.setValueAtTime(f, at)
        if (b.to) o.frequency.exponentialRampToValueAtTime(b.to, at + b.len)
        const own = c.createGain()
        own.gain.value = b.ring && i ? 0.35 : 1
        o.connect(own).connect(tone)
        o.start(at)
        o.stop(at + b.len + 0.03)
      })
    }
  }
  /** air let out of a very full bottle: how hard, when, for how long */
  gas(hard: number, wait: number, long: number) {
    const c = this.ctx
    if (!c || c.state !== 'running' || this.muted) return
    const at = c.currentTime + wait
    const n = c.createBuffer(1, Math.ceil(c.sampleRate * (long + 0.25)), c.sampleRate)
    const d = n.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const s = c.createBufferSource()
    s.buffer = n
    const [hiss, low, out, body] = [c.createBiquadFilter(), c.createBiquadFilter(), c.createGain(), c.createGain()]
    hiss.type = 'highpass'
    hiss.frequency.setValueAtTime(900 + hard * 700, at)
    hiss.frequency.exponentialRampToValueAtTime(2600, at + long)
    low.type = 'lowpass'
    low.frequency.value = 190
    body.gain.value = 2.2 * hard
    out.gain.setValueAtTime(0.0001, at)
    out.gain.exponentialRampToValueAtTime(0.02 + 0.12 * hard, at + 0.03)
    out.gain.setValueAtTime(0.02 + 0.12 * hard, at + long * 0.7)
    out.gain.exponentialRampToValueAtTime(0.0001, at + long + 0.2)
    s.connect(hiss).connect(out)
    s.connect(low).connect(body).connect(out)
    out.connect(c.destination)
    s.start(at)
    s.stop(at + long + 0.24)
  }
  private hover: { of: Hum; out: GainNode; tones: OscillatorNode[]; wob: OscillatorNode; band: BiquadFilterNode } | null = null
  /** what an electric car sings to people crossing the road. `v` 0 … 1, how fast; null: off. Loud: left out in the rain */
  crawl(v: number | null, h: Hum | null = null, loud = false, level = 1) {
    const c = this.ctx
    if (!c || c.state !== 'running') return
    if (this.hover && h && this.hover.of !== h) { const was = this.hover; was.out.gain.setTargetAtTime(0, c.currentTime, 0.05); window.setTimeout(() => { for (const o of [...was.tones, was.wob]) o.stop(); was.out.disconnect() }, 400); this.hover = null }
    if (!this.hover) {
      if (v === null || this.muted || !h) return
      const out = c.createGain()
      out.gain.value = 0
      const band = c.createBiquadFilter()
      band.type = 'lowpass'
      band.Q.value = 4
      const wob = c.createOscillator()
      const bend = c.createGain()
      wob.frequency.value = h.wob
      bend.gain.value = h.bend
      wob.connect(bend)
      const tones = h.notes.map((_, i) => { const o = c.createOscillator(); o.type = h.waves[i]; const g = c.createGain(); g.gain.value = [0.4, 0.5, 0.35][i]; bend.connect(o.detune); o.connect(g).connect(band); o.start(); return o })
      wob.start()
      band.connect(out).connect(c.destination)
      this.hover = { of: h, out, tones, wob, band }
    }
    const [k, at] = [this.hover, c.currentTime]
    const w = k.of
    k.out.gain.setTargetAtTime(v === null || this.muted ? 0 : loud ? 0.2 + v * 0.14 : w.loud * level, at, 0.12)
    if (v === null) return
    const f = w.low + v * w.up
    k.tones.forEach((o, i) => o.frequency.setTargetAtTime(f * w.notes[i], at, 0.15))
    k.wob.frequency.setTargetAtTime(w.wob * (1 + v * (loud ? 3 : 0.8)), at, 0.2)
    k.band.frequency.setTargetAtTime(w.open * (1 + v * 1.6), at, 0.2)
  }
  private engine: { of: Engine; out: GainNode; body: GainNode; layers: { src: AudioBufferSourceNode; gain: GainNode; at: number; load: number }[]; gone: boolean } | null = null
  private blocks = new Map<string, AudioBuffer>()
  /** something burning petrol. `rev` 0 … 1, `load`: how far down your foot is; null: switched off */
  rev(rev: number | null, load = 0, e: Engine | null = null) {
    const c = this.ctx
    if (!c || c.state !== 'running') return
    if (this.engine && (rev === null || this.engine.of !== e)) {
      const was = this.engine
      this.engine = null; was.gone = true
      was.out.gain.setTargetAtTime(0, c.currentTime, 0.12)
      window.setTimeout(() => { for (const q of was.layers) q.src.stop(); was.out.disconnect() }, 900)
    }
    if (rev === null || !e) return
    const b = BLOCKS[e.block]
    if (!this.engine) {
      if (this.muted) return
      const [out, body] = [c.createGain(), c.createGain()]
      out.gain.value = 0
      // a cabin's worth of low end, and nothing sharp on top
      const low = c.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 130; low.gain.value = 4
      const top = c.createBiquadFilter(); top.type = 'highshelf'; top.frequency.value = 3800; top.gain.value = -8
      body.connect(low).connect(top).connect(out).connect(c.destination)
      const eng = (this.engine = { of: e, out, body, layers: [] as { src: AudioBufferSourceNode; gain: GainNode; at: number; load: number }[], gone: false })
      // the speeds are made one at a time, the slow ones first, so that nothing on the screen has to wait
      const list = SPEEDS.flatMap((at) => [0, 1].map((q) => ({ at, load: q })))
      const more = () => {
        const q = list.shift()
        if (!q || eng.gone) return
        const key = `${e.block}:${q.at}:${q.load}`
        let buf = this.blocks.get(key)
        if (!buf) { const d = loop(c.sampleRate, b, b.idle + q.at * (b.red - b.idle), q.load); buf = c.createBuffer(1, d.length, c.sampleRate); buf.getChannelData(0).set(d); this.blocks.set(key, buf) }
        const [src, gain] = [c.createBufferSource(), c.createGain()]
        src.buffer = buf; src.loop = true; gain.gain.value = 0
        src.connect(gain).connect(body); src.start(0, Math.random() * buf.duration)
        eng.layers.push({ src, gain, ...q })
        window.setTimeout(more, 0)
      }
      more()
    }
    const [k, now] = [this.engine, c.currentTime]
    const rpm = b.idle + rev * (b.red - b.idle)
    const have = [...new Set(k.layers.map((q) => q.at))].sort((x, y) => x - y)
    const lo = have.filter((q) => q <= rev).at(-1) ?? have[0]
    const hi = have.find((q) => q > rev) ?? lo
    const mix = hi === lo ? 0 : (rev - lo) / (hi - lo)
    for (const q of k.layers) {
      const near = q.at === lo ? Math.cos((mix * Math.PI) / 2) : q.at === hi ? Math.sin((mix * Math.PI) / 2) : 0
      q.gain.gain.setTargetAtTime(near * (q.load ? Math.sqrt(load) : Math.sqrt(1 - load)), now, 0.05)
      q.src.playbackRate.setTargetAtTime(rpm / (b.idle + q.at * (b.red - b.idle)), now, 0.07)
    }
    k.out.gain.setTargetAtTime(this.muted ? 0 : e.loud * (0.3 + load * 0.5 + rev * 0.2), now, 0.08)
  }
  private winds: { rain: GainNode; wind: GainNode; tone: BiquadFilterNode } | null = null
  /** the noise the weather makes; both 0 … 1 */
  weather(rain: number, wind: number) {
    const c = this.ctx
    if (!c || c.state !== 'running' || !this.hiss) return
    if (!this.winds) {
      if (this.muted || rain + wind < 0.02) return
      const make = (type: BiquadFilterType, f: number, q: number) => {
        const [s, b, g] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()]
        s.buffer = this.hiss
        s.loop = true
        s.playbackRate.value = 0.8
        b.type = type
        b.frequency.value = f
        b.Q.value = q
        g.gain.value = 0
        s.connect(b).connect(g).connect(c.destination)
        s.start()
        return { b, g }
      }
      const [r, w] = [make('highpass', 2600, 0.4), make('bandpass', 420, 1.1)]
      this.winds = { rain: r.g, wind: w.g, tone: w.b }
    }
    const [at, on] = [c.currentTime, this.muted ? 0 : 1]
    this.winds.rain.gain.setTargetAtTime(on * rain * 0.03, at, 0.4)
    this.winds.wind.gain.setTargetAtTime(on * wind * wind * 0.075, at, 0.5)
    this.winds.tone.frequency.setTargetAtTime(260 + wind * 380, at, 0.6)
  }
  stop() {
    this.winds = null
    void this.ctx?.close()
    this.ctx = null
  }
}
