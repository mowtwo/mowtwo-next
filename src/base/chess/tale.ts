import type { L } from '../../i18n/types.ts'
import type { Aim, FoodId, Level, SauceId } from './emblem.ts'
import { SAUCE_IDS } from './emblem.ts'
export { type Chapter, TALE } from './story.ts'
export type { Line } from './emblem.ts'
import { dice, pick, shuffled, type Who } from './troop.ts'

/** The story, told with a straight face; and the roads through the endless pot, which are different every time. */
const l = (zh: string, en: string): L => ({ zh, en })
export const aimText = (a: Aim): L => ('rout' in a ? l('打倒所有敌人', 'Down them all') : 'boss' in a ? l('打倒头目', 'Down the boss') : 'hold' in a ? l(`守住 ${a.hold} 个回合`, `Hold out for ${a.hold} turns`) : 'find' in a ? l('找到账本', 'Find the ledger') : l('有一个人走到出口', 'Get one of you to the way out'))

/* ------------------------------------------------------------- the endless pot -- */
export type Stop = 'fight' | 'hard' | 'rest' | 'shop' | 'odd' | 'boss'
export const STOPS: Record<Stop, { name: L; does: L }> = {
  fight: { name: l('开涮', 'A fight'), does: l('打一场，三选一', 'Win, and pick one of three') }, hard: { name: l('加辣', 'Extra spicy'), does: l('更难，必得一种蘸料', 'Harder; a sauce for certain') }, rest: { name: l('中场休息', 'A break'), does: l('捞回洗碗的人，或者全队升一级', 'Fetch whoever is washing up, or a level for everybody') },
  shop: { name: l('小料台', 'The sauce counter'), does: l('用火锅币换蘸料和人手', 'Coins for sauces and hands') }, odd: { name: l('怪事', 'Something odd'), does: l('谁知道呢', 'Who can say') }, boss: { name: l('头目', 'A boss'), does: l('躲不掉的', 'No way round') },
}
export const FLOORS = 10
/** two or three ways on from here */
export function ways(seed: number, floor: number): Stop[] {
  if (floor === 4 || floor === FLOORS - 1) return ['boss']
  if (!floor) return ['fight']
  const r = dice(seed * 31 + floor * 977)
  return ['fight', ...shuffled<Stop>(floor === 3 || floor === 8 ? ['rest', 'shop'] : ['hard', 'odd', 'shop', 'rest'], r).slice(0, 2)]
}
/** a board nobody has seen before, with a way across it */
export function board(seed: number, floor: number, stop: Stop): Level {
  const r = dice(seed * 7919 + floor * 131 + 5)
  const [w, h] = [10 + Math.floor(r() * 3), 9 + Math.floor(r() * 2)]
  let rows: string[][] = []
  for (let go = 0; go < 40; go++) {
    rows = Array.from({ length: h }, () => Array.from({ length: w }, () => '.'))
    const blob = (c: string, n: number, size: number) => { for (let i = 0; i < n; i++) { let [x, z] = [Math.floor(r() * w), 1 + Math.floor(r() * (h - 4))]; for (let k = 0; k < size; k++) { if (rows[z]?.[x]) rows[z][x] = c; if (r() < 0.5) x += r() < 0.5 ? 1 : -1; else z = Math.max(0, Math.min(h - 4, z + (r() < 0.5 ? 1 : -1))) } } }
    blob(r() < 0.5 ? '~' : '#', 2, 4); blob('T', 4, 2); blob('H', 2, 2); blob('F', 1, 2); blob('P', 1, 1)
    const mid = Math.floor(w / 2) - 2
    for (let i = 0; i < 6; i++) rows[h - 2 + Math.floor(i / 3)][mid + (i % 3)] = '@'
    // can it be walked, from the bottom to every open square at the top?
    const seen = new Set([`${mid},${h - 2}`]); const open = [[mid, h - 2]]
    while (open.length) { const [x, z] = open.pop()!; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = rows[z + dz]?.[x + dx]; const k = `${x + dx},${z + dz}`; if (c && c !== '~' && c !== '#' && !seen.has(k)) { seen.add(k); open.push([x + dx, z + dz]) } } }
    if (rows.every((row, z) => row.every((c, x) => c === '~' || c === '#' || seen.has(`${x},${z}`)))) break
  }
  const lv = 1 + Math.floor(floor * 0.85) + (stop === 'hard' ? 1 : 0)
  const free = shuffled(rows.flatMap((row, z) => row.flatMap((c, x): [number, number][] => (z < Math.ceil(h / 2) && c !== '~' && c !== '#' ? [[x, z]] : []))), r)
  const some: FoodId[] = floor < 2 ? ['ball', 'ball', 'tofu', 'enoki'] : floor < 5 ? ['ball', 'tofu', 'enoki', 'beef', 'egg', 'noodle'] : ['beef', 'noodle', 'garlic', 'egg', 'tofu', 'enoki']
  const n = Math.min(8, 3 + Math.floor(floor * 0.45) + (stop === 'hard' ? 1 : stop === 'boss' ? -1 : 0))
  const foes: Level['foes'] = Array.from({ length: n }, (_, i) => ({ who: pick(some, r), at: free[i], lv, ...(i % 3 === 2 ? { still: true } : {}) }))
  if (stop === 'boss') foes.push({ who: floor === FLOORS - 1 ? 'parsley' : pick(['freezer', 'referee', 'waiter'] as const, r), at: free[n], lv: Math.max(1, lv - 3), still: true })
  return { name: l(`无尽火锅 · 第 ${floor + 1} 锅`, `The endless pot · ${floor + 1}`), rows: rows.map((x) => x.join('')), foes, aim: stop === 'boss' ? { boss: true } : { rout: true } }
}
export type Odd = { say: L; a: { name: L; gives: Gift; then: L }; b: { name: L; gives: Gift; then: L } }
export type Gift = { coin?: number; sauce?: true; level?: true; back?: true; hurt?: true }
export const ODDS: Odd[] = [
  { say: l('四个服务员推着蛋糕冲过来，非说今天是你生日。', 'Four waiters charge at you with a cake. They insist it is your birthday.'), a: { name: l('跟着唱', 'Sing along'), gives: { level: true }, then: l('唱完所有人都升了一级，除了你的尊严。', 'Everybody went up a level, except your dignity.') }, b: { name: l('说不是我', 'Say it is not'), gives: { coin: 6 }, then: l('他们道歉，并赔了六个火锅币。', 'They apologised, and gave you six coins.') } },
  { say: l('隔壁桌的小孩盯着你的虾滑，已经三分钟没眨眼。', 'The child at the next table has been staring at your shrimp for three minutes without blinking.'), a: { name: l('分他一个', 'Give him one'), gives: { sauce: true }, then: l('他妈妈感动得送来一碟独门蘸料。', 'His mother, moved, sends over a sauce of her own.') }, b: { name: l('盯回去', 'Stare back'), gives: { coin: 5 }, then: l('你赢了。桌上多了五个币，他的零花钱。', 'You won. Five coins: his pocket money.') } },
  { say: l('地上有一双筷子，一长一短。', 'On the floor: a pair of chopsticks, one long, one short.'), a: { name: l('捡起来', 'Pick them up'), gives: { sauce: true, hurt: true }, then: l('烫！是刚从锅里掉的。但长的那根有点东西。', 'Hot! Straight out of the pot. But the long one is rather special.') }, b: { name: l('叫服务员', 'Call the waiter'), gives: { coin: 4 }, then: l('服务员说你素质真高，给了四个币。', 'Such manners, says the waiter. Four coins.') } },
  { say: l('后厨传来哭声。推门一看，倒下的伙伴正在洗碗，已经洗到第 214 个。', 'Somebody is crying in the kitchen. It is your fallen friend, on plate 214.'), a: { name: l('一起洗', 'Help wash up'), gives: { back: true }, then: l('洗完了。所有人都回来了，手很香。', 'Done. Everybody is back, and smells of lemon.') }, b: { name: l('加油打气', 'Shout encouragement'), gives: { coin: 8 }, then: l('老板觉得你很有管理才能，给了八个币。', 'The owner thinks you are management material. Eight coins.') } },
  { say: l('自动贩卖机上写着：投币有惊喜。旁边有人写：没有。', 'A vending machine says: SURPRISE INSIDE. Somebody has added: THERE IS NOT.'), a: { name: l('踹一脚', 'Kick it'), gives: { coin: 9 }, then: l('掉出来九个币。惊喜是真的。', 'Nine coins fall out. There was one after all.') }, b: { name: l('抱一抱', 'Hug it'), gives: { level: true }, then: l('它亮了一下。大家都觉得自己变强了。', 'It lit up. Everybody feels stronger.') } },
]
/** three things to choose from after a fight */
export type Prize = { join: Who } | { sauce: SauceId } | { coin: number }
export function prizes(seed: number, floor: number, stop: Stop, cast: Who[], team: Who[], had: readonly SauceId[]): Prize[] {
  const r = dice(seed * 613 + floor * 59 + 1)
  const people = shuffled(cast.filter((x) => !team.includes(x)), r); const sauces = shuffled(SAUCE_IDS.filter((x) => !had.includes(x)), r)
  const out: Prize[] = stop === 'fight' ? [...people.slice(0, 2).map((join) => ({ join })), ...(sauces[0] ? [{ sauce: sauces[0] }] : [])] : sauces.slice(0, 3).map((sauce) => ({ sauce }))
  while (out.length < 3) out.push({ coin: 6 + out.length })
  return out
}
