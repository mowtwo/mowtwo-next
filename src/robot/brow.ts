/** The robot's forehead, in page pixels: where it is, how big, and what just happened there. */
export type Brow = { kind: 'over' | 'knock' | 'glint'; x: number; y: number; r: number; px: number; py: number; n: number }
/** this many knocks open the secret base */
export const KNOCKS = 3
export const tellBrow = (detail: Brow) => window.dispatchEvent(new CustomEvent('m2:brow', { detail }))
