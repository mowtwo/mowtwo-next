import type { L } from '../../i18n/types'

/** What a key sounds like: the click of the jacket, if it has one; the bottom; and the way back up. */
export type Switch = { id: string; name: L; note: L; color: string; click: number; bump: number; body: number; edge: number; loud: number; ring: number; up: number; /** no contacts at all: a magnet, and you say how far down counts */ magnet?: true }
const l = (zh: string, en: string): L => ({ zh, en })
export const SWITCHES: Switch[] = [
  { id: 'brown', name: l('茶轴', 'Brown'), note: l('有一点段落，谁都能接受', 'A small bump. Nobody minds'), color: '#c08a5a', click: 0, bump: 0.35, body: 172, edge: 1700, loud: 0.62, ring: 0.045, up: 0.4 },
  { id: 'blue', name: l('青轴', 'Blue'), note: l('咔嗒咔嗒，室友已经起来了', 'Click, clack. The room-mates are up'), color: '#4ac0e8', click: 1, bump: 0.3, body: 205, edge: 2800, loud: 0.8, ring: 0.04, up: 0.75 },
  { id: 'red', name: l('红轴', 'Red'), note: l('直上直下，一滑到底', 'Straight down, no arguments'), color: '#ff5a5a', click: 0, bump: 0, body: 150, edge: 1250, loud: 0.55, ring: 0.05, up: 0.35 },
  { id: 'black', name: l('黑轴', 'Black'), note: l('很沉，打完一局胳膊粗一圈', 'Heavy. Counts as exercise'), color: '#8a90a8', click: 0, bump: 0, body: 112, edge: 900, loud: 0.78, ring: 0.075, up: 0.42 },
  { id: 'silver', name: l('银轴', 'Silver'), note: l('短、快、误触也快', 'Short and quick, mistakes included'), color: '#dfe6f4', click: 0, bump: 0, body: 235, edge: 2300, loud: 0.55, ring: 0.03, up: 0.45 },
  { id: 'hush', name: l('静音轴', 'Silent'), note: l('凌晨三点专用', 'For three in the morning'), color: '#ff9ac8', click: 0, bump: 0, body: 96, edge: 380, loud: 0.26, ring: 0.05, up: 0.08 },
  { id: 'magnet', name: l('磁轴', 'Magnetic'), note: l('没有触点，触发键程自己调', 'No contacts. You choose how far down counts'), color: '#a58aff', click: 0, bump: 0, body: 300, edge: 3300, loud: 0.68, ring: 0.06, up: 0.22, magnet: true },
]
/** millimetres down before it counts, out of 3.4 */
export const TRAVEL = [0.1, 0.8, 2]
export const DEEP = 3.4
const KEY = 'm2.base.switch'
export const readSwitch = (): [number, number] => { try { const [a, b] = JSON.parse(localStorage.getItem(KEY) ?? '[0,0]') as [number, number]; return [SWITCHES[a] ? a : 0, TRAVEL[b] ? b : 0] } catch { return [0, 0] } }
export const saveSwitch = (v: [number, number]) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* private window */ } }
