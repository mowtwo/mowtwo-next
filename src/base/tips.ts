import type { L } from '../i18n/types.ts'

/** Ancient wisdom for the time between two places. All of it is true. None of it helps. */
type P = [number, number]
const n = (v: number) => Math.round(v * 10) / 10
const poly = (pts: P[]) => 'M' + pts.map(([a, b]) => `${n(a)} ${n(b)}`).join('L')
/** drawn with one thick brush; `b` is the second colour */
const s = (d: string, w = 5, c = 'a') => `<path class="s${c}" stroke-width="${w}" d="${d}"/>`
const f = (d: string, c = 'a') => `<path class="f${c}" d="${d}"/>`
const o = (x: number, y: number, r: number, c = 'a') => `<circle class="f${c}" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`
const ring = (x: number, y: number, r: number, w = 3, c = 'a') => `<circle class="s${c}" stroke-width="${w}" cx="${x}" cy="${y}" r="${r}"/>`
/** a cave painter's person: feet at x,y; arms and legs are where each hand and foot ends, from the shoulder and the hip */
const man = (x: number, y: number, arms: P[] = [[-14, 14], [14, 14]], legs: P[] = [[-8, 0], [8, 0]], k = 1) => {
  const [hip, sh] = [y - 24 * k, y - 48 * k]
  return o(x, sh - 11 * k, 7.5 * k) + f(poly([[x - 9 * k, sh - 2 * k], [x + 9 * k, sh - 2 * k], [x + 4 * k, hip + 3 * k], [x - 4 * k, hip + 3 * k]]) + 'Z') + arms.map(([a, b]) => s(poly([[x + Math.sign(a) * 7 * k, sh], [x + a * 0.62 * k, sh + b * 0.35 * k + 5 * k], [x + a * k, sh + b * k]]), 4 * k)).join('') + legs.map(([a, b]) => s(poly([[x, hip], [x + a * 0.8 * k, hip + 12 * k], [x + a * k, y + b * k]]), 5 * k)).join('')
}
const rays = (x: number, y: number, r: number, q: number, k = 12, c = 'b') => Array.from({ length: k }, (_, i) => { const t = (i / k) * Math.PI * 2; return s(poly([[x + Math.cos(t) * r, y + Math.sin(t) * r], [x + Math.cos(t) * q, y + Math.sin(t) * q]]), 3, c) }).join('')
const waves = (y: number, c = 'b') => [0, 9].map((d) => s('M10 ' + (y + d) + Array.from({ length: 11 }, () => 'q5 -7 10 0t10 0').join(''), 3, c)).join('')
const ground = (y = 146) => s(`M14 ${y}Q70 ${y - 4} 120 ${y}T226 ${y - 1}`, 3)
const up: P[] = [[-15, -20], [15, -20]]
/** 240 × 160 each */
export const SCENES = {
  drink: waves(146) + man(92, 136, [[18, -14], [24, -4]]) + f('M112 62h26l-5 28h-16Z', 'b') + s('M138 68q12 2 6 12l-8 2', 3, 'b') + [0, 1, 2].map((i) => f(`M${166 + i * 18} ${52 + i * 14}q-7 10 0 13q7 -3 0 -13`, 'b')).join('') + man(44, 140, up, undefined, 0.8),
  sleep: f('M150 26a22 22 0 1 0 20 32a18 18 0 1 1 -20 -32', 'b') + s('M40 122H200M46 122v22M194 122v22M46 122V96', 5) + o(66, 104, 9) + f('M78 98q50 -14 110 14v8H78Z') + s('M84 84h10l-10 10h10M104 62h13l-13 13h13M128 38h16l-16 16h16', 3, 'b'),
  eat: s('M96 104h92M106 104v40M178 104v40', 5) + f('M122 84h40q-2 18 -20 18t-20 -18', 'b') + [128, 142, 156].map((x) => s(`M${x} 76q-7 -9 0 -17t0 -17`, 3, 'b')).join('') + man(64, 144, [[34, 4], [30, 16]]) + ground(),
  rain: f('M70 52a17 17 0 0 1 14 -28a24 24 0 0 1 44 -4a20 20 0 0 1 32 32Z') + Array.from({ length: 14 }, (_, i) => s(poly([[62 + i * 8.6, 62 + (i % 3) * 9], [56 + i * 8.6, 76 + (i % 3) * 9]]), 3, 'b')).join('') + man(112, 144, [[-20, 6], [20, 6]]) + ground() + s('M182 144V92M160 98q22 -30 44 0Z', 4),
  door: s('M120 146V34h64v112', 6) + f('M128 42l40 10v94l-40 0Z', 'b') + o(160, 98, 3.5) + man(88, 146, [[34, -2], [32, 10]], [[-16, 0], [6, 0]]) + s('M126 22q26 -20 52 0q-26 18 -52 0', 3) + o(152, 21, 5, 'b') + ground(),
  stairs: f('M20 146V130H56V112H92V94H128V76H164V58H222V146Z', 'b') + man(74, 112, [[-14, 10], [18, -8]], [[-8, 0], [14, -18]]) + man(192, 58, up, undefined, 0.75) + s('M14 146H226', 4),
  walk: man(70, 136, [[-18, 12], [18, 6]], [[-20, 0], [20, 0]]) + [[112, 140], [134, 128], [156, 142], [178, 130], [200, 144]].map(([x, y]) => `<ellipse class="fb" cx="${x}" cy="${y}" rx="9" ry="4.500"/>` + [0, 1, 2].map((i) => o(x + 11, y - 4 + i * 3.6, 1.7, 'b')).join('')).join('') + ring(180, 58, 24, 4) + s('M180 42v16l12 8', 4),
  sun: o(120, 56, 24, 'b') + rays(120, 56, 31, 46, 16) + s('M112 52v3M128 52v3M111 64q9 7 18 0', 3) + [34, 74, 166, 206].map((x) => man(x, 146, up, undefined, 0.8)).join('') + ground(148),
  fish: waves(118) + f('M96 76q34 -30 72 0q-38 30 -72 0M164 76l24 -17v34Z') + o(114, 72, 3.5, 'b') + s('M130 62q8 14 0 28', 3, 'b') + s('M36 60Q70 6 120 34V60', 3) + man(30, 112, [[8, -2], [10, 6]], [[-8, 0], [8, 0]], 0.9),
  clock: s('M86 22h68M86 140h68', 7) + f('M94 28h52q0 34 -22 53q22 19 22 53H94q0 -34 22 -53q-22 -19 -22 -53') + f('M103 50h34q-4 16 -17 28q-13 -12 -17 -28M120 98q18 14 20 30H100q2 -16 20 -30', 'b') + s('M120 80v18', 3, 'b') + man(44, 144, [[18, -16], [16, 8]]) + man(196, 144, [[-18, -16], [-16, 8]]) + ground(148),
  phone: `<rect class="fa" x="96" y="20" width="48" height="84" rx="7"/><rect class="fb" x="102" y="28" width="36" height="62" rx="2"/>` + rays(120, 60, 58, 72, 18) + s('M108 38v6h24v-6zM111 40v3', 2) + [36, 72, 168, 204].map((x, i) => man(x, 146, i % 3 ? up : [[i ? -20 : 20, -8], [i ? -18 : 18, 2]], [[-10, 0], [6, 0]], 0.72)).join('') + s('M120 104v30q0 10 12 10h40', 3),
  fire: f('M120 40q34 36 28 66q-6 24 -28 24t-28 -24q-2 -22 14 -34q0 14 8 18q-4 -28 6 -50') + f('M121 84q16 18 12 32q-4 10 -13 10t-13 -10q0 -12 14 -32', 'b') + s('M86 142l68 -12M154 142l-68 -12', 6) + man(44, 146, [[24, 0], [22, 8]]) + man(196, 146, [[-24, 0], [-22, 8]]) + ground(149),
  coin: [[70, 0], [96, 1], [122, 2], [150, 3]].map(([x, i]) => ring(x, 128 - i * 24, 13, 4, 'b') + `<rect class="fb" x="${x - 4}" y="${124 - i * 24}" width="8" height="8"/>`).join('') + s('M160 40q10 -10 4 -20M172 44q14 -4 12 -16M176 54q14 2 18 -8', 3, 'b') + man(196, 146, [[-22, -24], [18, -10]]) + man(34, 146, up, undefined, 0.85) + ground(148),
  cat: f('M92 136V92q-14 -14 -8 -52l16 14h24l16 -14q8 38 -8 52v44Z') + s('M132 128q34 6 32 -20q-2 -14 10 -14', 7) + o(103, 72, 4.5, 'b') + o(121, 72, 4.5, 'b') + s('M112 80v5M88 82l-18 -4M88 88l-18 4M136 82l18 -4M136 88l18 4', 2.5, 'b') + rays(112, 66, 58, 68, 14) + man(38, 146, [[18, 16], [20, 22]], undefined, 0.7) + man(204, 146, [[-18, 16], [-20, 22]], undefined, 0.7) + ground(148),
  wind: man(74, 144, [[-16, 10], [16, -4]]) + s('M92 82h66q16 0 16 -13t-14 -13t-12 11M96 94h96q14 0 14 12t-13 12t-11 -10M94 106h50', 4, 'b') + ground() + ring(74, 85, 42, 2.5, 'b'),
  tree: s('M120 146V84M120 112l-24 -22M120 100l22 -20', 9) + [[120, 50, 28], [88, 74, 22], [152, 68, 22]].map(([x, y, r]) => o(x, y, r, 'b')).join('') + s('M108 50q12 10 24 0M80 74q8 7 16 0M144 68q8 7 16 0', 3) + man(46, 146, [[18, -8], [-14, 10]]) + man(200, 146, [[-18, 6], [14, 10]], [[-14, 0], [12, 0]]) + ground(148),
} satisfies Record<string, string>
export type Scene = keyof typeof SCENES

const T = (pic: Scene, zh: string, en: string) => ({ pic, say: { zh, en } satisfies L })
export const TIPS = [
  T('drink', '人必须要喝水才能活。', 'People must drink water to live.'),
  T('drink', '水喝完了，杯子就空了。', 'When you finish the water, the cup is empty.'),
  T('drink', '口渴的时候，喝水会有用。', 'When thirsty, drinking helps.'),
  T('sleep', '睡着以后，人通常不会发现自己睡着了。', 'People who are asleep rarely notice it.'),
  T('sleep', '早睡的秘诀，是早一点睡。', 'The secret of going to bed early is to go to bed earlier.'),
  T('sleep', '困了就说明，你困了。', 'Feeling sleepy is a sign of being sleepy.'),
  T('eat', '饭要一口一口吃，因为嘴只有一张。', 'Eat one bite at a time. There is only the one mouth.'),
  T('eat', '吃饱以前，人往往是饿的。', 'Before being full, one is usually hungry.'),
  T('eat', '刚出锅的菜，比没出锅的菜先能吃到。', 'Food that is ready can be eaten sooner than food that is not.'),
  T('rain', '下雨天不打伞，会比打伞的人湿。', 'In the rain, those without an umbrella are wetter than those with one.'),
  T('rain', '雨总会停的。没停的那种，叫还在下。', 'All rain stops. The kind that has not is still raining.'),
  T('rain', '伞放在家里的时候，挡不到外面的雨。', 'An umbrella at home does not keep off the rain outside.'),
  T('door', '门推不开的时候，可以试试拉。', 'If pushing the door fails, try pulling.'),
  T('door', '出门前记得开门。', 'Before going out, remember to open the door.'),
  T('door', '进来的人，之前都在外面。', 'Everyone who comes in was outside before.'),
  T('stairs', '上楼的楼梯，也可以用来下楼。', 'The stairs up may also be used for going down.'),
  T('stairs', '站得高的人，脚也比较高。', 'Those who stand high also have high feet.'),
  T('stairs', '到了顶楼，就不用再上楼了。', 'At the top floor there is no need to go up any further.'),
  T('walk', '走路的诀窍：先迈一只脚，再迈另一只。', 'The trick to walking: one foot, then the other.'),
  T('walk', '迟到的人，一般都来得比较晚。', 'People who are late tend to arrive later.'),
  T('walk', '你离目的地越近，剩下的路就越短。', 'The nearer you are, the less there is left to go.'),
  T('sun', '太阳下山以后，天会慢慢变黑。', 'After sunset it slowly gets dark.'),
  T('sun', '今天是你目前为止活得最久的一天。', 'Today you are the oldest you have ever been.'),
  T('sun', '不要直视太阳。它也没有在看你。', 'Do not stare at the sun. It is not looking at you either.'),
  T('fish', '鱼一生中大部分时间都在水里。', 'Fish spend most of their lives in water.'),
  T('fish', '没有钓到鱼的时候，你只是在河边坐着。', 'Fishing without catching anything is sitting by a river.'),
  T('clock', '一小时有六十分钟，着急也不会少一分钟。', 'An hour has sixty minutes, even when you are in a hurry.'),
  T('clock', '每过去六十秒，就有一分钟过去了。', 'Every sixty seconds, a minute passes.'),
  T('clock', '据说看完这句话，你就看完了这句话。', 'It is said that once you have read this sentence, you have read it.'),
  T('phone', '手机没电的时候，充电往往很有效。', 'When a phone has no battery left, charging it often helps.'),
  T('phone', '手机找不到的时候，它通常在别的地方。', 'A lost phone is usually somewhere else.'),
  T('phone', '把手机放下，手里就没有手机了。', 'Put down the phone and there is no phone in your hand.'),
  T('fire', '火是烫的。前人已经帮你试过了。', 'Fire is hot. Those who came before have checked.'),
  T('fire', '冷的时候多穿一点，会比少穿一点暖和。', 'When cold, wearing more is warmer than wearing less.'),
  T('coin', '钱花出去以后，就不在你这里了。', 'Money that has been spent is no longer with you.'),
  T('coin', '东西打五折的时候，不买可以省下全部。', 'At half price, not buying saves all of it.'),
  T('cat', '猫不理你，属于正常现象。', 'If the cat ignores you, everything is as it should be.'),
  T('cat', '猫睡着的时候，请保持醒着的人应有的安静。', 'While the cat sleeps, be as quiet as an awake person should be.'),
  T('wind', '记得呼吸。好了，你现在开始手动呼吸了。', 'Remember to breathe. There, now you are doing it by hand.'),
  T('wind', '顺风的时候回头走，就变成逆风了。', 'Turn round in a tailwind and it becomes a headwind.'),
  T('tree', '树不会走路，所以找它的时候它一般都在。', 'Trees do not walk, so they are usually in when you call.'),
  T('tree', '种树最好的时间是十年前。种蘑菇就不用那么久。', 'The best time to plant a tree was ten years ago. Mushrooms are quicker.'),
]
let last = -1
/** never the same one twice running */
export function nextTip() {
  last = last < 0 ? Math.floor(Math.random() * TIPS.length) : (last + 1 + Math.floor(Math.random() * (TIPS.length - 1))) % TIPS.length
  return last
}
