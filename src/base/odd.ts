import type { L } from '../i18n/types.ts'
import type { Life, News } from './life.ts'
import { signIn } from './life.ts'

/**
 * Things in the old quiet places that used to be only for reading. Each now does what it always
 * said it did. Rules only: what cannot be said in numbers comes back as a word for Base.
 */
export type OddId = 'wish' | 'can' | 'drum' | 'peach' | 'resin' | 'grass' | 'egg' | 'brew' | 'sword' | 'dial' | 'sky' | 'craft' | 'home' | 'sit'
export type Does = 'fast' | 'leap' | 'grass' | 'hatch' | 'brew' | 'dial' | 'sky' | 'craft' | 'home' | 'sit'
/** seconds until it does it again; before that it only talks */
export const REST: Partial<Record<OddId, number>> = { drum: 30, peach: 180, resin: 60, grass: 18 }
const none: L[] = [
  { en: 'The pond has it under review. Three to five working days', zh: '许愿池：已受理，三到五个工作日内回复' },
  { en: 'Plop. Somebody down there says thank you', zh: '扑通一声，底下有人说了句「谢谢老板」' },
  { en: 'A frog wishes for the same thing', zh: '有只青蛙说，它许的也是这个' },
  { en: '“Rich” is taken. Please choose another wish', zh: '「暴富」这个愿望已被占用，请换一个' },
]
const cans: { does?: Does; say: L }[] = [
  { does: 'fast', say: { en: 'Coffee, extra strong. You can hear colours', zh: '特浓咖啡。喝完能听见颜色，跑得飞快' } },
  { does: 'leap', say: { en: 'Something fizzy. It wants to go up', zh: '气太足的汽水。人也跟着往上冒，跳得更高了' } },
  { say: { en: 'Warm water. The machine worries about you', zh: '一罐热水。机器说：多喝热水' } },
]
export function odd(life: Life, id: OddId, roll: number, now: number): { news?: News; does?: Does; /** say your lines as well */ talk?: true } {
  const plus = (n: number, say: L, sound: News['sound'] = 'coin', big = false): News => ({ life: { ...life, shells: Math.max(0, Math.min(99_999, life.shells + n)) }, say, sound, big })
  const poor: News = { life, sound: 'miss', say: { en: 'One shell, please. You have none', zh: '要一个 M2 Coin，你一个都没有' } }
  if (id === 'wish') {
    if (life.shells < 1) return { news: poor }
    if (roll < 0.004) return { news: plus(65, { en: 'Granted! 66 M2 Coin, thrown back at you', zh: '愿望成真！池子把 66 M2 Coin 砸了回来' }, 'win', true) }
    if (roll < 0.14) return { news: plus(2, { en: 'Your change: 3 M2 Coin', zh: '许愿池找零：3 M2 Coin' }) }
    return { news: plus(-1, none[Math.floor(roll * 97) % none.length], 'splash') }
  }
  if (id === 'can') {
    if (life.shells < 1) return { news: poor }
    const c = cans[Math.min(2, Math.floor(roll * 3))]
    return { news: plus(-1, c.say, 'pop'), does: c.does }
  }
  if (id === 'drum') return { news: { life, sound: 'boom', say: { en: 'The drum says run', zh: '战鼓一响，腿就自己跑起来了' } }, does: 'fast' }
  if (id === 'peach') return { news: { life: { ...life, larder: { ...life.larder, fruit: Math.min(99, (life.larder.fruit ?? 0) + 2) } }, sound: 'shake', say: { en: 'Two peaches for the pot. Whose brother are you now?', zh: '摘了两个桃，可以下锅。现在咱俩算结拜了' } } }
  if (id === 'resin') return { news: { life: { ...life, stuff: { ...life.stuff, resin: Math.min(99, (life.stuff.resin ?? 0) + 1) } }, sound: 'pick', say: { en: 'One block of resin. The rest of the tree stays up', zh: '挖走一块，得到树脂 1 份。树还是浮在那儿' } } }
  if (id === 'sword') { const s = signIn(life, now); return s.again ? { talk: true, news: { life, say: { en: `Signed in today. ${s.n} in a row`, zh: `今天已经签过了，连续 ${s.n} 天` } } } : { news: s.news } }
  if (id === 'egg') return roll < 0.34 ? { does: 'hatch' } : { news: { life, sound: 'pop', say: roll < 0.7 ? { en: 'It rolled over. Rock it again', zh: '它翻了个身。再摇摇' } : { en: 'Something in there told you to be gentle', zh: '里面有个声音说：轻点' } } }
  return id === 'sit' ? { does: 'sit', talk: true } : { does: id }
}
