import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'
import type { FindId } from './finds.ts'
import type { FishId } from './fishing.ts'
import { born, LINE_IDS, LINES, type LineId, type Mon, SIX, TOP, worth } from './mon.ts'
import type { Entry, MonWar } from './monwar.ts'

/** Where partners come from, who else has some, and what a battle is worth. Pure rules. */
const LIKES = (line: LineId) => (LINES[line].hit.aim === 'far' ? [7, 4, 6, 8] : [1, 0, 2, 4])
const stand = (list: { line: LineId; lv: number }[], roll: () => number): Entry[] => {
  const used = new Set<number>()
  return list.map(({ line, lv }, i) => { const at = [...LIKES(line), 3, 5, 7, 6, 8, 0, 1, 2, 4].find((q) => !used.has(q))!; used.add(at); return { mon: born(i + 1, line, Math.max(1, Math.min(TOP, lv)), roll), at } })
}
/** a wild one, and whoever it was with: more of them the older they are, but never more than you have */
export function party(line: LineId, lv: number, mine: number, roll: () => number = Math.random): Entry[] {
  const kin = LINE_IDS.filter((k) => k !== line && (LINES[k].el === LINES[line].el || LINES[k].race === LINES[line].race))
  const most = Math.min(mine - 1, lv < 8 ? 0 : lv < 16 ? 1 : lv < 28 ? 2 : lv < 40 ? 3 : 4)
  const n = Math.max(0, Math.min(most, Math.floor(roll() * (most + 1))))
  return stand([{ line, lv }, ...Array.from({ length: n }, () => ({ line: kin[Math.floor(roll() * kin.length) % kin.length], lv: lv - 2 - Math.floor(roll() * 2) }))], roll)
}
/** how much older or younger than the sign says */
export const about = (lv: number, roll: number) => Math.max(2, Math.round(lv - 1 + roll * 3))

/* ---------------- other people ---------------- */
export type Rival = { name: L; before: L; lost: L; won: L; team: [LineId, number][]; pays: number }
export const RIVALS: Record<string, Rival> = {
  stare: { name: l('短裤小子', 'The kid in shorts'), before: l('我们的目光对上了！那就没办法了！', 'Our eyes met! Then it cannot be helped!'), lost: l('眼前一片漆黑……', 'Everything went dark…'), won: l('我还会站在这里，等下一个人看我', 'I shall stand here until somebody looks at me'), team: [['ember', 7], ['beetle', 6]], pays: 12 },
  net: { name: l('捕虫少年', 'The net boy'), before: l('你踩到我的虫了！', 'You stepped on my bug!'), lost: l('它们只是还没睡醒', 'They had just woken up'), won: l('虫，是不会输的', 'Bugs do not lose'), team: [['beetle', 9], ['mantis', 9], ['spider', 8]], pays: 18 },
  diver: { name: l('潜水员', 'The diver'), before: l('（咕噜咕噜咕噜！）', '(Blub blub blub!)'), lost: l('（咕……）', '(Blub…)'), won: l('（咕噜！咕噜！）', '(Blub! Blub!)'), team: [['tide', 16], ['sub', 16], ['penguin', 15], ['tide', 14]], pays: 26 },
  smith: { name: l('修车师傅', 'The mechanic'), before: l('异响是吧？先打一架，打完就不响了', 'Strange noise? Fight first, then it stops'), lost: l('保修期刚过', 'Out of warranty yesterday'), won: l('材料费另算', 'Parts are extra'), team: [['cog', 22], ['cell', 22], ['golem', 22], ['sub', 21], ['cog', 20]], pays: 34 },
  frost: { name: l('短裤小子', 'The kid in shorts'), before: l('这里零下二十度。短裤，穿着又舒服又方便！', 'Twenty below out here. Shorts are comfy and easy to wear!'), lost: l('我……我不冷……', 'I am… n-not cold…'), won: l('你穿那么多，动作当然慢', 'Of course you are slow, in all those clothes'), team: [['penguin', 27], ['wolf', 28], ['snow', 28], ['holy', 28], ['phoenix', 27]], pays: 42 },
  night: { name: l('夜班保安', 'The night guard'), before: l('这么晚了，登记一下', 'So late? Sign here'), lost: l('……我什么都没看见', '…I saw nothing'), won: l('下次白天来', 'Come in daytime'), team: [['bat', 33], ['spider', 33], ['glow', 32], ['wolf', 34], ['bat', 31], ['golem', 32]], pays: 46 },
  champ: { name: l('大陆冠军', 'The champion'), before: l('我在这里等了很久，等到椅子都换了三把', 'I have waited here so long I am on my third chair'), lost: l('恭喜。椅子归你了', 'Well done. The chair is yours'), won: l('去吧，椅子我还要坐', 'Off you go. I still need the chair'), team: [['holy', 48], ['snow', 48], ['phoenix', 47], ['wolf', 47], ['golem', 48], ['tide', 47]], pays: 88 },
}
/** the same six once every light is back on, no longer holding anything back */
export const AGAIN: Record<string, { before: L; team: [LineId, number][]; pays: number }> = {
  net: { before: l('这次我把冰箱里的虫也带来了', 'This time I brought the ones from the fridge as well'), team: [['beetle', 50], ['mantis', 50], ['spider', 49], ['glow', 49], ['beetle', 49], ['mantis', 48]], pays: 60 },
  diver: { before: l('（咕噜。）（他把氧气瓶摘了，看来是认真的）', '(Blub.) (He has taken the tank off. He means it)'), team: [['tide', 52], ['sub', 52], ['penguin', 51], ['tide', 51], ['snow', 51], ['sub', 50]], pays: 70 },
  smith: { before: l('上次用的是原厂件，这次全是改装件', 'Factory parts last time. Tuned ones today'), team: [['cog', 53], ['cell', 53], ['golem', 53], ['sub', 52], ['cog', 52], ['cell', 51]], pays: 80 },
  frost: { before: l('零下四十度，我换了一条更短的短裤', 'Forty below, and I have changed into shorter shorts'), team: [['penguin', 55], ['wolf', 56], ['snow', 56], ['holy', 55], ['phoenix', 55], ['snow', 54]], pays: 90 },
  night: { before: l('今天双倍工资，一个都别想溜进去', 'Double pay tonight. Nobody slips past'), team: [['bat', 58], ['spider', 58], ['glow', 57], ['wolf', 58], ['bat', 57], ['golem', 57]], pays: 100 },
  champ: { before: l('椅子我又买了一把。这次是坐着打不过你的那种', 'I bought another chair. I shall not be needing it for this'), team: [['holy', 59], ['snow', 59], ['phoenix', 59], ['wolf', 59], ['golem', 59], ['tide', 59]], pays: 160 },
}
export const RIVAL_IDS = Object.keys(RIVALS)
export const teamOfRival = (id: string, roll: () => number = Math.random, again = false): Entry[] => stand((again ? AGAIN[id] : RIVALS[id]).team.map(([line, lv]) => ({ line, lv })), roll)

/* ---------------- what it is worth ---------------- */
/** for each of those who fought */
export function spoils(w: MonWar): { exp: number; coins: number } {
  const beaten = w.all.filter((u) => u.side === 1 && (u.gone || w.over === 'won'))
  const all = beaten.reduce((n, u) => n + worth(u.lv) * 2.2, 0)
  const mine = Math.max(1, w.all.filter((u) => u.side === 0).length)
  // six share, but not so thinly that it is a punishment to bring them
  return { exp: Math.round((all / mine ** 0.55) * (w.over === 'won' ? 1 : 0.35)), coins: w.over === 'won' ? 3 + Math.round(beaten.reduce((n, u) => n + u.lv, 0) / 5) : 0 }
}

/* ---------------- not only in the grass ---------------- */
type Chance = { line: LineId; p: number }
/** what may come out of the net, or up with the line, along with the rest */
const NET: Partial<Record<FindId, Chance>> = { rhino: { line: 'beetle', p: 0.4 }, mantis: { line: 'mantis', p: 0.4 }, firefly: { line: 'glow', p: 0.14 }, moth: { line: 'spider', p: 0.14 }, lady: { line: 'glow', p: 0.1 }, hopper: { line: 'mantis', p: 0.1 }, cicada: { line: 'beetle', p: 0.12 } }
const LINE: Partial<Record<FishId, Chance>> = { king: { line: 'tide', p: 0.8 }, boot: { line: 'penguin', p: 0.25 }, cartridge: { line: 'sub', p: 0.4 }, squid: { line: 'tide', p: 0.2 }, puffer: { line: 'sub', p: 0.2 }, octopus: { line: 'tide', p: 0.2 }, moon: { line: 'penguin', p: 0.3 } }
export const stray = (from: 'net' | 'line', id: string, roll: number): LineId | null => { const c = (from === 'net' ? NET[id as FindId] : LINE[id as FishId]) ?? { line: 'tide' as LineId, p: from === 'line' ? 0.05 : 0 }; return roll < c.p ? c.line : null }
/** the egg that falls out of the sky: any of the twenty, and none too small */
export const hatch = (roll: () => number = Math.random): { line: LineId; lv: number } => ({ line: LINE_IDS[Math.min(LINE_IDS.length - 1, Math.floor(roll() * LINE_IDS.length))], lv: 8 + Math.floor(roll() * 8) })
/** the three everybody is asked to choose from */
export const FIRST: LineId[] = ['deer', 'ember', 'tide']
export const FIRST_LV = 5
/** what to eat, and how much of a level it is worth */
export const fed = (m: Mon) => 30 + m.lv * 4
export { SIX }
