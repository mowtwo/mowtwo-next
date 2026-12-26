import type { L } from '../i18n/types.ts'
import type { Block } from './game.ts'
import type { Sound } from './life.ts'

/** Who lives in Yellow Town: where they stand, which way they face, what they come out with. */
export type Folk = { id: string; x: number; z: number; yaw: number; /** how wide, how tall */ r: number; h: number; name: L; lines: L[]; sound?: Sound; /** where you stand to poke them, if not in front */ from?: [number, number]; /** in nobody's way */ soft?: true }
const l = (zh: string, en: string): L => ({ zh, en })
export const GOLD = 19.6
export const HILL = { x: 0, z: -0.6, r: 3.3 }
export const POND = { x: -12.6, z: 1.6, r: 3.1 }
export const FOLK: Folk[] = [
  { id: 'milk', x: -3.7, z: 7.6, yaw: 0.3, r: 0.8, h: 2.3, name: l('奶黄龙', 'The giggling dragon'), sound: 'giggle', lines: [l('嘿嘿嘿……', 'Hee hee hee…'), l('小朋友你们好啊～', 'Hello, children!'), l('我才是真的，旁边那个是瘦的', 'I am the real one. That one is just thin'), l('（捂嘴）没笑，真没笑', '(hand over mouth) I am not laughing. Really')] },
  { id: 'frog', x: 3.6, z: 8.2, yaw: -0.3, r: 0.8, h: 2.3, name: l('笑弯腰的蛙', 'The one doubled over'), sound: 'giggle', lines: [l('哈哈哈哈哈哈哈哈', 'HAHAHAHAHAHA'), l('不行了，肚子疼', 'Stop, my stomach hurts'), l('哈哈……等一下……哈哈哈', 'Ha… wait… hahaha'), l('你再说一遍？哈哈哈哈', 'Say that again? HAHAHA')] },
  { id: 'thin', x: -7.2, z: 6.4, yaw: 0.6, r: 0.7, h: 2.1, name: l('这个瘦瘦的黄龙', 'A thinner dragon'), sound: 'giggle', lines: [l('我不是隔壁那条！我会喷火！', 'I am NOT the one next door. I breathe fire!'), l('……有吃的吗？', '…Got anything to eat?'), l('等我进化了你们就知道了', 'Just wait until I evolve'), l('怎么每个人都这么叫我', 'Why does everybody call me that')] },
  { id: 'hill', x: HILL.x, z: HILL.z, yaw: 0, r: HILL.r, h: 4.4, name: l('肥嘟嘟山', 'Mount Chubby'), sound: 'boing', from: [0, 3.6], lines: [l('你胆子真是肥嘟嘟的！', 'You have got a chubby amount of nerve!'), l('别戳，会晃很久', 'Do not poke it. It wobbles for ages'), l('您的外卖正在翻越肚子', 'Your delivery is crossing the belly'), l('这不是山，这是我', 'This is not a hill. This is me')] },
  { id: 'cow', x: -10.4, z: 10.4, yaw: 0.8, r: 0.85, h: 2.5, name: l('牛妈妈', 'Mother cow'), sound: 'moo', lines: [l('……（斜眼）', '… (side-eye)'), l('作业写完了？', 'Homework done, is it?'), l('你再说一遍', 'Say that again'), l('我数三下', 'I shall count to three')] },
  { id: 'calf', x: -8, z: 12.6, yaw: 0.4, r: 0.55, h: 1.6, name: l('小橙牛', 'The orange calf'), sound: 'moo', lines: [l('妈——！', 'MUUUUM!'), l('妈，他戳我！', 'Mum, somebody poked me!'), l('牛来了牛来了', 'Cow coming through')] },
  { id: 'worm', x: 4.7, z: 5.1, yaw: -0.4, r: 0.6, h: 1.7, name: l('下水道的小黄虫', 'A yellow worm from the drain'), sound: 'giggle', lines: [l('嘎嘎嘎嘎嘎！', 'GAK GAK GAK!'), l('噗——（不是我）', 'Pfft. (It was not me)'), l('红色那个呢？又跑哪去了', 'Where has the red one got to?')] },
  { id: 'yaha', x: 7.6, z: 6.8, yaw: -0.6, r: 0.6, h: 2.2, name: l('突然大叫的兔子', 'The rabbit that shouts'), sound: 'shout', lines: [l('呀哈！', 'YAHA!'), l('乌拉！！', 'URA!!'), l('噗噜噜噜噜噜——', 'Prrrrrrrr!'), l('哈？', 'HAH?')] },
  { id: 'bro', x: 13.6, z: 2, yaw: -1.2, r: 0.8, h: 2.7, name: l('鹦鹉老哥和小老弟', 'Big parrot, little parrot'), sound: 'shout', lines: [l('怎么回事，小老弟？', 'What is going on, little brother?'), l('小老弟：……', 'Little brother: …'), l('一天不练，浑身难受', 'One day off and everything itches'), l('你谁啊？也是小老弟？', 'And who are you? Another little brother?')] },
  { id: 'dogs', x: 12.9, z: 5.4, yaw: -1.5, r: 1.1, h: 2.5, name: l('以前的狗，现在的狗', 'Dogs then, dogs now'), sound: 'bark', lines: [l('以前的我：一天写三万字', 'Me then: thirty thousand words a day'), l('现在的我：今天站起来了', 'Me now: I stood up today'), l('哇。很黄。非常小镇。', 'Wow. Much yellow. Very town.'), l('汪……（声音很小）', 'Bonk… (very quietly)')] },
  { id: 'bear', x: 10.2, z: 10.6, yaw: -0.75, r: 0.95, h: 2.1, name: l('穿礼服的熊', 'The bear in a dinner jacket'), sound: 'pop', lines: [l('吃蜂蜜。× 　品鉴野花蜜。√', 'Eating honey: no. Tasting wildflower nectar: yes'), l('上班摸鱼。× 　战略性停顿。√', 'Slacking off: no. A strategic pause: yes'), l('粗俗。', 'How vulgar.')] },
  { id: 'hedge', x: -14.6, z: 7.6, yaw: 1.1, r: 1.15, h: 2, name: l('有人的草丛', 'A hedge with somebody in it'), sound: 'shake', lines: [l('（慢慢往后退……）', '(backs away slowly…)'), l('你什么都没看见', 'You did not see me'), l('我只是路过这片草丛', 'I was only passing through this hedge')] },
  { id: 'ache', x: -8.2, z: 3.2, yaw: 0.9, r: 0.55, h: 1.8, name: l('头疼的鸭子', 'A duck with a headache'), sound: 'quack', lines: [l('呱……？', 'Psy…?'), l('（在想，但没想出来）', '(thinking; nothing comes)'), l('头好痛，是谁在唱歌', 'My head. Who is singing?')] },
  { id: 'duck', x: POND.x, z: POND.z, yaw: 1.2, r: POND.r, h: 3.4, name: l('大得过分的橡皮鸭', 'An unreasonable rubber duck'), sound: 'quack', from: [-9, 0.4], lines: [l('嘎', 'Quack'), l('这个池子是按我量的', 'They measured the pond for me'), l('旁边那只小的一直很委屈，别理他', 'The small sad one is always like that')] },
  { id: 'choir', x: -9.6, z: -8.6, yaw: 0.8, r: 0, h: 2.7, name: l('全员大笑合唱团', 'The laughing choir'), sound: 'giggle', from: [-6.9, -5.9], lines: [l('预备——哈！哈哈！哈哈哈！', 'And one, two… HA! HAHA! HAHAHA!'), l('低音部不许笑（全笑了）', 'Basses, no laughing (they all laugh)'), l('最后一排那位，你为什么是绿眼睛', 'You at the back, why are your eyes green')] },
  { id: 'sponge', x: -0.9, z: -13.4, yaw: 0.1, r: 0.6, h: 2.2, name: l('一块阴阳怪气的海绵', 'A sarcastic sponge'), sound: 'giggle', lines: [l('“你 这 个 不 行～”', '“tHiS iS wRoNg”'), l('我准备好了！', 'I am ready!'), l('上班？太好了！！', 'Work? Wonderful!!')] },
  { id: 'helper', x: 2.7, z: -13, yaw: -0.2, r: 0.5, h: 1.9, name: l('戴护目镜的香蕉工', 'Goggles and a banana'), sound: 'shout', lines: [l('Ba—na—na！', 'Ba-na-naaa!'), l('（听不懂，但是很兴奋）', '(no idea, but very excited)'), l('老板！老板！香蕉！', 'Boss! Boss! Banana!')] },
  { id: 'shock', x: 6.1, z: -11.4, yaw: -0.5, r: 0.5, h: 1.7, name: l('假装很吃惊的黄鼠', 'The surprised mouse'), sound: 'pop', lines: [l('（张嘴愣住）', '(jaw drops)'), l('什么？！黄色小镇居然是黄的？！', 'What?! Yellow Town is YELLOW?!'), l('完全没有想到呢', 'Nobody could have seen this coming')] },
  { id: 'faces', x: 11.4, z: -7, yaw: -0.9, r: 0, h: 2, name: l('表情向日葵', 'Sunflowers with opinions'), sound: 'pop', from: [8.2, -5.6], lines: [l('（滑稽）', '(smirks)'), l('您说得都对', 'You are so right. About everything'), l('微笑，不是那个意思的微笑', 'A smile. Not that kind of smile'), l('[旺柴]', '[dog head: no offence]')] },
  { id: 'yolk', x: 4.9, z: -6.6, yaw: -0.4, r: 1.05, h: 1.3, name: l('不想起来的蛋黄', 'A yolk that will not get up'), sound: 'boing', lines: [l('不想动', 'No'), l('反正最后都要被吃掉', 'We all get eaten in the end'), l('五分钟。再五分钟', 'Five minutes. Five more minutes')] },
  { id: 'flan', x: -4.1, z: -12.6, yaw: 0.4, r: 0.6, h: 1.7, name: l('戴帽子的布丁狗', 'A pudding dog in a beret'), sound: 'boing', lines: [l('我胖怎么了', 'So I am round. And?'), l('碰一下会抖，再碰收费', 'One wobble is free'), l('这个帽子是焦糖', 'The beret is caramel')] },
  { id: 'long', x: 0, z: 13.4, yaw: 0, r: 0, h: 3.7, name: l('拉得很长的狗', 'A dog of any length'), sound: 'boing', from: [1.7, 14.5], lines: [l('从我下面过，不收钱', 'Go on under. No charge'), l('想多长就多长，看心情', 'As long as I like, depends on the day'), l('谁帮我挠一下中间', 'Could somebody scratch the middle?')] },
  { id: 'birds', x: 7.1, z: 13.4, yaw: -0.4, r: 0, h: 3.1, name: l('电线上的三只小黄鸟', 'Three small birds on a wire'), sound: 'quack', from: [6.6, 12.3], lines: [l('大头那只：我好像看到一只猫', 'The big-headed one: I thought I saw a cat'), l('橙嘴那只：看什么看！', 'The orange beak: What are YOU looking at'), l('最小那只：||||||||', 'The smallest: ||||||||')] },
]
const face = (f: Folk): [number, number] => f.from ?? [f.x + Math.sin(f.yaw) * (f.r + 0.95), f.z + Math.cos(f.yaw) * (f.r + 0.95)]
export const FRONTS = FOLK.map((f) => ({ f, at: face(f) }))
export const TREES: [number, number, number][] = [[-17.6, 3.6, 1.2], [-17, -3.4, 1], [-15.8, -8.6, 1.3], [-11.8, -14, 1.1], [-7.4, -16.6, 1.2], [1, -17.4, 1.3], [8.4, -15.8, 1.1], [15.4, -10.6, 1.2], [17.6, -3.6, 1], [17.8, 4.4, 1.2], [15.6, 9.6, 1.1], [11.4, 14.6, 1.2], [-6.4, 15.8, 1.1], [-12.4, 13.8, 1.2]]
/** rows of singers on the steps, in the choir's own space */
export const SINGERS = Array.from({ length: 11 }, (_, i) => { const row = i < 4 ? 0 : i < 8 ? 1 : 2; const n = row === 2 ? 3 : 4; const k = i - [0, 4, 8][row]; return { x: (k - (n - 1) / 2) * 1.02, y: 0.12 + row * 0.42, z: 0.9 - row * 0.95 } })
export const FLOWERS = Array.from({ length: 20 }, (_, i) => ({ x: 9.6 + (i % 5) * 1.25 + (Math.floor(i / 5) % 2) * 0.5, z: -9.8 + Math.floor(i / 5) * 1.5, h: 1.15 + ((i * 7) % 5) * 0.13, face: (i * 3) % 5 }))
export const GOLD_BLOCKS: Block[] = [
  ...FOLK.filter((f) => f.r).map((f) => ({ x: f.x, z: f.z, r: f.r * 0.9 })),
  ...TREES.map(([x, z, s]) => ({ x, z, r: s * 0.35 })),
  { x: -9.6, z: -8.6, r: 2.2 }, ...FLOWERS.map((f) => ({ x: f.x, z: f.z, r: 0.12 })),
  { x: -3.1, z: 13.4, r: 0.4 }, { x: 3.1, z: 13.4, r: 0.4 }, { x: 5.4, z: 13.8, r: 0.12 }, { x: 8.9, z: 13, r: 0.12 },
]
