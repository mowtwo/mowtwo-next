import type { L } from '../i18n/types.ts'

/**
 * The sky's state, shared by everything outdoors. One real hour is a whole day here: midnight on
 * the hour, noon at half past, the same for everybody. The weather is over everywhere on earth: the
 * island, its farm, and the school on the mountain.
 */
export type Weather = 'clear' | 'cloudy' | 'windy' | 'rain' | 'snow' | 'fog'
export const WEATHERS: Weather[] = ['clear', 'cloudy', 'windy', 'rain', 'snow', 'fog']
export const WEATHER_NAME: Record<Weather, L> = {
  clear: { en: 'clear', zh: '晴' },
  cloudy: { en: 'cloudy', zh: '多云' },
  windy: { en: 'windy', zh: '大风' },
  rain: { en: 'rain', zh: '下雨' },
  snow: { en: 'snow', zh: '下雪' },
  fog: { en: 'fog', zh: '起雾' },
}
export const DAY_MS = 3_600_000
/** pushed on by hand: hours, and the weather somebody asked for */
export const mine = { skip: 0, weather: null as Weather | null }
export const hourAt = (ms: number) => ((ms % DAY_MS) / DAY_MS) * 24
const roll = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}
/** changes every four hours of island time; in winter most of the rain is snow */
export function weatherAt(ms: number): Weather {
  const block = Math.floor(ms / (DAY_MS / 6))
  const r = roll(block)
  const month = new Date(ms).getMonth()
  const winter = month === 11 || month < 2
  if (r < 0.42) return 'clear'
  if (r < 0.6) return 'cloudy'
  if (r < 0.74) return 'windy'
  if (r < 0.93) return winter && roll(block + 0.5) < 0.75 ? 'snow' : 'rain'
  return 'fog'
}

type RGB = [number, number, number]
type Key = { h: number; top: string; low: string; sun: string; power: number; fill: string; soil: string; soft: number; day: number; dusk: number }
/** what the light is like through the day */
const KEYS: Key[] = [
  { h: 0, top: '#0a1433', low: '#24407a', sun: '#a9c2ff', power: 0.95, fill: '#6f8fdc', soil: '#2c3a5c', soft: 0.85, day: 0, dusk: 0 },
  { h: 4.6, top: '#101c46', low: '#3d5590', sun: '#a9c2ff', power: 0.7, fill: '#7892d8', soil: '#343f60', soft: 0.85, day: 0.05, dusk: 0.15 },
  { h: 6, top: '#4a78b8', low: '#ffb48a', sun: '#ffab70', power: 1.5, fill: '#b9b4e0', soil: '#7a6a5c', soft: 0.95, day: 0.45, dusk: 1 },
  { h: 7.6, top: '#3f8ad2', low: '#ffe0b8', sun: '#ffd39a', power: 2.5, fill: '#bcd8fa', soil: '#7d8a48', soft: 1.02, day: 0.9, dusk: 0.35 },
  { h: 12, top: '#2a78cf', low: '#cdeef8', sun: '#fff3d8', power: 3, fill: '#c4e4ff', soil: '#86944e', soft: 1.1, day: 1, dusk: 0 },
  { h: 16, top: '#2f7ccd', low: '#ffeccb', sun: '#ffdba0', power: 3, fill: '#bfe0ff', soil: '#7d8a48', soft: 1.05, day: 1, dusk: 0.1 },
  { h: 18, top: '#4a62b0', low: '#ff9c66', sun: '#ff9a58', power: 2.2, fill: '#c0a8d8', soil: '#80604c', soft: 0.95, day: 0.55, dusk: 1 },
  { h: 19.4, top: '#1f2c66', low: '#a8617e', sun: '#c79ad0', power: 0.8, fill: '#8a88cc', soil: '#40405c', soft: 0.88, day: 0.12, dusk: 0.6 },
  { h: 21, top: '#0c173a', low: '#2a4682', sun: '#a9c2ff', power: 0.9, fill: '#7090dc', soil: '#2c3a5c', soft: 0.85, day: 0, dusk: 0 },
  { h: 24, top: '#0a1433', low: '#24407a', sun: '#a9c2ff', power: 0.95, fill: '#6f8fdc', soil: '#2c3a5c', soft: 0.85, day: 0, dusk: 0 },
]
/** sRGB hex to linear light */
const lin = (hex: string): RGB => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }) as RGB
const LIT = KEYS.map((k) => ({ ...k, top: lin(k.top), low: lin(k.low), sun: lin(k.sun), fill: lin(k.fill), soil: lin(k.soil) }))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mix3 = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]

export const air = {
  hour: 12,
  weather: 'clear' as Weather,
  /** 0 … 1, all eased */
  day: 1,
  dusk: 0,
  night: 0,
  wind: 0.25,
  /** how far the wind has blown, for things that turn or drift */
  blown: 0,
  rain: 0,
  snow: 0,
  /** lying on the ground */
  white: 0,
  wet: 0,
  fog: 0,
  grey: 0,
  bow: 0,
  t: 0,
  /** where the light comes from: the sun, or the moon at night */
  sun: [0, 1, 0] as RGB,
  top: LIT[4].top,
  low: LIT[4].low,
  light: LIT[4].sun,
  power: 3,
  fill: LIT[4].fill,
  soil: LIT[4].soil,
  soft: 1,
}
const WIND: Record<Weather, number> = { clear: 0.22, cloudy: 0.38, windy: 1, rain: 0.6, snow: 0.35, fog: 0.08 }
const GREY: Record<Weather, number> = { clear: 0, cloudy: 0.45, windy: 0.25, rain: 0.8, snow: 0.6, fog: 0.7 }
let begun = false
let outside = false

/** `open` is false where there is a sky but no weather */
export function blow(dt: number, open: boolean, now = Date.now()) {
  const a = air
  // out of a door: it has been raining for a while already
  if (open && !outside) begun = false
  outside = open
  const ms = now + (mine.skip / 24) * DAY_MS
  a.hour = hourAt(ms)
  a.weather = open ? (mine.weather ?? weatherAt(ms)) : 'clear'
  const i = Math.max(0, LIT.findIndex((k) => k.h > a.hour) - 1)
  const [p, q] = [LIT[i], LIT[i + 1]]
  const u = (a.hour - p.h) / (q.h - p.h)
  const ease = (from: number, to: number, seconds: number) => (begun ? from + (to - from) * (1 - Math.exp(-dt / seconds)) : to)
  a.day = mix(p.day, q.day, u)
  a.dusk = mix(p.dusk, q.dusk, u)
  a.night = Math.max(0, 1 - a.day * 2.2)
  // gusts: the wind never holds still
  a.t += dt
  const gust = 0.75 + 0.25 * Math.sin(a.t * 0.43) + 0.2 * Math.sin(a.t * 1.13 + 2)
  a.wind = ease(a.wind, WIND[a.weather] * gust, 1.2)
  a.blown += dt * (0.25 + a.wind * 1.6)
  const wasRain = a.rain
  a.rain = ease(a.rain, +(a.weather === 'rain'), 2)
  a.snow = ease(a.snow, +(a.weather === 'snow'), 2)
  a.white = ease(a.white, +(a.weather === 'snow'), a.weather === 'snow' ? 9 : 14)
  a.wet = ease(a.wet, +(a.weather === 'rain'), a.weather === 'rain' ? 4 : 20)
  a.fog = ease(a.fog, +(a.weather === 'fog'), 3)
  a.grey = ease(a.grey, GREY[a.weather], 3)
  // a bow while the ground is still wet and the sun is out again
  a.bow = ease(a.bow, a.wet > 0.25 && wasRain < 0.3 && a.weather !== 'rain' && a.day > 0.6 ? 1 : 0, 3)
  begun = true

  // the sun goes over from east to west, a little to the south; the moon takes the other half
  const up = a.hour > 5.2 && a.hour < 19.2
  const way = up ? (a.hour - 5.2) / 14 : ((a.hour + (a.hour < 6 ? 24 : 0) - 19.2) / 10)
  const arc = way * Math.PI
  a.sun = [Math.cos(arc) * 11.5, 2.6 + Math.sin(arc) * 10, 8.5]
  const dull = 1 - a.grey * 0.62
  // the changeover happens in the dark
  const hand = Math.min(1, Math.min(Math.abs(a.hour - 5.2), Math.abs(a.hour - 19.2)) / 0.5)
  a.power = mix(p.power, q.power, u) * dull * hand
  a.light = mix3(p.sun, q.sun, u)
  a.fill = mix3(p.fill, q.fill, u)
  a.soil = mix3(p.soil, q.soil, u)
  a.soft = mix(p.soft, q.soft, u) * (1 + a.grey * 0.15)
  const cloud = 0.12 + a.day * 0.5
  const g: RGB = [cloud * 0.92, cloud, cloud * 1.08]
  a.top = mix3(mix3(p.top, q.top, u), g, a.grey * 0.75)
  a.low = mix3(mix3(p.low, q.low, u), g, a.grey * 0.6)
}
/** 14:20 */
export const clockText = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 6) * 10).padStart(2, '0')}`
