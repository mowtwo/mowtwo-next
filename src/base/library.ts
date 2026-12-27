import { PERSON } from './person.ts'
import type { AreaRules, Block, Spot } from './game.ts'
import { type Folk, l, spotsOf } from './cast.ts'

/** The library: round, two floors of books, and quiet, apart from one keyboard and one book on a chain. */
export const LR = 10.4
export const READ: [number, number][] = [[-5.2, 2.5], [5.2, 2.5], [-5.2, -2.3], [5.2, -2.3]]
export const CHAINED = { x: -5.4, z: -7.3 }
export const SEALED = { x: 5.3, z: -7.5 }

/** the rack of papers by the door */
export const PAPERS = { x: -3.6, z: 7.9 }

export const READERS: Folk[] = [
  { id: 'shelver', x: 0, z: 0, yaw: 0, r: 0.45, h: 2.2, from: [0, 2.35], name: l('只会说“嘘”的管理员', 'The librarian, who only says shh'), sound: 'hum', lines: [l('嘘——', 'Shhh'), l('嘘！（比刚才严厉）', 'SHH! (sterner than before)'), l('（指了指墙上的字，墙上的字也是“嘘”）', '(points at the sign on the wall. The sign says shh)')] },
  { id: 'exam', x: -5.2, z: 1.62, yaw: 0, r: 0.42, h: 1.8, from: [-5.2, 0.1], name: l('住在这里的考研人', 'The one studying for the big exam. Lives here'), sound: 'pick', lines: [l('这个座位，我从春天坐到了冬天', 'I sat down in this seat in spring'), l('单词书我背了四遍，每遍都到 abandon', 'I have done the word list four times. I always get as far as “abandon”'), l('外面现在是什么季节？', 'What season is it out there?')] },
  { id: 'typer', x: 5.2, z: 1.62, yaw: 0, r: 0.42, h: 1.8, from: [5.2, 0.1], name: l('用青轴键盘的同学', 'The one with the loud keyboard'), sound: 'pop', lines: [l('嗒嗒嗒嗒嗒嗒嗒嗒', 'CLACK CLACK CLACK CLACK'), l('吵吗？我已经敲得很轻了', 'Too loud? This is me being gentle'), l('（全场抬头。他按下了回车：哒！）', '(everybody looks up. He hits Enter: CLACK!)')] },
  { id: 'noter', x: 8.7, z: -0.1, yaw: -1.35, r: 0.42, h: 2.1, name: l('捡到黑色笔记本的优等生', 'The star pupil who found a black notebook'), sound: 'rift', lines: [l('按计划进行', 'Just as planned'), l('我拿起薯片……然后吃掉它！', 'I will take a crisp… and EAT IT!'), l('我背后？我背后什么都没有', 'Behind me? There is nothing behind me'), l('（笔记本第一行写的是：早饭、牛奶、交作业）', '(the first line in the notebook: breakfast, milk, hand in homework)')] },
  { id: 'sealer', x: 3.5, z: -7.5, yaw: 0.35, r: 0.42, h: 2.1, name: l('忙着收牌的魔法少女', 'The girl catching runaway cards'), sound: 'morph', lines: [l('我只是打开了一本书，牌就全飞走了！', 'I only opened a book, and all the cards flew off!'), l('变回你原来的样子吧！……这张是借书证', 'Return to the shape you were! …That one is a library card'), l('没关系，一定没问题的', 'It will be all right. It is always all right')] },
]
const say = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.55, h, name, act: { say: lines } })
export const library: AreaRules = {
  id: 'library', folk: PERSON, name: l('圆顶图书馆', 'The round library'), half: [LR, LR], disc: LR, roof: 7.6, spawn: [0, 7.2, Math.PI],
  blocks: [
    { x: 0, z: 0, r: 1.55 }, ...READ.map(([x, z]): Block => ({ x, z, w: 4.2, d: 2.2 })),
    { x: CHAINED.x, z: CHAINED.z, r: 0.75 }, { x: SEALED.x, z: SEALED.z, r: 0.5 }, { x: 3.5, z: -7.5, r: 0.34 }, { x: 8.7, z: -0.1, r: 0.34 }, { x: -1.6, z: -9.6, w: 0.8, d: 1 }, { ...PAPERS, w: 1.5, d: 0.6 },
  ],
  spots: [
    { id: 'home', x: 0, z: 8.7, r: 0.7, h: 2.5, name: l('出图书馆', 'Back outside'), act: { go: 'peak' } },
    ...spotsOf(READERS),
    { id: 'blog', x: PAPERS.x, z: PAPERS.z - 0.95, r: 0.6, h: 2.3, name: l('新到的报刊：博客', 'New on the rack: the blog'), at: { ...PAPERS, w: 0.75, d: 0.3, h: 1.8 }, act: { href: '/blog', about: l('整个图书馆里，只有这一架是会更新的。', 'The only shelf in the building that gets anything new.') } },
    { ...say('chained', -4.6, -5.9, 2.2, l('锁着的禁书', 'The book on a chain'), l('它在挣扎。封面上写着：高等数学。', 'It is struggling. On the cover: ADVANCED MATHEMATICS.'), l('锁它不是怕它跑，是怕它追。', 'The chain is not to stop it leaving. It is to stop it following you.')), at: { ...CHAINED, w: 0.7, d: 0.6, h: 1.7 }, see: { look: [CHAINED.x, 1.25, CHAINED.z], eye: [-4.3, 2.1, -5] } },
    { id: 'anybook', x: 0.6, z: -8.7, r: 0.6, h: 2.6, name: l('随手抽一本', 'Take down any book'), at: { x: 0.6, z: -10.4, w: 0.9, d: 0.2, h: 2.4 }, act: { draw: [
      l('《编程语言：从入门到放弃》。上册很厚，没有下册。', '“Programming: from Hello to Giving Up”. Volume one is thick. There is no volume two.'), l('《颈椎病康复指南》。借书记录全是计算机系。', '“Your Neck and You”. Borrowed only by computer science.'), l('《三天背完一学期》。第一页写着：第一天，先买这本书。', '“A Term in Three Days”. Page one: on day one, buy this book.'), l('《论如何早睡》。最后一次借出时间：凌晨三点。', '“How to Sleep Early”. Last borrowed at three in the morning.'), l('《葵花宝典》。第一页撕掉了，旁边写着：想清楚再问。', '“The Sunflower Scroll”. Page one is missing. A note says: think before you ask.'), l('《母猪的产后护理》。全馆借阅第一名，没人承认。', '“Care of the Sow after Farrowing”. The most borrowed book here. Nobody will admit it.'), l('《活着》。期末周借阅量翻了十倍。', '“To Live”. Ten times as popular in exam week.'),
    ] } },
    { ...say('ladder', -1.6, -8.5, 3, l('够不着的那一层', 'The shelf nobody can reach'), l('梯子最上面一格贴着：再上去就是六楼了。', 'On the top rung: any higher and it is the sixth floor.')), at: { x: -1.6, z: -9.7, w: 0.4, d: 0.5, h: 3.4 } },
    { ...say('cup', -5.2, -4.1, 1.7, l('占座的水杯', 'A cup, saving a seat'), l('水杯在这里坐了一学期。它的出勤率比主人高。', 'The cup has been here all term. Its attendance is better than its owner’s.'), l('期末它考了 61 分。', 'It got sixty-one in the final.')), at: { x: -5.2, z: -2.6, w: 0.7, d: 0.4, h: 1.2 } },
    { ...say('mocks', 5.2, -4.1, 1.8, l('全馆最重的书', 'The heaviest book in the building'), l('《五年模拟，三年真题》。桌腿已经弯了。', '“Five Years of Mocks, Three Years of Finals”. The table leg has bent.'), l('传说练完它的人，再也不怕任何怪兽。', 'They say whoever finishes it is never afraid of a monster again.')), at: { x: 5.2, z: -2.4, w: 0.7, d: 0.4, h: 1.4 } },
    { ...say('dome', 0, 5.1, 1.7, l('抬头看', 'Look up'), l('穹顶上画着星座：手柄座、耳机座、没写完的作业座。', 'The constellations up there: the Gamepad, the Headphones, the Unfinished Homework.')), see: { look: [0, 8, -4.5], eye: [0, 1.6, 5.6] } },
  ],
}
