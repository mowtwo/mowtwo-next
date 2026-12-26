import type { L } from '../../i18n/types.ts'
import { across, beside, group, type Play } from './go.ts'

/**
 * What a stone has just made, called out the way a swordsman calls a stroke. The shapes are the real ones,
 * with their real names; only the second half is showing off.
 */
export type Shape = { id: string; /** the shape, and what he calls it */ name: L; call: L; /** the stones it is made of */ marks: number[]; /** a murmur, a shout, or the whole table shakes */ loud: 1 | 2 | 3 }
const S = (id: string, loud: 1 | 2 | 3, zh: string, call: string, en: string, cry: string) => ({ id, loud, name: { zh, en }, call: { zh: call, en: cry } })
const SAY = {
  snap: S('snap', 3, '倒扑', '请君入瓮', 'Snapback', 'Do come in'),
  dragon: S('dragon', 3, '屠龙', '一剑斩大龙', 'Dragon slain', 'One stroke, whole dragon'),
  flower: S('flower', 3, '中心开花', '拔花三十目', 'Ponnuki', 'Worth thirty points, they say'),
  alive: S('alive', 3, '两眼做活', '不死之身', 'Two eyes', 'Cannot be killed'),
  twin: S('twin', 3, '双打吃', '双龙出海', 'Double atari', 'Two dragons, one sea'),
  ladder: S('ladder', 3, '征子', '千里追魂', 'Ladder', 'A thousand miles, one step at a time'),
  ko: S('ko', 2, '打劫', '劫火焚天', 'Ko', 'Fire that comes back'),
  haul: S('haul', 2, '提子', '满载而归', 'Captured', 'All of them, thank you'),
  flee: S('flee', 2, '逃出', '金蝉脱壳', 'Out of it', 'The shell is all you get'),
  cut: S('cut', 2, '断', '一刀两断', 'Cut', 'Now there are two of you'),
  bamboo: S('bamboo', 2, '双', '铁索连环', 'Bamboo joint', 'Chained together'),
  tiger: S('tiger', 2, '虎口', '猛虎张口', "Tiger's mouth", 'Go on, put a hand in'),
  cap: S('cap', 2, '镇', '泰山压顶', 'Cap', 'A mountain, from above'),
  centre: S('centre', 2, '天元', '定鼎中原', 'The centre', 'All of it, from here'),
  invade: S('invade', 2, '点三三', '直捣黄龙', 'Three-three invasion', 'Straight for the corner'),
  threes: S('threes', 1, '三三', '金角在手', 'Three-three', 'The corner is mine'),
  star: S('star', 1, '星', '七星落位', 'Star point', 'A star comes down'),
  small: S('small', 1, '小目', '藏锋于角', 'Three-four', 'Blade in the corner'),
  atari: S('atari', 1, '打吃', '锁喉', 'Atari', 'By the throat'),
  took: S('took', 1, '提', '探囊取物', 'Taken', 'Out of your pocket'),
  link: S('link', 1, '接', '两军会师', 'Joined', 'The armies meet'),
  fool: S('fool', 1, '空三角', '自废武功', 'Empty triangle', 'He did that to himself'),
  hane: S('hane', 1, '扳', '小擒拿手', 'Hane', 'Round the wrist'),
  touch: S('touch', 1, '碰', '贴身短打', 'Contact', 'At arm’s length, less the arm'),
  tip: S('tip', 1, '小尖', '金鸡独立', 'Diagonal', 'On one leg'),
  hop: S('hop', 1, '一间跳', '一苇渡江', 'One-point jump', 'Across the river on a reed'),
  hop2: S('hop2', 1, '二间跳', '蜻蜓点水', 'Two-point jump', 'Hardly touching the water'),
  knight: S('knight', 1, '小飞', '燕子抄水', "Knight's move", 'A swallow, low over water'),
  eagle: S('eagle', 1, '大飞', '大鹏展翅', "Large knight's move", 'Wings, nine thousand miles of them'),
  elephant: S('elephant', 1, '象飞', '飞象过河', "Elephant's move", 'The elephant crosses after all'),
} as const
export type ShapeId = keyof typeof SAY
export const SHAPES = Object.keys(SAY) as ShapeId[]

/** `chased` is how many times running this side has put something in atari */
export function shapeOf(was: Play, now: Play, chased = 0): Shape | null {
  const at = now.past.at(-1)?.at ?? -1
  if (at < 0) return null
  const [n, b, a, s] = [now.n, now.board, was.board, was.side]
  const by = beside(n)
  const took = now.past.at(-1)!.took
  const say = (id: ShapeId, marks: number[]): Shape => ({ ...SAY[id], marks: [...new Set(marks)] })
  const [x, y] = [at % n, Math.floor(at / n)]
  const on = (i: number, j: number) => i >= 0 && j >= 0 && i < n && j < n
  const is = (i: number, j: number) => (on(i, j) ? b[j * n + i] : 9)
  const own = group(b, n, at)
  const gone = a.flatMap((c, i) => (c === -s && !b[i] ? [i] : []))

  if (took) {
    // the stone they took one move ago stood on this very point
    const before = now.seen.at(-3)?.match(/-1|0|1/g)
    if (took > 1 && was.past.at(-1)?.took === 1 && (before ? Number(before[at]) === s : false)) return say('snap', [at, ...gone])
    if (took >= 6) return say('dragon', [at, ...gone])
    if (took === 1 && own.stones.length === 1 && own.free.length === 1) return say('ko', [at, gone[0]])
    if (took === 1 && by[gone[0]].length === 4 && by[gone[0]].every((i) => b[i] === s)) return say('flower', by[gone[0]])
  }
  const eyes = (q: number[], g: number[]) => { const mine = new Set(g); return q.flatMap((c, i) => (!c && by[i].every((j) => mine.has(j)) ? [i] : [])) }
  const two = eyes(b, own.stones)
  if (two.length > 1 && by[at].every((i) => a[i] !== s || eyes(a, group(a, n, i).stones).length < 2)) return say('alive', [...own.stones])
  if (took > 1) return say('haul', [at, ...gone])

  const near: number[][] = []
  for (const i of by[at]) if (b[i] === -s && !near.some((g) => g.includes(i))) { const g = group(b, n, i); if (g.free.length === 1) near.push(g.stones) }
  if (near.length > 1) return say('twin', [at, ...near.flat()])
  if (near.length && chased >= 2 && near[0].length > 2) return say('ladder', [at, ...near[0]])

  const mine: ReturnType<typeof group>[] = []
  for (const i of by[at]) if (a[i] === s && !mine.some((g) => g.stones.includes(i))) mine.push(group(a, n, i))
  if (mine.some((g) => g.free.length === 1) && own.free.length > 2) return say('flee', own.stones)
  if (near.length) return say('atari', [at, ...near[0]])
  if (took) return say('took', [at, ...gone])

  // two of theirs that touched corners here, and mine on both sides of the join
  for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (is(x + i, y) === -s && is(x, y + j) === -s && is(x + i, y + j) === s && !group(b, n, y * n + x + i).stones.includes((y + j) * n + x)) return say('cut', [at, y * n + x + i, (y + j) * n + x, (y + j) * n + x + i])
  // two pairs side by side with a gap
  for (const [i, j] of [[1, 0], [0, 1]]) for (const d of [2, -2]) for (const e of [1, -1]) {
    const [p, q] = [[x + i * d, y + j * d], [x + i * d / 2, y + j * d / 2]]
    const c = [[x + j * e, y + i * e], [p[0] + j * e, p[1] + i * e], [q[0] + j * e, q[1] + i * e]]
    if (is(p[0], p[1]) === s && is(c[0][0], c[0][1]) === s && is(c[1][0], c[1][1]) === s && !is(q[0], q[1]) && !is(c[2][0], c[2][1])) return say('bamboo', [at, p[1] * n + p[0], c[0][1] * n + c[0][0], c[1][1] * n + c[1][0]])
  }
  for (const e of by[at]) if (!b[e] && by[e].length === 4) { const m = by[e].filter((i) => b[i] === s); if (m.length === 3 && by[e].some((i) => !b[i])) return say('tiger', m) }
  if (mine.length > 1) return say('link', own.stones)
  for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const q = [[x + i, y], [x, y + j], [x + i, y + j]]
    const v = q.map(([c, d]) => is(c, d))
    if (v.filter((c) => c === s).length === 2 && v.filter((c) => c === 0).length === 1) return say('fool', [at, ...q.filter((_, k) => v[k] === s).map(([c, d]) => d * n + c)])
  }
  for (const i of across(n)[at]) if (b[i] === s && by[at].some((k) => b[k] === -s && by[k].includes(i))) return say('hane', [at, i])

  const mid = (n - 1) / 2
  const alone = by[at].every((i) => !b[i])
  if (alone && x === mid && y === mid && now.past.length < n * 2) return say('centre', [at])
  const [cx, cy] = [Math.min(x, n - 1 - x), Math.min(y, n - 1 - y)]
  if (alone && cx < 4 && cy < 4) {
    const w = n > 9 ? 6 : 4
    const [sx, sy] = [x > mid ? -1 : 1, y > mid ? -1 : 1]
    const [ox, oy] = [x > mid ? n - 1 : 0, y > mid ? n - 1 : 0]
    let others = 0
    for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) { const c = is(ox + sx * i, oy + sy * j); if (c && !(ox + sx * i === x && oy + sy * j === y)) others++ }
    if (cx === 2 && cy === 2 && is(ox + sx * 3, oy + sy * 3) === -s) return say('invade', [at])
    if (!others) { if (cx === 2 && cy === 2) return say('threes', [at]); if (cx === 3 && cy === 3) return say('star', [at]); if (cx + cy === 5 && Math.min(cx, cy) === 2) return say('small', [at]) }
  }
  for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (alone && is(x + i * 2, y + j * 2) === -s && Math.hypot(x - mid, y - mid) + 1.5 < Math.hypot(x + i * 2 - mid, y + j * 2 - mid)) return say('cap', [at, (y + j * 2) * n + x + i * 2])
  }
  const foe = by[at].filter((i) => b[i] === -s)
  if (foe.length === 1 && !mine.length && group(b, n, foe[0]).stones.length === 1) return say('touch', [at, foe[0]])
  if (!alone) return null
  // how it stands to the nearest of its own, with nothing in between
  const steps: [ShapeId, number, number][] = [['tip', 1, 1], ['hop', 2, 0], ['knight', 2, 1], ['elephant', 2, 2], ['hop2', 3, 0], ['eagle', 3, 1]]
  for (const [id, p, q] of steps) for (const [i, j] of [[p, q], [q, p]]) for (const u of [1, -1]) for (const v of [1, -1]) {
    if (is(x + i * u, y + j * v) !== s) continue
    let clear = true
    for (let k = 0; k <= i && clear; k++) for (let m = 0; m <= j; m++) if ((k || m) && !(k === i && m === j) && is(x + k * u, y + m * v)) { clear = false; break }
    if (clear) return say(id, [at, (y + j * v) * n + x + i * u])
  }
  return null
}
