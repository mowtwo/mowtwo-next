/**
 * What an engine sounds like, worked out from what it does: every cylinder in its turn lets a hot
 * push of gas into a pipe, never twice quite the same; the pipe rings with it, the silencer takes the
 * top off, the air rushing in hisses, and the valves tick. Several speeds are made one by one, because
 * the pipe stays the same length however fast you go. Pure numbers.
 */
export type Block = {
  /** at what part of two turns of the crank each cylinder fires; how strong each is */
  fires: number[]; even: number[]
  idle: number; red: number
  /** metres of pipe to the silencer, how much comes back, the notes of the box, how open it is */
  pipe: number; back: number; box: [number, number, number][]; open: number
  /** how rough, how hard it knocks (diesel), how much air */
  rough: number; knock: number; air: number
}
export const SPEEDS = [0, 0.13, 0.29, 0.48, 0.72, 1]
const noise = (seed: number) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1 } }
/** a second or so that joins up with itself. `load`: 1 with your foot down, 0 rolling */
export function loop(rate: number, b: Block, rpm: number, load: number): Float32Array {
  const cycle = (rate * 120) / rpm
  const turns = Math.max(6, Math.round((rate * 1.3) / cycle))
  const n = Math.round(cycle * turns)
  const rnd = noise(Math.round(rpm * 7 + load * 991) + 17)
  const [push, hiss] = [new Float32Array(n), new Float32Array(n)]
  // how long the valve stays open, and how sharply it opens
  const wide = Math.min((cycle * 0.3) / b.fires.length, rate * 0.0026)
  const rise = Math.max(3, wide * (0.16 - load * 0.06))
  const long = Math.floor(wide * 5)
  for (let t = 0; t < turns; t++) b.fires.forEach((f, i) => {
    // no two bangs alike, and at idle less so than ever
    const slack = b.rough * (1 - Math.min(1, rpm / b.red) * 0.7)
    // and no two pipes as long as each other: that is the growl under the note
    const at = (t + f + (b.even[i] - 1) * 0.11 / Math.sqrt(b.fires.length / 4) + rnd() * 0.006 * slack) * cycle
    const size = (1 + (b.even[i] - 1) * 2.4) * (1 + rnd() * 0.16 * slack) * (0.45 + load * 0.55)
    let grit = 0
    for (let k = 0; k < long; k++) {
      const p = (1 - Math.exp(-k / rise)) * Math.exp(-k / (wide * 0.62)) * size
      const j = (((Math.floor(at) + k) % n) + n) % n
      push[j] += p * 2.1
      grit += (rnd() - grit) * 0.5
      hiss[j] += grit * p * (0.9 + load * 0.9) * (0.6 + b.rough * 0.5)
      if (b.knock) hiss[j] += rnd() * Math.exp(-k / (rate * 0.0009)) * b.knock * size
    }
    // the valves, twice for every bang
    for (const o of [0.07, 0.19]) for (let k = 0; k < rate * 0.0012; k++) { const j = Math.floor(at + o * cycle + k) % n; hiss[(j + n) % n] += rnd() * Math.exp(-k / (rate * 0.0003)) * 0.05 }
  })
  // two pipes, one a little longer than the other; what comes back is upside down and duller
  const D = [b.pipe, b.pipe * 1.43].map((m) => Math.max(8, Math.round((m * 2 * rate) / 480)))
  const lines = D.map((d) => new Float32Array(d))
  const dull = [0, 0]
  const boxes = b.box.map(([f, q, g]) => { const w = (2 * Math.PI * f) / rate; const r = Math.exp(-w / (2 * q)); return { a: 2 * r * Math.cos(w), b: -r * r, g: g * 0.42 * (1 - r) * 2 * Math.sin(w), y1: 0, y2: 0 } })
  const cut = 1 - Math.exp((-2 * Math.PI * b.open * (0.55 + load * 0.75 + (rpm / b.red) * 1.3)) / rate)
  const airy = 1 - Math.exp((-2 * Math.PI * (900 + 1800 * (rpm / b.red))) / rate)
  let [l1, l2, dc, deep, a1, a2] = [0, 0, 0, 0, 0, 0]
  // what leaves the tail pipe is not the push but how quickly it changes
  const edge = 1 - Math.exp((-2 * Math.PI * 620) / rate)
  const out = new Float32Array(n)
  // twice round, and the second is kept: by then the end leads into the beginning
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const x = push[i] + hiss[i]
    let y = 0
    for (let p = 0; p < 2; p++) {
      const line = lines[p]
      const at = (i + pass * n) % D[p]
      dull[p] += (line[at] - dull[p]) * 0.42
      const v = x - dull[p] * b.back * 0.5
      line[at] = v
      y += v * (p ? 0.46 : 0.54)
    }
    let box = 0
    for (const q of boxes) { const v = y * q.g + q.a * q.y1 + q.b * q.y2; q.y2 = q.y1; q.y1 = v; box += v }
    // the air going in: louder with your foot down, breathing with the bangs
    a1 += (rnd() - a1) * airy; a2 += (a1 - a2) * 0.035
    const air = (a1 - a2) * b.air * (0.08 + load * 0.5) * (0.35 + Math.min(1.4, push[i])) * (0.3 + rpm / b.red)
    const s = y * 0.5 + box + air
    l1 += (s - l1) * cut; l2 += (l1 - l2) * cut
    dc += (l2 - dc) * 0.0022
    deep += (l2 - deep) * edge
    if (pass) out[i] = (l2 - deep) * 1.6 + (l2 - dc) * 0.07
  }
  // every one of them as loud as the next; the pushes are rounder than the pulls, or it would buzz like a bell
  const even = (to: number) => { let [sum, mid] = [0, 0]; for (const v of out) mid += v / n; for (const v of out) sum += (v - mid) ** 2; const k = to / Math.sqrt(sum / n || 1); for (let i = 0; i < n; i++) out[i] = (out[i] - mid) * k }
  even(0.42)
  const lean = 0.35
  for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * (1 + load * 0.5) + lean) - Math.tanh(lean)
  even(0.2)
  for (let i = 0; i < n; i++) out[i] = Math.max(-0.98, Math.min(0.98, out[i]))
  return out
}
const four = [0, 0.25, 0.5, 0.75]
export const BLOCKS = {
  // two litres, four in a row, a turbo and a sensible silencer
  sedan: { fires: four, even: [1, 0.9, 1.06, 0.95], idle: 760, red: 6200, pipe: 1.5, back: 0.55, box: [[92, 5, 5], [205, 4, 3], [430, 4, 1.5], [980, 3, 0.5]], open: 1500, rough: 0.8, knock: 0, air: 0.7 },
  // the same idea, a shorter pipe and more of an opinion
  zero: { fires: four, even: [1, 0.84, 1.1, 0.9], idle: 850, red: 6900, pipe: 1.15, back: 0.6, box: [[118, 5, 4.500], [262, 4, 3.500], [560, 4, 2], [1250, 3, 0.8]], open: 2100, rough: 0.9, knock: 0, air: 0.9 },
  // wakes up only when asked, and then all at once
  forme: { fires: four, even: [1, 0.88, 1.05, 0.96], idle: 1300, red: 6600, pipe: 1.3, back: 0.62, box: [[104, 6, 5.500], [236, 5, 3.500], [520, 4, 2.200], [1120, 3, 0.8]], open: 1900, rough: 0.7, knock: 0, air: 1.1 },
  // two big ones, lying down, taking turns
  bike: { fires: [0, 0.5], even: [1, 0.9], idle: 1050, red: 8200, pipe: 0.75, back: 0.6, box: [[140, 5, 5], [330, 4, 3.500], [720, 4, 2], [1600, 3, 1]], open: 2600, rough: 1, knock: 0, air: 0.8 },
  // twelve, diesel, in no hurry
  tank: { fires: Array.from({ length: 12 }, (_, i) => i / 12 + (i % 2 ? 0.012 : 0)), even: Array.from({ length: 12 }, (_, i) => 0.8 + ((i * 7) % 5) * 0.09), idle: 620, red: 2300, pipe: 2.2, back: 0.5, box: [[56, 6, 7], [128, 4, 4], [300, 3, 1.500], [760, 3, 0.7]], open: 1300, rough: 1.3, knock: 0.55, air: 0.6 },
} satisfies Record<string, Block>
export type BlockId = keyof typeof BLOCKS
