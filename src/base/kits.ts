import type { L } from '../i18n/types.ts'
import type { FormId, HeroId, PetId } from './game.ts'

/**
 * What everybody can throw. Two buttons, light and heavy, and a direction. Most people have the
 * common set; a few have names for theirs. Pure data: sideways.ts plays it, acts.ts poses it.
 */
export type PoseId = 'jab' | 'cross' | 'upper' | 'kick' | 'sweep' | 'spin' | 'smash' | 'knee' | 'rise' | 'axe' | 'palm' | 'claw' | 'flurry' | 'stretch' | 'stamp' | 'fly' | 'beam' | 'lift'
export type Hue = 'gold' | 'blue' | 'fire' | 'violet' | 'green' | 'white' | 'red'
export type Move = {
  id: string
  name?: L
  pose: PoseId
  /** what may cut short what: a higher one can follow at once when the last one landed */
  rank: 0 | 1 | 2 | 3 | 4
  /** when it lands, and when you can move again */
  at: number
  end: number
  reach: number
  /** each time */
  dmg: number
  /** how high and how far the last one of it sends them */
  up: number
  push: number
  /** how long the world holds its breath */
  stop: number
  /** lands again, this long after the first */
  more?: number[]
  /** keeps looking for somebody to hit for this long, instead of only at one moment */
  seek?: number
  /** how fast it carries you forward, from the moment it could land */
  dash?: number
  /** how hard you leave the ground, at the start */
  rise?: number
  /** sends something off instead of hitting */
  shot?: 'ball' | 'crawl'
  /** you are suddenly behind them */
  behind?: true
  hue?: Hue
  /** how big it looks */
  size?: number
  /** what is to be seen besides the body */
  fx?: 'orb' | 'arm' | 'beam' | 'twins' | 'flame'
}
const m = (id: string, pose: PoseId, rank: Move['rank'], at: number, end: number, reach: number, dmg: number, up: number, push: number, stop: number, rest: Partial<Move> = {}): Move => ({ id, pose, rank, at, end, reach, dmg, up, push, stop, ...rest })
const n = (zh: string, en: string): { name: L } => ({ name: { zh, en } })
export const COMMON = {
  jab: m('jab', 'jab', 0, 0.06, 0.24, 1.75, 1, 0, 1.4, 0.045),
  cross: m('cross', 'cross', 0, 0.07, 0.27, 1.85, 1, 0, 1.8, 0.055),
  upper: m('upper', 'upper', 1, 0.1, 0.46, 1.8, 2, 8, 2.6, 0.11),
  smash: m('smash', 'smash', 1, 0.17, 0.52, 2.15, 3, 4.5, 8, 0.15),
  knee: m('knee', 'knee', 1, 0.11, 0.42, 1.8, 2, 7, 2, 0.12),
  kick: m('kick', 'kick', 0, 0.05, 0.42, 1.9, 2, 3.5, 5.5, 0.09),
  axe: m('axe', 'axe', 1, 0.12, 0.5, 1.9, 3, 0.1, 3, 0.15),
  sweep: m('sweep', 'sweep', 0, 0.12, 0.44, 2.05, 1, 4.5, 1.5, 0.08),
  spin: m('spin', 'spin', 1, 0.12, 0.5, 2.1, 2, 5, 6.5, 0.12, { dash: 9 }),
}
export type Kit = { /** forward and heavy, down and heavy, light light heavy, everything */ f: Move; d: Move; end: Move; ult: Move; /** has names worth a list on the screen */ own?: true }
export type KitId = 'plain' | 'ninja' | 'pirate' | 'fighter' | 'crimson' | 'rider' | 'ray'
export const KITS: Record<KitId, Kit> = {
  // anybody at all: a shoulder, a lift, a round kick, and one good yell
  plain: {
    f: m('charge', 'palm', 2, 0.14, 0.42, 1.5, 3, 4, 8, 0.14, { seek: 0.2, dash: 11 }),
    d: m('lift', 'lift', 1, 0.12, 0.42, 1.8, 2, 10, 1.2, 0.12),
    end: m('round', 'spin', 2, 0.13, 0.52, 2.1, 3, 5, 9, 0.15),
    ult: m('blast', 'beam', 4, 0.36, 0.8, 0, 9, 7, 8, 0.2, { shot: 'ball', hue: 'gold', size: 1.7, ...n('全部力气', 'Everything you have') }),
  },
  ninja: {
    own: true,
    f: m('orb', 'palm', 3, 0.2, 0.5, 1.5, 5, 5, 11, 0.2, { seek: 0.26, dash: 13, hue: 'blue', fx: 'orb', size: 0.36, ...n('旋转丸子', 'The spinning ball') }),
    d: m('twins', 'lift', 2, 0.12, 0.6, 2.1, 1, 9.5, 1, 0.09, { more: [0.1, 0.2], hue: 'white', fx: 'twins', ...n('影子帮我踢', 'Kicked by my shadows') }),
    end: m('barrage', 'spin', 2, 0.1, 0.62, 2.1, 1, 8, 2, 0.08, { more: [0.12, 0.26], hue: 'gold', fx: 'twins', ...n('连着弹', 'Barrage') }),
    ult: m('bigorb', 'palm', 4, 0.3, 0.7, 1.9, 2, 9, 13, 0.1, { seek: 0.4, dash: 15, more: [0.09, 0.18, 0.27, 0.36, 0.5], hue: 'blue', fx: 'orb', size: 1.15, ...n('超大旋转丸子', 'The spinning ball, family size') }),
  },
  pirate: {
    own: true,
    f: m('pistol', 'stretch', 3, 0.2, 0.55, 5.4, 4, 4, 10, 0.17, { fx: 'arm', size: 0.2, hue: 'red', ...n('橡皮手枪', 'Rubber pistol') }),
    d: m('bell', 'lift', 2, 0.14, 0.46, 2, 3, 10.5, 1, 0.14, { fx: 'arm', size: 0.2, hue: 'red', ...n('橡皮钟', 'Rubber bell') }),
    end: m('gatling', 'flurry', 2, 0.1, 0.75, 3, 1, 4, 9, 0.045, { more: [0.08, 0.16, 0.24, 0.32, 0.44], fx: 'arm', size: 0.17, hue: 'red', ...n('橡皮机关枪', 'Rubber machine gun') }),
    ult: m('third', 'stretch', 4, 0.45, 0.95, 7, 12, 8, 14, 0.32, { fx: 'arm', size: 1.05, hue: 'red', ...n('吹大的拳头', 'The fist he blew up') }),
  },
  fighter: {
    own: true,
    f: m('ki', 'beam', 3, 0.18, 0.5, 0, 4, 4, 9, 0.14, { shot: 'ball', hue: 'blue', size: 1, ...n('小号气功波', 'Travel-size wave') }),
    d: m('dragon', 'rise', 2, 0.1, 0.56, 1.9, 2, 10, 1.4, 0.1, { more: [0.12], rise: 7, hue: 'gold', ...n('升天拳', 'Straight up') }),
    end: m('blink', 'smash', 2, 0.16, 0.5, 2, 4, 5, 9, 0.18, { behind: true, hue: 'gold', ...n('闪到你背后', 'Behind you, in an instant') }),
    ult: m('wave', 'beam', 4, 0.5, 1.35, 11, 1.5, 7, 14, 0.05, { more: [0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.6], fx: 'beam', hue: 'blue', size: 1, ...n('龟气功！', 'The one you practised in the bathroom') }),
  },
  // red hair over one eye, a crescent on the back
  crimson: {
    own: true,
    f: m('crawl', 'stamp', 3, 0.18, 0.46, 0, 4, 6, 5, 0.14, { shot: 'crawl', hue: 'violet', size: 1, ...n('贴地紫炎', 'Fire along the ground') }),
    d: m('burner', 'rise', 2, 0.09, 0.62, 1.9, 1, 9.5, 1.2, 0.08, { more: [0.1, 0.22], rise: 7.5, hue: 'violet', fx: 'flame', ...n('升空鬼火', 'Rising wildfire') }),
    end: m('petals', 'claw', 2, 0.1, 0.78, 2.2, 1.5, 0.1, 5, 0.1, { more: [0.17, 0.4], dash: 4, hue: 'violet', fx: 'flame', ...n('葵花三连', 'Three petals') }),
    ult: m('maiden', 'claw', 4, 0.24, 0.7, 1.7, 1, 9, 12, 0.05, { seek: 0.5, dash: 17, more: [0.09, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.95], hue: 'violet', fx: 'flame', size: 1.3, ...n('八下，数好了', 'Eight. Count them') }),
  },
  rider: {
    own: true,
    f: m('punch', 'smash', 3, 0.16, 0.5, 2.1, 5, 4, 11, 0.2, { dash: 8, hue: 'green', fx: 'flame', ...n('骑手拳', 'Rider’s punch') }),
    d: m('somer', 'rise', 2, 0.1, 0.54, 1.9, 3, 10, 1.4, 0.13, { rise: 7, hue: 'green', ...n('后空翻踢', 'Backflip kick') }),
    end: m('triple', 'spin', 2, 0.1, 0.62, 2.1, 1, 6, 8, 0.08, { more: [0.13, 0.28], hue: 'green', ...n('三段回旋踢', 'Round, round, round') }),
    ult: m('finale', 'fly', 4, 0.5, 0.6, 1.7, 12, 7, 15, 0.36, { rise: 14, seek: 0.6, dash: 15, hue: 'green', fx: 'flame', size: 1.4, ...n('跳起来那一脚', 'The kick everybody waits for') }),
  },
  ray: {
    own: true,
    f: m('slice', 'smash', 3, 0.16, 0.46, 0, 4, 4, 8, 0.14, { shot: 'ball', hue: 'white', size: 0.9, ...n('光轮飞出去', 'A wheel of light') }),
    d: m('toss', 'lift', 2, 0.14, 0.46, 1.8, 3, 11, 1, 0.14, { hue: 'white', ...n('抓起来往上丢', 'Up you go') }),
    end: m('chop', 'axe', 2, 0.14, 0.5, 2.1, 4, 5, 8, 0.18, { hue: 'white', ...n('手刀', 'The chop') }),
    ult: m('cross', 'beam', 4, 0.55, 1.4, 11, 1.5, 7, 14, 0.05, { more: [0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.6], fx: 'beam', hue: 'white', size: 0.8, ...n('胸灯在闪了', 'The lamp has started to blink') }),
  },
}
const OF_HERO: Partial<Record<HeroId, KitId>> = { ninja: 'ninja', pirate: 'pirate', fighter: 'fighter', crimson: 'crimson' }
const OF_FORM: Partial<Record<FormId, KitId>> = { gold: 'fighter', sun: 'rider', beetle: 'rider', giant: 'ray', horn: 'ray', light: 'ray', flame: 'crimson', armor: 'rider', asura: 'rider' }
export const kitFor = (hero: HeroId, form: FormId | null): KitId => (form ? OF_FORM[form] : OF_HERO[hero]) ?? 'plain'

export type Key = 'J' | 'K' | 'L' | '→' | '↓' | '↑'
/** the list under a fight: what to press, and what comes of it */
export const listOf = (id: KitId): { id: string; keys: Key[]; name: L }[] => {
  const k = KITS[id]
  return [
    { id: k.end.id, keys: ['J', 'J', 'K'], name: k.end.name! },
    { id: k.f.id, keys: ['→', 'K'], name: k.f.name! },
    { id: k.d.id, keys: ['↓', 'K'], name: k.d.name! },
    { id: 'chain', keys: ['J', 'J', '↓', 'K', '→', 'K'], name: { zh: '接着打', en: 'All in one go' } },
    { id: k.ult.id, keys: ['L'], name: k.ult.name! },
  ]
}

/** how the one at your side joins in */
export type Help = { how: 'leap' | 'spit' | 'bolt'; hue: Hue; dmg: number; name: L }
const h = (how: Help['how'], hue: Hue, zh: string, en: string, dmg = 2): Help => ({ how, hue, dmg, name: { zh, en } })
export const HELPS: Record<PetId, Help> = {
  leaf: h('spit', 'green', '飞叶子', 'Leaves'), ember: h('spit', 'fire', '喷火', 'A small fire'), drop: h('spit', 'blue', '喷水', 'A jet of water'),
  fox: h('leap', 'gold', '尾巴一扫', 'Tails'), dino: h('spit', 'fire', '吐火球', 'A ball of fire'), volt: h('bolt', 'gold', '打雷', 'Thunder'),
  lumi: h('leap', 'white', '扑过去', 'A pounce'), tiger: h('leap', 'fire', '拔刀', 'The sword'), orbit: h('leap', 'gold', '撞上去', 'A flying star'),
  wyrm: h('spit', 'blue', '吐息', 'Breath', 3), mage: h('bolt', 'violet', '黑魔法', 'Dark magic', 3),
}
