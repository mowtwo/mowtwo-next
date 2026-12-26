import type { L } from '../i18n/types.ts'
import type { HeroId } from './game.ts'
import type { Life } from './life.ts'

/**
 * Things that can be carried. Twenty fit in the backpack and two in the hands; whatever is too
 * big for a hand goes over the head and takes both. A use is a verb, what it does is in Base.
 */
export const ITEM_IDS = ['copter', 'door', 'gun', 'pick', 'block', 'ball', 'disc', 'fan', 'cane', 'lantern', 'horn', 'mallet', 'bolt', 'peach', 'void', 'stone', 'blue'] as const
export type ItemId = (typeof ITEM_IDS)[number]
export const BAG = 20
export const ITEMS: Record<ItemId, { name: L; say: L; use: L; color: string; d: string; big?: true }> = {
  copter: { name: { en: 'Whirly cap', zh: '旋风帽' }, say: { en: 'Put it on, hold on to your trousers.', zh: '戴上就能飞。起飞前请先系好裤腰带。' }, use: { en: 'Fly', zh: '飞起来' }, color: '#5ad0c4', d: 'M12 6v8M3 6h18M8 19a4 4.500 0 0 1 8 0Z' },
  door: { name: { en: 'Folding door', zh: '折叠门' }, say: { en: 'Unfold it anywhere. What is behind it is up to you.', zh: '走到哪儿都能撑开，门后面是哪里由你定。' }, use: { en: 'Unfold it', zh: '撑开' }, color: '#5ad0c4', d: 'M6 21V9a6 6 0 0 1 12 0v12zM15 13h.500', big: true },
  gun: { name: { en: 'Hole punch', zh: '打洞器' }, say: { en: 'Punches a hole in the scenery, good for one trip. Nobody wrote down where to.', zh: '在风景上打一个洞，只够走一次。通到哪儿，说明书上没写。' }, use: { en: 'Punch a hole', zh: '打一个洞' }, color: '#d08aff', d: 'M9 5a5 5 0 1 0 0 10A5 5 0 0 0 9 5M13 13l7 7M9 8v4M7 10h4' },
  pick: { name: { en: 'Clay spade', zh: '陶土铲' }, say: { en: 'One scoop, one brick, ready baked. Takes bricks back up again.', zh: '一铲下去就是一块烧好的陶砖。放下的砖也能收回来。' }, use: { en: 'Dig', zh: '挖一下' }, color: '#e8b04a', d: 'M20 4 11 13M9 11l4 4-3 5-7-1 1-6z' },
  block: { name: { en: 'Layer brick', zh: '夹心陶砖' }, say: { en: 'Four flavours of clay. Do not lick it.', zh: '四种口味的陶土夹在一起。请不要舔。' }, use: { en: 'Put it down', zh: '放下来' }, color: '#e8906a', d: 'M4 6h16v12H4zM4 10h16M4 14h16', big: true },
  ball: { name: { en: 'Partner ball', zh: '伙伴球' }, say: { en: 'Your partner rests in here, or comes out of it.', zh: '伙伴累了就进去歇会儿，再扔一次就出来。' }, use: { en: 'Throw', zh: '扔出去' }, color: '#ff9a2a', d: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M4 12h5.500M14.500 12H20M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5' },
  disc: { name: { en: 'Duel plate', zh: '决斗盘' }, say: { en: 'Five places for cards and one for drama.', zh: '能放五张卡，还能放一点气势。' }, use: { en: 'Draw a card', zh: '抽一张' }, color: '#d8dee8', d: 'M8 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 9l9-2-1 6-8 1M15 8.500V13M18 7.800v5.400' },
  fan: { name: { en: 'Feather fan', zh: '羽毛扇' }, say: { en: 'Waved once, it can borrow the wind.', zh: '摇一摇，就能借来东风。' }, use: { en: 'Borrow the wind', zh: '借东风' }, color: '#eef2ee', d: 'M12 21v-7M12 14C5 13 3 8 4 5c3 0 5 1 6 3 0-3 1-4 2-5 1 1 2 2 2 5 1-2 3-3 6-3 1 3-1 8-8 9Z' },
  cane: { name: { en: 'Gentleman’s cane', zh: '绅士手杖' }, say: { en: 'Three knocks on the ground, and one bow.', zh: '往地上敲三下，再鞠一躬。' }, use: { en: 'Three knocks', zh: '敲三下' }, color: '#ffd23d', d: 'M10 21V7a3 3 0 0 1 6 0v1' },
  lantern: { name: { en: 'Firefly lantern', zh: '萤火灯笼' }, say: { en: 'The fireflies are volunteers. They clock off when you put it away.', zh: '里面的萤火虫都是自愿来的，收起来就算下班。' }, use: { en: 'Give it a shake', zh: '晃一晃' }, color: '#d8ff7a', d: 'M9 6a3 3 0 0 1 6 0M7 6h10l1 12H6zM10 18v2h4v-2M12 10v4' },
  horn: { name: { en: 'Bubble horn', zh: '泡泡号角' }, say: { en: 'Blow hard. No sound, plenty of bubbles.', zh: '用力吹。没有声音，全是泡泡。' }, use: { en: 'Blow bubbles', zh: '吹泡泡' }, color: '#9adcff', d: 'M3 14l10-4 5-5v14l-5-5-10 2zM21 8v.500M21 12v.500' },
  mallet: { name: { en: 'Echo mallet', zh: '回声大锤' }, say: { en: 'It says “thud” twice. The second one is from last time.', zh: '砸一下响两声，第二声是上次的。' }, use: { en: 'Thump the ground', zh: '砸地' }, color: '#ff9a6a', d: 'M5 4h14v7H5zM12 11v10', big: true },
  bolt: { name: { en: 'Lightning', zh: '闪电' }, say: { en: 'Goes round the table until it finds somebody. Do not be last.', zh: '在桌上一家一家传下去，总有一家会被劈到。' }, use: { en: 'Call it down', zh: '劈下来' }, color: '#8fd0ff', d: 'M6 3h12v18H6zM13 6l-4 7h3l-1 5 4-7h-3z' },
  peach: { name: { en: 'Peach', zh: '桃' }, say: { en: 'For yourself, or for somebody on their last breath. Mostly for yourself.', zh: '可以自己吃，也可以救人。多数时候是自己吃。' }, use: { en: 'Eat it', zh: '吃掉' }, color: '#ff9ab0', d: 'M6 3h12v18H6zM12 9c-4-2-5 2-3 5 1 2 3 2 3 2s2 0 3-2c2-3 1-7-3-5zM12 9c0-2 1-3 2-3' },
  void: { name: { en: 'Black hole', zh: '黑洞' }, say: { en: 'Clears the whole field, yours included. Read it twice before playing it.', zh: '清空整个场地，包括你自己的。发动前请看清楚。' }, use: { en: 'Clear the field', zh: '清场' }, color: '#a06aff', d: 'M6 3h12v18H6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M8 15c3 3 7 1 8-2M16 9c-3-3-7-1-8 2' },
  stone: { name: { en: 'Swirling stone', zh: '旋涡石' }, say: { en: 'Stand still and it takes you home. One step and it starts over.', zh: '站着别动，它就带你回家。动一步就得重来。' }, use: { en: 'Go home', zh: '回飞船' }, color: '#5ab4ff', d: 'M12 3l7 4v9l-7 5-7-5V7zM12 12a1.500 1.500 0 1 1 2 1.500c-2 1.500-5 0-5-2.500s3-4 5.500-3' },
  blue: { name: { en: 'Blue card', zh: '蓝色卡片' }, say: { en: 'Swipe it anywhere and your partner grows up on the spot. Again, and it is small.', zh: '在哪儿都能刷。刷一下，伙伴当场进化；再刷一下，变回小时候。' }, use: { en: 'Swipe it', zh: '刷卡' }, color: '#4a8aff', d: 'M6 3h12v18H6zM9 7h6M12 17v-7M9 13l3-3 3 3' },
}
/** what a pack in the tavern may hold: always one you do not have yet, until you have them all */
export const PACKED: ItemId[] = ['bolt', 'peach', 'void', 'stone', 'blue']
export const unpack = (life: Life, roll: number): ItemId | null => {
  const left = PACKED.filter((i) => !life.bag.includes(i))
  return left.length && life.bag.length < BAG ? left[Math.min(left.length - 1, Math.floor(roll * left.length))] : null
}
/** seconds of being fast after a peach, and of standing still for the stone */
export const PEACH = 20
export const STILL = 2.4
/** what can be put together from the backpack, in any place: shells and ore */
export const RECIPES: { id: ItemId; shells: number; ore: number }[] = [
  { id: 'horn', shells: 12, ore: 0 },
  { id: 'lantern', shells: 8, ore: 2 },
  { id: 'mallet', shells: 10, ore: 6 },
]
export const canMake = (life: Life, r: { id: ItemId; shells: number; ore: number }) => !life.bag.includes(r.id) && life.bag.length < BAG && life.shells >= r.shells && life.ore >= r.ore
export const make = (life: Life, id: ItemId): Life => {
  const r = RECIPES.find((q) => q.id === id)
  return r && canMake(life, r) ? take({ ...life, shells: life.shells - r.shells, ore: life.ore - r.ore }, id) : life
}
/** what comes with the clothes: it goes in the backpack, not in the hands */
export const GIFT: Partial<Record<HeroId, ItemId>> = { cube: 'pick', catcher: 'ball', duel: 'disc', sage: 'fan', frog: 'cane', doc: 'gun' }

export const cleanBag = (x: unknown): ItemId[] => (Array.isArray(x) ? ITEM_IDS.filter((i) => x.includes(i)).sort((a, b) => x.indexOf(a) - x.indexOf(b)).slice(0, BAG) : [])
export const cleanHands = (x: unknown, bag: ItemId[]): ItemId[] => {
  const h = cleanBag(x).filter((i) => bag.includes(i))
  const big = h.find((i) => ITEMS[i].big)
  return big ? [big] : h.slice(0, 2)
}
/** into the backpack, if there is room and it is not there yet */
export const take = (life: Life, id: ItemId): Life => (life.bag.includes(id) || life.bag.length >= BAG ? life : { ...life, bag: [...life.bag, id] })
export const drop = (life: Life, id: ItemId): Life => ({ ...life, bag: life.bag.filter((i) => i !== id), hands: life.hands.filter((i) => i !== id) })
/** into the hands, or back out of them; what no longer fits goes back in the backpack */
export function hold(life: Life, id: ItemId): Life {
  if (!life.bag.includes(id)) return life
  if (life.hands.includes(id)) return { ...life, hands: life.hands.filter((i) => i !== id) }
  if (ITEMS[id].big) return { ...life, hands: [id] }
  return { ...life, hands: [...life.hands.filter((i) => !ITEMS[i].big), id].slice(-2) }
}
/** what the duel plate turns up */
export const DRAWS: L[] = [
  { en: 'Trap card! It says “no running indoors”.', zh: '陷阱卡！上面写着：走廊里禁止奔跑。' },
  { en: 'Spell card. Draw two cards. They are both this card.', zh: '魔法卡：抽两张。抽出来两张还是它。' },
  { en: 'A monster with 300 attack and a very confident look.', zh: '一只攻击力三百的怪兽，眼神非常自信。' },
  { en: 'The card you needed. You always knew it would be.', zh: '就是现在最需要的那张。你早就知道会是它。' },
  { en: 'One fifth of something very large.', zh: '某个很大的家伙的五分之一。' },
]
