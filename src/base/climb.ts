import type { L } from '../i18n/types.ts'

/** The 256 steps, all of them, on foot. There is no lift. */
export const [HIGH, RUN, FIRST] = [11, 19, -7.2]
/** seconds, if nobody is in a hurry; and what tapping does about it */
export const LONG = { up: 11, down: 7.5 }
export const HURRY = 3
export type Climb = { way: 'up' | 'down'; t: number; quick: number; held?: boolean }
const FLAT = 1.5
const WHOLE = FLAT * 2 + RUN
/** fresh at the bottom, not so fresh at the top */
const along = (c: Climb) => {
  const u = Math.min(1, Math.max(0, c.t / LONG[c.way]))
  return c.way === 'up' ? u + Math.sin(u * Math.PI) * 0.085 : 1 - u
}
/** which step you are on */
export const stepOf = (c: Climb) => Math.round(Math.min(1, Math.max(0, (along(c) * WHOLE - FLAT) / RUN)) * 256)
export function whereOn(c: Climb) {
  const d = along(c) * WHOLE
  const v = Math.min(1, Math.max(0, (d - FLAT) / RUN))
  const w = Math.min(1, Math.max(0, c.t / LONG[c.way]))
  return { x: 0, y: v * HIGH, z: FIRST + FLAT - d, yaw: c.way === 'up' ? Math.PI : 0, pace: c.t <= 0 || w >= 1 ? 0 : (c.way === 'up' ? 1.25 - w * 0.5 : 1.2) * (c.quick > 1 ? 1.7 : 1) }
}
/** once round you on the way: the backs of your heels, the road getting smaller, and the gate */
export function eyeOn(c: Climb): { look: [number, number, number]; eye: [number, number, number]; fov: number; quick: boolean; you: boolean } {
  const { x, y, z } = whereOn(c)
  const u = Math.min(1, Math.max(0, c.t / LONG[c.way]))
  const e = Math.min(1, Math.max(0, (u - 0.12) / 0.74))
  const a = c.way === 'up' ? e * e * (3 - 2 * e) * Math.PI * 2 : Math.PI * (1 - e * e * (3 - 2 * e) * 0.72)
  // never wider than the steps: there are trees on both sides
  const [ex, ez] = [Math.sin(a) * 2.9 + 0.5, Math.cos(a) * 5]
  return { look: [x, y + 1.05, z - Math.cos(a) * 1.1], eye: [x + ex, Math.max(y + 1.6 - Math.cos(a) * 0.5, y + 1.2 - ez * (HIGH / RUN) + 1.1), z + ez], fov: 58, quick: true, you: true }
}
const l = (zh: string, en: string): L => ({ zh, en })
export const SAID: Record<Climb['way'], [number, L][]> = {
  up: [[1, l('256 级台阶，出发。（点一下能爬快点）', '256 steps. Off we go. (Tap to go faster)')], [64, l('第 64 级：就这？', 'Step 64: is that all?')], [128, l('第 128 级：谁把学校建在山上的', 'Step 128: whose idea was it to put a school up here')], [200, l('第 200 级：腿已经不是自己的了', 'Step 200: these are no longer my legs')], [256, l('第 256 级：到了……上课铃也响了', 'Step 256: made it. So did the bell')]],
  down: [[250, l('下山容易，想到还要爬回来就不容易', 'Down is easy. It is knowing you will be back')], [90, l('闻到锅边糊的味道了', 'You can smell breakfast from here')]],
}
