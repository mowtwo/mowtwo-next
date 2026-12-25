import type { L } from '../i18n/types.ts'

/** The arena's rules, free of rendering: a cart to escort, a chest to open, a cow to leave alone. */

/** the cart's way: an arc round the front of the middle, from one door to the other */
export const TRACK = { r: 6.9, from: -58, to: 58 }
export const cartAt = (u: number): [number, number, number] => {
  const a = ((TRACK.from + (TRACK.to - TRACK.from) * u) * Math.PI) / 180
  return [Math.sin(a) * TRACK.r, Math.cos(a) * TRACK.r, a + Math.PI / 2]
}
export const REACH = 2.1
export class Cart {
  /** 0 at the first door, 1 at the second */
  u = 0
  /** seconds since anybody stood by it */
  alone = 0
  /** seconds left of celebrating */
  party = 0
  /** going home by itself after a win */
  home = false
  /** `near`: somebody is pushing. Tells you when something starts, or is won. */
  step(dt: number, near: boolean): 'off' | 'won' | null {
    if (this.party > 0) {
      this.party -= dt
      if (this.party <= 0) this.home = true
      return null
    }
    if (this.home) {
      this.u = Math.max(0, this.u - dt * 0.2)
      if (!this.u) this.home = false
      return null
    }
    if (!near) {
      this.alone += dt
      // left alone it waits a little, then rolls back
      if (this.alone > 3) this.u = Math.max(0, this.u - dt * 0.03)
      return null
    }
    const start = this.alone > 3 && this.u < 0.02
    this.alone = 0
    this.u = Math.min(1, this.u + dt * 0.08)
    if (this.u < 1) return start ? 'off' : null
    this.party = 7
    return 'won'
  }
}

export type Grade = 'plain' | 'magic' | 'rare' | 'set' | 'legend'
export const GRADES: Record<Grade, { odds: number; color: [number, number, number]; name: L; finds: L[] }> = {
  plain: { odds: 34, color: [1.3, 1.3, 1.3], name: { en: 'Common', zh: '普通' }, finds: [
    { en: 'A left glove. Only the left', zh: '一只左手套，只有左手' },
    { en: 'A cracked wooden sword', zh: '开裂的木剑' },
    { en: 'Half a scroll. The useful half is missing', zh: '半张卷轴，有用的那半不见了' },
  ] },
  magic: { odds: 32, color: [0.5, 0.9, 2.8], name: { en: 'Magic', zh: '魔法' }, finds: [
    { en: 'Boots of slightly faster walking', zh: '走得稍微快一点的靴子' },
    { en: 'A ring that glows when it rains', zh: '下雨会亮的戒指' },
    { en: 'A shield with somebody else’s name on it', zh: '刻着别人名字的盾牌' },
  ] },
  rare: { odds: 20, color: [2.6, 2.2, 0.4], name: { en: 'Rare', zh: '稀有' }, finds: [
    { en: 'A helmet two levels too high for you', zh: '差两级才能戴的头盔' },
    { en: 'A superb staff. You are not a wizard', zh: '极品法杖，可惜你不是法师' },
  ] },
  set: { odds: 9, color: [0.5, 2.5, 0.7], name: { en: 'Set', zh: '套装' }, finds: [
    { en: 'Set belt, 1 of 6. The one you already have', zh: '套装腰带 1/6，正好是你已经有的那件' },
    { en: 'Set boots, 5 of 6. The last piece never drops', zh: '套装靴子 5/6，最后一件永远不掉' },
  ] },
  legend: { odds: 5, color: [2.9, 1.2, 0.25], name: { en: 'Legendary', zh: '传说' }, finds: [
    { en: 'A summer holiday with the computer all to yourself', zh: '一整个没人跟你抢电脑的暑假' },
    { en: 'The night the whole dormitory went online together', zh: '整个宿舍一起开黑的那个晚上' },
  ] },
}
export function drop(roll: number, pick: number): { grade: Grade; find: L } {
  let left = roll * 100
  for (const [grade, g] of Object.entries(GRADES) as [Grade, (typeof GRADES)[Grade]][]) {
    left -= g.odds
    if (left < 0) return { grade, find: g.finds[Math.floor(pick * g.finds.length)] }
  }
  return { grade: 'plain', find: GRADES.plain.finds[0] }
}
/** poke her three times and her friends come */
export const MOOS: L[] = [
  { en: 'Moo.', zh: '哞。' },
  { en: 'Moo? There is nothing behind her. Please stop.', zh: '哞？她后面什么都没有，别再点了。' },
]
export const HERD = 45
export class Arena {
  cart = new Cart()
  /** what the chest last gave, and how long ago */
  loot: { grade: Grade; t: number } | null = null
  moos = 0
  /** seconds the herd stays */
  herd = 0
  poke(): 'moo' | 'herd' | 'busy' {
    if (this.herd > 0) return 'busy'
    if (++this.moos < 3) return 'moo'
    this.moos = 0
    this.herd = HERD
    return 'herd'
  }
}
