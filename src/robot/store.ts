import { useSyncExternalStore } from 'react'
import { SKIN_IDS, type SkinId } from './ids'

/**
 * Which face the robot wears. Every visit draws one at random until the visitor picks;
 * from then on it stays the one they chose. `?skin=tiger` shows a given one.
 */
const KEY = 'm2.skin'
const valid = (v: string | null): v is SkinId => SKIN_IDS.includes(v as SkinId)

function first(): SkinId {
  const asked = new URLSearchParams(window.location.search).get('skin')
  if (valid(asked)) return asked
  try {
    const kept = localStorage.getItem(KEY)
    if (valid(kept)) return kept
  } catch {
    /* private mode: just draw one */
  }
  return SKIN_IDS[Math.floor(Math.random() * SKIN_IDS.length)]
}

let current = first()
const listeners = new Set<() => void>()
export const currentSkin = () => current
export const nextSkin = (id: SkinId) => SKIN_IDS[(SKIN_IDS.indexOf(id) + 1) % SKIN_IDS.length]
export function chooseSkin(id: SkinId) {
  current = id
  try {
    localStorage.setItem(KEY, id)
  } catch {
    /* ignore */
  }
  for (const f of listeners) f()
}
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}
export const useSkin = () => useSyncExternalStore(subscribe, currentSkin)
