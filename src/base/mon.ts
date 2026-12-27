import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'

/**
 * The partners: twenty lines of three stages, ten elements, five races. Pure rules, no pictures.
 * What beats what is said twice, once by element and once by race, and the two are multiplied.
 */
export type El = 'metal' | 'wood' | 'water' | 'fire' | 'earth' | 'dark' | 'light' | 'wind' | 'thunder' | 'ice'
export type Race = 'beast' | 'wing' | 'bug' | 'mech' | 'dragon'
/** the old five in their old order, the other five in a ring of their own, and one thread each way between the two */
export const ELS: Record<El, { name: L; color: string; beats: [El, El] }> = {
  metal: { name: l('金', 'Metal'), color: '#d8c48a', beats: ['wood', 'light'] },
  wood: { name: l('木', 'Wood'), color: '#6cc25a', beats: ['earth', 'wind'] },
  water: { name: l('水', 'Water'), color: '#4aa6ee', beats: ['fire', 'dark'] },
  fire: { name: l('火', 'Fire'), color: '#f4683a', beats: ['metal', 'ice'] },
  earth: { name: l('土', 'Earth'), color: '#c08a52', beats: ['water', 'thunder'] },
  dark: { name: l('暗', 'Dark'), color: '#8a6ad8', beats: ['thunder', 'metal'] },
  light: { name: l('光', 'Light'), color: '#ffe07a', beats: ['dark', 'fire'] },
  wind: { name: l('风', 'Wind'), color: '#7ee0c0', beats: ['ice', 'earth'] },
  thunder: { name: l('雷', 'Thunder'), color: '#ffc928', beats: ['wind', 'water'] },
  ice: { name: l('冰', 'Ice'), color: '#a4e2ff', beats: ['light', 'wood'] },
}
export const EL_IDS = Object.keys(ELS) as El[]
/** cats catch birds, birds eat bugs, bugs crash machines, machines bring down dragons, dragons eat cats */
export const RACES: Record<Race, { name: L; beats: Race; why: L }> = {
  beast: { name: l('兽', 'Beast'), beats: 'wing', why: l('猫抓鸟', 'cats catch birds') },
  wing: { name: l('翼', 'Wing'), beats: 'bug', why: l('鸟吃虫', 'birds eat bugs') },
  bug: { name: l('虫', 'Bug'), beats: 'mech', why: l('有虫，机器就死机', 'a bug, and the machine crashes') },
  mech: { name: l('械', 'Machine'), beats: 'dragon', why: l('机械屠龙', 'machines hunt dragons') },
  dragon: { name: l('龙', 'Dragon'), beats: 'beast', why: l('龙抓野兽', 'dragons hunt beasts') },
}
export const RACE_IDS = Object.keys(RACES) as Race[]
export const [EL_UP, EL_DOWN, RACE_UP, RACE_DOWN] = [1.5, 0.7, 1.25, 0.85]
export type Kindred = { el: El; race: Race }
export function edge(a: Kindred, b: Kindred): number {
  const e = ELS[a.el].beats.includes(b.el) ? EL_UP : ELS[b.el].beats.includes(a.el) ? EL_DOWN : 1
  const r = RACES[a.race].beats === b.race ? RACE_UP : RACES[b.race].beats === a.race ? RACE_DOWN : 1
  return e * r
}

/** who a blow can be aimed at, and who else it lands on */
export type Aim = /** the first in a lane */ 'near' | /** whoever stands furthest back */ 'far' | /** the whole lane */ 'lane' | /** everybody at that depth */ 'rank' | 'all' | /** your own side */ 'us'
export type Ail = 'burn' | 'stun' | 'slow' | 'weak'
export type Move = { name: L; aim: Aim; power: number; /** what it may leave behind, and how likely */ ail?: [Ail, number]; /** shares of full health, for your own */ heal?: number; shield?: number }
/** what it always does, without being asked */
export type Passive = { name: L; when: 'start' | 'turn' | 'hit' | 'hurt' | 'kill'; does: 'shield' | 'heal' | 'rage' | 'atk' | 'def' | 'spd' | 'burn' | 'stun' | 'slow' | 'weak' | 'thorn'; n: number; /** how likely, if not always */ p?: number }
export type LineId = 'tiger' | 'cog' | 'deer' | 'beetle' | 'tide' | 'sub' | 'ember' | 'phoenix' | 'bear' | 'golem' | 'falcon' | 'mantis' | 'wolf' | 'cell' | 'snow' | 'penguin' | 'holy' | 'glow' | 'bat' | 'spider'
export type Stage = 0 | 1 | 2
type Line = Kindred & { names: [L, L, L]; say: L; /** health, blow, hide, pace; they come to about 400 */ base: [number, number, number, number]; hit: Move; passive: Passive; ult: Move }
const mv = (zh: string, en: string, aim: Aim, power: number, more: Partial<Move> = {}): Move => ({ name: l(zh, en), aim, power, ...more })
const ps = (zh: string, en: string, when: Passive['when'], does: Passive['does'], n: number, p?: number): Passive => ({ name: l(zh, en), when, does, n, ...(p !== undefined && { p }) })
export const LINES: Record<LineId, Line> = {
  tiger: { el: 'metal', race: 'beast', names: [l('铃铛虎', 'Bellcub'), l('剑牙虎', 'Sabrefang'), l('斩铁虎', 'Ironcleaver')], say: l('走路叮当响，所以从来没偷袭成功过。', 'It jingles. No ambush has ever worked.'), base: [98, 118, 88, 100], hit: mv('铁爪', 'Iron claw', 'near', 1), passive: ps('越战越勇', 'Warming up', 'kill', 'atk', 0.25), ult: mv('斩铁一闪', 'Clean cut', 'near', 2.7) },
  cog: { el: 'metal', race: 'mech', names: [l('小齿轮', 'Cogling'), l('铁甲卫', 'Ironguard'), l('万齿将军', 'General Gear')], say: l('转起来就停不下来，跟周一到周五一样。', 'Once it turns it cannot stop. Like Monday to Friday.'), base: [116, 86, 122, 72], hit: mv('齿轮撞击', 'Cog slam', 'near', 1), passive: ps('铁皮', 'Plated', 'start', 'shield', 0.18), ult: mv('钢铁洪流', 'Steel tide', 'rank', 1.65) },
  deer: { el: 'wood', race: 'beast', names: [l('芽角鹿', 'Budhorn'), l('林角鹿', 'Grovehorn'), l('森罗鹿', 'Wildwood Stag')], say: l('角上会开花，春天要给它剪一剪。', 'Its horns flower. Prune in spring.'), base: [112, 84, 98, 104], hit: mv('飞叶', 'Leaf dart', 'near', 0.9), passive: ps('光合作用', 'Sunlight', 'turn', 'heal', 0.05), ult: mv('万木回春', 'All green again', 'us', 0, { heal: 0.3 }) },
  beetle: { el: 'wood', race: 'bug', names: [l('豆壳虫', 'Beanshell'), l('独角甲', 'Onehorn'), l('神木独角仙', 'Elderhorn')], say: l('夏天的王。谁家抽屉里没养过一只。', 'King of summer. Everybody kept one in a drawer.'), base: [110, 102, 118, 70], hit: mv('顶角', 'Horn toss', 'near', 1), passive: ps('硬壳', 'Hard shell', 'hurt', 'def', 0.05), ult: mv('过肩摔', 'Over the shoulder', 'near', 2.3, { ail: ['stun', 0.6] }) },
  tide: { el: 'water', race: 'dragon', names: [l('水泡龙', 'Bubblet'), l('破浪龙', 'Breaker'), l('沧海巨龙', 'Leviath')], say: l('洗澡的时候千万别把它带进来。', 'Do not take it into the bath.'), base: [114, 100, 96, 90], hit: mv('水弹', 'Water shot', 'near', 1), passive: ps('湿漉漉', 'Soaking', 'hit', 'slow', 1, 0.3), ult: mv('滔天巨浪', 'Great wave', 'all', 1.05) },
  sub: { el: 'water', race: 'mech', names: [l('咕噜艇', 'Glubsub'), l('深潜卫', 'Deepguard'), l('鲸吞舰', 'Whaleship')], say: l('潜下去，浮上来，再潜下去。它觉得很有意义。', 'Down, up, down again. It finds this meaningful.'), base: [124, 92, 108, 76], hit: mv('小鱼雷', 'Torpedo', 'far', 0.9), passive: ps('水密舱', 'Bulkheads', 'hurt', 'shield', 0.06, 0.4), ult: mv('全弹发射', 'Everything at once', 'lane', 1.75) },
  ember: { el: 'fire', race: 'dragon', names: [l('火星龙', 'Sparkling'), l('烈爪龙', 'Flareclaw'), l('炎铠暴龙', 'Blazemail Rex')], say: l('永远喊饿，也永远冲在最前面。', 'Always hungry, always first to run ahead.'), base: [102, 120, 92, 88], hit: mv('小火球', 'Fireball', 'near', 1), passive: ps('点着了', 'Alight', 'hit', 'burn', 1, 0.35), ult: mv('烈焰吐息', 'Breath of fire', 'lane', 1.8, { ail: ['burn', 0.6] }) },
  phoenix: { el: 'fire', race: 'wing', names: [l('炭团雀', 'Coalchick'), l('火羽鸢', 'Firekite'), l('涅槃凰', 'Phoenix')], say: l('烤焦过一次，之后什么都不怕了。', 'It was burnt once. Now nothing scares it.'), base: [92, 116, 80, 116], hit: mv('火羽', 'Fire feather', 'far', 0.9), passive: ps('余烬', 'Embers', 'turn', 'heal', 0.04), ult: mv('天火', 'Fire from above', 'all', 0.95, { ail: ['burn', 0.4] }) },
  bear: { el: 'earth', race: 'beast', names: [l('土豆熊', 'Spudbear'), l('岩背熊', 'Rockback'), l('山岳熊', 'Mountain Bear')], say: l('蹲下来就是一颗土豆，站起来也是。', 'Sitting it is a potato. Standing, too.'), base: [130, 100, 110, 60], hit: mv('熊掌', 'Paw', 'near', 1), passive: ps('皮糙肉厚', 'Thick hide', 'hurt', 'rage', 8), ult: mv('地动山摇', 'Earthshake', 'rank', 1.55, { ail: ['stun', 0.3] }) },
  golem: { el: 'earth', race: 'mech', names: [l('砖头仔', 'Bricklet'), l('石像卫', 'Stoneguard'), l('长城巨像', 'Wallcolossus')], say: l('搬砖搬久了，自己也成了砖。', 'It carried bricks until it became one.'), base: [128, 84, 130, 58], hit: mv('砸', 'Thump', 'near', 0.95), passive: ps('反震', 'Recoil', 'hurt', 'thorn', 0.2), ult: mv('固若金汤', 'Hold the wall', 'us', 0, { shield: 0.28 }) },
  falcon: { el: 'wind', race: 'wing', names: [l('绒毛隼', 'Fluffalcon'), l('疾风隼', 'Galewing'), l('苍穹隼', 'Skylord')], say: l('飞得太快，声音总是晚到。', 'Too fast. The sound arrives later.'), base: [84, 112, 78, 130], hit: mv('俯冲', 'Dive', 'far', 1), passive: ps('顺风', 'Tailwind', 'start', 'rage', 30), ult: mv('音爆', 'Sonic boom', 'lane', 1.8) },
  mantis: { el: 'wind', race: 'bug', names: [l('草刀螂', 'Grassblade'), l('双镰螳', 'Twinscythe'), l('岚刃武者', 'Galeblade')], say: l('一天练一千遍，练的都是同一刀。', 'One cut, a thousand times a day.'), base: [86, 126, 76, 116], hit: mv('镰切', 'Scythe', 'near', 1.05), passive: ps('快刀', 'Quick blade', 'kill', 'rage', 40), ult: mv('居合', 'One draw', 'far', 2.4) },
  wolf: { el: 'thunder', race: 'beast', names: [l('静电狗', 'Staticpup'), l('雷鬃狼', 'Stormmane'), l('万钧狼', 'Thunderlord Wolf')], say: l('冬天别摸它，摸一下噼里啪啦。', 'Do not stroke it in winter.'), base: [94, 112, 82, 116], hit: mv('电光咬', 'Spark bite', 'near', 1), passive: ps('麻了', 'Tingling', 'hit', 'stun', 1, 0.14), ult: mv('万雷齐发', 'Every bolt', 'all', 1) },
  cell: { el: 'thunder', race: 'mech', names: [l('五号电池', 'Double-A'), l('充电卫', 'Chargeguard'), l('高压巨神', 'High Voltage')], say: l('还剩百分之一，它能撑一整天。', 'One per cent left. It will last all day.'), base: [104, 104, 104, 90], hit: mv('放电', 'Discharge', 'near', 0.95), passive: ps('快充', 'Fast charge', 'turn', 'rage', 12), ult: mv('过载', 'Overload', 'rank', 1.7) },
  snow: { el: 'ice', race: 'dragon', names: [l('雪团龙', 'Snowpuff'), l('霜翼龙', 'Frostwing'), l('极冬白龙', 'White Winter')], say: l('据说全世界只有三条，这是第四条。', 'Only three in the world. This is the fourth.'), base: [100, 118, 90, 94], hit: mv('冰息', 'Cold breath', 'near', 1), passive: ps('寒气', 'Chill', 'hit', 'slow', 1, 0.3), ult: mv('毁灭白光', 'White ruin', 'near', 2.7) },
  penguin: { el: 'ice', race: 'wing', names: [l('冰棍鹅', 'Popsiguin'), l('冰刀鹅', 'Skateguin'), l('冰原帝企', 'Emperor of Ice')], say: l('是企鹅，不会飞，但它不承认。', 'It cannot fly. It does not accept this.'), base: [116, 94, 110, 82], hit: mv('冰刀', 'Skate', 'near', 0.95), passive: ps('厚羽绒', 'Down jacket', 'start', 'shield', 0.14), ult: mv('暴风雪', 'Blizzard', 'all', 0.85, { ail: ['stun', 0.25] }) },
  holy: { el: 'light', race: 'dragon', names: [l('晨光龙', 'Dawnling'), l('曜角龙', 'Brighthorn'), l('圣辉天龙', 'Radiant Dragon')], say: l('每天第一个起床，然后把所有人都叫醒。', 'First up every day, and then so is everybody.'), base: [106, 108, 100, 86], hit: mv('光弹', 'Light shot', 'near', 0.95), passive: ps('晨光', 'Morning', 'hit', 'heal', 0.06), ult: mv('圣光普照', 'Broad daylight', 'all', 1.02) },
  glow: { el: 'light', race: 'bug', names: [l('灯笼萤', 'Lanternfly'), l('提灯萤', 'Lampbearer'), l('星河萤', 'Milkyway Queen')], say: l('晚上走夜路带上它，比手机电筒亮。', 'Better than the torch on your phone.'), base: [98, 90, 90, 122], hit: mv('闪光', 'Flash', 'far', 0.85), passive: ps('晃眼', 'Dazzle', 'hit', 'weak', 1, 0.35), ult: mv('萤火漫天', 'A sky of sparks', 'us', 0, { heal: 0.18, shield: 0.14 }) },
  bat: { el: 'dark', race: 'wing', names: [l('熬夜蝠', 'Upallnight'), l('夜翼蝠', 'Nightwing'), l('永夜蝠王', 'Lord Longnight')], say: l('凌晨三点最精神，早上八点叫不醒。', 'Bright at three, dead at eight.'), base: [92, 112, 82, 118], hit: mv('吸一口', 'A sip', 'near', 1), passive: ps('续命', 'One more hour', 'hit', 'heal', 0.08), ult: mv('永夜降临', 'Long night', 'all', 0.95, { ail: ['weak', 0.5] }) },
  spider: { el: 'dark', race: 'bug', names: [l('墨点蛛', 'Inkdot'), l('影丝蛛', 'Shadeweaver'), l('深渊蛛后', 'Abyss Queen')], say: l('在墙角织网，顺便听到了很多秘密。', 'It weaves in corners, and hears things.'), base: [104, 100, 102, 94], hit: mv('毒牙', 'Fang', 'near', 0.95), passive: ps('缠住', 'Tangled', 'hit', 'slow', 1, 0.35), ult: mv('天罗地网', 'Net over all', 'rank', 1.45, { ail: ['stun', 0.45] }) },
}
export const LINE_IDS = Object.keys(LINES) as LineId[]
export const isLine = (x: unknown): x is LineId => typeof x === 'string' && Object.hasOwn(LINES, x)

/* ---------------- growing up ---------------- */
export const TOP = 60
/** sixty levels, three stages, twenty each */
export const stageOf = (lv: number): Stage => (lv >= 40 ? 2 : lv >= 20 ? 1 : 0)
export const STAGE: L[] = [l('初始', 'First'), l('成长', 'Growing'), l('成熟', 'Grown')]
/** the web: straight up, over to the other of its element, or over to the next of its race */
export function upTo(line: LineId): { to: LineId; p: number }[] {
  const { el, race } = LINES[line]
  const twin = LINE_IDS.find((k) => k !== line && LINES[k].el === el)!
  const kin = LINE_IDS.filter((k) => LINES[k].race === race)
  return [{ to: line, p: 0.6 }, { to: twin, p: 0.2 }, { to: kin[(kin.indexOf(line) + 1) % kin.length], p: 0.2 }]
}
const pick = <T,>(all: { to: T; p: number }[], roll: number): T => { let r = roll; for (const a of all) if ((r -= a.p) < 0) return a.to; return all[0].to }

/** something extra, never asked for: one to begin with and one more each time it grows. Two that belong together do more */
export type Trait = 'sharp' | 'lucky' | 'thick' | 'mend' | 'quick' | 'keen'
export const TRAITS: Record<Trait, { name: L; does: L; with: Trait; link: L; both: L }> = {
  sharp: { name: l('锋利', 'Sharp'), does: l('攻击 +10%', 'Attack +10%'), with: 'lucky', link: l('致命', 'Deadly'), both: l('暴击伤害更高', 'Critical blows hit harder') },
  lucky: { name: l('幸运', 'Lucky'), does: l('暴击率 +10%', 'Critical +10%'), with: 'sharp', link: l('致命', 'Deadly'), both: l('暴击伤害更高', 'Critical blows hit harder') },
  thick: { name: l('厚实', 'Thick'), does: l('生命 +12%', 'Health +12%'), with: 'mend', link: l('不倒', 'Unfallen'), both: l('第一次倒下时留一口气', 'Survives the first knock-out') },
  mend: { name: l('自愈', 'Mending'), does: l('每回合回 3% 生命', '3% health a turn'), with: 'thick', link: l('不倒', 'Unfallen'), both: l('第一次倒下时留一口气', 'Survives the first knock-out') },
  quick: { name: l('敏捷', 'Quick'), does: l('速度 +10%', 'Pace +10%'), with: 'keen', link: l('先手', 'Head start'), both: l('开场多 25 点怒气', 'Starts with 25 more rage') },
  keen: { name: l('专注', 'Keen'), does: l('怒气涨得快 15%', 'Rage +15%'), with: 'quick', link: l('先手', 'Head start'), both: l('开场多 25 点怒气', 'Starts with 25 more rage') },
}
export const TRAIT_IDS = Object.keys(TRAITS) as Trait[]
export const linked = (all: Trait[], a: Trait) => all.includes(a) && all.includes(TRAITS[a].with)

/** one of yours */
export type Mon = { k: number; line: LineId; lv: number; /** towards the next level */ exp: number; traits: Trait[] }
export const nameOf = (m: { line: LineId; lv: number }): L => LINES[m.line].names[stageOf(m.lv)]
export const formOf = (m: { line: LineId; lv: number }) => `${m.line}${stageOf(m.lv)}`
export const FORMS = LINE_IDS.flatMap((line) => ([0, 1, 2] as const).map((s) => `${line}${s}`))
export const need = (lv: number) => 16 + lv * 5
export const worth = (lv: number) => 12 + lv * 3
const some = (roll: () => number) => TRAIT_IDS[Math.min(5, Math.floor(roll() * 6))]
/** a new one, with as many extras as somebody of its level has */
export const born = (k: number, line: LineId, lv: number, roll: () => number = Math.random): Mon => ({ k, line, lv, exp: 0, traits: Array.from({ length: stageOf(lv) + 1 }, () => some(roll)) })
export type Grew = { from: LineId; was: Stage; to: LineId; now: Stage; trait: Trait }
/** more experience: levels come by themselves, and so does the next stage */
export function learn(m: Mon, exp: number, roll: () => number = Math.random): { mon: Mon; ups: number; grew: Grew[] } {
  let q = { ...m, exp: m.exp + Math.max(0, Math.round(exp)) }
  const grew: Grew[] = []
  while (q.lv < TOP && q.exp >= need(q.lv)) {
    const was = stageOf(q.lv)
    q = { ...q, exp: q.exp - need(q.lv), lv: q.lv + 1 }
    const now = stageOf(q.lv)
    if (now === was) continue
    const [from, to, trait] = [q.line, pick(upTo(q.line), roll()), some(roll)]
    q = { ...q, line: to, traits: [...q.traits, trait].slice(0, 3) }
    grew.push({ from, was, to, now, trait })
  }
  if (q.lv >= TOP) q.exp = 0
  return { mon: q, ups: q.lv - m.lv, grew }
}
export type Stats = { hp: number; atk: number; def: number; spd: number }
const BULK = [1, 1.14, 1.3]
export function statsOf(m: { line: LineId; lv: number; traits: Trait[] }): Stats {
  const [hp, atk, def, spd] = LINES[m.line].base
  const k = (0.3 + m.lv * 0.05) * BULK[stageOf(m.lv)]
  const n = (t: Trait) => m.traits.filter((x) => x === t).length
  return { hp: Math.round((hp * 4.2 * k + 60) * (1 + 0.12 * n('thick'))), atk: Math.round(atk * k * (1 + 0.1 * n('sharp'))), def: Math.round(def * k), spd: Math.round(spd * (0.9 + m.lv * 0.005) * (1 + 0.1 * n('quick'))) }
}
/** one number for the lot, to compare by */
export const might = (m: { line: LineId; lv: number; traits: Trait[] }) => { const s = statsOf(m); return Math.round(s.hp / 4 + s.atk + s.def + s.spd * 0.5) }

/* ---------------- the roster ---------------- */
/** six go into battle, on nine squares: 0–2 the front from left to right, then the middle, then the back */
export const [SIX, NINE, ROOM] = [6, 9, 80]
export type Roster = { mons: Mon[]; squad: (number | null)[]; /** the one walking with you */ pet: number | null; /** every form that has ever been yours */ dex: string[] }
export const NOBODY: Roster = { mons: [], squad: Array(NINE).fill(null), pet: null, dex: [] }
export const monOf = (r: Roster, k: number | null) => (k === null ? null : r.mons.find((m) => m.k === k) ?? null)
export const teamOf = (r: Roster): { mon: Mon; at: number }[] => r.squad.flatMap((k, at) => { const mon = monOf(r, k); return mon ? [{ mon, at }] : [] })
export const nextK = (r: Roster) => r.mons.reduce((n, m) => Math.max(n, m.k), 0) + 1
/** where a new one would rather stand: the tough ones in front, those who reach the back row behind */
const LIKES = (line: LineId) => { const [hp, , def] = LINES[line].base; return LINES[line].hit.aim === 'far' ? [7, 6, 8, 4, 3, 5, 1, 0, 2] : hp + def > 218 ? [1, 0, 2, 4, 3, 5, 7, 6, 8] : [4, 3, 5, 1, 7, 0, 2, 6, 8] }
const seen = (r: Roster, m: Mon): string[] => (r.dex.includes(formOf(m)) ? r.dex : [...r.dex, formOf(m)])
/** null if there is no room for even one more */
export function add(r: Roster, line: LineId, lv: number, roll: () => number = Math.random): { r: Roster; mon: Mon } | null {
  if (r.mons.length >= ROOM) return null
  const mon = born(nextK(r), line, lv, roll)
  const squad = [...r.squad]
  if (squad.filter((k) => k !== null).length < SIX) squad[LIKES(line).find((i) => squad[i] === null)!] = mon.k
  return { r: { mons: [...r.mons, mon], squad, pet: r.pet ?? mon.k, dex: seen(r, mon) }, mon }
}
export const drop = (r: Roster, k: number): Roster => ({ ...r, mons: r.mons.filter((m) => m.k !== k), squad: r.squad.map((q) => (q === k ? null : q)), pet: r.pet === k ? null : r.pet })
/** onto a square, or off the board (at = null); whoever stood there changes places */
export function place(r: Roster, k: number, at: number | null): Roster {
  const squad = [...r.squad]
  const was = squad.indexOf(k)
  if (at === null) { if (was >= 0) squad[was] = null; return { ...r, squad } }
  const there = squad[at]
  if (was < 0 && there === null && squad.filter((q) => q !== null).length >= SIX) return r
  squad[at] = k
  if (was >= 0) squad[was] = there === k ? k : there
  return { ...r, squad }
}
/** the strongest six, each where it likes to stand */
export function best(r: Roster): Roster {
  const squad: (number | null)[] = Array(NINE).fill(null)
  for (const m of [...r.mons].sort((a, b) => might(b) - might(a)).slice(0, SIX)) squad[LIKES(m.line).find((i) => squad[i] === null)!] = m.k
  return { ...r, squad }
}
export type Lesson = { k: number; ups: number; grew: Grew[] }
export function teach(r: Roster, who: number[], exp: number, roll: () => number = Math.random): { r: Roster; news: Lesson[] } {
  const news: Lesson[] = []
  let dex = r.dex
  const mons = r.mons.map((m) => {
    if (!who.includes(m.k)) return m
    const { mon, ups, grew } = learn(m, exp, roll)
    news.push({ k: m.k, ups, grew })
    for (const g of grew) if (!dex.includes(`${g.to}${g.now}`)) dex = [...dex, `${g.to}${g.now}`]
    return mon
  })
  return { r: { ...r, mons, dex }, news }
}
/** something to eat: worth more to the small ones, in the sense that they need less */
export const FEED = 40

/* ---------------- old saves ---------------- */
/** the eleven there used to be, and who each of them is now */
const NOW: Record<string, LineId> = { leaf: 'deer', ember: 'ember', drop: 'tide', fox: 'wolf', dino: 'ember', volt: 'cell', lumi: 'holy', tiger: 'tiger', orbit: 'glow', wyrm: 'snow', mage: 'bat' }
const whole = (x: unknown, lo: number, hi: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.floor(x))) : lo)
export function cleanRoster(x: unknown, old: { pals?: unknown; pet?: unknown; grown?: unknown }): Roster {
  const o = (typeof x === 'object' && x !== null ? x : null) as Record<string, unknown> | null
  if (!o || !Array.isArray(o.mons)) {
    const list = (q: unknown) => (Array.isArray(q) ? q.filter((p): p is string => typeof p === 'string' && Object.hasOwn(NOW, p)) : [])
    const [grown, was] = [list(old.grown), typeof old.pet === 'string' && Object.hasOwn(NOW, old.pet) ? old.pet : null]
    let r = NOBODY
    for (const p of new Set([...(was ? [was] : []), ...list(old.pals), ...grown])) {
      // the same extras every time the same old save is read
      let n = p.length * 7 + p.charCodeAt(0)
      r = add(r, NOW[p], grown.includes(p) ? 20 : 8, () => ((n = (n * 53 + 11) % 97) / 97))?.r ?? r
    }
    return { ...r, pet: was ? 1 : null }
  }
  const mons: Mon[] = []
  for (const q of o.mons.slice(0, ROOM)) {
    const m = (typeof q === 'object' && q !== null ? q : {}) as Record<string, unknown>
    const [k, lv] = [whole(m.k, 0, 1e6), whole(m.lv, 1, TOP)]
    if (!isLine(m.line) || k < 1 || mons.some((p) => p.k === k)) continue
    const traits = Array.isArray(m.traits) ? m.traits.filter((t): t is Trait => TRAIT_IDS.includes(t)).slice(0, stageOf(lv) + 1) : []
    mons.push({ k, line: m.line, lv, exp: lv >= TOP ? 0 : whole(m.exp, 0, need(lv) - 1), traits: traits.length ? traits : ['sharp'] })
  }
  const has = (k: unknown): k is number => mons.some((m) => m.k === k)
  const squad: (number | null)[] = Array(NINE).fill(null)
  if (Array.isArray(o.squad)) o.squad.slice(0, NINE).forEach((k, i) => { if (has(k) && !squad.includes(k) && squad.filter((q) => q !== null).length < SIX) squad[i] = k })
  const dex = FORMS.filter((f) => (Array.isArray(o.dex) && o.dex.includes(f)) || mons.some((m) => formOf(m) === f))
  return { mons, squad, pet: has(o.pet) ? o.pet : null, dex }
}

/* ---------------- how you carry them, and how they carry you ---------------- */
/** where you sit on a grown one: height of the back, how far forward, how much it grows under you */
export type Saddle = { h: number; z: number; size: number; /** leans forward this much under you */ lean?: number; flies?: true }
const RIDE: Partial<Record<LineId, Saddle>> = {
  tiger: { h: 0.82, z: -0.08, size: 1.4 }, deer: { h: 0.86, z: -0.08, size: 1.4 }, bear: { h: 0.9, z: -0.05, size: 1.4 }, wolf: { h: 0.82, z: -0.08, size: 1.4 },
  snow: { h: 0.86, z: -0.05, size: 1.5, flies: true }, holy: { h: 0.86, z: -0.05, size: 1.5, flies: true }, tide: { h: 0.86, z: -0.05, size: 1.5 }, phoenix: { h: 0.8, z: -0.05, size: 1.6, flies: true }, falcon: { h: 0.8, z: -0.05, size: 1.6, flies: true },
}
/** only a grown one can carry you */
export const saddleOf = (m: Mon | null): Saddle | null => (m && stageOf(m.lv) === 2 ? RIDE[m.line] ?? null : null)
export const CAN_RIDE = Object.keys(RIDE) as LineId[]
export const colorOf = (line: LineId) => ELS[LINES[line].el].color
