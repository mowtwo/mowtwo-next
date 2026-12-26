import type { L } from '../i18n/types.ts'
import type { Vehicle } from './gear.ts'

/**
 * What each thing on wheels does besides go: the hum an electric one makes for the people on the
 * pavement, its horn, how it says goodbye when it is locked, and where its lamps are.
 */
type Wave = OscillatorType
/** the notes over the lowest, how much it bends, how bright, how loud; all of it goes up with speed */
export type Hum = { low: number; up: number; notes: number[]; waves: Wave[]; wob: number; bend: number; open: number; loud: number }
/** [notes at once, seconds, wave, how long after the last one] */
export type Blow = { at: number; f: number[]; to?: number; len: number; wave: Wave; loud: number; /** dies away like a bell */ ring?: true }
export type Lock = { sound: Blow[] | 'frog' | 'goat'; say: L }
/** what burns petrol: how low it ticks over, how high it screams, how lumpy, how bright, how loud, how many gears */
export type Engine = { low: number; high: number; lump: number; open: number; loud: number; gears: number }
export type Motor = { power: 'electric' | 'petrol' | 'legs'; hum?: Hum; engine?: Engine; /** one lamp setting, not two */ dim?: true; horn: Blow[]; lock: Lock; /** x, y, z of the right one; one lamp when x is 0 */ lamp?: [number, number, number] }
const l = (zh: string, en: string): L => ({ zh, en })
const two = (f: number, g: number, len: number, wave: Wave = 'sawtooth', loud = 0.09): Blow[] => [{ at: 0, f: [f, g], len, wave, loud }]
const beeps = (f: number, times: number[], len = 0.09, wave: Wave = 'square', loud = 0.05): Blow[] => times.map((at) => ({ at, f: [f], len, wave, loud }))
const bells = (list: [number, number][], len = 0.5): Blow[] => list.map(([at, f]) => ({ at, f: [f, f * 2.76], len, wave: 'sine', loud: 0.14, ring: true }))
const eng = (low: number, high: number, lump: number, open: number, loud: number, gears: number): Engine => ({ low, high, lump, open, loud, gears })
const hum = (low: number, up: number, notes: number[], waves: Wave[], wob: number, bend: number, open: number, loud: number): Hum => ({ low, up, notes, waves, wob, bend, open, loud })
export const MOTOR: Record<Vehicle, Motor> = {
  // a choir of two, far away
  ev: { power: 'electric', hum: hum(220, 150, [1, 1.5, 2.01], ['sine', 'triangle', 'sine'], 0.8, 22, 1100, 0.085), horn: [{ at: 0, f: [520], to: 300, len: 0.16, wave: 'sawtooth', loud: 0.1 }, { at: 0.2, f: [500], to: 280, len: 0.2, wave: 'sawtooth', loud: 0.1 }], lock: { sound: [{ at: 0, f: [560], to: 320, len: 0.13, wave: 'sawtooth', loud: 0.1 }, { at: 0.18, f: [560], to: 320, len: 0.13, wave: 'sawtooth', loud: 0.1 }, { at: 0.42, f: [480], to: 230, len: 0.3, wave: 'sawtooth', loud: 0.1 }], say: l('嘎嘎——嘎！（鸭哥说：锁好了）', 'Quack quack — quack! (Locked, says the duck)') }, lamp: [0.66, 0.64, 1.84] },
  // a lift in an expensive building
  suv: { power: 'electric', hum: hum(150, 170, [1, 1.335, 2], ['triangle', 'sine', 'sine'], 0.35, 12, 900, 0.1), horn: two(311, 392, 0.5), lock: { sound: bells([[0, 1319], [0.14, 1568], [0.28, 2093], [0.5, 1568]], 0.55), say: l('叮叮叮——咚！（灯带写着：慢走不送）', 'Ding ding ding, dong! (Its nose reads: BYE)') }, lamp: [0.72, 0.7, 1.86] },
  // a very small milk float
  scoot: { power: 'electric', dim: true, hum: hum(310, 260, [1, 1.02], ['triangle', 'sawtooth'], 5, 30, 1300, 0.035), horn: beeps(880, [0, 0.16], 0.11, 'square', 0.05), lock: { sound: beeps(1500, [0, 0.13, 0.26, 0.6], 0.08), say: l('嘀嘀嘀，嘀！（小绵羊已设防，还剩 1% 的电）', 'Beep-beep-beep, beep! (Guard sheep on duty, 1% left)') }, lamp: [0, 0.84, 0.72] },
  // the strange one: this is the quick gear, politely; the other gear is louder than the music
  navy: { power: 'electric', hum: hum(165, 190, [1, 1.26, 1.89], ['sawtooth', 'triangle', 'triangle'], 1.3, 60, 800, 0.05), horn: two(349, 440, 0.42), lock: { sound: 'frog', say: l('呱——呱呱！（车已锁好）', 'Ribbit. Ribbit-ribbit. (It is locked)') }, lamp: [0.64, 0.68, 1.9] },
  // one long clean note, like a wet finger on a glass
  volt: { power: 'electric', hum: hum(262, 320, [1, 2, 3.01], ['sine', 'sine', 'triangle'], 0.2, 8, 1500, 0.075), horn: two(420, 530, 0.4), lock: { sound: 'goat', say: l('咩——咩咩！（主人设置的锁车音，它也不想的）', 'Baa. Baa-baa. (The owner chose this. The car did not)') }, lamp: [0.64, 0.68, 1.9] },
  // a phone, starting up, slowly
  yu: { power: 'electric', hum: hum(196, 240, [1, 1.5, 2.25], ['triangle', 'sine', 'sine'], 0.5, 16, 1200, 0.09), horn: two(330, 415, 0.45), lock: { sound: bells([[0, 1047], [0.12, 1319], [0.24, 1568], [0.42, 2637]], 0.45), say: l('噔噔噔～噔！（新消息：你的车锁好了）', 'Da da da, ding! (New message: your car is locked)') }, lamp: [0.66, 0.7, 1.9] },
  zero: { power: 'petrol', engine: eng(42, 210, 0.35, 900, 0.1, 5), horn: two(370, 466, 0.38), lock: { sound: beeps(1100, [0, 0.2], 0.1), say: l('嘀嘀。还是当年那个声音', 'Beep beep. The same as back then') }, lamp: [0.66, 0.62, 1.88] },
  sedan: { power: 'petrol', engine: eng(34, 150, 0.3, 620, 0.1, 5), horn: two(294, 349, 0.5), lock: { sound: beeps(950, [0, 0.18], 0.09), say: l('嘀嘀，锁好了', 'Beep beep. Locked') }, lamp: [0.62, 0.7, 1.84] },
  forme: { power: 'petrol', engine: eng(38, 190, 0.3, 760, 0.095, 6), horn: two(415, 523, 0.34), lock: { sound: beeps(1250, [0, 0.15], 0.08), say: l('嘀嘀。给我锁好！锁好了', 'Beep beep. For me? Locked') }, lamp: [0.6, 0.74, 1.8] },
  bike: { power: 'petrol', engine: eng(52, 330, 0.6, 1300, 0.085, 5), horn: [0, 0.32, 0.64, 0.96].map((at, i) => ({ at, f: [i % 2 ? 580 : 435], len: 0.3, wave: 'square' as const, loud: 0.05 })), lock: { sound: beeps(1400, [0, 0.12], 0.07), say: l('铁骑熄火，请勿触摸', 'Engine off. Please do not touch') }, lamp: [0, 0.86, 0.78] },
  tank: { power: 'petrol', engine: eng(20, 74, 0.85, 380, 0.16, 3), horn: [{ at: 0, f: [98, 123, 147], len: 1, wave: 'sawtooth', loud: 0.09 }], lock: { sound: [{ at: 0, f: [180], to: 60, len: 0.2, wave: 'square', loud: 0.12 }, { at: 0.35, f: [140], to: 45, len: 0.3, wave: 'square', loud: 0.12 }], say: l('哐！哐！（谁会偷坦克啊）', 'Clang. Clang. (Who would steal a tank)') }, lamp: [0.3, 0.42, 0.84] },
  share: { power: 'legs', horn: bells([[0, 2350], [0.13, 2350], [0.45, 2350], [0.58, 2350]], 0.4), lock: { sound: [...beeps(700, [0], 0.05), ...bells([[0.16, 1760]], 0.3)], say: l('咔嗒，关锁成功。本次骑行 1.5 元', 'Click. Ride over. That will be 1.50') } },
  roll: { power: 'legs', horn: [{ at: 0, f: [1500], to: 2300, len: 0.08, wave: 'sine', loud: 0.12 }, { at: 0.13, f: [1600], to: 2500, len: 0.1, wave: 'sine', loud: 0.12 }], lock: { sound: beeps(900, [0]), say: l('仓鼠爬出来了', 'Out climbs the hamster') } },
}
export const isElectric = (v: Vehicle | null) => !!v && MOTOR[v].power === 'electric'

/** off, dipped, full beam; a scooter has one and that is it, a bicycle none */
export const nextLamp = (v: Vehicle, now: 0 | 1 | 2): 0 | 1 | 2 => (!MOTOR[v].lamp ? 0 : now === 0 ? 1 : now === 1 && !MOTOR[v].dim ? 2 : 0)
/** how loud an electric one is: it sings to the people round it while it stands or rolls, and with your foot down there is nothing */
export const hush = (v: number, pushed: boolean) => (pushed ? 0 : 1 - Math.min(1, v) * 0.45)
/** the needle of the rev counter: ticking over, lazy when cruising, and up through the gears with your foot down */
export class Revs {
  at = 0
  gear = 1
  load = 0
  step(dt: number, v: number, pushed: boolean, gears: number) {
    this.load += ((pushed ? 1 : v > 0.05 ? 0.35 : 0) - this.load) * Math.min(1, dt * 6)
    if (!pushed) { this.gear = 1; this.at += ((v > 0.05 ? 0.16 + v * 0.2 : 0) - this.at) * Math.min(1, dt * 3.5) }
    else {
      // each gear takes longer than the last; the top one just holds
      this.at += (dt * 0.95) / this.gear ** 0.75
      if (this.at > 0.96) { if (this.gear < gears) { this.gear++; this.at = 0.52 } else this.at = 0.93 + Math.random() * 0.03 }
    }
    return this.at
  }
}
