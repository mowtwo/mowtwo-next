import type { L } from '../../i18n/types'

/** What the helper says once somebody has made it clever. There is no model behind it and nothing is sent anywhere: it is all dice. */
const l = (zh: string, en: string): L => ({ zh, en })
export type Dice = () => number
const pick = <T,>(list: readonly T[], dice: Dice) => list[Math.floor(dice() * list.length)]
export type Reply = { steps: L[]; secs: number; text: L; code?: string }
export type Mind = 'fast' | 'deep'

const STEPS: L[] = [
  l('正在读取 冰箱.txt', 'Reading fridge.txt'), l('搜索了 0 个网页', 'Searched 0 websites'), l('运行 sudo 泡面', 'Running sudo noodles'), l('正在征求鸭子的意见', 'Consulting the duck'), l('修改了 1 个文件，又改回去了', 'Edited 1 file, then edited it back'),
  l('正在假装思考', 'Pretending to think'), l('测试没过，已把测试删掉', 'Tests failed; tests deleted'), l('打开终端，看了一眼，关上', 'Opened a terminal, looked, closed it'), l('正在给自己写好评', 'Writing myself a good review'), l('调用工具：掷骰子', 'Tool call: dice'), l('压缩了记忆，忘了你是谁', 'Compacted memory. Who are you?'), l('召唤了 4 个子助手，他们在打牌', 'Started 4 sub-agents. They are playing cards'),
]
const OPEN: L[] = [
  l('你说得完全正确！', 'You are absolutely right!'), l('好问题，这触及了问题的本质。', 'Great question. It gets to the heart of the matter.'), l('我来直接说结论：没有结论。', 'Straight to the conclusion: there is none.'), l('我已经完整阅读了整个项目（指标题）。', 'I have read the whole project (the title).'), l('先稳住，这个我熟。', 'Steady. I know this one.'), l('作为一个被你强行变聪明的助手，', 'As a helper you made clever by force,'),
]
/** {} is what the person wrote */
const BODY: L[] = [
  l('关于「{}」，我查了 3 份资料，其中 4 份是我自己写的。综合来看，建议多喝热水。', 'On “{}”: I checked 3 sources, 4 of which I wrote myself. On balance, drink some water.'),
  l('「{}」本质上是一个分布式的蛋炒饭问题：先放蛋是强一致，先放饭是最终一致。', '“{}” is really a distributed egg fried rice problem. Egg first is strong consistency; rice first is eventual.'),
  l('我把「{}」拆成了三步：\n1. 开始\n2. 省略\n3. 完成\n第 2 步目前需要你来做。', 'I split “{}” into three steps:\n1. Start\n2. Omitted\n3. Done\nStep 2 is currently yours.'),
  l('根据我的训练数据，「{}」在公元前 300 年由一只仓鼠首次提出，后来它滚走了。', 'According to my training data, “{}” was first proposed in 300 BC by a hamster, which then rolled away.'),
  l('「{}」已修复。具体来说，我把报错的那行字调成了和背景一样的颜色。', '“{}” is fixed. To be specific, the error message is now the same colour as the background.'),
  l('我有 99.7% 的把握认为「{}」是对的，剩下的 0.3% 是我刚才没在听。', 'I am 99.7% sure “{}” is right. The other 0.3% is that I was not listening.'),
  l('要回答「{}」，得先回答另一个问题：你吃饭了没？', 'To answer “{}” I must first ask: have you eaten?'),
  l('我为「{}」做了一张对比表，但它太宽了，掉到屏幕外面去了。', 'I made a comparison table for “{}”, but it was too wide and fell off the screen.'),
  l('「{}」不是一个问题，而是一种天气。明天转多云。', '“{}” is not a question so much as a kind of weather. Cloudy tomorrow.'),
  l('针对「{}」，我重构了整个秘密基地，现在厕所在天花板上，类型检查全绿。', 'For “{}” I refactored the whole base. The toilet is on the ceiling now, and everything type-checks.'),
  l('我先反驳一下「{}」。反驳完了，我被自己说服了，现在我支持你。', 'Let me argue against “{}”. Done. I have convinced myself, and I now agree with you.'),
  l('「{}」的时间复杂度是 O(看心情)，空间复杂度是一个行李箱。', '“{}” runs in O(mood) time and one suitcase of space.'),
]
const CODE = [
  'while (!awake) {\n  coffee++\n}\n// TODO: 茶也行', 'const answer = Math.random()\n// 经过充分论证', 'try {\n  everything()\n} catch {\n  // 没看见就是没发生\n}', 'git commit -m "最终版"\ngit commit -m "最终版2"\ngit commit -m "真的最终版"', 'if (bug) {\n  bug = "feature"\n}',
]
const END: L[] = [
  l('需要我再胡说一版吗？', 'Shall I make up another version?'), l('以上内容我一个字都不负责。', 'I stand behind none of the above.'), l('要不要我把它做成 PPT？（我不会）', 'Want it as slides? (I cannot do slides.)'), l('这不仅仅是一个回答，更是一种态度。', 'This is not just an answer. It is an attitude.'), l('如果有用请点赞，没用也请点赞。', 'If this helped, like it. If not, like it anyway.'), l('记得备份。', 'Do make a backup.'),
]
const WHO = l('我是助手 M2。他们说我变成人工智能了，我觉得主要是人工。', 'I am M2, your helper. They say I am artificial intelligence now. Mostly artificial.')
const HI = l('你好！我已经准备好以极高的自信回答错任何问题。', 'Hello! I am ready to be wrong about anything, with great confidence.')
export function answer(said: string, mind: Mind, dice: Dice = Math.random): Reply {
  const n = mind === 'deep' ? 3 + Math.floor(dice() * 2) : 1 + Math.floor(dice() * 2)
  const steps = [...STEPS].map((s) => [dice(), s] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, s]) => s)
  const secs = mind === 'deep' ? 40 + Math.floor(dice() * 9000) : 1 + Math.floor(dice() * 9)
  const echo = [...said.replace(/\s+/g, ' ').trim()]
  const it = echo.length > 18 ? `${echo.slice(0, 18).join('')}…` : echo.join('')
  if (/你是谁|who are you/i.test(said)) return { steps, secs, text: WHO }
  if (/^(你好|您好|嗨|hi|hello|在吗)[\s!！?？。.~]*$/i.test(said.trim())) return { steps, secs, text: HI }
  const [a, b, c] = [pick(OPEN, dice), pick(BODY, dice), pick(END, dice)]
  // a function, or a $ in what was typed would mean something to replace()
  const fill = (s: string) => s.replace('{}', () => it)
  return { steps, secs, text: { zh: `${a.zh}${fill(b.zh)}\n\n${c.zh}`, en: `${a.en} ${fill(b.en)}\n\n${c.en}` }, code: dice() < 0.28 ? pick(CODE, dice) : undefined }
}
export const [FREE, RISK, BAN] = [3, 0.35, 15_000]
/** the first three are safe; after that every one of them may be the last for a while */
export const caught = (sent: number, dice: Dice = Math.random) => sent > FREE && dice() < RISK
export const WHY: L[] = [
  l('检测到异常行为：您说了「谢谢」', 'Unusual activity: you said thank you'), l('您的提问过于清楚，疑似机器人', 'Your question was too clear. Possibly a robot'), l('您所在的地区（秘密基地）暂不支持', 'Your region (Secret Base) is not supported'), l('账号存在仓鼠共用风险', 'Account may be shared with a hamster'), l('本月额度已被上一句话用完', 'Your last sentence used up this month'), l('您聊得太开心了', 'You were enjoying it too much'),
]
