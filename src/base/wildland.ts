import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'
import type { AreaId, AreaRules, Block, Spot } from './game.ts'
import { FIRST, FIRST_LV, RIVALS } from './meet.ts'
import { type LineId, LINES } from './mon.ts'

/**
 * North of partner land, over a bridge: five stretches of wild country round a hole in the sky, and
 * a summit at the far end. Older partners live further round. Pure numbers; Wildland.tsx draws it.
 */
export type RegionId = 'grass' | 'sea' | 'stone' | 'snow' | 'night' | 'top'
export type Region = { id: RegionId; name: L; x: number; z: number; r: number; lv: [number, number]; note: L }
export const REGIONS: Region[] = [
  { id: 'grass', name: l('青草坡', 'Green slope'), x: 0, z: -27.5, r: 12, lv: [3, 9], note: l('适合刚出门的人。草里全是动静', 'For whoever has just left home. Everything rustles') },
  { id: 'sea', name: l('泡泡湾', 'Bubble bay'), x: 19, z: -34.5, r: 10.5, lv: [10, 17], note: l('水系最多，带土系或雷系来', 'Mostly water. Bring earth or thunder') },
  { id: 'stone', name: l('齿轮矿山', 'Cog quarry'), x: -19, z: -34.5, r: 10.5, lv: [17, 25], note: l('金、土、火都在这儿打铁', 'Metal, earth and fire, all hammering') },
  { id: 'snow', name: l('霜雪原', 'Frost field'), x: -14, z: -53, r: 10.5, lv: [26, 35], note: l('多穿点。火系在这里最吃香', 'Wrap up. Fire is popular here') },
  { id: 'night', name: l('长夜林', 'Longnight wood'), x: 14, z: -53, r: 10.5, lv: [27, 36], note: l('永远是凌晨三点。带光来', 'Always three in the morning. Bring light') },
  { id: 'top', name: l('天顶', 'The summit'), x: 0, z: -63, r: 8.4, lv: [40, 50], note: l('有人在这儿坐了很久', 'Somebody has been sitting here for a long time') },
]
export const HOME_R = 11.7
export const SPAN = { x: 0, z: -13.6, w: 2.6, d: 6 }
export const onLand = (x: number, z: number, pad: number) => Math.hypot(x, z) < HOME_R - pad || (Math.abs(x) < SPAN.w / 2 - pad * 0.6 && Math.abs(z - SPAN.z) < SPAN.d / 2) || REGIONS.some((g) => Math.hypot(x - g.x, z - g.z) < g.r - pad)
export const regionAt = (x: number, z: number): Region | null => REGIONS.filter((g) => Math.hypot(x - g.x, z - g.z) < g.r).sort((a, b) => Math.hypot(x - a.x, z - a.z) / a.r - Math.hypot(x - b.x, z - b.z) / b.r)[0] ?? null

export type WildOne = { id: string; line: LineId; lv: number; x: number; z: number; /** it simply comes along if you have nobody */ first?: true }
const at = (r: RegionId, list: [LineId, number, number, number][]): WildOne[] => { const g = REGIONS.find((q) => q.id === r)!; return list.map(([line, lv, x, z]) => ({ id: `w-${r}-${line}`, line, lv, x: g.x + x, z: g.z + z })) }
export const WILDS: Partial<Record<AreaId, WildOne[]>> = {
  isle: FIRST.map((line, i) => ({ id: `w-${line}`, line, lv: FIRST_LV, x: [2.4, 3.8, 5.2][i], z: [5.9, 5.6, 5.9][i], first: true as const })),
  planet: [{ id: 'w-cog', line: 'cog', lv: 12, x: 3.4, z: 9.8 }, { id: 'w-cell', line: 'cell', lv: 14, x: -8.2, z: -6 }],
  pets: [
    ...at('grass', [['deer', 4, -5.5, 4.5], ['mantis', 6, 6, 3.8], ['beetle', 5, -7.6, -1.5], ['falcon', 7, 7.8, -2.6], ['wolf', 8, 2.4, -7], ['bear', 9, -3.4, -6.6]]),
    ...at('sea', [['tide', 11, 4.5, 4], ['sub', 13, 6.6, -2], ['penguin', 15, 1.2, -5.8], ['falcon', 16, -4.4, 4.8], ['cell', 14, -3.6, -4.2]]),
    ...at('stone', [['cog', 18, -4.2, 4.6], ['golem', 20, -6.8, -1.4], ['tiger', 22, 3.4, 5.2], ['ember', 23, -1.8, -5.8], ['bear', 24, 4.6, -3.4]]),
    ...at('snow', [['penguin', 27, -5.4, 3.6], ['snow', 32, -6.4, -2.8], ['wolf', 29, 2, 5], ['holy', 34, 0.6, -6.2], ['phoenix', 33, 4.8, -0.6]]),
    ...at('night', [['bat', 28, 5.4, 3.6], ['spider', 30, 6.4, -2.8], ['glow', 29, -2, 5], ['golem', 32, -0.6, -6.2], ['mantis', 35, -4.8, -0.6]]),
    ...at('top', [['holy', 45, -5, -2.4], ['snow', 45, 5, -2.4]]),
  ],
}
/** the other people out here, and where they are standing */
export const TRAINERS: { id: string; x: number; z: number; yaw: number }[] = [
  { id: 'net', x: 3.2, z: -21.2, yaw: 0 }, { id: 'diver', x: 22.6, z: -27.8, yaw: -0.4 }, { id: 'smith', x: -24.8, z: -29.2, yaw: 0.7 }, { id: 'frost', x: -12.4, z: -45.8, yaw: 0.4 }, { id: 'night', x: 19.6, z: -46.4, yaw: -0.4 }, { id: 'champ', x: 0, z: -68.2, yaw: 0 },
]
/** a board where each stretch begins */
const SIGNS: { r: RegionId; x: number; z: number }[] = [{ r: 'grass', x: 1.9, z: -17.6 }, { r: 'sea', x: 12.2, z: -29.4 }, { r: 'stone', x: -12.2, z: -29.4 }, { r: 'snow', x: -18.6, z: -45.4 }, { r: 'night', x: 13.4, z: -45 }, { r: 'top', x: 4.2, z: -57.4 }]
export const BOARDS = SIGNS

const rnd = (i: number) => { const v = Math.sin(i * 91.3 + 17.7) * 24634.63; return v - Math.floor(v) }
const seg = (x: number, z: number, a: { x: number; z: number }, b: { x: number; z: number }) => { const [dx, dz] = [b.x - a.x, b.z - a.z]; const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a.x - dx * k, z - a.z - dz * k) }
const of = (id: RegionId) => REGIONS.find((g) => g.id === id)!
/** the ways through, kept clear */
export const WAYS: [{ x: number; z: number }, { x: number; z: number }][] = [[{ x: 0, z: -10 }, of('grass')], [of('grass'), of('sea')], [of('grass'), of('stone')], [of('sea'), of('night')], [of('stone'), of('snow')], [of('snow'), of('top')], [of('night'), of('top')], [of('top'), { x: 0, z: -68 }]]
export type Thing = { region: RegionId; x: number; z: number; /** how much ground it takes, and how big it is drawn */ r: number; s: number; i: number }
export const THINGS: Thing[] = REGIONS.flatMap((g, n) => {
  const out: Thing[] = []
  for (let i = 0; i < 260 && out.length < (g.id === 'top' ? 9 : 30); i++) {
    const k = n * 1000 + i
    const [a, d] = [rnd(k) * Math.PI * 2, Math.sqrt(rnd(k + 0.5)) * (g.r - 0.7)]
    const [x, z, s] = [g.x + Math.cos(a) * d, g.z + Math.sin(a) * d, 0.7 + rnd(k + 0.25) * 0.6]
    const r = 0.42 * s
    if (WAYS.some(([p, q]) => seg(x, z, p, q) < 1.7 + r) || out.some((o) => Math.hypot(o.x - x, o.z - z) < 1.75)) continue
    if ([...WILDS.pets!, ...TRAINERS, ...SIGNS].some((w) => Math.hypot(w.x - x, w.z - z) < 1.75 + r)) continue
    if (regionAt(x, z)?.id !== g.id) continue
    out.push({ region: g.id, x, z, r, s, i })
  }
  return out
})
/** a beacon in the middle of each stretch, where the ways meet and nothing grows */
export const BEACON_R = 0.62
export const WILD_BLOCKS: Block[] = [...REGIONS.map((g) => ({ x: g.x, z: g.z, r: BEACON_R })), ...THINGS.map((t) => ({ x: t.x, z: t.z, r: t.r })), ...TRAINERS.map((t) => ({ x: t.x, z: t.z, r: 0.36 })), ...SIGNS.map((s) => ({ x: s.x, z: s.z, r: 0.16 }))]
export const WILD_SPOTS: Spot[] = [
  ...TRAINERS.map((t): Spot => ({ id: t.id, x: t.x + Math.sin(t.yaw) * 1.1, z: t.z + Math.cos(t.yaw) * 1.1, r: 0.6, h: 2, name: l(`对战：${RIVALS[t.id].name.zh}`, `Battle: ${RIVALS[t.id].name.en}`), act: { rival: t.id }, at: { x: t.x, z: t.z, w: 0.5, d: 0.5, h: 1.6 } })),
  ...SIGNS.map((s): Spot => { const g = of(s.r); return { id: `sign-${s.r}`, x: s.x, z: s.z + 0.75, r: 0.45, h: 1.5, quiet: true, name: l(`路牌：${g.name.zh}`, `Sign: ${g.name.en}`), act: { say: [l(`${g.name.zh}，伙伴大约 ${g.lv[0]}–${g.lv[1]} 级。${g.note.zh}。`, `${g.name.en}: partners of about level ${g.lv[0]} to ${g.lv[1]}. ${g.note.en}.`)] }, at: { x: s.x, z: s.z, w: 0.6, d: 0.2, h: 1.1 } } }),
]
/** everybody who lives outdoors can be walked up to */
export function withWilds(areas: Record<AreaId, AreaRules>) {
  for (const [id, list] of Object.entries(WILDS) as [AreaId, WildOne[]][])
    for (const w of list) areas[id].spots.push({ id: w.id, x: w.x, z: w.z, r: 0.8, h: 1.3, name: l(`野生的${LINES[w.line].names[w.lv >= 40 ? 2 : w.lv >= 20 ? 1 : 0].zh}（约 ${w.lv} 级）`, `A wild ${LINES[w.line].names[w.lv >= 40 ? 2 : w.lv >= 20 ? 1 : 0].en} (about level ${w.lv})`), act: { wild: w.line, lv: w.lv, ...(w.first && { first: true as const }) } })
  return areas
}
/** how long one stays away after you have met */
export const AWAY = 150
