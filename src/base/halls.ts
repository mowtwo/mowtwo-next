import { type Folk, l, spotsOf } from './cast.ts'
import type { AreaId, AreaRules, Block, Spot } from './game.ts'
import { PERSON } from './person.ts'

/** The rest of the school: everywhere else a student ends up standing about. Rules only; areas/Halls builds them. */
export type HallId = 'gym' | 'club' | 'bench' | 'mall' | 'desk' | 'clinic'
/** inside the walls: how far to either side, to the back and the front, and up */
export const ROOM: Record<HallId, [number, number, number]> = { gym: [14, 8, 5.6], club: [11, 7, 4.4], bench: [10, 6.4, 3.4], mall: [13.4, 4.6, 3.8], desk: [10, 5.2, 3.4], clinic: [9, 5.2, 3.2] }
/** where the games stand in the gym */
export const GYM = { hoops: [-8.6, 0, -1.2], badminton: [0.4, 0, -1.4], pong: [8.4, 0, -4.2] } as const
export const SHOPS = [-10.6, -5.3, 0, 5.3, 10.6]
export const WINDOWS = [-7.2, -2.4, 2.4, 7.2]
export const BENCHES: [number, number][] = [[-5.6, -1.2], [0, -1.2], [5.6, -1.2]]
export const BEDS = [-7, -4.2, -1.4]

const who = (id: string, x: number, z: number, yaw: number, name: Folk['name'], sound: Folk['sound'], ...lines: (Folk['lines'][number] | [number, number])[]): Folk => ({ id, x, z, yaw, r: 0.42, h: 2.05, name, sound, lines: lines.filter((q): q is Folk['lines'][number] => !Array.isArray(q)), from: lines.find((q): q is [number, number] => Array.isArray(q)) })
export const STAFF: Record<HallId, Folk[]> = {
  gym: [
    who('coach', 3.9, 4.2, -0.5, l('体测的老师', 'The fitness-test teacher'), 'whirr', l('八百米一千米，今天测，对，就是今天', 'Eight hundred metres. Today. Yes, today'), l('坐位体前屈，负十八。我教了二十年，头一回见', 'Sit and reach: minus eighteen. Twenty years, and that is a first'), l('肺活量不是让你对着它叹气', 'Lung capacity. Blow into it. That was a sigh')),
    who('lifter', 11.4, 1.4, -0.7, l('举铁的学长', 'The one with the dumb-bells'), 'clang', l('练胸三年，练腿一次', 'Three years of chest day. One leg day'), l('再来一组。再来最后一组。再来真的最后一组', 'One more set. One last set. One really last set'), l('蛋白粉可以借你，摇摇杯不行', 'You may borrow the powder. Not the shaker')),
    who('climb', 12.2, -2.6, -1.2, l('被抓来测体能的同学', 'Somebody dragged here for the test'), 'hum', l('我的心率比我的绩点高多了', 'My heart rate is a great deal higher than my grades'), l('水……不，奶茶……', 'Water… no. Milk tea…')),
  ],
  club: [
    who('strum', -2.6, -4.9, 0.3, l('只会四个和弦的吉他手', 'The guitarist with four chords'), 'bass', l('四个和弦够弹一千首歌了', 'Four chords are enough for a thousand songs'), l('这首歌叫《下周再练》', 'This one is called Practice Next Week'), l('（弦断了一根）现在是三个和弦', '(a string goes) Three chords, then')),
    who('conjure', 3, -4.9, -0.3, l('魔术社的社长', 'President of the Magic Society'), 'rift', l('请记住这张牌。好，我忘了', 'Remember this card. Good. I have forgotten it'), l('我能把社团经费变没，这个是真的', 'I can make the club’s budget disappear. That one is real'), l('兔子请假了，今天用室友代替', 'The rabbit is off today. We are using my roommate')),
    who('dancer', 5.4, 2.8, -0.9, l('对着玻璃练舞的同学', 'The one dancing at the window'), 'boing', l('五六七八！等等，我又快了', 'Five, six, seven, eight! Wait, I was early again'), l('动作我都会，就是连不起来', 'I know all of the moves. Just not next to each other')),
    who('elder2', -9.9, 1.4, 1.3, l('棋牌社唯一的社员', 'The only member of the Board Game Club'), 'pick', l('我是社长，也是社员，也是对手', 'I am president, member and opponent'), l('左手跟右手下了两年，左手领先', 'My left hand has played my right for two years. Left is ahead')),
  ],
  bench: [
    who('boom', 0, -2.6, 0, l('头发炸开的化学助教', 'The chemistry assistant, hair standing up'), 'boom', l('别慌，这次冒的烟是正常的颜色', 'Do not panic. This time the smoke is the right colour'), l('手册上写“少许”。少许是多少？这就是科学', 'The handbook says “a little”. How much is a little? That is science'), l('（砰）……好，记下来，这个比例不行', '(bang) …right. Write that down. Not that much'), [0, 0.2]),
    who('volts', 7.6, -4.2, -0.6, l('摸电圈的物理系同学', 'The physicist holding the coil'), 'drill', l('手放上去，头发就会自己立起来，省发胶', 'Put a hand on it and your hair stands up. Saves on gel'), l('理论上不会电到你。理论上', 'In theory it cannot hurt you. In theory')),
    who('sprout', -7.8, 1.9, 0.7, l('跟小白菜说话的农学生', 'The one talking to the cabbages'), 'plant', l('它今天长了两毫米，我哭了', 'It grew two millimetres today. I cried'), l('这不是菜，这是我的毕业论文', 'That is not a cabbage. That is my thesis'), l('谁昨天拿我的论文煮了面？', 'Who put my thesis in their noodles last night?')),
  ],
  mall: [
    who('teacup', SHOPS[0], -3.2, 0, l('奶茶店的店员', 'Behind the counter: milk tea'), 'shake', l('三分糖是多少？就是比你想的多一点', 'Thirty per cent sugar? A little more than you think'), l('加珍珠加椰果加布丁……那还有地方放奶茶吗', 'Pearls, jelly, pudding… and where would the tea go?'), l('第二杯半价。你一个人？那你喝两杯', 'Second one half price. On your own? Then have two')),
    who('barber', SHOPS[3], -3.2, 0, l('理发店的托尼', 'Tony, of the barber’s'), 'swing', l('就修一点点。（“一点点”已经落在地上了）', 'Only a trim. (the trim is already on the floor)'), l('办张卡吧，充五百送五百，送一次后悔', 'Take out a card. Pay five hundred, get five hundred, and one regret'), l('你这个发质……（叹了很长一口气）', 'This hair of yours… (a very long sigh)')),
    who('parcel', SHOPS[2] + 1.7, -1.9, -0.4, l('取快递取迷路的同学', 'Lost among the parcels'), 'whirr', l('取件码七位数，货架只有六层', 'A seven-digit code, and six shelves'), l('我就下来拿一个，怎么抱回去九个', 'I came down for one. Why am I carrying nine?')),
    who('mover', -2.6, 2.4, 2.7, l('举着“二手书”的毕业生', 'Graduating: everything must go'), 'coin', l('高数，九成新，只翻过第一页', 'Calculus, nearly new. Only page one has been opened'), l('台灯五块，回忆免费，不包邮', 'Lamp, five. Memories, free. Collection only')),
  ],
  desk: [
    who('stamp1', WINDOWS[0], -4.1, 0, l('1 号窗口', 'Window 1'), 'pop', l('这个要先去 3 号窗口盖章', 'You need a stamp from window 3 first'), l('缺一张表。什么表？领表的表', 'A form is missing. Which form? The form for getting forms')),
    who('stamp2', WINDOWS[1], -4.1, 0, l('2 号窗口', 'Window 2'), 'pop', l('这个归 1 号管', 'That is window 1'), l('材料复印三份，原件也要三份', 'Three copies, please. And three originals')),
    who('stamp3', WINDOWS[2], -4.1, 0, l('3 号窗口', 'Window 3'), 'pop', l('没有 2 号的签字，我不能盖', 'I cannot stamp it without a signature from window 2'), l('系统升级中，升级了四年', 'The system is being upgraded. Fourth year now')),
    who('folder', 5.2, 1.6, 2.6, l('跑了一上午的同学', 'Here since nine this morning'), 'doh', l('一号让我找三号，三号让我找二号，二号让我找一号', 'One sent me to three, three to two, and two to one'), l('我现在已经是这里的工作人员了', 'I think I work here now')),
  ],
  clinic: [
    who('nurse', 4.6, -3.6, 0, l('校医院的医生', 'The campus doctor'), 'water', l('头疼？多喝热水。脚疼？多喝热水', 'Headache? Drink hot water. Foot? Hot water'), l('你这不是病，是没睡觉', 'You are not ill. You have not slept'), l('请假条可以开。体育课的不行', 'I can write you a note. Not for PE')),
    who('faker', BEDS[1], -1.7, 0.2, l('装病躲体测的同学', 'Skipping the fitness test'), 'hum', l('咳，咳咳。（咳得很有节奏）', 'Cough. Cough cough. (nice rhythm)'), l('医生说我得了一种只在周三发作的病', 'It is a rare condition. It only comes on Wednesdays')),
  ],
}
const say = (id: string, x: number, z: number, h: number, at: Spot['at'], name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, act: { say: lines }, at })
const draw = (id: string, x: number, z: number, h: number, at: Spot['at'], name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.6, h, name, act: { draw: lines }, at })
const can = (x: number, z: number, at: Spot['at'], name = l('自动售货机：投一个 M2 Coin', 'Vending machine: one M2 Coin')): Spot => ({ id: 'can', x, z, r: 0.6, h: 2.3, name, at, act: { odd: 'can', lines: [l('机器在补货，屏幕上写着：再等等。', 'The machine is being filled. The screen says: one moment.')] } })
const sit = (id: string, x: number, z: number, h: number, name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.55, h, name, act: { odd: 'sit', lines } })
const court = (id: keyof typeof GYM, x: number, z: number, h: number, name: Spot['name']): Spot => ({ id, x, z, r: 0.8, h, name, act: { match: id, at: [...GYM[id]] }, at: { x: GYM[id][0], z: GYM[id][2], w: 0.8, d: id === 'pong' ? 1.4 : 0.5, h: h - 0.3 } })

const hall = (id: HallId, name: AreaRules['name'], blocks: Block[], spots: Spot[]): AreaRules => {
  const [x, z, h] = ROOM[id]
  return { id: id as AreaId, folk: PERSON, name, half: [x - 0.3, z - 0.3], roof: h - 0.3, spawn: [0, z - 3.2, Math.PI], blocks: [...blocks, ...STAFF[id].map((f) => ({ x: f.x, z: f.z, r: 0.34 }))], spots: [{ id: 'home', x: 0, z: z - 0.7, r: 0.7, h: 2.4, name: l('回校园', 'Back outside'), act: { go: 'peak' } }, ...spotsOf(STAFF[id]), ...spots] }
}
const [HP, BD, PG] = [GYM.hoops, GYM.badminton, GYM.pong]
export const HALLS: Record<HallId, AreaRules> = {
  gym: hall('gym', l('体育馆', 'The sports hall'), [
    { x: PG[0], z: PG[2], w: 1.7, d: 2.9 }, { x: 11.6, z: PG[2] - 1.6, w: 1.7, d: 2.4 }, { x: BD[0], z: BD[2], w: 4.7, d: 0.12 }, { x: HP[0], z: HP[2] - 5.4, r: 0.45 }, { x: 13.2, z: 4, w: 1.4, d: 4.6 }, { x: 10.2, z: 3.4, w: 1.4, d: 0.7 }, { x: 6.6, z: 1.8, w: 0.6, d: 0.5 },
  ], [
    court('hoops', HP[0], HP[2] + 4.9, 1.8, l('单挑篮球', 'Basketball, one on one')), court('badminton', BD[0], BD[2] + 5.4, 1.7, l('打一局羽毛球', 'A game of badminton')), court('pong', PG[0], PG[2] + 2.5, 1.7, l('打一局乒乓球', 'A game of table tennis')),
    draw('scale', 6.6, 2.8, 1.7, { x: 6.6, z: 1.8, w: 0.5, d: 0.4, h: 1.3 }, l('测体重', 'The scales'), l('秤说：请一个一个来。', 'The scales say: ONE AT A TIME, PLEASE.'), l('秤说：比昨天轻了。你昨天背了书包。', 'Lighter than yesterday. Yesterday you had a bag on.'), l('秤说：你自己心里没数吗？', 'The scales say: DO YOU REALLY NOT KNOW?'), l('秤显示了一个数字，又很有礼貌地关机了。', 'It shows a number, then politely switches itself off.')),
    draw('iron', 10.2, 4.3, 1.7, { x: 10.2, z: 3.4, w: 0.7, d: 0.4, h: 1.2 }, l('推一组杠铃', 'Lift the barbell'), l('起来了！（是杆子，不加片的那种）', 'Up it goes! (the bar. With nothing on it)'), l('杠铃没动，地球往下挪了一点。', 'The barbell stayed put. The planet moved down a little.'), l('举起来的一瞬间，全馆的人都在看别处。', 'You did it! Everybody in the hall was looking the other way.')),
    say('ladder', 12.4, 4, 2.6, { x: 13.6, z: 4, w: 0.3, d: 1.6, h: 2.6 }, l('肋木架', 'The wall bars'), l('每个学校都有一排，每个学校都用它来挂外套。', 'Every school has some. Every school hangs its coats on them.'), l('顶上那件校服挂了三年，已经算固定设施了。', 'The jacket at the top has been there three years. It counts as a fixture.')),
  ]),
  club: hall('club', l('大学生活动中心', 'The students’ union'), [
    { x: 0, z: -5.6, w: 9.4, d: 2.6 }, { x: -8, z: -1, r: 0.72 }, { x: -8, z: 3, r: 0.72 }, { x: 8.4, z: -1, w: 1.9, d: 1.4 }, { x: 9, z: 3.2, w: 1.6, d: 2.6 },
  ], [
    { id: 'drumkit', x: 0, z: -3.7, r: 0.7, h: 2.6, name: l('敲一下架子鼓', 'Have a go on the drums'), at: { x: 0, z: -5.4, w: 1.2, d: 0.7, h: 2 }, act: { odd: 'drum', lines: [l('鼓手说：手先歇会儿，邻居也歇会儿。', 'The drummer says: rest your hands. Rest the neighbours too.')] } },
    { id: 'xiangqi', x: -8, z: 0.25, r: 0.75, h: 1.8, name: l('下一盘象棋', 'A game of Chinese chess'), at: { x: -8, z: -1, w: 0.65, d: 0.65, h: 0.95 }, act: { table: 'xiangqi' } },
    { id: 'gomoku', x: -8, z: 4.25, r: 0.75, h: 1.8, name: l('下一盘五子棋', 'Five in a row'), at: { x: -8, z: 3, w: 0.65, d: 0.65, h: 0.95 }, act: { table: 'gomoku' } },
    { id: 'auto', x: 8.4, z: 0.4, r: 0.7, h: 1.9, name: l('桌游社：开一局自走棋', 'Board games: a round of auto chess'), at: { x: 8.4, z: -1, w: 0.9, d: 0.6, h: 1 }, act: { table: 'auto' } },
    { id: 'craft', x: 7.5, z: 3.9, r: 0.65, h: 2, name: l('手工社的工作台', 'The craft club’s workbench'), at: { x: 9, z: 3.2, w: 0.7, d: 1.2, h: 1.2 }, act: { odd: 'craft', lines: [l('热熔胶还没干。', 'The glue is still wet.')] } },
    draw('posters', -5.8, -3.8, 2.6, { x: -7.6, z: -6.9, w: 2.4, d: 0.2, h: 2.4 }, l('翻翻海报墙', 'The wall of posters'), l('寻人：昨晚在天台唱歌的同学，求你别唱了。', 'WANTED: whoever sang on the roof last night. Please stop.'), l('合租：只有一张床，但是有两只猫。', 'ROOM: one bed. Two cats.'), l('招募：拍一部没有剧本的电影，也没有经费。', 'CAST NEEDED: a film with no script and no money.'), l('通知：本通知已过期。', 'NOTICE: this notice has expired.')),
    sit('beanbag', 3.4, 5.2, 1.4, l('瘫在懒人沙发上', 'Fall into a beanbag'), l('坐下去容易，起来要两个人拉。', 'Getting in is easy. Getting out takes two friends.')),
  ]),
  bench: hall('bench', l('实验楼', 'The science building'), [
    ...BENCHES.map(([x, z]): Block => ({ x, z, w: 3.6, d: 1.3 })), { x: 7.6, z: -5.3, r: 0.7 }, { x: -8.6, z: -4.6, w: 1, d: 1 }, { x: -7.8, z: 3.4, w: 3, d: 1 }, { x: 8.2, z: 2.8, r: 0.6 }, { x: 0, z: -6, w: 8.4, d: 0.8 },
  ], [
    { id: 'brew', x: -5.6, z: 0.1, r: 0.7, h: 2, name: l('随便倒点什么进去', 'Mix something'), at: { x: -5.6, z: -1.2, w: 1.2, d: 0.5, h: 1.5 }, act: { odd: 'brew', lines: [l('先等它不冒泡。', 'Wait until it stops bubbling.')] } },
    { id: 'scope', x: 8.2, z: 4, r: 0.65, h: 2.4, name: l('用望远镜看星图', 'Look through the telescope'), at: { x: 8.2, z: 2.8, w: 0.7, d: 0.7, h: 1.9 }, act: { odd: 'sky', lines: [l('镜头盖还没摘。', 'The cap is still on.')] } },
    say('bones', -7.4, -4.2, 2.4, { x: -8.6, z: -4.6, w: 0.5, d: 0.5, h: 2.1 }, l('骨架老师', 'Mr Bones'), l('在编三十年，从不迟到，从不请假。', 'Thirty years on the staff. Never late, never ill.'), l('有人给他戴了顶帽子，他就再也没摘过。', 'Somebody gave him a hat. He has never taken it off.')),
    say('table', 0, -4.7, 3, { x: 0, z: -6.6, w: 3, d: 0.1, h: 2.9 }, l('元素周期表', 'The periodic table'), l('有人在最后加了一个格子：困（第 999 号元素）。', 'Somebody has added a square at the end: TIREDNESS, number 999.'), l('性质：很重，早上八点最活跃，遇到咖啡会短暂分解。', 'Heavy. Most active at eight in the morning. Breaks down briefly in coffee.')),
    draw('slide', 5.6, 0.1, 1.8, { x: 5.6, z: -1.2, w: 0.8, d: 0.4, h: 1.3 }, l('看看显微镜', 'Look down the microscope'), l('一群细胞在开会，讨论谁先分裂。', 'Some cells are holding a meeting about who should divide first.'), l('你看到了自己的睫毛。', 'You can see your own eyelashes.'), l('底下写着：你也在被看着。', 'At the bottom it says: WE CAN SEE YOU TOO.'), l('一只很小的虫子冲你比了个手势。', 'A very small creature makes a gesture at you.')),
  ]),
  mall: hall('mall', l('校内商业街', 'The campus shops'), [
    { x: 0, z: -3.9, w: 26.4, d: 1.2 }, { x: SHOPS[2] - 1.2, z: -2.6, w: 1.6, d: 0.9 }, { x: -2.6, z: 3.6, w: 2, d: 0.9 }, { x: 9, z: 2.4, r: 0.62 }, { x: 12.6, z: 1.6, w: 1.1, d: 1.1 },
  ], [
    can(11.6, 2.4, { x: 12.6, z: 1.6, w: 0.6, d: 0.6, h: 2 }),
    draw('print', SHOPS[1], -2.3, 2.7, { x: SHOPS[1], z: -4, w: 1.4, d: 0.5, h: 2.5 }, l('打印店', 'The print shop'), l('文件名：论文终稿_真的终稿_这次真的_最后一版.doc', 'File name: thesis_final_REALLY_final_this_time_last.doc'), l('排在你前面的人要打两百页，彩色，双面。', 'The person in front has two hundred pages. In colour. Both sides.'), l('打印机：缺纸。缺墨。缺爱。', 'Printer: out of paper. Out of ink. Out of patience.'), l('电脑桌面上有四百份别人的简历。', 'There are four hundred other people’s CVs on the desktop.')),
    draw('box', SHOPS[2] - 1.2, -1.5, 2.6, { x: SHOPS[2] - 1.2, z: -2.6, w: 0.9, d: 0.5, h: 1.6 }, l('取一个快递', 'Collect a parcel'), l('箱子很大，里面一支笔。', 'A very large box. Inside: one pen.'), l('这不是你的，但是你很想知道是什么。', 'It is not yours. You would very much like to know what it is.'), l('你三年前买的那件东西终于到了。你不记得为什么要买。', 'The thing you ordered three years ago is here. You no longer know why.'), l('拆开是另一个快递。', 'You open it. It is another parcel.')),
    say('mart', SHOPS[4], -2.3, 2.7, { x: SHOPS[4], z: -4, w: 1.4, d: 0.5, h: 2.5 }, l('校园超市', 'The campus shop'), l('泡面区永远是空的，沙拉区永远是满的。', 'The noodle shelf is always empty. The salad shelf is always full.'), l('收银员：要袋子吗？你：不用。（抱着十一样东西走了）', 'Bag? No thanks. (leaves carrying eleven things)')),
    sit('seat', 9, 3.6, 1.6, l('坐下歇会儿', 'Sit for a bit'), l('隔壁桌在分手，你假装在看手机。', 'The next table is breaking up. You look at your phone very hard.')),
    say('board', 5.3, 3.9, 1.9, undefined, l('地上的粉笔字', 'Chalk on the floor'), l('“社团招新请往左”，箭头指的是右。', 'CLUBS THIS WAY, with an arrow the other way.')),
  ]),
  desk: hall('desk', l('行政楼：盖章的地方', 'The office: where stamps come from'), [
    { x: 0, z: -3.6, w: 20, d: 1.8 }, { x: -7.6, z: 1.6, w: 2.8, d: 0.8 }, { x: -7.6, z: 3.2, w: 2.8, d: 0.8 }, { x: 8.8, z: 1, w: 0.9, d: 0.9 }, { x: 2, z: 2.6, r: 0.3 },
  ], [
    say('four', WINDOWS[3], -2.1, 2.5, { x: WINDOWS[3], z: -3, w: 1.2, d: 0.4, h: 2.2 }, l('4 号窗口', 'Window 4'), l('牌子上写着：暂停服务。椅子还是热的。', 'The sign says CLOSED. The chair is still warm.'), l('据说有人在这里办成过一件事，学校给他立了块碑。', 'They say somebody once got something done here. There is a plaque.')),
    { id: 'clock', x: 7.9, z: 1.9, r: 0.65, h: 2.2, name: l('打卡机：每天签到', 'The clocking-in machine'), at: { x: 8.8, z: 1, w: 0.5, d: 0.5, h: 1.7 }, act: { odd: 'sword', lines: [l('打卡成功。你今天的努力已经被一台机器看见了。', 'Clocked in. A machine has seen how hard you are trying.')] } },
    draw('ticket', 2, 3.5, 1.6, { x: 2, z: 2.6, w: 0.4, d: 0.4, h: 1.2 }, l('取个号', 'Take a number'), l('您的号码：A0998。当前叫号：A0003。', 'You are number A0998. Now serving: A0003.'), l('您的号码：B12。本大厅没有 B。', 'You are number B12. There is no B here.'), l('机器吐了一张白纸。它也不知道。', 'It gives you a blank slip. It does not know either.'), l('前面还有 0 位。然后窗口关了。', 'Nobody ahead of you! The window closes.')),
    sit('wait', -7.6, 4.25, 1.4, l('坐着等', 'Take a seat'), l('椅子上刻着一行字：我还在等。日期是十一年前。', 'Scratched into the seat: STILL WAITING. The date is eleven years ago.')),
  ]),
  clinic: hall('clinic', l('校医院', 'The campus clinic'), [
    ...BEDS.map((x): Block => ({ x, z: -3.2, w: 1.3, d: 2.6 })), { x: 4.6, z: -2.3, w: 3.2, d: 0.8 }, { x: 8, z: -3.6, w: 1.4, d: 1.6 }, { x: 8, z: 1.4, w: 0.9, d: 0.9 }, { x: -7.6, z: 2.6, w: 0.8, d: 2.6 },
  ], [
    can(6.9, 1.8, { x: 8, z: 1.4, w: 0.5, d: 0.5, h: 1.9 }, l('热水机：什么病都治', 'Hot water: cures everything')),
    say('chart', 1.4, -3, 2.6, { x: 1.4, z: -5.1, w: 0.9, d: 0.1, h: 2.4 }, l('视力表', 'The eye chart'), l('第一行：E。第五行：看不清就去睡觉。', 'Line one: E. Line five: IF YOU CANNOT READ THIS, GO TO BED.')),
    sit('bed', BEDS[2], -1.3, 1.6, l('躺……坐一会儿', 'Lie down. Well, sit'), l('枕头上有前一个人的口水，和前一个人的梦。', 'The last person left some dribble, and a dream.')),
    draw('note', 4.6, -1.2, 1.8, { x: 4.6, z: -2.3, w: 1, d: 0.4, h: 1.1 }, l('开个药', 'Get a prescription'), l('药方：睡觉，一日一次，一次八小时。', 'Sleep. Once a day, eight hours at a time.'), l('药方：看不懂。每个医生的字都是加密的。', 'Nobody can read it. All doctors encrypt.'), l('药方：下楼，晒太阳，别看手机。', 'Go downstairs. Stand in the sun. Leave the phone.'), l('药方：多喝热水，加粗，下划线。', 'HOT WATER. In bold. Underlined.')),
    say('skel', -6.4, 2.6, 2.1, { x: -7.6, z: 2.6, w: 0.3, d: 1, h: 1.8 }, l('锦旗墙', 'The wall of banners'), l('“妙手回春”，落款：一个熬夜的人。', 'BROUGHT ME BACK TO LIFE. Signed: somebody who stayed up.'), l('“热水真好喝”，落款：全体同学。', 'LOVELY HOT WATER. Signed: everybody.')),
  ]),
}
