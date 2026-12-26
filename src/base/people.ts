import type { L } from '../i18n/types.ts'
import type { FormId, HeroId } from './game.ts'

/** Everyone you can be: what they are called here, what they say when you put them on, and which little body the helper flies with. */
export type Person = { name: L; say: L; kit: 'tin' | 'mole' | 'elf' | 'nova'; color: string; /** what this one, and at first only this one, can turn into */ form?: FormId }
export const PEOPLE: Record<HeroId, Person> = {
  tin: { name: { en: 'Tin robot', zh: '铁皮机器人' }, say: { en: 'Two whistles from the valve. All set.', zh: '头顶的阀门响两声，准备好了' }, kit: 'tin', color: '#4fb4c4' },
  mole: { name: { en: 'Mole', zh: '地鼠人' }, say: { en: 'Best view in town: from below.', zh: '最好的风景在地底下' }, kit: 'mole', color: '#ffc93c' },
  elf: { name: { en: 'Pointy ears', zh: '尖耳朵人' }, say: { en: 'These ears hear class ending three rooms away.', zh: '这对耳朵，隔三间教室都能听到下课铃' }, kit: 'elf', color: '#8a66e0' },
  nova: { name: { en: 'Cosmic hero', zh: '宇宙英雄' }, say: { en: 'The scarf moves, wind or no wind.', zh: '有没有风，围巾都会飘' }, kit: 'nova', color: '#2f7fe0' },
  goggles: { name: { en: 'The kid with goggles', zh: '护目镜少年' }, say: { en: 'That summer camp lasted a very long time.', zh: '那年夏令营，过了好久好久' }, kit: 'mole', color: '#ff9a3a', form: 'flame' },
  catcher: { name: { en: 'The kid in the cap', zh: '戴帽子的训练家' }, say: { en: 'Turn the cap round. Now it is serious.', zh: '帽子一转，就要认真了' }, kit: 'elf', color: '#e8322c' },
  duel: { name: { en: 'The duelist', zh: '决斗者' }, say: { en: 'Hair like that deserves its own card.', zh: '光这个发型就值一张卡' }, kit: 'nova', color: '#c04ad0' },
  sage: { name: { en: 'Zhuge Liang', zh: '诸葛亮' }, say: { en: 'He looks at the stars before he draws.', zh: '先观星，再摸牌' }, kit: 'elf', color: '#7fd0c0' },
  biker: { name: { en: 'White jacket', zh: '白夹克青年' }, say: { en: 'Left arm out, a turn, and the belt lights up.', zh: '左手一挥，一转身，腰带就亮了' }, kit: 'nova', color: '#2f9a5a', form: 'sun' },
  scout: { name: { en: 'Patrol cadet', zh: '巡逻队员' }, say: { en: 'Carries a badge. Never says what it is for.', zh: '身上总带着一枚徽章，从来不说有什么用' }, kit: 'nova', color: '#e04a3a', form: 'horn' },
  ninja: { name: { en: 'Orange ninja', zh: '橙衣忍者' }, say: { en: 'Arms back, and run.', zh: '双手往后一甩，跑起来' }, kit: 'elf', color: '#ff8a1e' },
  pirate: { name: { en: 'Straw hat', zh: '草帽船长' }, say: { en: 'Looking for a treasure, and for lunch.', zh: '找宝藏，顺便找肉吃' }, kit: 'mole', color: '#ffcf4a' },
  fighter: { name: { en: 'Martial artist', zh: '武道家' }, say: { en: 'Hungry again. Then training.', zh: '又饿了，吃完再练' }, kit: 'nova', color: '#ff8a2a', form: 'gold' },
  jumper: { name: { en: 'Jumping plumber', zh: '会跳的水管工' }, say: { en: 'Has not fixed a pipe in years.', zh: '好多年没修过水管了' }, kit: 'mole', color: '#e02a26' },
  sword: { name: { en: 'Forest swordsman', zh: '林间剑士' }, say: { en: 'Came in to break the pots.', zh: '进屋先把罐子砸了' }, kit: 'elf', color: '#4ab06a' },
  pioneer: { name: { en: 'Pioneer', zh: '拓荒宇航员' }, say: { en: 'Oxygen full. One more trip.', zh: '氧气满格，再跑一趟' }, kit: 'tin', color: '#ff8a4a' },
  carton: { name: { en: 'Cardboard robot', zh: '纸箱机器人' }, say: { en: 'Afraid of rain. Of nothing else.', zh: '什么都不怕，就怕下雨' }, kit: 'tin', color: '#d8a868' },
  sheet: { name: { en: 'Somebody in a sheet', zh: '披床单的人' }, say: { en: 'Boo. Mind the shoelaces.', zh: '呜——小心鞋带' }, kit: 'elf', color: '#e8eefc' },
  frog: { name: { en: 'Mr Frog', zh: '青蛙先生' }, say: { en: 'Good evening. Has anyone seen a fly?', zh: '晚上好，请问有苍蝇吗' }, kit: 'mole', color: '#5ac04a' },
  cube: { name: { en: 'Building-block person', zh: '积木人' }, say: { en: 'Fell over this morning. Was put back in a different order', zh: '早上散架了一次，拼回来好像少了一块' }, kit: 'tin', color: '#e8b04a' },
  doc: { name: { en: 'Muddled inventor', zh: '迷糊发明家' }, say: { en: 'It works. I only forget what it is for', zh: '做是做出来了，就是忘了要干嘛用' }, kit: 'nova', color: '#d8a03a' },
  crimson: { name: { en: 'Red hair, crescent moon', zh: '红发月牙' }, say: { en: 'The strap between the knees is fashion. Do not ask.', zh: '两条裤腿中间绑根带子，是潮流，别问' }, kit: 'nova', color: '#c8283c' },
  reaper: { name: { en: 'Orange hair, enormous blade', zh: '橘子头死神' }, say: { en: 'The hair is natural. Everybody asks, nobody believes it', zh: '头发是天生的，谁问都这么说，没人信' }, kit: 'nova', color: '#ff8a2c', form: 'mask' },
  frost: { name: { en: 'The small captain of ice', zh: '冰龙小队长' }, say: { en: 'It is CAPTAIN. And I am not in primary school', zh: '叫队长。还有，我不是小学生' }, kit: 'elf', color: '#8fd8f0' },
  boy: { name: { en: 'Raincoat apprentice', zh: '雨衣小学徒' }, say: { en: 'It is not raining yet. YET', zh: '现在没下雨，不代表等下不会下' }, kit: 'mole', color: '#37a4ab' },
}
