import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'
import type { AreaId } from './game.ts'
import { AGAIN, RIVALS } from './meet.ts'
import { type Roster, teamOf } from './mon.ts'
import { REGIONS, type RegionId, TRAINERS, WILDS } from './wildland.ts'

/**
 * The one thing to do here, if you want something to do. The lights of the land have gone out; whoever
 * guards a stretch has a spark, and a spark lights the next stretch. How far you are is never written
 * down: it follows from who is with you and whom you have beaten, so old saves simply join in.
 */
export type Leg = { rival: string; region: RegionId; /** what the spark lights */ next: RegionId | null; /** how old the best ones should be */ lv: number; /** and how many of them */ team: number; tip: L }
export const LEGS: Leg[] = [
  { rival: 'net', region: 'grass', next: 'sea', lv: 8, team: 3, tip: l('他带的全是虫系，翼系伙伴克它们', 'All bugs. Wings beat bugs') },
  { rival: 'diver', region: 'sea', next: 'stone', lv: 15, team: 4, tip: l('水系最多，土系和雷系克水', 'Mostly water. Earth and thunder beat water') },
  { rival: 'smith', region: 'stone', next: 'snow', lv: 23, team: 5, tip: l('机器多，虫系克械系', 'Machines. Bugs beat machines') },
  { rival: 'frost', region: 'snow', next: 'night', lv: 27, team: 5, tip: l('冰系最多，火系和风系克冰', 'Mostly ice. Fire and wind beat ice') },
  { rival: 'night', region: 'night', next: 'top', lv: 32, team: 6, tip: l('暗系最多，光系和水系克暗', 'Mostly dark. Light and water beat dark') },
  { rival: 'champ', region: 'top', next: null, lv: 46, team: 6, tip: l('没有弱点，六只都要练好', 'No weak spot. Bring six good ones') },
]
export type Wins = Record<string, number>
export const sparks = (wins: Wins) => LEGS.filter((q) => wins[q.rival]).length
/** the six of them belong in the heart of the ship; after that every keeper wants another go, and means it */
export const CORE = 'core'
export const goldOf = (rival: string) => `gold-${rival}`
export const second = (wins: Wins) => !!wins[CORE]
/** what a win over this keeper counts as, just now */
export const markOf = (rival: string, wins: Wins) => (second(wins) && rival in AGAIN ? goldOf(rival) : rival)
export const golds = (wins: Wins) => LEGS.filter((q) => wins[goldOf(q.rival)]).length
export const ripe = (wins: Wins) => !second(wins) && sparks(wins) === LEGS.length
const AGE: Record<string, number> = { net: 48, diver: 50, smith: 52, frost: 53, night: 55, champ: 57 }
/** how old they should be for this keeper, this time round */
export const ageFor = (rival: string, wins: Wins) => (second(wins) ? AGE[rival] : LEGS.find((q) => q.rival === rival)!.lv)
export const nextAge = (wins: Wins): number | null => { const q = LEGS.find((k) => !wins[markOf(k.rival, wins)]); return q ? ageFor(q.rival, wins) : null }
/** the slope never went dark; and a stretch whose keeper is beaten is awake, whichever way you came */
export const litUp = (id: RegionId, wins: Wins): boolean => id === 'grass' || LEGS.some((q) => (q.next === id || q.region === id) && !!wins[q.rival])
/** the average of the best few */
export const strength = (r: Roster, n: number) => { const all = r.mons.map((m) => m.lv).sort((a, b) => b - a).slice(0, n); return all.length ? all.reduce((a, b) => a + b, 0) / n : 0 }

export type Step = { id: string; say: L; more: L; go: AreaId; /** which way, once you are there */ to: { x: number; z: number; spot?: string } | null }
const region = (id: RegionId) => REGIONS.find((g) => g.id === id)!
/** the nearest wild one of a stretch that is at home */
function prey(id: RegionId, gone: Set<string>, me: { x: number; z: number }) {
  const all = WILDS.pets!.filter((w) => w.id.startsWith(`w-${id}-`) && !gone.has(w.id))
  // beginners first meet the small ones
  const w = all.sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) + a.lv * 4 - Math.hypot(b.x - me.x, b.z - me.z) - b.lv * 4)[0]
  return w ? { x: w.x, z: w.z, spot: w.id } : { x: region(id).x, z: region(id).z }
}
/** what comes next, or null when there is nothing left to tell you */
export function stepOf(r: Roster, wins: Wins, gone: Set<string>, me: { x: number; z: number }): Step | null {
  if (!r.mons.length) { const w = WILDS.isle![1]; return { id: 'first', say: l('去小岛选第一只伙伴', 'Choose your first partner on the island'), more: l('三只都在广场南边等着', 'Three of them are waiting south of the plaza'), go: 'isle', to: /* in front of the three, not up to any of them: this choice is yours */ { x: w.x, z: w.z - 1.7 } } }
  const leg = LEGS.find((q) => !wins[q.rival])
  if (!leg && !second(wins)) return { id: CORE, say: l('把六颗火种带回飞船', 'Take the six sparks back to the ship'), more: l('放进左边的螺旋核心里', 'Into the spiral core, on the left'), go: 'ship', to: { x: -5, z: -4.55, spot: 'drill' } }
  if (!leg) {
    const q = LEGS.find((k) => !wins[goldOf(k.rival)])
    if (!q) return null
    const [who, now, want] = [TRAINERS.find((k) => k.id === q.rival)!, strength(r, 6), AGE[q.rival]]
    if (now < want) return { id: `${goldOf(q.rival)}-train`, say: l(`在天顶练一练 ${Math.floor(now)}/${want} 级`, `Train: the summit, level ${Math.floor(now)}/${want}`), more: l('六只都要练。也能直接用格斗或射击挑战', 'All six of them. Or go straight in with fists or a gun'), go: 'pets', to: prey('top', gone, me) }
    return { id: goldOf(q.rival), say: l(`再战${RIVALS[q.rival].name.zh}，拿金火种`, `${RIVALS[q.rival].name.en} again, for a golden spark`), more: q.tip, go: 'pets', to: { x: who.x, z: who.z, spot: who.id } }
  }
  const [g, who] = [region(leg.region), TRAINERS.find((q) => q.id === leg.rival)!]
  const out = Math.min(6, Math.max(teamOf(r).length, r.mons.length))
  if (out < leg.team) return { id: `${leg.rival}-team`, say: l(`去${g.name.zh}收伙伴 ${out}/${leg.team}`, `Find partners: ${g.name.en}, ${out}/${leg.team}`), more: l('先打虚弱，再丢球。不想养成，也能直接用格斗或射击挑战他', 'Weaken them first, then throw. Or skip all this and take the keeper on with fists or a gun'), go: 'pets', to: prey(leg.region, gone, me) }
  const now = strength(r, leg.team)
  if (now < leg.lv) return { id: `${leg.rival}-train`, say: l(`在${g.name.zh}练一练 ${Math.floor(now)}/${leg.lv} 级`, `Train: ${g.name.en}, level ${Math.floor(now)}/${leg.lv}`), more: leg.tip, go: 'pets', to: prey(leg.region, gone, me) }
  return { id: leg.rival, say: l(`挑战${RIVALS[leg.rival].name.zh}，拿火种`, `Beat ${RIVALS[leg.rival].name.en} for the spark`), more: leg.tip, go: 'pets', to: { x: who.x, z: who.z, spot: who.id } }
}

/* ---------------- what is said ---------------- */
export const WAKING: L[] = [
  l('这里本来有很多小世界，靠一排灯塔连在一起。有一天，灯灭了，路也断了。', 'There used to be many small worlds here, joined by a row of beacons. One day the lights went out, and so did the roads.'),
  l('伙伴们走散了，守灯的人也不愿意再开灯。他们说，断开了比较清净。', 'The partners scattered, and the keepers would not light them again. Quieter this way, they said.'),
  l('每个守灯人手里有一颗火种。拿到它，就能点亮下一座灯塔，一直亮到天顶。', 'Each keeper has a spark. Win it and the next beacon lights, all the way to the summit.'),
  l('先去小岛，挑一只愿意跟你走的伙伴。想先到处逛逛也行，灯不会跑。', 'First the island: somebody there would like to come along. Or look around first. The lights are not going anywhere.'),
]
export const SPARK = l('火种', 'The spark')
/** said once, when a keeper is beaten for the first time */
export function litLines(rival: string): L[] | null {
  const n = LEGS.findIndex((q) => q.rival === rival)
  if (n < 0) return null
  const { next } = LEGS[n]
  if (!next) return [l('最后一颗火种。天顶的灯塔亮了，从这里能看见每一条连起来的路。', 'The last spark. The beacon on the summit is lit, and from here you can see every road joined up again.'), l('六颗都齐了。把它们带回飞船，放进螺旋核心。', 'That makes six. Take them back to the ship, to the spiral core.')]
  const g = region(next)
  return [l(`火种 ${n + 1}/${LEGS.length}。${g.name.zh}的灯塔亮了。`, `Spark ${n + 1} of ${LEGS.length}. The beacon at ${g.name.en} is lit.`), l(`${g.note.zh}。`, `${g.note.en}.`)]
}
/** said when a keeper has been beaten in earnest */
export function goldLines(rival: string, had: number): L[] {
  const n = had + 1
  if (n < LEGS.length) return [l(`金火种 ${n}/${LEGS.length}。${RIVALS[rival].name.zh}的灯塔烧得更旺了。`, `Golden spark ${n} of ${LEGS.length}. The fire in this beacon burns higher.`)]
  return [
    l('六颗金火种，全齐了。', 'Six golden sparks. All of them.'),
    l('守灯人们决定从今天起轮流值班，这排灯不会再灭了。', 'The keepers have agreed to take turns from now on. These lights are staying on.'),
    l('主线到这里就走完了。剩下的，想玩什么就玩什么。', 'That is the end of the road. From here on, do whatever you like.'),
  ]
}
/** when the core starts turning. Who switched the lights off is not told here: that page is still to be written */
export const KINDLED: L[] = [
  l('六颗火种一放进去，螺旋核心自己转了起来，越转越快。', 'The six sparks go in, and the spiral core begins to turn by itself, faster and faster.'),
  l('灯一座接一座亮到天边。走散的伙伴，都找得到回家的路了。', 'One light after another, all the way to the edge of the sky. Everybody who was lost can find the way home.'),
  l('飞船的日志也亮了。关灯那天的那一页，被人撕走了。', 'The ship\u2019s log lit up too. The page for the day the lights went out has been torn away.'),
  l('守灯人们听说灯全亮了，都说上次没认真打，叫你再去一趟。', 'The keepers have heard. Every one of them says he was not really trying, and would you come again.'),
]
export const CORE_PAYS = 100
