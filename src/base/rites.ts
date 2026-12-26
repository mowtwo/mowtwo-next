import type { L } from '../i18n/types.ts'
import type { Frame } from './acts.ts'
import type { FormId } from './game.ts'
import type { Sound } from './life.ts'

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
  scene: 'belt' | 'light' | 'stars'
  /** seconds in which it grows to its full size */
  grows?: [number, number]
}
const PI = Math.PI
const { sin, abs, min, max } = Math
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

export type Changing = { form: FormId; t: number; watch?: boolean; quick?: number }
/** the watch has a way of its own, except that nobody gets out of the dance */
export const riteOf = (m: Changing | null) => (m && (!m.watch || m.form === 'fairy') ? RITES[m.form] : undefined)
export const longOf = (m: Changing, usual: number) => riteOf(m)?.long ?? usual
/** how far each of the two is there; 4 is all of somebody */
export function stageOf(m: Changing, usual: number): { before: number; after: number; shine: number; size: number } {
  const r = riteOf(m)
  const s = (a: number, b: number, v: number) => soft(max(0, min(1, (v - a) / (b - a))))
  if (!r) { const u = m.t / usual; return { before: u < 0.46 ? 0 : 4, after: u < 0.46 ? -1 : (u - 0.46) * 11, shine: 0.9 * s(0.12, 0.4, u) * (1 - s(0.5, 0.9, u)), size: 1 } }
  const [first, last] = [r.parts[0], r.parts[3]]
  const n = r.parts.filter((p) => m.t >= p).length
  // each part grows in a fifth of a second from its own moment
  const after = n ? n - 1 + min(1, (m.t - r.parts[n - 1]) / 0.22) : -1
  const pulse = max(...r.parts.map((p) => max(0, 1 - abs(m.t - p) / 0.3)))
  return { before: n, after, shine: last - first > 1 ? 0.35 * s(first - 1.2, first, m.t) * (1 - s(last, last + 1, m.t)) + 0.45 * pulse : 0.95 * s(first - 0.7, first, m.t) * (1 - s(last, last + 0.8, m.t)), size: r.grows ? mix(0.42, 1, s(r.grows[0], r.grows[1], m.t)) : 1 }
}
