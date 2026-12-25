import type { L } from '../i18n/types.ts'
import type { FormId, HeroId } from './game.ts'

/** Everyone you can be: what they are called here, what they say when you put them on, and which little body the helper flies with. */
export type Person = { name: L; say: L; kit: 'tin' | 'mole' | 'elf' | 'nova'; color: string; /** what this one, and at first only this one, can turn into */ form?: FormId }
export const PEOPLE: Record<HeroId, Person> = {
  tin: { name: { en: 'Biscuit-tin robot', zh: '饼干盒机器人' }, say: { en: 'Wound up this morning. Good until supper.', zh: '早上刚上过发条，能走到晚饭' }, kit: 'tin', color: '#4fb4c4' },
  mole: { name: { en: 'Well-digging badger', zh: '挖井獾' }, say: { en: 'Best view in town: from below.', zh: '最好的风景在地底下' }, kit: 'mole', color: '#ffc93c' },
  elf: { name: { en: 'Bat at night school', zh: '夜校蝙蝠生' }, say: { en: 'These ears hear class ending three rooms away.', zh: '这对耳朵，隔三间教室都能听到下课铃' }, kit: 'elf', color: '#8a66e0' },
  nova: { name: { en: 'Comet paper round', zh: '彗星送报员' }, say: { en: 'Tomorrow’s paper, today. Do not read the last page.', zh: '明天的报纸今天就到，最后一页先别看' }, kit: 'nova', color: '#2f7fe0' },
  goggles: { name: { en: 'Kite kid', zh: '放风筝的孩子' }, say: { en: 'It is stuck in a tree. The good tree.', zh: '又挂树上了，还好是那棵好爬的' }, kit: 'mole', color: '#ff9a3a', form: 'flame' },
  catcher: { name: { en: 'Postie with a following', zh: '带队的邮差' }, say: { en: 'Eleven letters, four cats, one goose.', zh: '今天送了十一封信，身后跟了四只猫一只鹅' }, kit: 'elf', color: '#e8322c' },
  duel: { name: { en: 'Card player from under the bridge', zh: '桥洞牌手' }, say: { en: 'The crown is made of losing hands. It is a tall crown.', zh: '这顶纸冠是用输掉的牌折的，所以特别高' }, kit: 'nova', color: '#c04ad0' },
  sage: { name: { en: 'Zhuge Liang', zh: '诸葛亮' }, say: { en: 'He looks at the stars before he draws.', zh: '先观星，再摸牌' }, kit: 'elf', color: '#7fd0c0' },
  biker: { name: { en: 'Bicycle mender', zh: '修车师傅' }, say: { en: 'It only needs oil. Everything only needs oil.', zh: '上点油就好了。什么事都是上点油就好了' }, kit: 'nova', color: '#2f9a5a', form: 'sun' },
  scout: { name: { en: 'Night watch', zh: '巡夜人' }, say: { en: 'All quiet. That is how you know I was here.', zh: '一夜没事，说明我来过了' }, kit: 'nova', color: '#e04a3a', form: 'horn' },
  ninja: { name: { en: 'Supper runner', zh: '跑步送餐员' }, say: { en: 'Still hot. Do not ask about the soup.', zh: '还是热的。汤的事先别问' }, kit: 'elf', color: '#ff8a1e' },
  pirate: { name: { en: 'Canal boatman', zh: '撑船人' }, say: { en: 'The canal is slow. So am I. We get there together.', zh: '水走得慢，我也走得慢，刚好一起到' }, kit: 'mole', color: '#ffcf4a' },
  fighter: { name: { en: 'Noodle apprentice', zh: '面馆学徒' }, say: { en: 'Kneaded for three years. Next year: noodles.', zh: '揉了三年面，明年就能学拉面了' }, kit: 'nova', color: '#ff8a2a', form: 'gold' },
  jumper: { name: { en: 'Bouncing coach', zh: '弹簧鞋教练' }, say: { en: 'Knees soft, chin up, mind the lamp.', zh: '膝盖放松，下巴抬高，小心头顶的灯' }, kit: 'mole', color: '#e02a26' },
  sword: { name: { en: 'Forest warden', zh: '护林员' }, say: { en: 'The nest in the hat was not my idea.', zh: '帽子上那个窝，不是我同意的' }, kit: 'elf', color: '#4ab06a' },
  pioneer: { name: { en: 'Pioneer', zh: '拓荒宇航员' }, say: { en: 'Oxygen full. One more trip.', zh: '氧气满格，再跑一趟' }, kit: 'tin', color: '#ff8a4a' },
  carton: { name: { en: 'Cardboard robot', zh: '纸箱机器人' }, say: { en: 'Afraid of rain. Of nothing else.', zh: '什么都不怕，就怕下雨' }, kit: 'tin', color: '#d8a868' },
  sheet: { name: { en: 'Somebody in a sheet', zh: '披床单的人' }, say: { en: 'Boo. Mind the shoelaces.', zh: '呜——小心鞋带' }, kit: 'elf', color: '#e8eefc' },
  frog: { name: { en: 'Mr Frog', zh: '青蛙先生' }, say: { en: 'Good evening. Has anyone seen a fly?', zh: '晚上好，请问有苍蝇吗' }, kit: 'mole', color: '#5ac04a' },
  cube: { name: { en: 'Building-block person', zh: '积木人' }, say: { en: 'Fell over this morning. Was put back in a different order', zh: '早上散架了一次，拼回来好像少了一块' }, kit: 'tin', color: '#e8b04a' },
  doc: { name: { en: 'Muddled inventor', zh: '迷糊发明家' }, say: { en: 'It works. I only forget what it is for', zh: '做是做出来了，就是忘了要干嘛用' }, kit: 'nova', color: '#d8a03a' },
  boy: { name: { en: 'Raincoat apprentice', zh: '雨衣小学徒' }, say: { en: 'It is not raining yet. YET', zh: '现在没下雨，不代表等下不会下' }, kit: 'mole', color: '#37a4ab' },
}
