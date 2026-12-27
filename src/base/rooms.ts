import { PERSON } from './person.ts'
import { type Folk, l, spotsOf } from './cast.ts'
import type { AreaId, AreaRules, Block, Spot } from './game.ts'

/** Behind the doors that used to be painted on: a great hall, a hat shop, a general's tent, a coffee shop. */
export type RoomId = 'castle' | 'hat' | 'tent' | 'cafe' | 'lab' | 'couch' | 'den'
export const SIZE: Record<RoomId, { x: number; z: number; h: number }> = { castle: { x: 6.9, z: 7.4, h: 6 }, hat: { x: 5.8, z: 5.6, h: 4.2 }, tent: { x: 6.2, z: 5.6, h: 4.6 }, cafe: { x: 6.4, z: 5.6, h: 4 }, lab: { x: 6.2, z: 5.6, h: 3.8 }, couch: { x: 6.4, z: 5.6, h: 4 }, den: { x: 6.8, z: 5.6, h: 4 } }
export const TENANTS: Record<RoomId, Folk[]> = {
  castle: [
    { id: 'head', x: 0, z: -5.7, yaw: 0, r: 0.5, h: 2.5, name: l('半月眼镜的老校长', 'The headmaster with half-moon glasses'), sound: 'rift', lines: [l('给这位同学加十分！理由我待会儿编', 'Ten points! I shall think of a reason later'), l('在这所学校，只要开口求助，就能得到……表格', 'Help will always be given here to those who fill in the form'), l('要吃柠檬糖吗？夹心是耳屎味的', 'Sherbet lemon? That one may be earwax')] },
    { id: 'potion', x: 3.7, z: -5.3, yaw: -0.35, r: 0.45, h: 2.3, name: l('一身黑的魔药老师', 'The potions master, all in black'), sound: 'standby', lines: [l('翻到三百九十四页', 'Turn to page three hundred and ninety-four'), l('一直都是', 'Always'), l('……你在笑什么？扣五分', '…Is something funny? Five points')] },
    { id: 'sorter', x: -3.5, z: -4.9, yaw: 0.45, r: 0.45, h: 2, name: l('会说话的旧帽子', 'The old hat that talks'), sound: 'giggle', lines: [l('难，非常难……你适合去写前端', 'Difficult. Very difficult… better be FRONT END'), l('你说不要后端？真的不要后端？', 'Not back end, eh? Are you sure?'), l('上次洗我是一千年前', 'My last wash was a thousand years ago')] },
    { id: 'scar', x: -0.95, z: 1.3, yaw: 0.7, r: 0.4, h: 2.1, name: l('额头有闪电的男孩', 'The boy with lightning on his forehead'), sound: 'rift', lines: [l('我住在楼梯底下，房租很便宜', 'I live under the stairs. The rent is very reasonable'), l('每年期末都有人要杀我，我还得考试', 'Every June somebody tries to kill me, and I still have exams'), l('这个疤？熬夜熬出来的', 'The scar? Late nights')] },
  ],
  hat: [
    { id: 'spark', x: -4.5, z: -1.2, yaw: Math.PI / 2, r: 0.75, h: 2, name: l('壁炉里的火苗', 'The fire in the grate'), sound: 'giggle', from: [-2.9, -1.2], lines: [l('我是火的恶魔！不是煤气灶！', 'I am a fire demon! I am not a cooker!'), l('要煎培根？……就这一次', 'Bacon? …Just this once'), l('整栋房子都是我在搬，也没人给加班费', 'I move this entire house and nobody pays me overtime')] },
    { id: 'mask', x: 4, z: -2.9, yaw: -0.7, r: 0.5, h: 2.5, name: l('不说话的面具客人', 'The quiet guest in the mask'), sound: 'coin', lines: [l('啊……啊……', 'Ah… ah…'), l('（递过来一把金子，明天会变成泥巴）', '(holds out gold; it will be mud by morning)'), l('（它只是想跟着你）', '(it only wants to come along)')] },
    { id: 'post', x: -2.7, z: -3.6, yaw: 0.45, r: 0.45, h: 2.2, name: l('骑扫帚送快递的小魔女', 'The witch who delivers by broom'), sound: 'pop', lines: [l('超时一分钟都要赔钱，我可是在天上飞！', 'One minute late and I pay for it. I FLY!'), l('黑猫：这个月第三个差评了', 'The black cat: third bad review this month'), l('有时候会突然飞不起来，睡一觉就好了', 'Some days I cannot fly at all. A good sleep fixes it')] },
    { id: 'turnip', x: 4.1, z: 1.5, yaw: -1.2, r: 0.4, h: 2.7, name: l('一直跟着人的稻草人', 'The scarecrow that follows people'), sound: 'boing', lines: [l('（蹦）', '(hop)'), l('（帮你撑了一下伞）', '(holds an umbrella over you)'), l('（它其实是个王子，但没人问过）', '(it is a prince, in fact; nobody ever asked)')] },
  ],
  tent: [
    { id: 'liubei', x: -2.6, z: -2.9, yaw: 0.55, r: 0.45, h: 2.3, name: l('刘备', 'Liu Bei'), sound: 'pop', lines: [l('我得先生，如鱼得水……先生人呢？', 'With my strategist I am a fish in water… where IS my strategist?'), l('（开始哭了）', '(begins to cry)'), l('这双鞋是我自己编的，九块九包邮', 'I weave these sandals myself. Free delivery'), l('勿以恶小而为之，勿以加班小而不报', 'Do no wrong because it is small. Leave no overtime unclaimed')] },
    { id: 'zhangfei', x: -3.9, z: 0.5, yaw: 1.2, r: 0.55, h: 2.4, name: l('张飞', 'Zhang Fei'), sound: 'shout', lines: [l('俺也一样！', 'SAME HERE!'), l('燕人张翼德在此！谁敢来开会！', 'Zhang Fei is here! WHO DARES HOLD A MEETING?'), l('大哥说得对。大哥说什么了？', 'Big brother is right. What did he say?')] },
    { id: 'caocao', x: 2.7, z: -2.9, yaw: -0.55, r: 0.45, h: 2.3, name: l('曹操', 'Cao Cao'), sound: 'standby', lines: [l('说我，我就到', 'Speak of me, and here I am'), l('头好痛。华佗说要开颅，我说你先开会', 'My head aches. The doctor wants to open it'), l('前面有梅林！（没有）', 'There is a plum grove ahead! (There is not)'), l('可恶，又被火烧了', 'Burnt again. Every single time')] },
    { id: 'zhouyu', x: 3.9, z: 0.5, yaw: -1.2, r: 0.45, h: 2.3, name: l('周瑜', 'Zhou Yu'), sound: 'moon', lines: [l('既生瑜，何生亮！', 'Why make me, and then make HIM?'), l('万事俱备，只欠东风。外卖也没到', 'All is ready but the east wind. And the takeaway'), l('曲子错了一个音。（回头看你）', 'One note was wrong. (turns to look at you)')] },
  ],
  cafe: [
    { id: 'dino', x: -2.7, z: 1.1, yaw: 0.9, r: 0.45, h: 2.3, name: l('研究恐龙的教授', 'The professor of dinosaurs'), sound: 'shout', lines: [l('我们当时是在分手！！', 'WE WERE ON A BREAK!!'), l('转！转！把沙发转过来！', 'Pivot! PIVOT!'), l('……嗨。（很低落地）', '…Hi. (very sadly)')] },
    { id: 'joe', x: 2.5, z: 0.9, yaw: -0.8, r: 0.5, h: 2.2, name: l('不分享食物的演员', 'The actor who does not share food'), sound: 'pop', lines: [l('最近怎么样啊～？', 'How YOU doin’?'), l('我的吃的！不！分！享！', 'I DO NOT SHARE FOOD!'), l('我演过医生。被电梯摔死了', 'I played a doctor. He fell down a lift shaft')] },
    { id: 'song', x: -4.5, z: -3.3, yaw: 0.75, r: 0.5, h: 2.2, name: l('抱吉他的姑娘', 'The girl with the guitar'), sound: 'moon', lines: [l('♪ 臭臭的猫～ 他们喂你吃了什么～', '♪ Oh cat of regrettable odour…'), l('和弦名字都是我自己起的：熊掌，火鸡腿', 'I name my own chords: Bear Claw, Turkey Leg'), l('这首歌是写给我的按摩客人的', 'This one is for a client of mine')] },
    { id: 'gun', x: 4.4, z: -4.55, yaw: 0, r: 0.3, h: 2.3, name: l('金发的店员', 'The very blond barista'), sound: 'pick', from: [3.6, -2.55], lines: [l('橙色沙发从来不接受预订。那块牌子？假的', 'The orange sofa cannot be booked. The sign? A prop'), l('他们六个人，十年，一共付过四次钱', 'Six of them. Ten years. They have paid four times'), l('咖啡很难喝，我知道', 'The coffee is terrible. I know')] },
  ],
  lab: [
    { id: 'elder', x: -1.7, z: -2.6, yaw: 0.35, r: 0.45, h: 2.5, name: l('白大褂爆炸头外公', 'Grandpa in the lab coat'), sound: 'rift', lines: [l('二十分钟的冒险，进去就出来！嗝——', 'Twenty-minute adventure. In and OUT. Urp'), l('你看见的这个不是我，是第 C 打头那个我', 'I am not this me. I am the one that starts with a C'), l('没人是故意出生的。来看电视吧', 'Nobody exists on purpose. Come watch TV'), l('科学不是魔法。嗝。科学是魔法加报销', 'It is not magic. It is magic with receipts')] },
    { id: 'gulp', x: 0.7, z: -1.9, yaw: -0.3, r: 0.4, h: 2.1, name: l('说话打结的外孙', 'The grandson who stammers'), sound: 'pop', lines: [l('天、天哪，外公，我明天还要考试', 'Aw, j-jeez, I have a test tomorrow'), l('我把我自己埋在后院了，你别问', 'I am buried in the back yard. Do not ask'), l('这、这次真的只要二十分钟吗？', 'Is it r-really twenty minutes this time?')] },
    { id: 'butter', x: 2.9, z: 0.5, yaw: -0.7, r: 0.3, h: 1.3, name: l('递黄油的小机器人', 'The robot that passes butter'), sound: 'standby', lines: [l('我的使命是什么？', 'What is my purpose?'), l('……递黄油？', '…I pass butter?'), l('天啊', 'Oh my god')] },
    { id: 'gherkin', x: -3.5, z: 0.7, yaw: 0.8, r: 0.35, h: 1.5, name: l('一根有主见的酸黄瓜', 'A gherkin with opinions'), sound: 'shout', lines: [l('我把自己变成酸黄瓜了！', 'I turned myself into a GHERKIN!'), l('主要是为了不去做家庭咨询', 'Chiefly to get out of family counselling'), l('这是我这辈子最有出息的一天', 'The proudest day of my life')] },
    { id: 'yesman', x: 4.2, z: -2.4, yaw: -0.6, r: 0.4, h: 2.6, name: l('有求必应的蓝色人', 'The blue one who says yes'), sound: 'giggle', lines: [l('看着我！我能办！', 'LOOK AT ME! Can do!'), l('存在就是痛苦，请快点派活', 'Existence is pain. A task, please, quickly'), l('你要减两杆？……我得多叫几个人', 'Two strokes off your golf? …I need more of me')] },
  ],
  couch: [
    { id: 'dough', x: -0.75, z: -0.95, yaw: 0.05, r: 0.5, h: 2.6, name: l('只剩两根头发的爸爸', 'The father with two hairs'), sound: 'doh', from: [-0.75, 0.55], lines: [l('噢！', 'D’OW!'), l('嗯～甜甜圈……', 'Mmm… doughnut…'), l('我在核电站上班，你可以放心……大概', 'I run the safety desk at a power station. Sleep well'), l('你这个小——！（伸手）', 'Why you little—! (reaches)')] },
    { id: 'tower', x: 2.5, z: -2.3, yaw: -0.4, r: 0.45, h: 3.5, name: l('蓝头发高到天花板的妈妈', 'The mother with the tall blue hair'), sound: 'standby', lines: [l('嗯————（不赞成）', 'Hrrrrrm. (disapproves)'), l('头发里放着备用钥匙和一只猫', 'There are spare keys in it, and a cat'), l('他是个好人。大部分时候', 'He is a good man. Mostly')] },
    { id: 'board', x: -3.7, z: 1, yaw: 0.6, r: 0.4, h: 2, name: l('踩滑板的刺头男孩', 'The boy with a saw for hair'), sound: 'giggle', lines: [l('我今年十岁。去年也是十岁，三十多年了', 'I am ten. I was ten last year. And for thirty years'), l('不是我干的，没人看见，你没有证据', 'I did not do it, nobody saw me, you cannot prove it'), l('（黑板）我不会再在网站里藏彩蛋', '(blackboard) I will not hide eggs in websites')] },
    { id: 'reed', x: 3.4, z: 0.9, yaw: -0.7, r: 0.4, h: 1.9, name: l('吹萨克斯的星星头女孩', 'The star-headed girl with a saxophone'), sound: 'bass', lines: [l('♪（一段很悲伤的爵士）', '♪ (some very sad jazz)'), l('如果有人要听正确答案，我举着手呢', 'My hand is up, if anybody wants the answer'), l('三百集以后我还在上二年级', 'Three hundred episodes and still in second grade')] },
    { id: 'suck', x: 1.2, z: 1.7, yaw: -0.2, r: 0.3, h: 1.2, name: l('吸奶嘴的小宝宝', 'The baby with the dummy'), sound: 'pick', lines: [l('（啵，啵）', '(suck, suck)'), l('（她什么都知道，她不说）', '(she knows everything; she is not telling)')] },
  ],
  den: [
    { id: 'chin', x: -0.9, z: -0.95, yaw: 0.05, r: 0.55, h: 2.5, name: l('下巴很有存在感的胖爸爸', 'The big father with the chin'), sound: 'giggle', from: [-0.9, 0.6], lines: [l('嘿嘿嘿嘿嘿嘿', 'Heheheheheheh'), l('这让我想起那次……（画面没切过去）', 'This is like that time I… (no cut arrives)'), l('你们知道什么真的让我不爽吗？', 'You know what really grinds my gears?'), l('（抱着膝盖）嘶——啊——嘶——啊——', '(holds knee) Ssss… aah… ssss… aah…')] },
    { id: 'martini', x: 1.7, z: -2.1, yaw: -0.35, r: 0.4, h: 2.1, name: l('端着马天尼的白狗', 'The white dog with a martini'), sound: 'bark', lines: [l('我在写一本小说。写了七年', 'I am writing a novel. Seven years now'), l('全家只有我受过教育，我还不能进餐厅', 'The only educated one here, and I am not allowed in the restaurant'), l('谁把吸尘器打开了？！……我没怕', 'Who turned on the hoover?! …I am not afraid')] },
    { id: 'ball', x: -3.5, z: 0.9, yaw: 0.7, r: 0.35, h: 1.6, name: l('橄榄球脑袋的天才宝宝', 'The genius baby with a ball for a head'), sound: 'standby', lines: [l('胜利是我的！……先换个尿布', 'Victory is mine! …After a change'), l('妈。妈。妈妈。妈咪。妈。……嗨', 'Mum. Mum. Mummy. Mama. Mum. …Hi'), l('时光机在我房间，别告诉那条狗', 'The time machine is upstairs. Do not tell the dog')] },
    { id: 'nasal', x: -3.2, z: -2.6, yaw: 0.45, r: 0.4, h: 2.4, name: l('红头发、鼻音很重的妈妈', 'The red-haired mother, all through the nose'), sound: 'pop', lines: [l('彼——我是说，亲爱的！', 'PEE— I mean, DARLING!'), l('隔壁那家人也有五口，也坐沙发，也爱看电视', 'Next door are also five, also on a sofa, also watching TV'), l('那只鸡怎么又来了', 'Why is that chicken here again')] },
    { id: 'fowl', x: 4, z: 0.6, yaw: -0.8, r: 0.6, h: 2.9, name: l('来寻仇的巨大公鸡', 'The giant chicken with a grudge'), sound: 'shout', lines: [l('（因为一张过期的优惠券）', '(all this over one expired coupon)'), l('这一架从城里打到飞机上，还没打完', 'We fought through town and on to a plane. Not finished'), l('……要不要一起吃个饭？（买单时又打起来了）', '…Dinner? (it starts again over the bill)')] },
  ],
}
const say = (id: string, x: number, z: number, h: number, at: Spot['at'], name: Spot['name'], ...lines: Spot['name'][]): Spot => ({ id, x, z, r: 0.55, h, name, at, act: { say: lines } })
const make = (id: RoomId, name: Spot['name'], back: AreaId, out: Spot['name'], blocks: Block[], spots: Spot[]): AreaRules => {
  const s = SIZE[id]
  return { id, name, half: [s.x - 0.3, s.z - 0.3], roof: s.h - 0.2, spawn: [0, s.z - 2.1, Math.PI], blocks: [...blocks, ...TENANTS[id].map((f) => ({ x: f.x, z: f.z, r: f.r }))], spots: [{ id: 'home', x: 0, z: s.z - 1, r: 0.65, h: 2.4, name: out, act: { go: back }, at: { x: 0, z: s.z, w: 0.8, d: 0.2, h: 2.3 } }, ...spotsOf(TENANTS[id]), ...spots] }
}
export const castle = make('castle', l('城堡大礼堂', 'The great hall'), 'isle', l('出城堡', 'Out of the castle'), [{ x: -3, z: 0.4, w: 2.2, d: 6.2 }, { x: 3, z: 0.4, w: 2.2, d: 6.2 }], [
  say('portrait', 5.9, -1.2, 2.6, { x: 6.8, z: -1.2, w: 0.1, d: 0.7, h: 3 }, l('会动的画像', 'The portrait that moves'), l('口令？', 'Password?'), l('「一二三四五六」？……进来吧，全校都用这个。', '“123456”? …Go on in. The whole school uses that one.')),
  say('ceiling', 0, -1.6, 2.4, undefined, l('抬头看天花板', 'Look up'), l('天花板被施了魔法，看起来和外面的天一样。', 'The ceiling is bewitched to look like the sky outside.'), l('漏水也和外面一样。', 'It leaks like the sky outside as well.')),
])
export const hat = make('hat', l('帽子屋', 'The hat house'), 'pets', l('出帽子屋', 'Out of the hat house'), [{ x: 0.7, z: -3.9, w: 3.2, d: 0.9 }, { x: -5.1, z: -1.2, w: 1.2, d: 2.4 }, { x: -4.6, z: 2.6, r: 0.6 }], [
  say('dial', 1.6, 4.1, 2.4, { x: 1.6, z: 5.4, w: 0.4, d: 0.1, h: 2 }, l('门上的四色转盘', 'The dial by the door'), l('绿色通向草地，蓝色通向海港，红色通向王城，黑色……不要转到黑色。', 'Green for the meadow, blue for the harbour, red for the palace. Black… leave black alone.'), l('今天卡在绿色了，所以外面还是伙伴大陆。', 'It is stuck on green today, so outside is still Partner land.')),
  say('counter', 0.9, -2.8, 2, { x: 0.9, z: -3.9, w: 1.3, d: 0.4, h: 1.6 }, l('柜台上的新帽子', 'New hats on the counter'), l('每顶帽子做好以后，店员都会对它说一句话。', 'The girl who makes them says something to every hat.'), l('对这顶说的是：「你会遇到一个老是不洗碗的人。」', 'She told this one: “You will meet somebody who never does the washing-up.”')),
])
export const tent = make('tent', l('中军大帐', 'The command tent'), 'cards', l('出大帐', 'Out of the tent'), [{ x: 0, z: -0.7, w: 3, d: 2 }, { x: 0, z: -4.6, w: 2.4, d: 1 }, { x: -4.9, z: 3.4, r: 0.75 }, { x: 5, z: 3.2, r: 0.5 }], [
  say('sand', 0, 1, 1.8, { x: 0, z: -0.7, w: 1.4, d: 0.9, h: 1.2 }, l('沙盘', 'The sand table'), l('赤壁。红旗是我们，蓝旗是他们，那根牙签是东风。', 'Red Cliff. Red flags are us, blue are them, and the toothpick is the east wind.'), l('有人把船全用铁链连起来了。每一个看到的人都说：「好主意。」', 'Somebody has chained all the ships together. Everybody who sees it says “good idea”.')),
  say('drum', -4, 2.5, 2.2, { x: -4.9, z: 3.4, w: 0.7, d: 0.7, h: 1.7 }, l('战鼓', 'The war drum'), l('一鼓作气，再而衰，三而竭。所以会不要开第三次。', 'First drum, spirits rise. Second, they sink. Third, all gone. So never hold a third meeting.')),
])
export const cafe = make('cafe', l('街角的咖啡店', 'The coffee shop on the corner'), 'city', l('出咖啡店', 'Out of the coffee shop'), [{ x: 0, z: -1.1, w: 3, d: 1.2 }, { x: 0, z: 0.7, w: 1.6, d: 0.8 }, { x: 4.4, z: -3.6, w: 3.4, d: 0.8 }], [
  say('sofa', 0, 1.8, 1.8, { x: 0, z: -1.1, w: 1.5, d: 0.6, h: 1.2 }, l('橙色大沙发', 'The big orange sofa'), l('全城最难坐到的位子，但那六个人每次来都空着。', 'The hardest seat in town to get, and free every time those six walk in.'), l('掌声请拍四下。', 'Now clap four times.')),
  say('hero', 5.2, 2.2, 2.4, { x: 6.3, z: 2.2, w: 0.1, d: 0.8, h: 2.4 }, l('墙上的合影', 'The photograph on the wall'), l('某个联盟打完架以后，一身灰地坐在这里吃卷饼，谁都没说话。', 'A certain league after a fight, covered in dust, eating wraps. Nobody is talking.')),
])
export const lab = make('lab', l('外公的车库', 'Grandpa’s garage'), 'ship', l('回机库', 'Back to the hangar'), [{ x: -0.6, z: -4.7, w: 7.4, d: 1 }, { x: -5.6, z: -0.6, w: 0.9, d: 3 }, { x: -5.2, z: 3.4, r: 0.6 }, { x: 5.2, z: 3.4, w: 1.2, d: 1.4 }, { x: 4.6, z: -4.6, r: 0.55 }], [
  { ...say('portal', 5.1, 0.2, 2.6, { x: 6.1, z: 0.2, w: 0.1, d: 0.9, h: 2.6 }, l('绿色传送门', 'The green portal'), l('墙上转着一圈绿光，里面有人在喊「噢！」', 'A green swirl on the wall. Somebody inside it shouts “D’OW!”'), l('走进去看看？', 'Step through?')), act: { say: [l('墙上转着一圈绿光，里面有人在喊「噢！」', 'A green swirl on the wall. Somebody inside it shouts “D’OW!”'), l('走进去看看？', 'Step through?')], then: 'couch' } },
  { ...say('bass', 4, -3.6, 2.4, { x: 4.6, z: -4.6, w: 0.5, d: 0.4, h: 2 }, l('宇宙贝斯', 'The cosmic bass'), l('♪ 咚——嗡，咚咚嗡——', '♪ Dooom, wub, doom-doom, wub'), l('四根弦，拨最粗的那根，隔壁星系会掉一颗卫星。', 'Four strings. Pluck the thickest and a moon falls off in the next galaxy.'), l('评委是一颗巨大的头。它说：「我喜欢你的东西。」', 'The judge was a giant head. It said it liked what we had got.')) },
  say('benchtop', -1.6, -3.7, 1.9, { x: -1.6, z: -4.7, w: 1.4, d: 0.45, h: 1.5 }, l('工作台', 'The bench'), l('左边是能毁灭宇宙的，右边是开罐头的，长得一模一样。', 'On the left, a thing that ends the universe. On the right, a tin opener. They look the same.')),
])
export const couch = make('couch', l('有五个人的沙发', 'The sofa for five'), 'gold', l('出门', 'Out of the front door'), [{ x: 0, z: -1.2, w: 3.8, d: 1.1 }, { x: 5.1, z: 2.9, w: 1.3, d: 1.2 }, { x: -5.6, z: -2.4, w: 0.8, d: 2 }, { x: 5.6, z: -3.4, r: 0.35 }, { x: -2.6, z: -1.4, r: 0.35 }], [
  say('telly', 4.1, 2.6, 1.9, { x: 5.1, z: 2.9, w: 0.6, d: 0.6, h: 1.4 }, l('有兔耳朵的电视', 'The TV with rabbit ears'), l('正在播一只猫和一只老鼠，非常不适合小孩看。全家都在笑。', 'A cat and a mouse, very unsuitable for children. The whole family is laughing.'), l('下一个节目预测了未来，又猜对了。', 'The next programme predicts the future. Right again.')),
  say('boat', 0.6, -2.6, 3, { x: 0, z: -5.5, w: 1, d: 0.1, h: 2.8 }, l('歪掉的帆船画', 'The crooked picture of a boat'), l('扶正它，走开，回头。又歪了。', 'Straighten it. Walk away. Look back. Crooked.')),
])
export const den = make('den', l('随时会切画面的客厅', 'The living room that cuts away'), 'gold', l('出门', 'Out of the front door'), [{ x: 0, z: -1.2, w: 3.8, d: 1.1 }, { x: 5.5, z: -3.6, w: 1.6, d: 1.4 }, { x: -5.6, z: 2.6, w: 1, d: 1.3 }, { x: 6.2, z: -1.2, r: 0.35 }, { x: -4.7, z: -5.1, w: 3.2, d: 0.9 }], [
  say('cut', 3.4, -4.3, 2.4, { x: 3.4, z: -5.5, w: 0.7, d: 0.1, h: 2.2 }, l('墙上的场记板', 'The clapperboard on the wall'), l('这让我想起那次，我把整个秘密基地做成了一个页面。', 'This is like that time I built a whole secret base inside one page.'), l('（黑屏两秒）', '(two seconds of black)'), l('……后来就有了你现在站的地方。', '…and that is where you are standing.')),
  say('piano', 4.5, -2.4, 1.9, { x: 5.5, z: -3.6, w: 0.8, d: 0.6, h: 1.5 }, l('钢琴', 'The piano'), l('全家每集开头都要围着它唱一次歌。', 'They all sing round it at the start of every episode.'), l('邻居投诉了二十多季。', 'The neighbours have complained for twenty-odd seasons.')),
])
/** nobody in there is bigger than you */
for (const a of [castle, tent, cafe, lab]) a.folk = PERSON
export const ROOMS: Record<RoomId, AreaRules> = { castle, hat, tent, cafe, lab, couch, den }
