import type { L } from '../i18n/types.ts'
import { l } from './cast.ts'
import type { HeroId } from './game.ts'
import type { GuestId } from './guests.ts'

/**
 * The four peoples you can belong to. Not the kinds the partners come in: those are in mon.ts.
 * Everybody who is a person has one, the hidden ones too; a change of shape has none, it keeps yours.
 * Not to be taken too seriously: somebody goes where the joke is best.
 */
export type ClanId = 'tech' | 'earth' | 'sky' | 'myth'
export type Clan = { name: L; what: L; color: string; /** a small thing they are good at; nobody needs it to get through */ gift: L; /** how this one tells it, on waking up */ woke: L }
export const CLANS: Record<ClanId, Clan> = {
  tech: { name: l('未来科技', 'Future tech'), color: '#5fd0e6', what: l('机器人、改造人，还有离不开机器的人', 'Robots, rebuilt people, and those who cannot put the screwdriver down'), gift: l('伙伴对战经验 +8%', 'Partners learn 8% more from battles'), woke: l('重启完成。电量 100%，记忆 3%。', 'Restart complete. Battery 100%, memory 3%.') },
  earth: { name: l('原住民', 'Locals'), color: '#f0b45a', what: l('一直住在这儿的，地上地下都算', 'They have always lived here, above ground or under it'), gift: l('对战赢的 M2 Coin +20%', '20% more M2 Coin for battles won'), woke: l('你睡得真沉，闹钟都响坏了两个。', 'You sleep like a stone. Two alarm clocks gave up.') },
  sky: { name: l('天外来客', 'From the sky'), color: '#8f9cff', what: l('从别的星球来的，有的自己都忘了', 'From some other planet. A few have forgotten that themselves'), gift: l('抓伙伴的机会 +6%', 'Catching works 6% more often'), woke: l('你掉下来的时候，砸坏了我一盆花。没关系，先起来吧。', 'You flattened a flowerpot on your way down. Never mind. Up you get.') },
  myth: { name: l('神秘生物', 'Strange beings'), color: '#c79cf0', what: l('会一点魔法，或者根本说不清是什么', 'A little magic, or simply hard to explain'), gift: l('伙伴开场多 10 点怒气', 'Partners start with 10 more rage'), woke: l('你在发光……现在不发了。早上好？', 'You were glowing… now you are not. Good morning?') },
}
export const CLAN_IDS = Object.keys(CLANS) as ClanId[]
const OF: Record<HeroId | GuestId, ClanId> = {
  tin: 'tech', carton: 'tech', cube: 'tech', biker: 'tech', pioneer: 'tech', doc: 'tech',
  mole: 'earth', goggles: 'earth', catcher: 'earth', jumper: 'earth', boy: 'earth', sage: 'earth',
  nova: 'sky', scout: 'sky', duel: 'myth',
  elf: 'myth', sword: 'myth', sheet: 'myth', frog: 'myth',
  // by looks: a robot, a keyboard, driving lamps for eyes; a cat, a rabbit, a cloak with a moon
  g3: 'tech', g16: 'tech', g13: 'tech', g19: 'tech',
  g2: 'myth', g18: 'myth', g15: 'myth', g14: 'myth',
  g12: 'sky', g10: 'sky', g4: 'sky', g8: 'sky',
  g1: 'earth', g5: 'earth', g9: 'earth', g11: 'earth', g17: 'earth', g6: 'earth', g7: 'earth',
}
export const clanOf = (who: HeroId | GuestId): ClanId => OF[who]
/** the small things, as numbers */
export const giftOf = (c: ClanId) => ({ exp: c === 'tech' ? 1.08 : 1, coins: c === 'earth' ? 1.2 : 1, luck: c === 'sky' ? 0.06 : 0, rage: c === 'myth' ? 10 : 0 })
