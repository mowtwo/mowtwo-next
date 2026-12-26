import type { L } from '../i18n/types.ts'
import type { FormId } from './game.ts'

/** The shapes within a change: the same warrior, another way of moving. Pure data; the first is where you begin. */
export type Shape = { name: L; hex?: string; /** times walking speed */ quick: number; flies?: true; /** water does not slow it */ swims?: true; /** on four feet: nobody rides, nothing in the hands */ four?: true; /** what is shouted on the way in */ cry?: L }
const plain: Shape = { name: { en: 'First shape', zh: '初始形' }, quick: 1.35 }
export const SHAPES: Record<FormId, Shape[]> = {
  flame: [{ name: { en: 'Human shape', zh: '人形' }, quick: 1.35 }, { name: { en: 'Beast shape', zh: '兽形' }, hex: '#ff4a2c', quick: 1.5, flies: true }],
  light: [{ name: { en: 'Human shape', zh: '人形' }, quick: 1.35 }, { name: { en: 'Beast shape', zh: '兽形' }, hex: '#9fd0ff', quick: 2.1, four: true }],
  beetle: [plain, { name: { en: 'Gale shape', zh: '疾风形' }, hex: '#4a86ea', quick: 2 }, { name: { en: 'Thunder shape', zh: '雷霆形' }, hex: '#f2cc5a', quick: 1.35 }],
  sun: [plain, { name: { en: 'Machine shape', zh: '机械形' }, hex: '#ff8a2c', quick: 1.1 }, { name: { en: 'Water shape', zh: '流水形' }, hex: '#4a90f0', quick: 1.8, swims: true }],
  giant: [{ ...plain, name: { en: 'Mixed type', zh: '复合型' }, flies: true }, { name: { en: 'Power type', zh: '强力型' }, hex: '#ff5a4a', quick: 1.2, flies: true }, { name: { en: 'Sky type', zh: '空中型' }, hex: '#8a8cff', quick: 2, flies: true }],
  horn: [{ ...plain, flies: true }],
  armor: [
    { name: { en: 'Fire dragon', zh: '火龙' }, quick: 1.4 }, { name: { en: 'Wind eagle', zh: '飞鹰' }, hex: '#5a9aff', quick: 1.8, flies: true }, { name: { en: 'Black rhino', zh: '铁犀' }, hex: '#b4c0d0', quick: 1.15, swims: true },
    { name: { en: 'Earth tiger', zh: '猛虎' }, hex: '#f0a83a', quick: 1.6 }, { name: { en: 'Snow hound', zh: '雪犬' }, hex: '#bfe8ff', quick: 1.7 }, { name: { en: 'The Emperor', zh: '帝王' }, hex: '#ffd84a', quick: 2, flies: true, swims: true },
  ],
  asura: [{ name: { en: 'Fire', zh: '火相' }, hex: '#ff6a3a', quick: 1.5 }, { name: { en: 'Wind', zh: '风相' }, hex: '#5ae0b0', quick: 2.1 }, { name: { en: 'Thunder', zh: '雷相' }, hex: '#b08aff', quick: 1.7, flies: true }],
  mask: [{ name: { en: 'As he is', zh: '始解大刀' }, quick: 1.5, cry: { en: 'The hair is natural. Everybody asks, nobody believes it', zh: '头发是天生的，谁问都这么说，没人信' } }, 
    { name: { en: 'All of the sword', zh: '万解' }, quick: 1.9, cry: { en: 'BAN… you know the rest!', zh: '万——解！' } }, { name: { en: 'The mask', zh: '面具' }, hex: '#ffd23a', quick: 2, cry: { en: 'Eleven seconds. We agreed', zh: '面具拉下来，说好就十一秒' } },
    { name: { en: 'The bull', zh: '牛头' }, hex: '#ff8a2c', quick: 2.2, flies: true, cry: { en: 'Nobody is driving', zh: '现在没人在控制他了' } }, { name: { en: 'Blue blood', zh: '灭却师' }, hex: '#6ac8ff', quick: 1.9, flies: true, cry: { en: 'It turns out there were two swords', zh: '原来一直是两把刀' } },
    { name: { en: 'The last king', zh: '最终灵王' }, hex: '#e8e4ff', quick: 2.2, flies: true, cry: { en: 'Everything he ever was, all at once', zh: '死神、虚、灭却师，全都是我' } },
  ],
  drake: [{ name: { en: 'As he is', zh: '队长' }, quick: 1.45, cry: { en: 'It is CAPTAIN. And I am not in primary school', zh: '叫队长。还有，我不是小学生' } }, { name: { en: 'Wings of ice', zh: '万解·冰龙' }, quick: 1.7, flies: true, cry: { en: 'BAN… sit down, dragon!', zh: '万解！冰龙，坐稳了！' } }, { name: { en: 'Grown up at last', zh: '完全体' }, hex: '#e8fbff', quick: 1.9, flies: true, cry: { en: 'The last petal fell. He is tall now', zh: '花瓣掉完了，他终于长高了' } }],
  tails: [{ name: { en: 'As he is', zh: '普通' }, quick: 1.6, cry: { en: 'Arms back, and run.', zh: '双手往后一甩，跑起来' } }, { name: { en: 'Toad sage', zh: '仙人模式' }, quick: 1.6, cry: { en: 'He sat still for five minutes. A record', zh: '坐着不动五分钟，破纪录了' } }, { name: { en: 'Three tails', zh: '三尾' }, hex: '#ff5a3a', quick: 2.1, cry: { en: 'One, two, three. Stand back', zh: '一条、两条、三条，都离远点' } }, { name: { en: 'Nine tails', zh: '九尾' }, hex: '#ffc23a', quick: 2.3, flies: true, cry: { en: 'They are friends now', zh: '他和狐狸和好了' } }],
  gears: [{ name: { en: 'As he is', zh: '普通' }, quick: 1.45, cry: { en: 'Looking for a treasure, and for lunch.', zh: '找宝藏，顺便找肉吃' } }, 
    { name: { en: 'Second gear', zh: '二挡' }, hex: '#ff9a8a', quick: 2.1, cry: { en: 'Second gear. Mind the steam', zh: '二挡！小心烫' } }, { name: { en: 'Third gear', zh: '三挡' }, hex: '#ffc48a', quick: 1.3, cry: { en: 'Blow into the thumb. Third gear!', zh: '往大拇指里吹气，三挡！' } },
    { name: { en: 'Fourth gear', zh: '四挡' }, hex: '#c83a4a', quick: 1.9, flies: true, cry: { en: 'Fourth gear. He cannot stand still', zh: '四挡！他停不下来，一直在弹' } }, { name: { en: 'Fifth gear', zh: '五挡' }, hex: '#f4f0ff', quick: 2.1, flies: true, cry: { en: 'Boom-da-da. Boom-da-da', zh: '咚哒哒，咚哒哒，尼卡来了！' } },
  ],
  fairy: [{ name: { en: 'Pink slacker', zh: '摸仙小粉' }, quick: 1.4, flies: true }, { name: { en: 'Blue slacker', zh: '摸仙小蓝' }, hex: '#6ab4ff', quick: 1.7, flies: true }, { name: { en: 'Black slacker', zh: '黑摸仙' }, hex: '#b06aff', quick: 1.4, flies: true }],
  sin: [
    { name: { en: 'Pride', zh: '傲慢' }, hex: '#ffd23a', quick: 1.6, flies: true, cry: { en: 'You may look. From down there', zh: '准你看我，站那儿看就行' } }, { name: { en: 'Greed', zh: '贪婪' }, hex: '#8aff8a', quick: 1.4, cry: { en: 'Mine. That too. What is that? Mine', zh: '这个我的，那个也是我的' } },
    { name: { en: 'Sloth', zh: '懒惰' }, hex: '#8ab4ff', quick: 0.7, flies: true, cry: { en: 'Five more minutes. I will float there', zh: '再躺五分钟……飘过去算了' } }, { name: { en: 'Envy', zh: '嫉妒' }, hex: '#7ae0a0', quick: 1.7, swims: true, cry: { en: 'Why does HE get one', zh: '凭什么他有我没有' } },
    { name: { en: 'Wrath', zh: '暴怒' }, hex: '#ff4a2a', quick: 2.1, cry: { en: 'I AM CALM', zh: '我没生气！！！' } }, { name: { en: 'Lust', zh: '色欲' }, hex: '#ff7ab0', quick: 1.5, flies: true, cry: { en: 'They looked at me. We are getting married', zh: '他看了我一眼，孩子名字都想好了' } },
    { name: { en: 'Gluttony', zh: '暴食' }, hex: '#ffa05a', quick: 1.15, cry: { en: 'The diet starts tomorrow', zh: '明天再减肥' } },
  ],
  moon: [{ name: { en: 'As he is', zh: '普通' }, quick: 1.55, cry: { en: 'The strap between the knees is fashion. Do not ask.', zh: '两条裤腿中间绑根带子，是潮流，别问' } }],
  gold: [{ name: { en: 'As he is', zh: '黑发' }, quick: 1.5, flies: true, cry: { en: 'Hungry again. Then training.', zh: '又饿了，吃完再练' } }, { name: { en: 'Golden hair', zh: '金发' }, hex: '#ffd23d', quick: 1.6, flies: true, cry: { en: 'He heard what you said. His hair went up', zh: '气炸了，头发也炸了！' } }, { name: { en: 'Hair to the waist', zh: '长发' }, quick: 1.6, flies: true }, { name: { en: 'Blue hair', zh: '蓝发' }, hex: '#4fd0ff', quick: 1.9, flies: true }],
}
export type Modes = Partial<Record<FormId, number>>
export const shapeOf = (form: FormId, modes: Modes): Shape => SHAPES[form][modes[form] ?? 0] ?? SHAPES[form][0]
export const nextShape = (form: FormId, modes: Modes): Modes => ({ ...modes, [form]: ((modes[form] ?? 0) + 1) % SHAPES[form].length })
export function cleanModes(x: unknown): Modes {
  const s = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>
  return Object.fromEntries((Object.keys(SHAPES) as FormId[]).filter((f) => Number.isInteger(s[f]) && (s[f] as number) > 0 && (s[f] as number) < SHAPES[f].length).map((f) => [f, s[f]]))
}
