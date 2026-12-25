import { lazy, type ComponentType, type ReactNode } from 'react'
import type { L } from '../i18n/types'
import { NEW_YEAR } from '../zodiac/years'
import type { Show } from './EggPlayer'

export type PlayerProps = { onLeave: () => void; onGone: () => void }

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

function egg(def: Omit<Egg, 'preload' | 'Player'>, load: () => Promise<{ default: Show }>): Egg {
  let ready: Promise<{ default: ComponentType<PlayerProps> }> | undefined
  const get = () =>
    (ready ??= Promise.all([import('./EggPlayer'), load()]).then(
      ([{ default: EggPlayer }, { default: show }]) => ({ default: (p: PlayerProps) => <EggPlayer show={show} {...p} /> }),
      async () => ({ default: (await import('./SkipEgg')).default }), // couldn't load: step aside
    ))
  return { ...def, preload: () => void get(), Player: lazy(get) }
}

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
