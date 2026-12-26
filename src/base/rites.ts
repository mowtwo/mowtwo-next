import type { L } from '../i18n/types.ts'
import type { Frame } from './acts.ts'
import type { FormId } from './game.ts'
import type { Sound } from './life.ts'
import { SHAPES } from './shapes.ts'

/**
 * Ways of changing that belong to one change only: what the body does, where the camera is, what is
 * called out and when each part arrives. Everything else changes the ordinary way (MORPH seconds).
 * Arms and legs as in acts.ts; the first is the left one.
 */
type Limb = [number, number]
export type Cue = { at: number; ding?: Sound; line?: L }
/** round from the front, how far, how high, what height it looks at */
export type Shot = [angle: number, far: number, high: number, at: number]
export type Rite = {
  long: number
  /** when each part is swapped: legs, body, arms, head */
  parts: [number, number, number, number]
  frame: (t: number) => Frame
  shot: (t: number) => Shot
  cues: Cue[]
  /** 'own': only what `fx` says */
  scene: 'belt' | 'light' | 'stars' | 'own'
  fx?: Fx[]
  /** something held up until the change comes */
  prop?: 'device'
  /** the picture shakes with the effort, from, to */
  shake?: [number, number]
  /** seconds in which it grows to its full size */
  grows?: [number, number]
}
/** bits in the air: what they look like, their colours, when, and which way they go */
export type Fx = { kind: 'bit' | 'puff' | 'shard' | 'star'; colors: string[]; n: number; from: number; to: number; move: 'rise' | 'orbit' | 'fall' | 'gather' | 'burst'; size: number; r: number }
const PI = Math.PI
const { sin, abs, min, max, floor } = Math
const l = (zh: string, en: string): L => ({ zh, en })
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const limb = (a: Limb, b: Limb, k: number): Limb => [mix(a[0], b[0], k), mix(a[1], b[1], k)]
const soft = (k: number) => k * k * (3 - 2 * k)
const blend = (a: Frame, b: Frame, k: number): Frame => ({
  y: mix(a.y ?? 0, b.y ?? 0, k), z: mix(a.z ?? 0, b.z ?? 0, k), lean: mix(a.lean ?? 0, b.lean ?? 0, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k), turn: mix(a.turn ?? 0, b.turn ?? 0, k),
  arms: [limb(a.arms[0], b.arms[0], k), limb(a.arms[1], b.arms[1], k)], legs: [limb(a.legs[0], b.legs[0], k), limb(a.legs[1], b.legs[1], k)],
  head: limb(a.head ?? [0, 0], b.head ?? [0, 0], k),
})
const f = (left: Limb, right: Limb, rest: Partial<Frame> = {}): Frame => ({ arms: [left, right], legs: [[0, 0.06], [0, 0.06]], ...rest })
/** poses with the moment each is reached; `quick`: how much of the way between is spent moving */
const track = (list: [number, Frame][], quick = 1) => (t: number): Frame => {
  let i = 0
  while (i < list.length - 2 && t >= list[i + 1][0]) i++
  const [[a, p], [b, q]] = [list[i], list[i + 1]]
  return blend(p, q, soft(max(0, min(1, (t - a) / ((b - a) * quick)))))
}
const cam = (list: [number, Shot][]) => (t: number): Shot => {
  let i = 0
  while (i < list.length - 2 && t >= list[i + 1][0]) i++
  const [[a, p], [b, q]] = [list[i], list[i + 1]]
  const k = soft(max(0, min(1, (t - a) / (b - a))))
  return p.map((v, n) => mix(v, q[n], k)) as Shot
}

/* ------------------------------------------- the dance: 32 beats, no fewer -- */

export const DANCE_BPM = 128
export const BEAT = 60 / DANCE_BPM
const B = (n: number) => n * BEAT
const step = (k: number): Partial<Frame> => ({ roll: k * 0.13, legs: k > 0 ? [[0, 0.02], [-0.3, 0.28]] : [[-0.3, 0.28], [0, 0.02]], head: [-0.05, k * 0.25] })
const kick = (k: number, turn = 0): Frame => f([k > 0 ? 0.7 : -1.7, 0.5], [k > 0 ? -1.7 : 0.7, 0.5], { turn, lean: -0.12, legs: k > 0 ? [[-1.35, 0.05], [0.1, 0.05]] : [[0.1, 0.05], [-1.35, 0.05]], y: 0.06 })
const point = (k: number): Frame => (k > 0 ? f([0.35, 0.75], [-2.55, 0.75], step(1)) : f([0.35, 0.75], [-0.75, -0.45], step(-1)))
const TAU = PI * 2
const POSES: Frame[] = [
  // the thing goes up, and the hips begin
  f([0, 0.2], [-0.4, 0.1]), f([0.35, 0.8], [-2.9, 0.12], step(1)), f([0.35, 0.8], [-2.9, 0.3], step(-1)), f([0.35, 0.8], [-2.9, 0.12], step(1)),
  // a circle with both arms, as big as they will go
  f([-1.3, -0.5], [-1.3, -0.5], { lean: 0.12, y: -0.03 }), f([-1.5, 1.35], [-1.5, 1.35], step(-1)), f([-2.9, 0.35], [-2.9, 0.35], { y: 0.12, head: [-0.3, 0] }), f([-0.9, 1.45], [-0.9, 1.45], step(1)),
  // up there, down there
  point(1), point(-1), point(1), point(-1),
  // twice round on one foot
  f([-1.4, 1.4], [-1.4, 1.4], { turn: 0, legs: [[0, 0], [0.7, 0.1]] }), f([-1.5, 1.45], [-1.5, 1.45], { turn: TAU * 0.75, y: 0.05, legs: [[0, 0], [1.1, 0.2]] }), f([-2.8, 0.2], [-2.8, 0.2], { turn: TAU * 1.5, y: 0.1, legs: [[0, 0], [1.2, 0.2]] }), f([-0.5, 1.1], [-0.5, 1.1], { turn: TAU * 2 }),
  kick(1, TAU * 2), kick(-1, TAU * 2), kick(1, TAU * 2), f([-1.2, -0.45], [-1.2, -0.45], { turn: TAU * 2, y: -0.08, lean: 0.25, legs: [[-0.3, 0.1], [0.3, 0.1]] }),
  // off the ground, while the clothes are seen to
  f([-0.5, 1.3], [-0.5, 1.3], { turn: TAU * 2, y: 0.55, lean: -0.12, legs: [[0.25, 0.02], [0.5, 0.06]], head: [-0.25, 0] }), f([-0.4, 1.2], [-0.4, 1.2], { turn: TAU * 2.25, y: 0.62, lean: -0.1, legs: [[0.2, 0.02], [0.45, 0.06]], head: [-0.2, 0] }),
  f([-0.6, 1.35], [-0.6, 1.35], { turn: TAU * 2.5, y: 0.66, lean: -0.14, legs: [[0.25, 0.02], [0.5, 0.06]], head: [-0.25, 0] }), f([-1, 1.2], [-1, 1.2], { turn: TAU * 2.75, y: 0.68, lean: -0.1, legs: [[0.2, 0.02], [0.5, 0.06]], head: [-0.2, 0] }),
  f([-1.5, 0.9], [-1.5, 0.9], { turn: TAU * 3, y: 0.68, legs: [[0.2, 0.02], [0.45, 0.06]], head: [-0.1, 0] }), f([-1.5, 0.2], [-1.5, 0.2], { turn: TAU * 3, y: 0.66, legs: [[0.2, 0.02], [0.45, 0.06]] }), f([-2.2, -0.35], [-2.2, -0.35], { turn: TAU * 3, y: 0.6, legs: [[0.15, 0.02], [0.4, 0.06]], head: [0.15, 0] }), f([-2.9, 0.5], [-2.9, 0.5], { turn: TAU * 3, y: 0.45, legs: [[0.1, 0.05], [0.3, 0.1]], head: [-0.2, 0] }),
  // down, round once more, and everybody knows how it ends
  f([-1.2, -0.5], [-1.2, -0.5], { turn: TAU * 3, y: -0.06, lean: 0.2, legs: [[-0.35, 0.15], [0.3, 0.15]] }), f([-1.4, 1.3], [-1.4, 1.3], { turn: TAU * 3.6, y: 0.06 }), f([0.4, 0.85], [-2.35, -0.3], { turn: TAU * 4 - 0.25, roll: 0.14, legs: [[0, 0.04], [-0.55, 0.3]], head: [0, 0.2] }), f([0.4, 0.85], [-2.35, -0.3], { turn: TAU * 4 - 0.25, roll: 0.1, legs: [[0, 0.04], [-0.55, 0.3]], head: [0, 0.28] }),
]
const dance = track(POSES.map((p, i) => [B(i), p]), 0.72)
/** the steps without the changing: for whoever wants to join in */
export const danceAlong = (t: number): Frame => {
  const b = (t / BEAT) % 20
  const p = dance(b * BEAT)
  return { ...p, y: (p.y ?? 0) + abs(sin(b * PI)) * 0.05 }
}

const DOWN = f([0, 0.14], [0, 0.14])
export const RITES: Partial<Record<FormId, Rite>> = {
  fairy: {
    long: B(32) + 1.6,
    parts: [B(20.5), B(21.8), B(23.1), B(24.6)],
    frame: (t) => { const p = dance(min(t, B(31.4))); return { ...p, y: (p.y ?? 0) + (t < B(20) ? abs(sin((t / BEAT) * PI)) * 0.05 : sin(t * 3) * 0.02) } },
    shot: cam([
      [0, [0.5, 3.4, 1.7, 1]], [B(4), [-0.15, 3, 1.1, 0.95]], [B(8), [0.35, 3.5, 0.8, 0.95]], [B(12), [-0.35, 3.2, 1.1, 0.9]], [B(16), [0, 4, 2.3, 0.85]], [B(19.6), [0.3, 3.6, 0.6, 0.9]],
      [B(20.5), [0.3, 2.3, 0.9, 0.85]], [B(21.8), [0, 2.1, 1.2, 1.15]], [B(23.1), [-0.4, 2.2, 1.6, 1.45]], [B(24.6), [0, 1.9, 1.75, 1.62]], [B(26.4), [0, 1.9, 1.7, 1.62]], [B(28), [0, 3.4, 0.9, 1.1]], [B(32), [-0.1, 2.7, 0.75, 0.9]], [B(35), [-0.15, 2.6, 0.75, 0.9]],
    ]),
    cues: [
      { at: 0.1, line: l('巴啦啦能量——', 'Balala energy—') }, { at: B(4), line: l('摸摸鱼，摸摸仙', 'Slack a little, slack a lot') }, { at: B(8), line: l('报表往左，会议往右', 'Reports to the left, meetings to the right') }, { at: B(12), line: l('转——圈——圈——', 'Round, and round, and—') },
      { at: B(16), line: l('（还没好，再等一下）', '(not yet, bear with us)') }, { at: B(20), line: l('沙罗沙罗，小摸仙！', 'Sha-la, sha-la, little slacker!') },
      { at: B(20.5), ding: 'moon' }, { at: B(21.8), ding: 'mark' }, { at: B(23.1), ding: 'mark' }, { at: B(24.6), ding: 'moon' },
      { at: B(28), line: l('全——身——变！', 'All of me—change!') }, { at: B(30), ding: 'gold' },
    ],
    scene: 'stars',
  },
  // one hand takes hold of the sun; the other sends it round
  sun: {
    long: 5.4, parts: [3.3, 3.4, 3.5, 3.6], scene: 'belt',
    frame: track([
      [0, DOWN], [0.5, f([0.4, 0.5], [-1.2, -0.5], { turn: 0.5, legs: [[-0.2, 0.2], [0.25, 0.2]] })], [1.1, f([0.4, 0.5], [-3, 0.1], { head: [-0.35, 0], legs: [[-0.2, 0.2], [0.25, 0.2]] })], [1.6, f([0.4, 0.5], [-3, 0.1], { head: [-0.35, 0], legs: [[-0.2, 0.2], [0.25, 0.2]] })],
      [2.1, f([0.4, 0.5], [-1.5, 1.35], { legs: [[-0.2, 0.25], [0.2, 0.25]] })], [2.5, f([-1.6, -0.75], [0.6, 0.35], { turn: -0.55, legs: [[-0.3, 0.25], [0.3, 0.25]] })], [3.1, f([-2.1, 0.95], [0.6, 0.35], { turn: 0.35, legs: [[-0.3, 0.3], [0.3, 0.3]] })],
      [3.7, f([-1.1, -0.4], [-1.1, -0.4], { y: -0.06, lean: 0.12, legs: [[-0.35, 0.3], [0.35, 0.3]] })], [4.3, f([0.5, 0.35], [-1.75, 0.35], { turn: 0.2, legs: [[-0.3, 0.3], [0.3, 0.3]] })], [5.4, f([0.5, 0.35], [-1.75, 0.35], { turn: 0.2, legs: [[-0.3, 0.3], [0.3, 0.3]] })],
    ], 0.7),
    shot: cam([[0, [0.7, 3.4, 1.5, 0.9]], [1.2, [0.3, 3.1, 0.5, 1.1]], [2.2, [-0.3, 3.2, 1, 0.9]], [3.1, [0, 1.9, 0.8, 0.6]], [3.6, [0, 1.8, 0.7, 0.6]], [4.4, [0.25, 3.5, 0.5, 0.9]], [5.4, [0.2, 3.3, 0.45, 0.95]]]),
    cues: [{ at: 0.4, ding: 'swing' }, { at: 1.1, ding: 'mark' }, { at: 2.1, ding: 'swing' }, { at: 2.7, line: l('变——', 'Hen—') }, { at: 3.2, line: l('——身！', '—shin!'), ding: 'beam' }, { at: 4.3, line: l('太阳之子，到！', 'Child of the sun, present!'), ding: 'clang' }],
  },
  // a hand to the face, and what it pulls down is not a hand's to give
  mask: {
    long: 4.8, parts: [2.35, 2.35, 2.35, 2.35], scene: 'light',
    frame: track([
      [0, DOWN], [0.5, f([0.35, 0.3], [0.45, 0.45], { lean: 0.1, head: [0.25, 0], legs: [[-0.25, 0.25], [0.25, 0.25]] })], [1.1, f([0.35, 0.35], [-2.45, -0.5], { head: [0.2, 0], legs: [[-0.25, 0.25], [0.25, 0.25]] })], [1.8, f([0.35, 0.35], [-2.5, -0.5], { head: [0.3, 0], y: -0.03, lean: 0.12, legs: [[-0.3, 0.28], [0.3, 0.28]] })],
      [2.35, f([0.4, 0.5], [-1.3, -0.35], { head: [0.1, 0], y: -0.04, lean: 0.14, legs: [[-0.35, 0.3], [0.35, 0.3]] })], [2.7, f([0.75, 0.85], [0.75, 0.85], { head: [-0.3, 0], lean: -0.12, legs: [[-0.3, 0.32], [0.3, 0.32]] })], [3.6, f([0.75, 0.85], [0.75, 0.85], { head: [-0.25, 0], lean: -0.1, legs: [[-0.3, 0.32], [0.3, 0.32]] })],
      [4.1, f([0.3, 0.3], [-1.5, 0.15], { turn: 0.3, lean: 0.08, legs: [[-0.4, 0.2], [0.35, 0.2]] })], [4.8, f([0.3, 0.3], [-1.5, 0.15], { turn: 0.3, lean: 0.08, legs: [[-0.4, 0.2], [0.35, 0.2]] })],
    ], 0.75),
    shot: cam([[0, [0.5, 3, 1.2, 0.95]], [1.1, [0.25, 2, 1.25, 1.1]], [2.2, [0.05, 1.5, 1.2, 1.15]], [2.45, [0, 2, 0.8, 1.15]], [2.9, [-0.15, 3.6, 0.35, 1.05]], [3.7, [-0.3, 3.4, 0.4, 1.05]], [4.8, [0.4, 3, 0.6, 1.05]]]),
    cues: [{ at: 0.5, ding: 'standby' }, { at: 1.2, line: l('借我用一下……', 'Lend me that a moment…') }, { at: 1.9, ding: 'swing' }, { at: 2.35, ding: 'boom', line: l('卍——面具，拉下来！', 'The mask. DOWN!') }, { at: 4.05, ding: 'clang', line: l('说好的，就十一秒', 'Eleven seconds. We agreed') }],
  },
  // three keys, hold it up, and slam it home
  beetle: {
    long: 5, parts: [3, 3.1, 3.2, 3.35], scene: 'belt',
    frame: track([
      [0, DOWN], [0.45, f([0, 0.16], [-1.55, -0.28], { head: [0.35, -0.15] })], [1.25, f([0, 0.16], [-1.6, -0.28], { head: [0.35, -0.15] })], [1.7, f([0.2, 0.25], [-3.05, 0.08], { head: [-0.1, 0], legs: [[0, 0.16], [0, 0.16]] })], [2.4, f([0.2, 0.25], [-3.05, 0.08], { legs: [[0, 0.16], [0, 0.16]] })],
      [2.7, f([0.1, 0.4], [-0.55, -0.42], { lean: 0.1, y: -0.03, legs: [[-0.12, 0.2], [0.12, 0.2]] })], [3.6, f([0.1, 0.4], [-0.55, -0.42], { legs: [[-0.12, 0.2], [0.12, 0.2]] })], [4.05, f([0, 0.2], [-1.25, 0.35], { turn: -0.35, head: [0, 0.3] })], [4.25, f([0, 0.2], [-0.15, 0.45], { turn: -0.35, head: [0, 0.35] })], [5, f([0, 0.2], [-0.1, 0.35], { turn: -0.35, head: [0, 0.35] })],
    ], 0.75),
    shot: cam([[0, [0.35, 2.5, 1.4, 1]], [1.25, [0.15, 2.1, 1.3, 1]], [1.7, [-0.2, 3.3, 0.5, 1.15]], [2.45, [-0.1, 3.1, 0.5, 1.1]], [2.75, [0, 1.6, 0.75, 0.56]], [3.3, [0, 1.8, 0.8, 0.62]], [4, [0.4, 3.4, 0.7, 0.9]], [5, [0.5, 3.1, 0.65, 0.95]]]),
    cues: [{ at: 0.55, ding: 'mark', line: l('5', '5') }, { at: 0.8, ding: 'mark', line: l('5 5', '5 5') }, { at: 1.05, ding: 'mark', line: l('5 5 5', '5 5 5') }, { at: 1.3, ding: 'standby', line: l('等待指令', 'Standing by') }, { at: 2.05, line: l('变身！', 'Henshin!') }, { at: 2.7, ding: 'clang' }, { at: 3, ding: 'beam', line: l('完成。', 'Complete.') }, { at: 4.2, ding: 'swing', line: l('（甩一下手腕）', '(a flick of the wrist)') }],
  },
  // a light held up to the sky, and then there is a great deal of him
  giant: {
    long: 5.2, parts: [2.5, 2.5, 2.5, 2.5], scene: 'light', grows: [2.5, 4.4],
    frame: track([
      [0, DOWN], [0.55, f([-1.25, -0.55], [-1.25, -0.55], { lean: 0.1, head: [0.2, 0] })], [1.15, f([-1.2, 1.3], [-1.2, 1.3])], [1.65, f([0.4, 0.3], [-3.05, 0.04], { y: 0.04, head: [-0.4, 0] })], [2.5, f([0.4, 0.3], [-3.05, 0.04], { y: 0.06, head: [-0.4, 0] })],
      [2.8, f([-1.5, 0.35], [-3.1, 0.02], { lean: 0.1, legs: [[0.05, 0.02], [0.1, 0.02]] })], [4.3, f([-1.5, 0.35], [-3.1, 0.02], { lean: 0.06, legs: [[0.05, 0.02], [0.1, 0.02]] })], [4.7, f([-1.5, 0.15], [-0.9, 0.1], { y: -0.06, lean: 0.16, turn: 0.35, legs: [[-0.5, 0.24], [0.4, 0.24]] })], [5.2, f([-1.5, 0.15], [-0.9, 0.1], { y: -0.06, lean: 0.16, turn: 0.35, legs: [[-0.5, 0.24], [0.4, 0.24]] })],
    ], 0.8),
    shot: cam([[0, [0.4, 3, 1.3, 0.95]], [1.2, [0, 2.8, 1, 1]], [1.7, [0, 3.2, 0.35, 1.3]], [2.45, [0, 2.7, 0.3, 1.5]], [2.55, [0, 1.8, 1.9, 0.55]], [4.2, [0, 2.4, 2.2, 1.2]], [4.7, [0.35, 4, 0.35, 1.05]], [5.2, [0.3, 3.7, 0.35, 1.05]]]),
    cues: [{ at: 0.5, ding: 'mark' }, { at: 1.6, ding: 'beam', line: l('（举起来，要举高）', '(up; higher than that)') }, { at: 2.5, ding: 'boom' }, { at: 4.4, ding: 'clang', line: l('只能待三分钟', 'Three minutes, no more') }],
  },
  // from the arm to the brow, and then to the sky
  horn: {
    long: 5.2, parts: [2.7, 2.7, 2.7, 2.7], scene: 'light', grows: [2.7, 4.5],
    frame: track([
      [0, DOWN], [0.45, f([-1.35, -0.6], [0.5, 0.35], { turn: 0.35, head: [0.2, 0.3] })], [0.9, f([-1.35, -0.6], [-1.3, -0.7], { turn: 0.35, head: [0.2, 0.3] })], [1.4, f([0.5, 0.35], [-2.35, -0.42], { head: [0.05, 0] })], [1.9, f([0.5, 0.35], [-2.35, -0.42])], [2.25, f([0.5, 0.35], [-2.9, 0.35], { y: 0.05, head: [-0.35, 0] })], [2.7, f([0.5, 0.35], [-2.95, 0.3], { y: 0.06, head: [-0.35, 0] })],
      [3, f([-3.1, 0.02], [-1.5, 0.35], { lean: 0.1, turn: 0, legs: [[0.1, 0.02], [0.05, 0.02]] })], [4.4, f([-3.1, 0.02], [-1.5, 0.35], { lean: 0.06, turn: TAU, legs: [[0.1, 0.02], [0.05, 0.02]] })], [4.75, f([0.5, 0.75], [0.5, 0.75], { turn: TAU, legs: [[0, 0.2], [0, 0.2]] })], [5.2, f([0.5, 0.75], [0.5, 0.75], { turn: TAU, legs: [[0, 0.2], [0, 0.2]] })],
    ], 0.8),
    shot: cam([[0, [-0.5, 2.8, 1.3, 0.95]], [1, [-0.25, 2.5, 1.2, 1]], [1.45, [0, 1.9, 1.25, 1.2]], [2, [0, 1.9, 1.2, 1.2]], [2.3, [0.1, 3.1, 0.35, 1.3]], [2.65, [0.1, 2.8, 0.3, 1.45]], [2.75, [0, 1.8, 1.9, 0.55]], [4.3, [0, 2.4, 2.2, 1.2]], [4.8, [-0.3, 4, 0.4, 1.05]], [5.2, [-0.25, 3.7, 0.4, 1.05]]]),
    cues: [{ at: 0.4, ding: 'swing' }, { at: 0.9, ding: 'mark' }, { at: 1.5, ding: 'standby' }, { at: 2.25, ding: 'beam', line: l('双——角——！', 'Two—horns—!') }, { at: 2.7, ding: 'boom' }, { at: 4.6, ding: 'clang', line: l('（叉腰）', '(hands on hips)') }],
  },
}

/* ------------------------------------------- the ones who never needed a belt -- */

const [FIST, WIDE, CROSS]: Frame[] = [f([0.5, 0.5], [0.5, 0.5], { y: -0.1, lean: 0.12, legs: [[-0.3, 0.34], [0.3, 0.34]] }), f([-0.2, 1.4], [-0.2, 1.4], { lean: -0.16, head: [-0.4, 0], legs: [[-0.15, 0.3], [0.15, 0.3]] }), f([-1.3, -0.6], [-1.3, -0.6], { y: -0.04, head: [0.2, 0], legs: [[-0.2, 0.22], [0.25, 0.22]] })]
const FOURS = f([-1.1, 0.12], [-1.1, 0.12], { y: -0.3, lean: 1.05, head: [-0.7, 0], legs: [[-0.9, 0.3], [-0.6, 0.3]] })
const SEAL = (k: number) => f([-1.35 - k * 0.1, -0.5 + k * 0.12], [-1.35 + k * 0.1, -0.5 - k * 0.12], { head: [0.12, 0], turn: k * 0.05 })
const at4 = (t: number): [number, number, number, number] => [t, t, t, t]
/** round once while it builds, low and close as it breaks, back for the pose */
const swing = (hit: number, long: number, side = 1): Rite['shot'] => cam([[0, [side * 0.6, 3.2, 1.4, 0.95]], [hit * 0.7, [side * 0.15, 2.5, 1, 1]], [hit, [0, 2.1, 0.7, 1]], [hit + 0.4, [-side * 0.2, 3.6, 0.4, 1]], [long, [-side * 0.4, 3.2, 0.55, 0.95]]])
const data = (colors: string[], to: number): Fx => ({ kind: 'bit', colors, n: 90, from: 0.7, to, move: 'orbit', size: 0.09, r: 1.1 })
Object.assign(RITES, {
  // the machine is held out, and the words come off it and wrap round
  flame: {
    long: 4.6, parts: [2.1, 2.4, 2.7, 3], scene: 'own', prop: 'device', shot: swing(2.6, 4.6),
    frame: track([[0, DOWN], [0.5, f([0.3, 0.3], [-1.6, 0.1], { turn: 0.3 })], [1.2, f([-1.5, -0.4], [-1.6, -0.3])], [1.9, f([0.4, 0.4], [-2.9, 0.15], { head: [-0.3, 0] })], [2.7, FIST], [3.3, WIDE], [3.8, f([0.5, 0.5], [-1.6, 0.15], { turn: 0.35, lean: 0.1, legs: [[-0.4, 0.2], [0.35, 0.2]] })], [4.6, f([0.5, 0.5], [-1.6, 0.15], { turn: 0.35, lean: 0.1, legs: [[-0.4, 0.2], [0.35, 0.2]] })]], 0.7),
    fx: [data(['#ffb04a', '#ff6a2a', '#ffe08a'], 3), { kind: 'puff', colors: ['#ff5a1a', '#ffb02a', '#ffe06a'], n: 70, from: 1.9, to: 4.6, move: 'rise', size: 0.17, r: 1.1 }, { kind: 'shard', colors: ['#ff7a2a', '#ffd04a'], n: 40, from: 3, to: 4.2, move: 'burst', size: 0.16, r: 3.2 }],
    cues: [{ at: 0.4, ding: 'standby' }, { at: 1.2, ding: 'mark', line: l('斗士之魂，读取中……', 'Reading the spirit…') }, { at: 2.1, ding: 'whirr' }, { at: 3, ding: 'boom', line: l('斗士进化！', 'Evolve!') }, { at: 3.8, ding: 'clang', line: l('烧起来了！', 'Now we are warm!') }],
  },
  // the same machine; only this one goes down on all fours first and howls
  light: {
    long: 4.6, parts: [2.5, 2.5, 2.7, 2.9], scene: 'own', prop: 'device', shot: swing(2.5, 4.6, -1),
    frame: track([[0, DOWN], [0.5, f([0.3, 0.3], [-1.6, 0.1], { turn: -0.3 })], [1.1, f([-1.5, -0.4], [-1.6, -0.3])], [1.7, FOURS], [2.4, FOURS], [3, f([0.4, 0.9], [0.4, 0.9], { lean: -0.25, head: [-0.8, 0], legs: [[-0.2, 0.3], [0.2, 0.3]] })], [3.6, f([0.4, 0.9], [0.4, 0.9], { lean: -0.25, head: [-0.8, 0], legs: [[-0.2, 0.3], [0.2, 0.3]] })], [4.1, CROSS], [4.6, CROSS]], 0.7),
    fx: [data(['#9fd0ff', '#fff', '#5a9aff'], 2.7), { kind: 'shard', colors: ['#dff0ff', '#8ab8ff'], n: 60, from: 2.5, to: 4.4, move: 'burst', size: 0.14, r: 3.4 }, { kind: 'star', colors: ['#fff', '#bfe0ff'], n: 50, from: 2, to: 4.6, move: 'fall', size: 0.06, r: 2.6 }],
    cues: [{ at: 0.4, ding: 'standby' }, { at: 1.1, ding: 'mark', line: l('斗士之魂，读取中……', 'Reading the spirit…') }, { at: 2.5, ding: 'boom', line: l('斗士进化！', 'Evolve!') }, { at: 3, ding: 'shout', line: l('嗷呜——！', 'Awoooo!') }],
  },
  // five elements, five pieces, and each of them arrives with a bang
  armor: {
    long: 5.4, parts: [1.7, 2.4, 3.1, 3.8], scene: 'own', prop: 'device',
    frame: track([[0, DOWN], [0.5, f([0.4, 0.3], [-1.3, -0.45], { head: [0.25, 0] })], [1.1, f([0.4, 0.3], [-3, 0.1], { head: [-0.3, 0] })], [1.6, WIDE], [2.3, f([0, 1.5], [0, 1.5], { legs: [[0, 0.34], [0, 0.34]] })], [3, f([0, 1.5], [0, 1.5], { legs: [[0, 0.34], [0, 0.34]] })], [3.8, f([-1.5, 0.9], [-1.5, 0.9], { legs: [[0, 0.34], [0, 0.34]] })], [4.3, f([0.4, 0.55], [-1.6, 0.05], { turn: 0.4, lean: 0.08, legs: [[-0.45, 0.25], [0.4, 0.25]] })], [5.4, f([0.4, 0.55], [-1.6, 0.05], { turn: 0.4, lean: 0.08, legs: [[-0.45, 0.25], [0.4, 0.25]] })]], 0.6),
    shot: cam([[0, [0.6, 3.1, 1.4, 0.95]], [1.2, [0.2, 2.8, 0.8, 1.1]], [1.7, [0.4, 1.7, 0.5, 0.35]], [2.4, [-0.3, 1.8, 0.9, 0.75]], [3.1, [0.4, 1.9, 1.2, 0.95]], [3.8, [0, 1.6, 1.4, 1.25]], [4.4, [-0.2, 3.7, 0.4, 1]], [5.4, [-0.4, 3.4, 0.5, 0.95]]]),
    fx: [{ kind: 'shard', colors: ['#ff5a2a', '#ffd23a', '#5ab8ff', '#5ad86a', '#c89a5a'], n: 90, from: 1.1, to: 3.9, move: 'gather', size: 0.16, r: 4 }, { kind: 'star', colors: ['#ffe08a', '#fff'], n: 50, from: 3.8, to: 5, move: 'burst', size: 0.12, r: 3 }],
    cues: [{ at: 0.5, ding: 'standby', line: l('金、木、水、火、土——', 'Metal, wood, water, fire, earth—') }, { at: 1.7, ding: 'clang' }, { at: 2.4, ding: 'clang' }, { at: 3.1, ding: 'clang' }, { at: 3.8, ding: 'boom', line: l('铠甲，合体！', 'Armour, together!') }, { at: 4.4, ding: 'beam' }],
  },
  // three faces, so three times round, and a different mood each time
  asura: {
    long: 4.8, parts: at4(3.1), scene: 'own', shot: swing(3.1, 4.8),
    frame: (t) => { const u = min(1, t / 3.1); const p = track([[0, f([-1.4, -0.55], [-1.4, -0.55])], [1, f([-1.4, -0.55], [-1.4, -0.55], { head: [0.2, 0] })], [2, f([-2.6, 0.6], [-2.6, 0.6])], [3.1, f([-0.2, 1.4], [-0.2, 1.4], { y: 0.2 })], [3.7, FIST], [4.8, f([-2.4, 0.7], [-0.6, 0.8], { turn: 0.2, legs: [[-0.4, 0.3], [0.35, 0.3]] })]], 0.8)(t); return { ...p, y: (p.y ?? 0) + sin(u * PI) * 0.2, turn: (p.turn ?? 0) + PI * 6 * u * u } },
    fx: [{ kind: 'puff', colors: ['#ff6a3a', '#ffb04a'], n: 60, from: 0.3, to: 1.4, move: 'orbit', size: 0.13, r: 1.2 }, { kind: 'bit', colors: ['#5ae0b0', '#c0ffe8'], n: 80, from: 1.2, to: 2.3, move: 'orbit', size: 0.12, r: 1.3 }, { kind: 'shard', colors: ['#b08aff', '#f0e0ff'], n: 60, from: 2.1, to: 3.2, move: 'orbit', size: 0.13, r: 1.4 }, { kind: 'shard', colors: ['#ff6a3a', '#5ae0b0', '#b08aff'], n: 70, from: 3.1, to: 4.4, move: 'burst', size: 0.17, r: 3.4 }],
    cues: [{ at: 0.3, ding: 'hum', line: l('第一张脸：很凶', 'First face: cross') }, { at: 1.2, ding: 'swing', line: l('第二张脸：很冷', 'Second face: cold') }, { at: 2.2, ding: 'swing', line: l('第三张脸：在笑', 'Third face: smiling') }, { at: 3.1, ding: 'boom', line: l('三相合一！', 'All three at once!') }],
  },
  // fingers first; then there is a bang, a great deal of smoke, and somebody else in it
  tails: {
    long: 4, parts: at4(2), scene: 'own', shot: swing(2, 4),
    frame: (t) => (t < 1.75 ? blend(DOWN, SEAL([1, -1, 0.4, -0.6, 1.4, -1.4, 0][floor(t / 0.25) % 7]), min(1, t * 5)) : track([[1.75, SEAL(0)], [2, f([-1.35, -0.62], [-1.35, -0.62], { y: -0.08, lean: 0.1 })], [2.9, f([-1.35, -0.62], [-1.35, -0.62], { y: -0.08, lean: 0.1 })], [3.3, f([0.9, 0.25], [0.9, 0.25], { lean: 0.45, y: -0.06, head: [-0.4, 0], legs: [[-0.7, 0.08], [0.5, 0.08]] })], [4, f([0.9, 0.25], [0.9, 0.25], { lean: 0.45, y: -0.06, head: [-0.4, 0], legs: [[-0.7, 0.08], [0.5, 0.08]] })]], 0.7)(t)),
    fx: [{ kind: 'puff', colors: ['#f4f0e8', '#ffffff', '#e4dccc'], n: 90, from: 1.95, to: 3.5, move: 'burst', size: 0.42, r: 1.7 }, { kind: 'bit', colors: ['#6a9a4a', '#8ab85a'], n: 30, from: 0, to: 4, move: 'fall', size: 0.09, r: 2.6 }],
    cues: [{ at: 0.2, ding: 'bite' }, { at: 0.7, ding: 'bite', line: l('子、丑、寅、卯……', 'Rat, ox, tiger, hare…') }, { at: 1.2, ding: 'bite' }, { at: 1.95, ding: 'pop', line: l('变身之术！', 'The art of changing!') }, { at: 3.2, ding: 'swing', line: l('说到做到！', 'I say it, I do it!') }],
  },
  // the hat first. The hat is always first
  gears: {
    long: 4.4, parts: at4(2.05), scene: 'own', shot: swing(2.2, 4.4, -1),
    frame: track([[0, DOWN], [0.5, f([0.2, 0.2], [-2.7, -0.35], { head: [0.3, 0] })], [1.1, f([0.2, 0.2], [-2.7, -0.35], { head: [0.3, 0] })], [1.7, f([-1.5, 0.1], [1.1, 0.4], { turn: -0.7, lean: 0.05, legs: [[-0.5, 0.2], [0.4, 0.2]] })], [2.1, f([0.7, 0.3], [-1.6, 0], { turn: 0.6, lean: 0.3, legs: [[-0.7, 0.2], [0.5, 0.2]] })], [2.7, f([0.7, 0.3], [-1.6, 0], { turn: 0.6, lean: 0.3, legs: [[-0.7, 0.2], [0.5, 0.2]] })], [3.2, f([-2.9, 0.5], [-2.9, 0.5], { y: 0.35, head: [-0.4, 0], legs: [[-0.6, 0.4], [-0.6, 0.4]] })], [3.7, f([0.5, 0.85], [0.5, 0.85], { legs: [[0, 0.3], [0, 0.3]], head: [-0.15, 0] })], [4.4, f([0.5, 0.85], [0.5, 0.85], { legs: [[0, 0.3], [0, 0.3]], head: [-0.15, 0] })]], 0.65),
    fx: [{ kind: 'puff', colors: ['#8ad0ff', '#e8f8ff', '#5ab0f0'], n: 80, from: 1.9, to: 4.2, move: 'rise', size: 0.2, r: 1.9 }, { kind: 'star', colors: ['#ffd23a', '#fff0a0'], n: 40, from: 2.1, to: 3.4, move: 'burst', size: 0.13, r: 3 }],
    cues: [{ at: 0.9, ding: 'pick', line: l('帽子戴好', 'Hat: on') }, { at: 1.6, ding: 'whirr', line: l('胳膊往后拉——', 'Arm back, a long way back—') }, { at: 2.05, ding: 'boom', line: l('弹出去！', 'And let go!') }, { at: 3.6, ding: 'giggle', line: l('我要当上海边最能吃的人！', 'I will be the best eater on the coast!') }],
  },
  // no flashing at all: a belt is tied, a neck is cracked. That is what makes it worrying
  gold: {
    long: 4, parts: at4(1.9), scene: 'own', shot: swing(1.9, 4),
    frame: track([[0, DOWN], [0.5, f([-0.9, -0.5], [-0.9, -0.5], { head: [0.35, 0] })], [1, f([-0.5, 0.5], [-0.5, 0.5], { head: [0, 0.4] })], [1.4, f([-0.5, 0.5], [-0.5, 0.5], { head: [0, -0.4] })], [1.9, FIST], [2.6, f([-1.5, 0.3], [0.7, 0.55], { turn: 0.5, y: -0.1, legs: [[-0.5, 0.3], [0.45, 0.3]] })], [4, f([-1.5, 0.3], [0.7, 0.55], { turn: 0.5, y: -0.1, legs: [[-0.5, 0.3], [0.45, 0.3]] })]], 0.65),
    fx: [{ kind: 'bit', colors: ['#ffffff', '#d8ecff'], n: 70, from: 1.7, to: 3.6, move: 'rise', size: 0.1, r: 1.2 }, { kind: 'shard', colors: ['#c8a878', '#a88a60'], n: 40, from: 1.9, to: 3.2, move: 'rise', size: 0.13, r: 2.2 }],
    cues: [{ at: 0.4, ding: 'swing', line: l('系腰带', 'The belt') }, { at: 1.1, ding: 'bite', line: l('活动脖子', 'The neck') }, { at: 1.9, ding: 'boom' }, { at: 2.6, ding: 'swing', line: l('来，认真打一场', 'Right. Properly this time') }],
  },
  // off the back, straight up, and the weather changes
  drake: {
    long: 4.8, parts: at4(2.4), scene: 'own', shot: swing(2.4, 4.8, -1),
    frame: track([[0, DOWN], [0.6, f([0.1, 0.2], [-2.8, -0.5], { head: [0.2, 0] })], [1.2, f([0.1, 0.2], [-2.8, -0.5], { head: [0.2, 0] })], [1.7, f([0.3, 0.4], [-3.1, 0.05], { head: [-0.35, 0] })], [2.4, f([0.3, 0.4], [-3.1, 0.05], { y: 0.05, head: [-0.35, 0] })], [2.8, f([0.6, 0.5], [-0.9, 0.3], { lean: 0.25, y: -0.12, legs: [[-0.6, 0.25], [0.5, 0.25]] })], [4, f([0.4, 0.4], [-1.55, 0.05], { turn: 0.3, legs: [[-0.35, 0.2], [0.3, 0.2]] })], [4.8, f([0.4, 0.4], [-1.55, 0.05], { turn: 0.3, legs: [[-0.35, 0.2], [0.3, 0.2]] })]], 0.7),
    fx: [{ kind: 'star', colors: ['#ffffff', '#cfeaff'], n: 80, from: 0.3, to: 4.8, move: 'fall', size: 0.07, r: 3 }, { kind: 'shard', colors: ['#8fdcff', '#dff6ff', '#5ab8f0'], n: 80, from: 1.7, to: 2.5, move: 'gather', size: 0.2, r: 3.6 }, { kind: 'shard', colors: ['#8fdcff', '#ffffff'], n: 80, from: 2.4, to: 4, move: 'burst', size: 0.24, r: 3.2 }],
    cues: [{ at: 0.5, ding: 'hum', line: l('（忽然降温了）', '(it is suddenly cold)') }, { at: 1.6, ding: 'swing', line: l('霜天之上，坐好——', 'Up in the frost, be seated—') }, { at: 2.4, ding: 'boom', line: l('冰龙！', 'Ice dragon!') }, { at: 4, ding: 'clang', line: l('叫队长', 'That is Captain') }],
  },
  // three laughs, each worse than the last
  moon: {
    long: 5, parts: at4(2.9), scene: 'own', shot: swing(2.9, 5),
    frame: (t) => { const p = track([[0, DOWN], [0.6, f([0.2, 0.2], [-2.3, -0.5], { head: [0.35, 0], lean: 0.1 })], [1.6, f([0.2, 0.2], [-2.3, -0.5], { head: [0.2, 0], lean: 0.05 })], [2.3, f([0.3, 0.5], [-2.3, -0.4], { head: [-0.2, 0] })], [2.9, f([0.2, 1.1], [0.2, 1.1], { lean: -0.3, head: [-0.7, 0], legs: [[-0.2, 0.25], [0.2, 0.25]] })], [4, f([0.2, 1.1], [0.2, 1.1], { lean: -0.3, head: [-0.7, 0], legs: [[-0.2, 0.25], [0.2, 0.25]] })], [4.4, f([0.4, 0.3], [-1.5, 0.3], { turn: -0.5, lean: 0.15, legs: [[-0.4, 0.2], [0.35, 0.2]] })], [5, f([0.4, 0.3], [-1.5, 0.3], { turn: -0.5, lean: 0.15, legs: [[-0.4, 0.2], [0.35, 0.2]] })]], 0.75)(t); return t < 4 ? { ...p, y: (p.y ?? 0) + abs(sin(t * 14)) * (t > 2.9 ? 0.05 : 0.02) } : p },
    fx: [{ kind: 'puff', colors: ['#7a3ae0', '#b07aff', '#3a1a80'], n: 80, from: 0.6, to: 5, move: 'rise', size: 0.18, r: 1.4 }, { kind: 'shard', colors: ['#c79bff', '#5a2ac0'], n: 60, from: 2.9, to: 4.2, move: 'burst', size: 0.2, r: 3.2 }],
    cues: [{ at: 0.6, ding: 'hum', line: l('哼、哼、哼……', 'Heh. Heh. Heh…') }, { at: 1.8, line: l('哈、哈、哈、哈……', 'Ha, ha, ha, ha…'), ding: 'giggle' }, { at: 2.9, ding: 'boom', line: l('哇——哈哈哈哈哈！', 'WAAAH-hahahahaha!') }, { at: 4.4, ding: 'swing', line: l('（今晚月色不错）', '(nice moon tonight)') }],
  },
  // a contract. Nobody reads those
  sin: {
    long: 3.8, parts: at4(2.1), scene: 'own', shot: swing(2.1, 3.8), shake: [1.5, 2.1],
    frame: track([[0, DOWN], [0.5, f([-1.2, 0.2], [-1.2, -0.1], { y: -0.3, lean: 0.4, head: [0.3, 0], legs: [[-1.2, 0.2], [0.6, 0.1]] })], [1.3, f([-0.7, 0.2], [-0.5, 0.1], { y: -0.32, lean: 0.55, head: [0.4, 0], legs: [[-1.2, 0.2], [0.6, 0.1]] })], [2.1, f([0.4, 1.2], [0.4, 1.2], { y: 0.15, lean: -0.2, head: [-0.5, 0], legs: [[-0.1, 0.2], [0.2, 0.2]] })], [2.7, f([-1.3, -0.5], [-1.3, -0.5], { head: [0.2, 0], legs: [[0, 0.2], [0, 0.2]] })], [3.8, f([0.4, 0.6], [0.4, 0.6], { head: [-0.15, 0], legs: [[-0.1, 0.22], [0.1, 0.22]] })]], 0.7),
    fx: [{ kind: 'puff', colors: ['#14080f', '#5a0a1e', '#c8203a'], n: 60, from: 0.5, to: 2.1, move: 'gather', size: 0.09, r: 2 }, { kind: 'star', colors: ['#ffd23a', '#8aff8a', '#8ab4ff', '#7ae0a0', '#ff4a2a', '#ff7ab0', '#ffa05a'], n: 35, from: 0.8, to: 3.8, move: 'orbit', size: 0.075, r: 1.1 }, { kind: 'shard', colors: ['#c8203a', '#14080f', '#ff6a7a'], n: 70, from: 2.1, to: 3.5, move: 'burst', size: 0.2, r: 3 }],
    cues: [{ at: 0.4, ding: 'hum', line: l('签个合同，77 秒', 'Sign here. Seventy-seven seconds') }, { at: 1.4, line: l('（没看条款）', '(did not read the terms)') }, { at: 2.1, ding: 'boom' }],
  },
} satisfies Partial<Record<FormId, Rite>>)

/* ------------------------------------------- another shape of the same change -- */

/** what the body does to get there, and what flies: by change, then by shape */
type Turn = { pose: Frame; end?: Frame; fx: Fx['move']; kind: Fx['kind']; colors?: string[]; ding?: Sound; shake?: true }
const BLADE = f([-1.5, -0.4], [-1.5, -0.4], { legs: [[-0.35, 0.25], [0.3, 0.25]] })
const FACE = f([0.3, 0.35], [-2.45, -0.5], { head: [0.2, 0], legs: [[-0.25, 0.25], [0.25, 0.25]] })
const BROW = f([-2.2, -0.75], [-2.2, -0.75], { head: [0.05, 0], y: -0.04 })
const OPEN = f([0.5, 0.75], [0.5, 0.75], { lean: -0.05, legs: [[0, 0.22], [0, 0.22]] })
const SIT = f([-0.7, -0.3], [-0.7, -0.3], { y: -0.42, legs: [[-1.5, 0.6], [-1.5, 0.6]], head: [0.15, 0] })
const DEVICE = f([0.3, 0.3], [-2.9, 0.12], { head: [-0.3, 0] })
const TWIRL = f([-2.8, 0.25], [-2.8, 0.25], { turn: TAU, y: 0.2, legs: [[0, 0], [1.1, 0.2]] })
const SPIN = f([-0.2, 1.4], [-0.2, 1.4], { turn: TAU, y: 0.1 })
const same = (t: Turn): Turn[] => Array.from({ length: 6 }, () => t)
const belt: Turn = { pose: f([0.4, 0.5], [-0.55, -0.42], { lean: 0.08, legs: [[-0.12, 0.22], [0.12, 0.22]] }), end: f([-2.1, 0.95], [0.6, 0.35], { turn: 0.3, legs: [[-0.3, 0.3], [0.3, 0.3]] }), fx: 'orbit', kind: 'bit', ding: 'mark' }
const angry: Turn = { pose: FIST, end: WIDE, fx: 'rise', kind: 'puff', ding: 'shout', shake: true }
const TURNS: Record<FormId, Turn[]> = {
  // nose up; hands out; asleep on its feet; arms wrapped round itself; both fists; a hand to the heart; in with both hands
  sin: [{ pose: f([0.5, 0.7], [-1.5, 0.9], { head: [-0.4, 0.3] }), end: OPEN, fx: 'fall', kind: 'star', ding: 'gold' }, { pose: f([-1.5, -0.3], [-1.5, -0.3], { lean: 0.25 }), end: CROSS, fx: 'gather', kind: 'bit', colors: ['#ffd23a', '#fff0a0'], ding: 'gold' }, { pose: f([0.1, 0.05], [0.1, 0.05], { roll: 0.3, head: [0.5, 0.2], y: -0.08 }), end: SIT, fx: 'rise', kind: 'puff', ding: 'hum' }, { pose: CROSS, end: f([-1.1, 0.3], [0.4, 0.5], { lean: 0.35, turn: 0.4 }), fx: 'orbit', kind: 'puff', ding: 'swing' }, angry, { pose: f([-1.7, -0.6], [-1.7, -0.6], { roll: 0.15, head: [-0.2, 0.2] }), end: TWIRL, fx: 'rise', kind: 'star', ding: 'moon' }, { pose: f([-1.6, -0.2], [-2.2, -0.2], { lean: 0.2, head: [-0.3, 0] }), end: f([-0.5, -0.5], [-0.5, -0.5], { lean: -0.2 }), fx: 'gather', kind: 'puff', ding: 'bite' }],
  // forearms up before the brow, a flash of the new colour, and swept down
  giant: same({ pose: BROW, end: OPEN, fx: 'burst', kind: 'star', ding: 'beam' }), horn: same({ pose: BROW, end: OPEN, fx: 'burst', kind: 'star', ding: 'beam' }),
  beetle: same(belt), sun: same(belt),
  flame: [{ pose: DEVICE, end: FIST, fx: 'orbit', kind: 'bit', ding: 'whirr' }, { pose: FOURS, end: WIDE, fx: 'rise', kind: 'puff', ding: 'whirr' }], light: [{ pose: DEVICE, end: FIST, fx: 'orbit', kind: 'bit', ding: 'whirr' }, { pose: DEVICE, end: FOURS, fx: 'orbit', kind: 'bit', ding: 'shout' }],
  armor: same({ pose: WIDE, end: f([0.4, 0.55], [-1.6, 0.05], { turn: 0.4, legs: [[-0.45, 0.25], [0.4, 0.25]] }), fx: 'gather', kind: 'shard', ding: 'clang' }), asura: same({ pose: SPIN, end: f([-2.4, 0.7], [-0.6, 0.8]), fx: 'orbit', kind: 'puff', ding: 'swing' }),
  fairy: same({ pose: TWIRL, end: f([0.4, 0.85], [-2.35, -0.3], { turn: TAU, roll: 0.14 }), fx: 'orbit', kind: 'star', ding: 'moon' }),
  mask: [{ pose: OPEN, fx: 'burst', kind: 'bit' }, { pose: BLADE, end: f([0.6, 0.4], [-0.9, 0.3], { lean: 0.2, legs: [[-0.5, 0.2], [0.4, 0.2]] }), fx: 'burst', kind: 'shard', colors: ['#14101c', '#d8203a'], ding: 'boom' }, { pose: FACE, end: OPEN, fx: 'gather', kind: 'puff', colors: ['#14101c', '#f4f0e4', '#d8203a'], ding: 'boom' }, { pose: FACE, end: WIDE, fx: 'rise', kind: 'puff', colors: ['#14101c', '#ff8a2c'], ding: 'shout', shake: true }, { pose: f([-1.55, 0.1], [-1.2, 1], { turn: 0.6 }), end: OPEN, fx: 'gather', kind: 'bit', ding: 'beam' }, { pose: WIDE, end: OPEN, fx: 'orbit', kind: 'shard', ding: 'boom' }],
  drake: [{ pose: OPEN, fx: 'fall', kind: 'star' }, { pose: f([0.3, 0.4], [-3.1, 0.05], { head: [-0.3, 0] }), end: WIDE, fx: 'gather', kind: 'shard', ding: 'boom' }, { pose: CROSS, end: OPEN, fx: 'fall', kind: 'shard', ding: 'moon' }],
  tails: [{ pose: SEAL(0), end: OPEN, fx: 'burst', kind: 'puff', colors: ['#fff', '#e8e0d0'], ding: 'pop' }, { pose: SIT, end: SEAL(0), fx: 'gather', kind: 'puff', colors: ['#ffa03a', '#8ad05a'], ding: 'hum' }, { pose: FOURS, end: FOURS, fx: 'rise', kind: 'puff', colors: ['#ff4a1a', '#ff8a2a', '#8a1408'], ding: 'shout', shake: true }, { pose: f([0.3, 0.3], [-1.55, 0]), end: OPEN, fx: 'rise', kind: 'star', colors: ['#ffd23a', '#fff0a0', '#ff9a2a'], ding: 'gold' }],
  gears: [{ pose: OPEN, fx: 'burst', kind: 'puff' }, { pose: f([-0.6, 0.6], [-1.2, 0.2], { y: -0.3, lean: 0.55, legs: [[-0.9, 0.45], [0.3, 0.45]] }), end: f([-1.4, 0.2], [0.5, 0.4], { turn: 0.3, lean: 0.15, y: -0.1, legs: [[-0.4, 0.3], [0.4, 0.3]] }), fx: 'rise', kind: 'puff', colors: ['#ffffff', '#ffd0d0'], ding: 'suck' }, { pose: f([0.3, 0.3], [-2.3, -0.55], { head: [0.1, 0] }), end: f([0.4, 0.5], [-1.6, 0.4], { lean: -0.1 }), fx: 'gather', kind: 'puff', colors: ['#ffffff', '#ffe0c0'], ding: 'suck' }, { pose: f([-1.9, -0.6], [0.4, 0.5], { head: [0.2, 0] }), end: WIDE, fx: 'orbit', kind: 'puff', colors: ['#3a1420', '#c83a4a', '#ffffff'], ding: 'boing' }, { pose: f([-2.6, 0.7], [-0.8, 0.9], { y: 0.2, head: [-0.4, 0.2], legs: [[-1, 0.3], [0.2, 0.2]] }), end: f([-0.8, 0.9], [-2.6, 0.7], { y: 0.3, head: [-0.5, -0.2], legs: [[0.2, 0.2], [-1, 0.3]] }), fx: 'orbit', kind: 'puff', colors: ['#ffffff', '#f0e8ff', '#ffd23a'], ding: 'giggle' }],
  gold: [{ pose: OPEN, fx: 'fall', kind: 'bit' }, angry, angry, angry, angry, angry], moon: same({ pose: OPEN, fx: 'burst', kind: 'puff' }),
}
const turned = new Map<string, Rite>()
/** when the one shape gives way to the other */
export const SWAP = 1.05
function turnRite(form: FormId, to: number): Rite {
  const key = `${form}${to}`
  let r = turned.get(key)
  if (!r) {
    const q = TURNS[form][to] ?? TURNS[form][0]
    const hex = SHAPES[form][to]?.hex ?? '#ffffff'
    const colors = q.colors ?? [hex, hex, '#ffffff']
    const long = q.shake ? 2.7 : 2.1
    const swap = q.shake ? 1.6 : SWAP
    const end = q.end ?? q.pose
    const go = track([[0, DOWN], [0.4, q.pose], [swap, q.pose], [swap + 0.3, end], [long, end]], 0.75)
    r = {
      long, parts: at4(swap), scene: 'own', shake: q.shake ? [0.4, swap] : undefined,
      frame: q.shake ? (t) => { const p = go(t); const k = t > 0.4 && t < swap ? sin(t * 70) * 0.03 : 0; return { ...p, roll: (p.roll ?? 0) + k } } : go,
      shot: cam([[0, [0.45, 3, 1.2, 0.95]], [swap, [0.05, 2.2, 0.8, 1]], [swap + 0.35, [-0.15, 3.4, 0.45, 1]], [long, [-0.3, 3.1, 0.55, 0.95]]]),
      fx: [{ kind: q.kind, colors, n: 90, from: 0.15, to: q.fx === 'burst' ? swap : long, move: q.fx === 'burst' ? 'gather' : q.fx, size: q.kind === 'puff' ? 0.19 : 0.12, r: q.fx === 'orbit' ? 1.2 : 1.8 }, { kind: q.kind === 'puff' ? 'star' : q.kind, colors, n: 70, from: swap, to: long, move: 'burst', size: 0.16, r: 3 }],
      cues: [{ at: 0.3, ding: q.ding ?? 'swing' }, { at: swap, ding: 'gold' }],
    }
    turned.set(key, r)
  }
  return r
}

export type Changing = { /** only another shape of what you already are */ to?: number;  form: FormId; t: number; watch?: boolean; quick?: number }
/** the watch has a way of its own, except that nobody gets out of the dance */
export const riteOf = (m: Changing | null) => (m?.to !== undefined ? turnRite(m.form, m.to) : m && (!m.watch || m.form === 'fairy') ? RITES[m.form] : undefined)
export const longOf = (m: Changing, usual: number) => riteOf(m)?.long ?? usual
/** how far each of the two is there; 4 is all of somebody */
export function stageOf(m: Changing, usual: number): { before: number; after: number; shine: number; size: number } {
  const r = riteOf(m)
  if (r && m.to !== undefined) return { before: 4, after: 4, shine: 0.95 * max(0, 1 - abs(m.t - r.parts[0]) / 0.35), size: 1 }
  const s = (a: number, b: number, v: number) => soft(max(0, min(1, (v - a) / (b - a))))
  if (!r) { const u = m.t / usual; return { before: u < 0.46 ? 0 : 4, after: u < 0.46 ? -1 : (u - 0.46) * 11, shine: 0.9 * s(0.12, 0.4, u) * (1 - s(0.5, 0.9, u)), size: 1 } }
  const [first, last] = [r.parts[0], r.parts[3]]
  const n = r.parts.filter((p) => m.t >= p).length
  // each part grows in a fifth of a second from its own moment
  const after = n ? n - 1 + min(1, (m.t - r.parts[n - 1]) / 0.22) : -1
  const pulse = max(...r.parts.map((p) => max(0, 1 - abs(m.t - p) / 0.3)))
  return { before: n, after, shine: last - first > 1 ? 0.35 * s(first - 1.2, first, m.t) * (1 - s(last, last + 1, m.t)) + 0.45 * pulse : 0.95 * s(first - 0.7, first, m.t) * (1 - s(last, last + 0.8, m.t)), size: r.grows ? mix(0.42, 1, s(r.grows[0], r.grows[1], m.t)) : 1 }
}
