import { type Folk, l, spotsOf } from './cast.ts'
import type { AreaRules, Spot } from './game.ts'

/**
 * The castle the slackers say they come from. Everybody here can do magic and nobody is in a hurry.
 * Next door, on a darker cloud, somebody makes the whole world work late.
 */
const PI = Math.PI
export const R = 10.6
/** the cloud next door, and the rainbow to it */
export const GLOOM = { x: 17.4, z: -1.6, r: 5.4 }
export const BOW = { x: 11.4, z: -1.6, w: 3.6, d: 1.9 }
export const DESKS: [number, number, number][] = [[-7, 1.2, PI / 2], [-6.4, 4, PI / 2 + 0.35], [-7, -1.6, PI / 2 - 0.2]]
export const LATE: [number, number][] = [[15.4, 1.5], [18.6, 1.7]]
export const FOUNTAIN = { x: 6, z: 3 }
export const TREES: [number, number, number][] = [[-8.6, 6, 1], [-4.4, 8.6, 0.85], [4.6, 8.4, 0.9], [8.6, 5.4, 1.05], [8.8, -4.6, 0.95], [-8.8, -4.6, 1.05]]
/** how long the words fly, and when hers give way */
export const CLASH = { long: 5.6, hit: 3.7, /** and then everybody is off, for this long */ off: 90 }

export const SLACKERS: Folk[] = [
  { id: 'blue', x: -2.9, z: 0.6, yaw: 0.5, r: 0.5, h: 2.1, sound: 'mark', name: l('摸仙小蓝', 'Blue, a slacker'), lines: [l('第四个八拍，手再抬高一点', 'Fourth bar: arms higher'), l('这叫热身，不叫摸鱼', 'This is a warm-up. It is not slacking'), l('变身要跳满三十二拍，少一拍都不亮', 'Thirty-two beats, or nothing lights up'), l('敌人等我们跳完，是职业道德', 'The enemy waits until we finish. It is only polite')] },
  { id: 'moon', x: -7.75, z: 1.2, yaw: PI / 2, r: 0.45, h: 1.9, from: [-5.5, 0.6], sound: 'pick', name: l('摸仙小月', 'Yellow, a slacker'), lines: [l('老板来了就按 Alt+Tab', 'If the boss comes: Alt+Tab'), l('这张表格我已经看了三天', 'I have been looking at this sheet for three days'), l('屏幕上是报表，心里是大海', 'A report on the screen, the sea in my heart'), l('带薪发呆，也算魔法', 'Staring into space on full pay is also magic')] },
  { id: 'prince', x: 4.9, z: -2.6, yaw: -0.7, r: 0.5, h: 2.3, sound: 'miss', name: l('游手王子', 'The Prince of Idle Hands'), lines: [l('这件事，雨女无瓜', 'That is none of your beeswax'), l('请你立刻离开这个工位', 'Kindly leave this desk at once'), l('我每天只做一件事：站在这里', 'I do one thing a day: stand here'), l('你也雨女无瓜', 'Nor is it any of yours')] },
  { id: 'fish', x: FOUNTAIN.x, z: FOUNTAIN.z, yaw: 0, r: 1.35, h: 2.6, sound: 'splash', name: l('摸鱼许愿池', 'The slacking pool'), lines: [l('摸我一下，今天不加班', 'Touch me: no overtime today'), l('不要投币，投简历', 'No coins, please. CVs only'), l('咕噜。下午三点了，喝奶茶吗', 'Glub. It is three o’clock. Milk tea?')] },
  { id: 'interns', x: LATE[0][0], z: LATE[0][1], yaw: PI, r: 0.7, h: 1.6, sound: 'doh', name: l('加班小黑', 'The late shift'), lines: [l('还差最后一版（第九次说）', 'One last version (for the ninth time)'), l('我上次看到太阳，是在屏保里', 'I last saw the sun on a screen saver'), l('你们那朵云……还招人吗', 'That cloud of yours… is it hiring?')] },
]
/** once it is six o'clock they have something else to say */
export const FREE = [l('下班了！！！', 'We can go!!!'), l('原来外面是粉色的', 'So it is pink outside')]
export const BOSS: Folk = { id: 'black', x: 17.4, z: -4.1, yaw: 0, r: 0.55, h: 2.2, sound: 'horn', name: l('黑摸仙', 'The black slacker'), lines: [l('明天放假？今晚先加完', 'A holiday tomorrow? Then finish tonight'), l('方案很好，再改一版', 'Very good. Do it again'), l('我不是针对谁，在座的都别走', 'Nothing personal: nobody leaves')] }

const within = (x: number, z: number, pad: number) =>
  Math.hypot(x, z) < R - pad || Math.hypot(x - GLOOM.x, z - GLOOM.z) < GLOOM.r - pad || (Math.abs(x - BOW.x) < BOW.w / 2 && Math.abs(z - BOW.z) < BOW.d / 2 - pad)
const front = (x: number, z: number, yaw: number, d: number): [number, number] => [x + Math.sin(yaw) * d, z + Math.cos(yaw) * d]
export const fairyRules: AreaRules = {
  id: 'fairy',
  name: { en: 'Castle Slack', zh: '摸仙堡' },
  half: [23, 11],
  within,
  spawn: [0, 7.6, PI],
  blocks: [
    { x: 0, z: -7.7, w: 9.4, d: 3.4 }, { x: FOUNTAIN.x, z: FOUNTAIN.z, r: 1.45 }, { x: 0, z: -4.6, r: 0.5 },
    ...DESKS.map(([x, z]) => ({ x, z, r: 1 })), ...TREES.map(([x, z]) => ({ x, z, r: 0.4 })), ...SLACKERS.filter((f) => !['moon', 'fish', 'interns'].includes(f.id)).map((f) => ({ x: f.x, z: f.z, r: 0.42 })),
    { x: 3.2, z: 6.6, r: 0.55 }, { x: BOSS.x, z: BOSS.z, r: 0.5 }, ...LATE.map(([x, z]) => ({ x, z, w: 1.7, d: 1.3 })), { x: 20.9, z: -3.6, r: 0.9 },
  ],
  spots: [
    { id: 'home', x: 0, z: 9.3, r: 0.8, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'queen', x: 0, z: -3.3, r: 0.75, h: 2.6, name: l('摸仙女王', 'The queen of slackers'), act: { charm: [l('变身器收好了吗？喊口号要大声，路人的眼神不重要。', 'Have you got the compact safe? Shout the words. What passers-by think is of no importance.'), l('记住摸仙堡的祖训：事情不会做完，但下班时间会到。', 'Remember the old saying: the work is never done, but six o’clock always comes.')] }, at: { x: 0, z: -4.6, w: 0.6, d: 0.6, h: 2.3 } },
    ...spotsOf(SLACKERS),
    { id: 'black', ...(([x, z]) => ({ x, z }))(front(BOSS.x, BOSS.z, 0, 3)), r: 0.8, h: 2.3, name: BOSS.name, act: { clash: true }, at: { x: BOSS.x, z: BOSS.z, w: 0.6, d: 0.6, h: 2.1 } } satisfies Spot,
    { id: 'rules', x: 2.7, z: 7.7, r: 0.5, h: 2.1, name: l('摸仙堡堡规', 'House rules'), act: { say: [l('一、能坐着就不站着，能躺着就不坐着。二、变身必须跳完全套，不许快进。三、本堡没有晨会。', 'One: do not stand if you can sit, nor sit if you can lie. Two: the whole dance, every time. Three: there are no morning meetings.')] }, at: { x: 3.2, z: 6.6, w: 0.8, d: 0.5, h: 1.9 } },
    { id: 'clock', x: 19.9, z: -2.2, r: 0.55, h: 2.6, name: l('走不动的钟', 'The clock that will not move on'), act: { say: [l('指针停在晚上九点。底下贴了张纸条：「钟没坏，是老板说现在还早。」', 'It says nine in the evening. There is a note underneath: “The clock is not broken. The boss says it is early yet.”')] }, at: { x: 20.9, z: -3.6, w: 0.9, d: 0.9, h: 3.4 } },
  ],
}
