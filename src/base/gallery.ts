import type { L } from '../i18n/types.ts'

/** The hero wall: what stands where, and one line about each. No names: you know them or you ask. */
export const WALL = { x: 9.3, z: 2.7 }
export const GIANT_Y = 0.78
const MASK_Y = [2.36, 1.86]
type V3 = [number, number, number]
/** place on the wall, seen from the front: along it, and up */
export const giantAt = (i: number): [number, number] => [(i - 2.5) * 0.68, GIANT_Y]
export const maskAt = (i: number): [number, number] => [((i % 12) - 5.5) * 0.345, MASK_Y[Math.floor(i / 12)]]
const seen = ([a, y]: [number, number], up: number, far: number): { look: V3; eye: V3 } => ({ look: [WALL.x - 0.15, y + up, WALL.z + a], eye: [WALL.x - 0.15 - far, y + up + 0.06, WALL.z + a] })

export const GIANTS: L[] = [
  { en: 'The first. He came in 1966 and could only ever stay three minutes.', zh: '第一位。一九六六年来的，每次只能待三分钟。' },
  { en: 'The blade on his head takes off by itself, and comes back by itself.', zh: '头上那片刀会自己飞出去，办完事再自己飞回来。' },
  { en: 'Three colours for three ways to fight. Thirty million years old, and still the one a whole generation drew in class.', zh: '三种颜色，三种打法。三千万年前的光，也是一代人上课时偷偷画的那一位。' },
  { en: 'His manners need work. His heart does not.', zh: '说话有点没大没小，打起架来比谁都认真。' },
  { en: 'He borrows the light of two who came before, and always asks nicely.', zh: '借两位前辈的光，合成自己的样子，每次都很有礼貌。' },
  { en: 'Those eyes look like trouble, and so does his family. He chose to be a hero anyway.', zh: '眼神很凶，家里的事也很复杂，但他自己选了当英雄。' },
]
export const MASKS: L[] = [
  { en: 'He fights so that everyone can keep smiling. His own smile comes with a thumbs-up.', zh: '他战斗只为了让大家都能笑，自己笑的时候会竖起大拇指。' },
  { en: 'Two horns on ordinary days. Six when it matters.', zh: '平时两根角，认真起来会打开成六根。' },
  { en: 'There is a world inside the mirror. Thirteen go in; one gets a wish.', zh: '镜子里还有一个世界。十三个人进去，只有一个人能许愿。' },
  { en: 'Dial the same number three times, then press enter.', zh: '变身要先拨号：同一个数字按三下，再按确认。' },
  { en: 'He keeps monsters in playing cards, one to a card.', zh: '他把怪物封进扑克牌里，一张一个。' },
  { en: 'No eyes on this one. Drumsticks, purple, and training every single day.', zh: '这一位没有眼睛。紫色，拿鼓棒，靠的是天天锻炼。' },
  { en: 'He walks the path of heaven. This morning it led to the tofu shop.', zh: '他说自己走的是天之道，今天早上这条道通往豆腐店。' },
  { en: 'Unluckiest man alive, four loud lodgers in his head, and a train that runs on time itself.', zh: '全世界最倒霉的人，脑子里住着四个吵架的房客，坐一列在时间里跑的火车。' },
  { en: 'Violin by day. By night, a bat with a taste for the dramatic.', zh: '白天做小提琴，晚上是一只很讲究出场的蝙蝠。' },
  { en: 'Just passing through. He can be any of the nine before him.', zh: '他说自己只是路过，却能变成前面的每一位。' },
  { en: 'Two people, one body, one half each. Between them, one whole detective.', zh: '两个人合成一个，一半绿一半黑，加起来刚好是一位侦探。' },
  { en: 'Three coins: head, arms, legs. All he owns is a clean pair of pants for tomorrow.', zh: '三枚硬币，头、手、脚各一枚。全部家当是明天要穿的内裤。' },
  { en: 'A transfer student with a rocket for a head. Goal: be friends with the entire school.', zh: '转学生，脑袋像火箭，目标是和全校每个人做朋友。' },
  { en: 'Rings on his fingers, a doughnut in his hand. He calls himself the last hope.', zh: '手上戴戒指，嘴里吃甜甜圈，他说自己是最后的希望。' },
  { en: 'An orange fell out of the sky, onto his head, and opened into armour.', zh: '天上掉下来一个橙子，扣在头上，打开就是铠甲。' },
  { en: 'The one who came by car.', zh: '别人骑车，他开车来的。' },
  { en: 'He died once. Then he put on the coat of somebody great and got back to work.', zh: '他死过一次，披上伟人的外套，又回来上班了。' },
  { en: 'Doctor, gamer, pink hair. No continues left, and no need for any.', zh: '医生，也是打游戏的天才，头发是粉色的，而且不需要续关。' },
  { en: 'Rabbit and tank. On paper it should not work, and it is the best match of all.', zh: '兔子配坦克。听起来不搭，偏偏是最佳组合。' },
  { en: 'A clock for a face, stopped at ten past ten. He was always going to be king.', zh: '脸上是一块表，停在十点十分。他从小就说自己要当王。' },
  { en: 'A grasshopper in a suit. Runs a company, and tells terrible jokes.', zh: '穿西装的蚱蜢，是一位社长，笑话很冷。' },
  { en: 'A white fox who plays to win, and usually has already.', zh: '一只白狐狸，来参加游戏，而且通常已经赢了。' },
  { en: 'He collects cards at school and makes gold out of friendship. More or less.', zh: '在学校里收集卡片的炼金术师，练出来的多半是友情。' },
  { en: 'He changes by eating sweets. Every lunch break was training for this.', zh: '靠吃零食变身。小时候每个课间，原来都是在训练。' },
]
export const giantSees = GIANTS.map((_, i) => seen(giantAt(i), 0.36, 1.25))
export const maskSees = MASKS.map((_, i) => seen(maskAt(i), 0.2, 0.82))

/** five machines that become one: `k` runs 0 … 1 while they do */
export class Combine {
  on = false
  k = 0
  /** how many have locked in so far */
  locked = 0
  toggle() {
    this.on = !this.on
  }
  /** each part's own progress */
  part(i: number) {
    const u = Math.max(0, Math.min(1, (this.k - i * 0.155) / 0.38))
    return u * u * (3 - 2 * u)
  }
  step(dt: number): 'lock' | 'done' | null {
    const was = this.k
    this.k = Math.max(0, Math.min(1, this.k + (this.on ? dt : -dt * 1.6) / 4))
    const n = [0, 1, 2, 3, 4].filter((i) => this.part(i) >= 1).length
    const more = n > this.locked
    this.locked = n
    if (was < 1 && this.k >= 1) return 'done'
    return more && n < 5 ? 'lock' : null
  }
}
