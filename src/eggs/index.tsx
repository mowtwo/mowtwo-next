import type { ReactNode } from 'react'
import type { L } from '../i18n/types'
import { inSeason } from '../xmas/season'

/** One festival egg. Only the icon and name are in the main bundle; the scene loads when it is opened. */
export type Egg = { id: string; name: L; active: () => boolean; icon: ReactNode }

export const EGGS: Egg[] = [
  {
    id: 'xmas',
    name: { en: 'Christmas', zh: '圣诞彩蛋' },
    active: inSeason,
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
]

export const currentEgg = () => EGGS.find((e) => e.active())
