import type { L } from '../i18n/types.ts'
import type { Vehicle } from './gear.ts'

/**
 * What each of them says about itself in the advertisements, as something to press: the big button
 * does this while you are at the wheel. Pure, so that it can be checked without a road.
 */
type Way = 'launch' | 'wheelie' | 'spin' | 'drift' | 'words' | 'screen' | 'siren' | 'shell' | 'last' | 'none'
export type Trick = { way: Way; name: L; say: L; /** seconds */ len: number }
const l = (zh: string, en: string): L => ({ zh, en })
export const TRICK: Partial<Record<Vehicle, Trick>> = {
  forme: { way: 'launch', name: l('双动力弹射', 'Both motors at once'), say: l('电机加发动机，给我冲！', 'The motor leaves first, the engine catches up. Go, for me!'), len: 1.55 },
  zero: { way: 'launch', name: l('老车起步', 'The old way off the line'), say: l('拉手刹，给油，松——当年校门口就这么走的', 'Handbrake, throttle, and… off. As we used to'), len: 1.55 },
  sedan: { way: 'wheelie', name: l('后备箱太重，翘头', 'Too much in the boot'), say: l('忘了把杠铃拿下来！抬头了抬头了', 'The barbell is still in there! Nose up!'), len: 2.1 },
  ev: { way: 'spin', name: l('原地掉头', 'Round on the spot'), say: l('四个轮子各转各的，嘎嘎嘎嘎——', 'Four wheels, four opinions. Quack, quack, quack'), len: 2 },
  navy: { way: 'drift', name: l('后驱甩尾', 'Tail out'), say: l('后驱，懂的都懂', 'Rear wheel drive. You know'), len: 2.2 },
  suv: { way: 'words', name: l('升底盘，灯带喊话', 'Up on its toes, and the light says it'), say: l('空气悬架升起来，灯带写大点！', 'Up it goes. And write it bigger!'), len: 6 },
  yu: { way: 'screen', name: l('一整条大屏', 'A screen from side to side'), say: l('这块屏比我的床还宽', 'This screen is wider than my bed'), len: 9 },
  bike: { way: 'siren', name: l('警灯开道', 'Blue lights'), say: l('前面的让一让，让一让', 'Make way, please. Make way'), len: 5 },
  tank: { way: 'shell', name: l('开炮（橡皮的）', 'Fire (rubber)'), say: l('预备——放！', 'Ready… fire!'), len: 1.5 },
  scoot: { way: 'last', name: l('最后的 1%', 'The last one per cent'), say: l('电量 1%，最高时速，冲回家充电！', 'One per cent, full speed, home to the plug!'), len: 1 },
  share: { way: 'none', name: l('共享单车的绝招', 'What a hired bicycle can do'), say: l('叮铃铃。它没有绝招，但它有坐垫', 'Ding ding. It cannot do anything. But it has a saddle'), len: 0.6 },
}
/** seconds before it does it again */
export const AGAIN = 2.5
const ease = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v) }
/** nose up is less than nothing; `up` in metres; `turn` is how far round it has gone */
export type Pose = { pitch: number; up: number; turn: number }
export const STILL: Pose = { pitch: 0, up: 0, turn: 0 }
export function poseOf(car: Vehicle, t: number): Pose {
  const k = TRICK[car]
  if (!k || t < 0 || t > k.len) return STILL
  switch (k.way) {
    // sits down at the back, and is gone
    case 'launch': return { pitch: t < 0.6 ? -0.09 * ease(t / 0.45) + Math.sin(t * 60) * 0.006 : -0.16 * (1 - ease((t - 0.6) / 0.95)), up: 0, turn: 0 }
    case 'wheelie': { const u = ease(t / 0.45) * (1 - ease((t - 1.6) / 0.35)); const a = 0.52 * u + (u > 0.9 ? Math.sin(t * 11) * 0.03 : 0); return { pitch: -a, up: Math.sin(a) * 0.86, turn: 0 } }
    // one and a half times round: that is what it is for
    case 'spin': return { pitch: 0, up: Math.sin(Math.min(1, t / k.len) * Math.PI) * 0.05, turn: Math.PI * 3 * ease(t / k.len) }
    case 'drift': return { pitch: 0, up: 0, turn: Math.PI * 2 * ease(t / k.len) }
    case 'words': return { pitch: 0, up: 0.24 * ease(t / 0.7) * (1 - ease((t - k.len + 0.8) / 0.8)), turn: 0 }
    case 'shell': { const u = t - 0.35; return { pitch: u > 0 ? -0.2 * Math.exp(-u * 5) : 0, up: 0, turn: 0 } }
    default: return STILL
  }
}
/** nobody is steering just then */
export const busyWith = (car: Vehicle, t: number) => { const w = TRICK[car]?.way; return w === 'spin' || w === 'drift' || (w === 'launch' && t < 0.6) || (w === 'shell' && t < SHELL.go + SHELL.fly + 0.05) }
/** the shell: when it leaves, how long it flies, how far with nobody about, how far at most, what it does to whoever is there and how wide */
export const SHELL = { go: 0.35, fly: 0.45, far: 7, most: 12, hurt: 190, wide: 3 }
/** what goes along the strip of light, one after the other */
export const WORDS: L[] = [l('让一让', 'MAKE WAY'), l('谢谢谢谢', 'THANKS'), l('今天不加班', 'OFF AT SIX'), l('球拍在后座', 'RACKETS IN THE BACK')]
