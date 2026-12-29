import type { L } from '../i18n/types.ts'
import { AGAIN, RIVAL_IDS } from './meet.ts'
import { ELS, LINES, type LineId, type Mon, nameOf, type Stage, stageOf } from './mon.ts'

/**
 * Two things, one dish. They stand where they are and run at each other; whoever is pushed over the
 * rim, or stops first, has lost. No turns, no moves to choose: one key, at the right moment.
 */
export type Kind = 'top' | 'ball' | 'yoyo'
export type Piece = { id: string; kind: Kind; name: L; color: string; trim: string; /** how hard to move, how hard it hits, how long it lasts */ mass: number; dash: number; stay: number; /** who it is */ mon?: { line: LineId; stage: Stage } }
const p = (kind: Kind, id: string, zh: string, en: string, color: string, trim: string, mass: number, dash: number, stay: number): Piece => ({ id, kind, name: { zh, en }, color, trim, mass, dash, stay })
export const PIECES: Piece[] = [
  p('top', 'azure', '青龙', 'Azure Dragon', '#2f7ad8', '#c8e4ff', 5, 6, 6), p('top', 'tiger', '白虎', 'White Tiger', '#e8ecf0', '#3ac86a', 4, 9, 4), p('top', 'phoenix', '朱雀', 'Vermilion Bird', '#e0402a', '#ffc83a', 4, 7, 6), p('top', 'turtle', '玄武', 'Black Tortoise', '#6a6fb0', '#c88af8', 9, 3, 5), p('top', 'wooden', '巷口的木陀螺', 'The wooden one from the lane', '#b8804a', '#e8402a', 7, 4, 8),
  p('ball', 'blaze', '炎龙弹珠', 'Blaze dragon', '#e0402a', '#ffc83a', 6, 7, 4), p('ball', 'tide', '水蛇弹珠', 'Tide serpent', '#2f8ad8', '#bff0ff', 5, 5, 7), p('ball', 'gleam', '光鹰弹珠', 'Gleam hawk', '#f0e4b8', '#ffb83a', 3, 9, 5), p('ball', 'gloom', '暗狼弹珠', 'Gloom wolf', '#7a5ab8', '#e08aff', 7, 6, 4), p('ball', 'glass', '真的玻璃弹珠', 'An actual glass marble', '#7ad8b8', '#e8604a', 4, 6, 8),
  p('yoyo', 'flame', '火力小子', 'Firepower', '#f0602a', '#ffe05a', 4, 8, 5), p('yoyo', 'gaze', '大眼珠', 'The Eye', '#f0e4e0', '#c8282a', 6, 5, 6), p('yoyo', 'frost', '冰霜', 'Frost', '#7ac8f0', '#ffffff', 7, 4, 6), p('yoyo', 'last', '五彩斑斓的那个', 'The one with all the colours', '#c86aff', '#6affd8', 5, 7, 5), p('yoyo', 'gift', '买汽水送的', 'Free with a soft drink', '#e83a3a', '#ffffff', 4, 6, 7),
]
/**
 * One of your partners, taking part as a top, a yo-yo or a marble. What it is like decides what the
 * thing is like: hide and health are weight, its blow is the rush, its pace is how long it lasts.
 */
export function pieceOf(m: Pick<Mon, 'k' | 'line' | 'lv'>, kind: Kind): Piece {
  const { el, race, base: [hp, atk, def, spd] } = LINES[m.line]
  const st = stageOf(m.lv)
  const at = (v: number, lo: number, hi: number) => Math.max(2, Math.min(9, Math.round(2.6 + ((v - lo) / (hi - lo)) * 5.2 + st * 0.4)))
  return { id: `mon${m.k}`, kind, name: nameOf(m), color: ELS[el].color, trim: { beast: '#ffd9a0', wing: '#eaf6ff', bug: '#caff9a', mech: '#c8d0dc', dragon: '#ff9a7a' }[race], mass: at((hp + def) / 2, 80, 130), dash: at(atk, 84, 126), stay: at(spd, 58, 130), mon: { line: m.line, stage: st } }
}

/** who stands round the dish, what they play and how well: 0 … 1 */
export type Foe = { id: string; kind: Kind; piece: string; skill: number; before: L; lost: L; won: L }
export const FOES: Record<string, Foe> = {
  capkid: { id: 'capkid', kind: 'top', piece: 'azure', skill: 0.3, before: { zh: '三、二、一，发射！', en: 'Three, two, one, LET IT GO!' }, lost: { zh: '我的青龙……它在哭', en: 'My dragon… it is crying' }, won: { zh: '羁绊的力量！（其实是重）', en: 'The power of friendship! (and weight)' } },
  whirl: { id: 'whirl', kind: 'top', piece: 'turtle', skill: 0.62, before: { zh: '战魂，附体！全村停电！', en: 'Spirit, arise! (the village loses power)' }, lost: { zh: '不可能……我特效都放完了', en: 'Impossible… I used all my effects' }, won: { zh: '下次记得也喊名字，喊了会变强', en: 'Shout its name next time. It helps' } },
  grandpa: { id: 'grandpa', kind: 'top', piece: 'wooden', skill: 0.88, before: { zh: '我抽这个的时候，你爸还没出生', en: 'I was whipping this before your father was born' }, lost: { zh: '哟，不错。早饭吃了吧？', en: 'Oh, not bad. Had your breakfast?' }, won: { zh: '年轻人，基本功', en: 'Practice, young one' } },
  marble: { id: 'marble', kind: 'ball', piece: 'blaze', skill: 0.4, before: { zh: '卡牌，设置！爆——丸，出击！', en: 'Card down! Ball… OPEN!' }, lost: { zh: '它合上了，不肯打开', en: 'It has shut itself and will not come out' }, won: { zh: '他还能跟我说话呢，你的会吗？', en: 'Mine talks to me. Does yours?' } },
  mask: { id: 'mask', kind: 'ball', piece: 'gloom', skill: 0.72, before: { zh: '另一个次元正在看着你', en: 'Another dimension is watching' }, lost: { zh: '面具……没歪吧？', en: 'My mask… is it straight?' }, won: { zh: '回你的次元去', en: 'Back to your own dimension' } },
  string: { id: 'string', kind: 'yoyo', piece: 'flame', skill: 0.5, before: { zh: '火力全开！这一招我在天台练了一整部剧', en: 'Full power! I practised this on a roof for a whole series' }, lost: { zh: '绳子打结了，不算', en: 'The string was knotted. Does not count' }, won: { zh: '睡眠、遛狗、环绕地球，你差得远', en: 'Sleeper, walk the dog, around the world. Keep at it' } },
  square: { id: 'square', kind: 'yoyo', piece: 'last', skill: 0.8, before: { zh: '（他把十九个悠悠球合成了一个）', en: '(made one yo-yo out of nineteen)' }, lost: { zh: '（掉了一地金币，跑去复活了）', en: '(drops coins everywhere; goes to respawn)' }, won: { zh: '（把你的墓碑摆好了）', en: '(puts up a gravestone for you)' } },
}
export const FOE_IDS = Object.keys(FOES)

/** seconds of standing ready before the first run */
export const READY = 1.7
const BACK = 0.62
/** a little after the bang still counts */
const LATE = 0.12
export type Grade = 'perfect' | 'good' | 'poor'
export type Side = { piece: Piece; /** what is left of it, 1 … 0 */ spin: number }
let made = 0
export class Clash {
  /** each fight its own */
  id = ++made
  me: Side
  foe: Side
  skill: number
  phase: 'ready' | 'rush' | 'hit' | 'back' | 'over' = 'ready'
  /** seconds into the phase */
  t = 0
  n = 0
  /** where they meet: -1 your rim … 1 theirs */
  x = 0
  from = 0
  /** how long this run takes */
  long = 1.3
  pressed: number | null = null
  grade: Grade = 'poor'
  won = false
  out = false
  private roll: () => number
  constructor(me: Piece, foe: Piece, skill: number, roll: () => number = Math.random) {
    this.roll = roll
    this.skill = skill
    this.me = { piece: me, spin: 1 }
    this.foe = { piece: foe, spin: 1 }
  }
  /** the ring on the screen: 1 far, 0 now, below 0 too late */
  get closing() { return this.phase === 'rush' ? 1 - this.t / this.long : this.phase === 'hit' ? -this.t / this.long : 1 }
  press(): boolean {
    if (this.pressed !== null || (this.phase !== 'rush' && this.phase !== 'hit')) return false
    this.pressed = this.phase === 'rush' ? this.t - this.long : this.t
    const e = Math.abs(this.pressed)
    this.grade = e < 0.065 ? 'perfect' : e < 0.17 ? 'good' : 'poor'
    return true
  }
  step(dt: number): 'bang' | Grade | 'won' | 'lost' | null {
    this.t += dt
    if (this.phase === 'ready' && this.t > READY) return this.run()
    if (this.phase === 'rush' && this.t >= this.long) { this.phase = 'hit'; this.t -= this.long; return 'bang' }
    if (this.phase === 'hit' && this.t > LATE) {
      const g = this.pressed === null ? 'poor' : this.grade
      this.grade = g
      const force = ({ piece, spin }: Side, k: number) => (piece.mass * 0.5 + piece.dash * 0.62) * k * (0.72 + 0.28 * spin)
      const [a, b] = [force(this.me, { perfect: 1.62, good: 1.24, poor: 0.74 }[g]), force(this.foe, 0.78 + this.skill * 0.36 + this.roll() * 0.42)]
      const d = (a - b) / (a + b)
      this.from = this.x
      this.x += d * 1.75
      for (const [s, k] of [[this.me, -d], [this.foe, d]] as const) s.spin = Math.max(0, s.spin - (0.52 + Math.max(0, k) * 2.6) / (s.piece.stay + s.piece.mass * 0.25))
      this.n++
      const [mine, theirs] = [this.x <= -1 || this.me.spin <= 0, this.x >= 1 || this.foe.spin <= 0]
      if (mine || theirs) {
        this.won = theirs && (!mine || d > 0)
        this.out = Math.abs(this.x) >= 1
        this.x = Math.max(-1.6, Math.min(1.6, this.x * (this.out ? 1.45 : 1)))
        this.phase = 'over'
        this.t = 0
        return this.won ? 'won' : 'lost'
      }
      this.phase = 'back'
      this.t = 0
      return g
    }
    if (this.phase === 'back' && this.t > BACK) return this.run()
    return null
  }
  private run() {
    this.phase = 'rush'
    this.t = 0
    this.pressed = null
    // quicker and quicker, and never quite the same
    this.long = Math.max(0.72, 1.35 - this.n * 0.08) + (this.roll() - 0.5) * 0.34
    return null
  }
  /** how far apart they stand: 1 … 0 */
  get gap() {
    if (this.phase === 'rush') { const u = this.t / this.long; return u < 0.55 ? 1 + Math.sin((u / 0.55) * Math.PI) * 0.12 : 1 - ((u - 0.55) / 0.45) ** 2 }
    if (this.phase === 'hit') return 0
    if (this.phase === 'back') { const u = Math.min(1, this.t / BACK); return 1 - (1 - u) ** 3 }
    return 1
  }
  /** where the middle is just now */
  get at() { return this.phase === 'back' || this.phase === 'over' ? this.from + (this.x - this.from) * Math.min(1, this.t / (this.phase === 'over' ? 0.5 : 0.35)) : this.x }
}
export const prize = (foe: Foe, first: boolean) => Math.round(4 + foe.skill * 8) + (first ? 15 : 0)
export const cleanWins = (x: unknown): Record<string, number> => { const o = (typeof x === 'object' && x ? x : {}) as Record<string, unknown>; return Object.fromEntries([...FOE_IDS, ...RIVAL_IDS, ...Object.keys(AGAIN).map((k) => `gold-${k}`), 'core', 'side', 'car-panda', 'car-van', 'car-stone', 'car-kart', 'car-when', 'calls', 'gate', 'jelly', 'overtime', 'rope', 'planks', 'choir'].flatMap((f) => { const v = o[f]; return typeof v === 'number' && v >= 1 && v < 1e9 ? [[f, Math.min(9999, Math.floor(v))]] : [] })) }
