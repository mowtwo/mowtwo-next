import type { FormId } from './game.ts'

/** The phone folds down into a watch that does one thing. The mark on it is ours: an M with its corners cut. */
export const MARK: [number, number][] = [[-1, -0.82], [-1, 0.6], [-0.78, 0.82], [-0.6, 0.82], [0, 0.22], [0.6, 0.82], [0.78, 0.82], [1, 0.6], [1, -0.82], [0.64, -0.82], [0.64, 0.24], [0, -0.4], [-0.64, 0.24], [-0.64, -0.82]]
export const CYAN: [number, number, number] = [0.55, 2.1, 2.6]
const KEY = 'm2.base.wrist'
export const worn = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
export const wear = (on: boolean) => { try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* private window */ } }
/** heads, cut out of the face of the dial; 48 across, the middle at 0, 0 */
export const HEADS: Record<FormId, string> = {
  flame: 'M0-22C4-14 15-9 15 4A15 15 0 0 1-15 4C-15-4-9-7-8-14C-4-12-3-9-2-6C1-10 1-16 0-22ZM-9 4L-2 8L-3 11L-10 8ZM9 4L2 8L3 11L10 8Z',
  light: 'M-15-21L-6-11H6L15-21L17 0L8 12L3 20H-3L-8 12L-17 0ZM-11-2L-3 3L-4 6L-11 3ZM11-2L3 3L4 6L11 3Z',
  beetle: 'M-2-11L-12-23L-9-24L0-14L9-24L12-23L2-11C10-11 15-4 15 4C15 12 8 20 0 20C-8 20-15 12-15 4C-15-4-10-11-2-11ZM-3-4C-9-7-13-1-11 6C-8 10-3 6-3-4ZM3-4C9-7 13-1 11 6C8 10 3 6 3-4Z',
  giant: 'M-3-24H3L4-14C12-11 14-3 13 5C12 14 6 21 0 21C-6 21-12 14-13 5C-14-3-12-11-4-14ZM-11-3C-9-7-4-4-3 3C-7 5-11 2-11-3ZM11-3C9-7 4-4 3 3C7 5 11 2 11-3ZM-4 12H4V14H-4Z',
  sun: 'M0-24L5-16L13-19L13-10L22-8L16 0L22 8L13 10L13 19L5 16L0 24L-5 16L-13 19L-13 10L-22 8L-16 0L-22-8L-13-10L-13-19L-5-16ZM-10-4L-2 1V5L-10 3ZM10-4L2 1V5L10 3Z',
  horn: 'M-6-10L-19-22L-14-4C-16 8-9 20 0 20C9 20 16 8 14-4L19-22L6-10ZM-11 0L-3 4V9L-11 6ZM11 0L3 4V9L11 6Z',
  gold: 'M-4-10L-20-6L-14-13L-22-18L-9-18L-6-25L1-19L9-25L9-17L22-17L14-11L20-3L12-3C12 10 7 20 0 20C-7 20-12 10-12-2L-9-8ZM-9 2L-2 4V7L-9 6ZM9 2L2 4V7L9 6Z',
  armor: 'M0-24L5-12L16-15L14 2L10 18H-10L-14 2L-16-15L-5-12ZM-11-3H11L8 4L2 3V13H-2V3L-8 4Z',
  fairy: 'M0-24L4-15L13-18L11-11C16-10 24-14 23-3C22 7 17 8 20 18C12 14 13 6 13 3C11 12 7 17 0 17C-7 17-11 12-13 3C-13 6-12 14-20 18C-17 8-22 7-23-3C-24-14-16-10-11-11L-13-18L-4-15ZM-8 0A3 4 0 0 0-8 8A3 4 0 0 0-8 0ZM8 0A3 4 0 0 0 8 8A3 4 0 0 0 8 0Z',
  mask: 'M-15-19L15-19L18 0L9 21H-9L-18 0ZM-13-5L-3 0V5L-11 3ZM13-5L3 0V5L11 3ZM-7 11H7V15H-7ZM4-19H7V-9L5-7ZM10-19H13V-10L11-8Z',
  asura: 'M0-23L5-13C9-12 11-9 11-5L22-9L20 9L11 13L5 20H-5L-11 13L-20 9L-22-9L-11-5C-11-9-9-12-5-13ZM-8 0L-1 4V7L-8 5ZM8 0L1 4V7L8 5ZM-18 0L-13 2V5L-18 3ZM18 0L13 2V5L18 3Z',
}
