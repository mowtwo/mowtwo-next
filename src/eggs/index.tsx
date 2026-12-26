import { lazy, type ComponentType, type ReactNode } from 'react'
import type { L } from '../i18n/types'
import { NEW_YEAR } from '../zodiac/years'
import type { Show } from './EggPlayer'

export type PlayerProps = { /** `ended`: it played to the last second, nobody closed it */ onLeave: (ended?: boolean) => void; onGone: () => void }

/** [first day, last day], both included, optionally shifted by so many days */
type Days = [string, string, number?, number?][]

/** One festival egg. Only the icon, name and dates are in the main bundle; the rest loads when it is opened. */
export type Egg = { id: string; name: L; icon: ReactNode; preload: () => void; Player: ComponentType<PlayerProps>; days: Days }

/** visitor's own time zone; `2027-1-3` → that day at 00:00 */
const day = (s: string, plus = 0) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d + plus).getTime()
}
const inDays = (days: Egg['days'], now = Date.now()) => days.some(([a, b, from = 0, to = 0]) => now >= day(a, from) && now < day(b, to + 1))

/** on right now, or the first day it is on again; null once the dates run out */
export function nextOf(e: Egg, now = Date.now()): { on: boolean; at: number | null } {
  if (inDays(e.days, now)) return { on: true, at: now }
  const ahead = e.days.map(([a, , from = 0]) => day(a, from)).filter((t) => t > now)
  return { on: false, at: ahead.length ? Math.min(...ahead) : null }
}

function egg(def: Omit<Egg, 'preload' | 'Player'>, load: () => Promise<{ default: Show }>): Egg {
  let ready: Promise<{ default: ComponentType<PlayerProps> }> | undefined
  const get = () =>
    (ready ??= Promise.all([import('./EggPlayer'), load()]).then(
      ([{ default: EggPlayer }, { default: show }]) => ({ default: (p: PlayerProps) => <EggPlayer show={show} {...p} /> }),
      async () => ({ default: (await import('./SkipEgg')).default }), // couldn't load: step aside
    ))
  return { ...def, preload: () => void get(), Player: lazy(get) }
}

/** same dates every year */
const yearly = (from: string, to = from): Days => [2027, 2028, 2029, 2030, 2031].map((y) => [`${y}-${from}`, `${y + (Number(to.split('-')[0]) < Number(from.split('-')[0]) ? 1 : 0)}-${to}`])
/** around a lunar festival, whose date moves (Beijing time) */
const around = (days: string[], before: number, after: number): Days => days.map((d) => [d, d, -before, after])
/** the 15th of the fifth lunar month (checked with two calendars); add more before 2039 */
const LUNAR_BIRTHDAY = ['2027-6-19', '2028-6-7', '2029-6-26', '2030-6-15', '2031-7-4', '2032-6-22', '2033-6-11', '2034-6-30', '2035-6-20', '2036-6-9', '2037-6-28', '2038-6-17']
/** 9 June. Every 19 years (2036, 2055 …) both are the same day, which gets an egg of its own */
const SOLAR_BIRTHDAY = LUNAR_BIRTHDAY.map((d) => `${d.split('-')[0]}-6-9`)
const on = (days: string[]): Days => days.map((d) => [d, d])
const icon = (body: ReactNode) => (
  <svg viewBox="0 0 30 30" aria-hidden>
    {body}
  </svg>
)

export const EGGS: Egg[] = [
  egg(
    {
      id: 'spring',
      name: { en: 'Lunar New Year', zh: '春节彩蛋' },
      days: NEW_YEAR.map((d) => [d, d, -7, 12]), // a week before (小年) to the 13th day
      icon: (
        <svg viewBox="0 0 30 30" aria-hidden>
          <defs>
            <radialGradient id="egg-lantern" cx="0.5" cy="0.5" r="0.6">
              <stop offset="0" stopColor="#ffb45a" />
              <stop offset="0.45" stopColor="#ef3a24" />
              <stop offset="1" stopColor="#8d0f14" />
            </radialGradient>
          </defs>
          <path d="M15 0v4M15 23v7" stroke="#f0b44c" strokeWidth="1.4" />
          <ellipse cx="15" cy="13.5" rx="11" ry="8.6" fill="url(#egg-lantern)" />
          <path d="M15 5v17M10.2 5.8q-4.4 7.7 0 15.4M19.8 5.8q4.4 7.7 0 15.4" fill="none" stroke="#ffd58a" strokeWidth="0.8" opacity="0.6" />
          <path d="M10.5 4h9v2h-9zM10.5 21h9v2h-9z" fill="#f0b44c" />
        </svg>
      ),
    },
    () => import('../spring'),
  ),
  egg(
    {
      id: 'xmas',
      name: { en: 'Christmas', zh: '圣诞彩蛋' },
      days: [
        ['2026-12-20', '2027-1-3'],
        ['2027-12-24', '2028-1-3'],
      ],
      icon: (
        <svg viewBox="0 0 30 30" aria-hidden>
          <defs>
            <radialGradient id="egg-bauble" cx="0.36" cy="0.32" r="0.75">
              <stop offset="0" stopColor="#ffb3a6" />
              <stop offset="0.35" stopColor="#e2382f" />
              <stop offset="1" stopColor="#6d0d12" />
            </radialGradient>
          </defs>
          <path d="M15 0v5" stroke="#d9b45f" />
          <rect x="12.4" y="4.6" width="5.2" height="3.6" rx="1" fill="#d9b45f" />
          <circle cx="15" cy="18" r="10" fill="url(#egg-bauble)" />
          <path d="M5.4 16.4q4.8 3 9.6 0t9.6 0" fill="none" stroke="#ffe2a8" strokeWidth="1.3" opacity="0.85" />
        </svg>
      ),
    },
    () => import('../xmas'),
  ),
  egg(
    { id: 'valentine', name: { en: "Valentine's Day", zh: '情人节彩蛋' }, days: yearly('2-13', '2-15'), icon: icon(<><path d="M15 25.5C-3 14 7 3 15 10.5 23 3 33 14 15 25.5Z" fill="#ff5a8c" /><path d="M8.5 11.5q1-2.5 3.5-2.5" fill="none" stroke="#ffd0de" strokeWidth="1.6" strokeLinecap="round" /></>) },
    () => import('../festivals/valentine'),
  ),
  egg(
    { id: 'lantern', name: { en: 'Lantern Festival', zh: '元宵彩蛋' }, days: NEW_YEAR.map((d) => [d, d, 13, 15]), icon: icon(<><circle cx="10.5" cy="12" r="5" fill="#fffaf0" /><circle cx="19.5" cy="12" r="5" fill="#fff3df" /><circle cx="15" cy="9.5" r="5" fill="#ffffff" /><path d="M3 14h24q-1 11-9 11h-6q-8 0-9-11Z" fill="#d8322c" /><path d="M6 17.5h18" stroke="#ffd58a" strokeWidth="1.2" /></>) },
    () => import('../festivals/lantern'),
  ),
  egg(
    { id: 'dragonboat', name: { en: 'Dragon Boat Festival', zh: '端午彩蛋' }, days: around(['2027-6-9', '2028-5-28', '2029-6-16', '2030-6-5', '2031-6-24'], 1, 1), icon: icon(<><path d="M15 4 27 24q-12 5-24 0Z" fill="#4f8f3f" /><path d="M15 4 11 25.7M15 4l5 21.4" stroke="#2f6a2a" strokeWidth="1.2" /><path d="M6.5 18.5q8.5 4 17 0M15 4q1-3 4-2" fill="none" stroke="#f6e3b0" strokeWidth="1.6" strokeLinecap="round" /></>) },
    () => import('../festivals/dragonboat'),
  ),
  egg(
    { id: 'qixi', name: { en: 'Qixi', zh: '七夕彩蛋' }, days: around(['2027-8-8', '2028-8-26', '2029-8-16', '2030-8-5', '2031-8-24'], 1, 1), icon: icon(<><path d="M3 23Q15 3 27 23" fill="none" stroke="#a9b8ff" strokeWidth="2" strokeDasharray="0.1 3.6" strokeLinecap="round" /><path d="M7 9l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1ZM22 4l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3Z" fill="#fff2b8" /></>) },
    () => import('../festivals/qixi'),
  ),
  egg(
    { id: 'midautumn', name: { en: 'Mid-Autumn', zh: '中秋彩蛋' }, days: around(['2027-9-15', '2028-10-3', '2029-9-22', '2030-9-12', '2031-10-1'], 2, 2), icon: icon(<><circle cx="15" cy="15" r="11.5" fill="#ffe9b0" /><circle cx="11" cy="11" r="2.6" fill="#e9c987" /><circle cx="19" cy="17.5" r="3.4" fill="#e9c987" /><circle cx="12" cy="20" r="1.7" fill="#e9c987" /></>) },
    () => import('../festivals/midautumn'),
  ),
  egg(
    { id: 'fools', name: { en: 'April Fools', zh: '愚人节彩蛋' }, days: yearly('4-1'), icon: icon(<><circle cx="15" cy="15" r="11.5" fill="#ffd23d" /><path d="M9 18.5q6-6 12 0" fill="none" stroke="#5a3a00" strokeWidth="1.8" strokeLinecap="round" transform="rotate(180 15 17)" /><circle cx="11" cy="11.5" r="1.6" fill="#5a3a00" /><path d="m17.5 10 3 3m0-3-3 3" stroke="#5a3a00" strokeWidth="1.6" strokeLinecap="round" /></>) },
    () => import('../festivals/fools'),
  ),
  egg(
    { id: 'birthday', name: { en: "M2's birthday", zh: '生日彩蛋' }, days: on(SOLAR_BIRTHDAY.filter((d) => !LUNAR_BIRTHDAY.includes(d))), icon: icon(<><circle cx="15" cy="15" r="7" fill="#ffc93c" /><path d="M15 1.8v3.4M15 24.8v3.4M1.8 15h3.4M24.8 15h3.4M5.7 5.7 8 8M22 22l2.3 2.3M24.3 5.7 22 8M8 22l-2.3 2.3" stroke="#ff9a2e" strokeWidth="2" strokeLinecap="round" /><path d="M12.5 11.8q2.5 1.4 5 0M12.5 18.2q2.5-1.4 5 0M13.7 12.4v5.2M16.3 12.4v5.2" fill="none" stroke="#7a4300" strokeWidth="1.2" strokeLinecap="round" /></>) },
    () => import('../festivals/birthday').then((m) => ({ default: m.solar })),
  ),
  egg(
    { id: 'birthday-lunar', name: { en: "M2's lunar birthday", zh: '农历生日彩蛋' }, days: on(LUNAR_BIRTHDAY.filter((d) => !SOLAR_BIRTHDAY.includes(d))), icon: icon(<><circle cx="15" cy="15" r="11.5" fill="#5a49c8" /><path d="M20.5 18.5A7.5 7.5 0 1 1 13 7.3a6 6 0 0 0 7.5 11.2Z" fill="#e6ebfa" /><path d="m21 7 .8 1.9 1.9.8-1.9.8L21 12.4l-.8-1.9-1.9-.8 1.9-.8Z" fill="#ffe49a" /></>) },
    () => import('../festivals/birthday').then((m) => ({ default: m.lunar })),
  ),
  egg(
    { id: 'birthday-both', name: { en: "M2's two birthdays in one", zh: '双生日彩蛋（公历农历同一天）' }, days: on(LUNAR_BIRTHDAY.filter((d) => SOLAR_BIRTHDAY.includes(d))), icon: icon(<><path d="M15 3.5a11.5 11.5 0 0 0 0 23Z" fill="#ffc93c" /><path d="M15 3.5a11.5 11.5 0 0 1 0 23Z" fill="#5a49c8" /><path d="M9.5 9.5q5.5 3 11 0M9.5 20.5q5.5-3 11 0M12.5 10.8v8.4M17.5 10.8v8.4" fill="none" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" /></>) },
    () => import('../festivals/birthday').then((m) => ({ default: m.both })),
  ),
  egg(
    { id: 'national', name: { en: 'National Day', zh: '国庆彩蛋' }, days: yearly('10-1', '10-7'), icon: icon(<><path d="M6 3v25" stroke="#dfe4ea" strokeWidth="1.8" strokeLinecap="round" /><path d="M7 4.5h20v13.3H7Z" fill="#ee1c25" /><path d="m11 6.2.75 2.2h2.3l-1.85 1.4.7 2.2-1.9-1.35-1.9 1.35.7-2.2-1.85-1.4h2.3Z" fill="#ffff00" /><circle cx="15.3" cy="6.3" r=".8" fill="#ffff00" /><circle cx="17" cy="8" r=".8" fill="#ffff00" /><circle cx="17" cy="10.2" r=".8" fill="#ffff00" /><circle cx="15.3" cy="11.9" r=".8" fill="#ffff00" /></>) },
    () => import('../festivals/national'),
  ),
  egg(
    { id: 'coder', name: { en: "Programmers' Day", zh: '1024 彩蛋' }, days: yearly('10-24'), icon: icon(<><rect x="3" y="3" width="24" height="24" rx="5" fill="#14a578" /><path d="m11 10-5 5 5 5M19 10l5 5-5 5M16.5 8.5l-3 13" fill="none" stroke="#e2fff2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>) },
    () => import('../festivals/coder'),
  ),
  egg(
    { id: 'halloween', name: { en: 'Halloween', zh: '万圣节彩蛋' }, days: yearly('10-25', '11-1'), icon: icon(<><ellipse cx="15" cy="17" rx="12" ry="9.5" fill="#f0852a" /><ellipse cx="15" cy="17" rx="5.5" ry="9.5" fill="none" stroke="#b9560f" strokeWidth="1" /><path d="M15 8q0-4 3-5" fill="none" stroke="#5f8a34" strokeWidth="2.2" strokeLinecap="round" /><path d="m7.5 13 4.5 2.6-4 .4ZM22.5 13 18 15.6l4 .4ZM8 19l3 1.2 2-1.2 2 1.4 2-1.4 2 1.2 3-1.2q-7 7-14 0Z" fill="#2a1206" /></>) },
    () => import('../festivals/halloween'),
  ),
  egg(
    { id: 'solstice', name: { en: 'Winter Solstice', zh: '冬至彩蛋' }, days: yearly('12-21', '12-23'), icon: icon(<><ellipse cx="15" cy="20" rx="12.5" ry="6" fill="#b98c48" /><ellipse cx="15" cy="18.5" rx="11" ry="4.6" fill="#dfb870" /><circle cx="10" cy="15.5" r="4" fill="#fffaf0" /><circle cx="20" cy="15.5" r="4" fill="#e2ad60" /><circle cx="15" cy="11.5" r="4" fill="#fff4e0" /></>) },
    () => import('../festivals/solstice'),
  ),
  egg(
    { id: 'newyear', name: { en: 'New Year', zh: '元旦彩蛋' }, days: yearly('12-31', '1-2'), icon: icon(<><path d="M5 19a10 10 0 0 1 20 0Z" fill="#ff9a4a" /><path d="M15 5V1.5M6.5 9 4 6.5M23.5 9 26 6.5M2 19h26M6 23h18M10.5 27h9" stroke="#ffc48a" strokeWidth="1.7" strokeLinecap="round" /></>) },
    () => import('../festivals/newyear'),
  ),
]

export const currentEggs = () => EGGS.filter((e) => inDays(e.days))

const SEEN = 'm2.xmas-2026'

/**
 * What plays by itself once loading ends. `?egg=<id>` always does, in any season (for previews).
 * Otherwise only Christmas 2026, on a first visit; every later egg waits to be clicked.
 */
export function openingEgg(): Egg | null {
  const q = new URLSearchParams(window.location.search)
  const asked = q.get('egg') ?? (q.has('xmas') ? 'xmas' : null)
  if (asked) return EGGS.find((e) => e.id === asked) ?? null
  if (Date.now() >= day('2027-1-4')) return null
  try {
    if (localStorage.getItem(SEEN) !== null) return null
  } catch {
    return null // can't remember that it played, so never auto-play
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : EGGS.find((e) => e.id === 'xmas')!
}
export function rememberSeen() {
  try {
    localStorage.setItem(SEEN, 'seen')
  } catch {
    /* ignore */
  }
}
