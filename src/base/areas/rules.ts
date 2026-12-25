import type { AreaId, AreaRules, CardId, Spot } from '../game.ts'
import type { L } from '../../i18n/types.ts'

/** Where everything stands. The scenes draw it, the game walks round it. */
const say = (id: string, x: number, z: number, r: number, h: number, name: L, ...lines: L[]): Spot => ({ id, x, z, r, h, name, act: { say: lines } })

export const PODS: { hero: 'tin' | 'mole' | 'elf' | 'nova'; z: number; name: L }[] = [
  { hero: 'tin', z: -4.6, name: { en: 'Tin robot', zh: '铁皮机器人' } },
  { hero: 'mole', z: -1.9, name: { en: 'Mole', zh: '地鼠人' } },
  { hero: 'elf', z: 0.8, name: { en: 'Pointy ears', zh: '尖耳朵人' } },
  { hero: 'nova', z: 3.5, name: { en: 'Cosmic hero', zh: '宇宙英雄' } },
]
const ship: AreaRules = {
  id: 'ship',
  name: { en: 'Teleport deck', zh: '传送舱' },
  half: [9.4, 6.6],
  roof: 5.2,
  steps: [{ x: 0, z: -0.6, r: 2.1, h: 0.19 }],
  spawn: [0, 3.4, Math.PI],
  blocks: [
    { x: 0, z: -4.9, w: 3.2, d: 0.9 },
    ...PODS.map((p) => ({ x: -8.4, z: p.z, r: 0.85 })),
    { x: 6.1, z: 2.4, r: 1.25 },
    { x: 8.7, z: -2.2, w: 1.4, d: 4.6 },
    { x: 5.2, z: -5.9, w: 2.6, d: 1.2 },
    { x: -5, z: -5.8, r: 0.75 },
  ],
  spots: [
    { id: 'gate', x: 0, z: -0.6, r: 1.5, h: 2.7, name: { en: 'Teleporter', zh: '传送门' }, act: { map: true } },
    { id: 'helm', x: 0, z: -3.9, r: 0.7, h: 1.9, name: { en: 'Star map', zh: '星图' }, act: { map: true } },
    ...PODS.map((p): Spot => ({ id: p.hero, x: -7.1, z: p.z, r: 0.6, h: 2.7, name: { en: `Become: ${p.name.en}`, zh: `变成${p.name.zh}` }, act: { hero: p.hero } })),
    { id: 'cards', x: 6.1, z: 3.95, r: 0.6, h: 1.7, name: { en: 'Card table', zh: '牌桌' }, act: { say: [{ en: 'Two decks on one table. One side guesses who the traitor is; the other side draws the monster it needs, every time.', zh: '一张桌子，两副牌。一边在猜谁是内奸，一边每回合都能抽到想要的怪兽。' }, { en: 'Lean in a little closer. Closer. There.', zh: '凑近一点看。再近一点。好，进来了。' }], then: 'cards' } },
    say('play', 7.5, -2.2, 0.7, 2.6, { en: 'Game corner', zh: '游戏角' }, { en: 'One folds, one comes apart, one stands up like a building.', zh: '一台能对折，一台能拆开，一台立起来像栋楼。' }, { en: 'Save first, then dinner. That was always the deal.', zh: '等我存个档再吃饭，从小说到大。' }),
    say('heroes', 5.2, -4.8, 0.7, 2.9, { en: 'Hero cabinet', zh: '英雄柜' }, { en: 'A belt that spins, a light you hold up to the sky, and five insects with one crown.', zh: '一条会转的腰带，一支举向天空的光，还有五只虫子和一顶王冠。' }, { en: 'Everyone has shouted “henshin” at a mirror at least once.', zh: '谁小时候没对着镜子喊过一次「变身」。' }),
    say('drill', -5, -4.55, 0.6, 2.7, { en: 'Spiral core', zh: '螺旋核心' }, { en: 'The ship runs on this. Nobody knows why it works. It works better when you believe in it.', zh: '飞船靠它启动。没人说得清原理，只知道你越相信，它转得越快。' }, { en: 'It has gone through the ceiling twice.', zh: '它已经把天花板钻穿两次了。' }),
    say('books', -2.9, -5.9, 0.6, 3.6, { en: 'Posters', zh: '海报墙' }, { en: 'A village behind leaves, a sword with a moon in it, a clover with one leaf too many, a flame on a glove, a guild that never pays for its tables.', zh: '树叶后面的村子，藏着月亮的刀，多一片叶子的三叶草，手套上的火，还有一个从来不赔桌子的公会。' }),
  ],
}
const isle: AreaRules = {
  id: 'isle',
  name: { en: 'The island nobody left', zh: '没人长大的小岛' },
  half: [12, 12],
  disc: 10.6,
  spawn: [0, 7.4, Math.PI],
  blocks: [
    // lamp posts round the plaza
    { x: -2.6, z: 3.1, r: 0.2 }, { x: 2.6, z: 3.1, r: 0.2 }, { x: -2.6, z: -2.7, r: 0.2 }, { x: 2.6, z: -2.7, r: 0.2 },
    { x: 0, z: -7.6, w: 7, d: 2.8 },
    { x: 6.4, z: -4.3, r: 1.1 },
    { x: -7, z: -3.8, r: 1.35 },
    { x: -7.4, z: 1.4, r: 1.75 },
    { x: -4.6, z: 5.4, w: 3, d: 1.8 },
    { x: 7, z: 2.6, r: 1.85 },
    { x: 8.3, z: -1.1, r: 1.05 },
    { x: 2.2, z: -4.3, r: 0.35 },
    { x: -4.9, z: 2.6, r: 0.35 },
  ],
  spots: [
    { id: 'home', x: 0, z: 8.6, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    say('castle', 0, -5.7, 0.6, 2.4, { en: 'Castle gate', zh: '城堡大门' }, { en: 'Magic class starts at eight. Brooms go in the rack, owls stay outside.', zh: '魔法课八点开始。扫帚放架子上，猫头鹰不许进教室。' }),
    say('elf', 2.2, -3.6, 0.7, 2.3, { en: 'Pointy ears', zh: '尖耳朵人' }, { en: 'I learned one spell this term. It makes homework longer.', zh: '我这学期只学会一个咒语，效果是让作业变多。' }),
    say('mole', -4.9, 3.3, 0.7, 2.1, { en: 'Mole', zh: '地鼠人' }, { en: 'My house, my field, my rules: everybody waters everybody else’s flowers.', zh: '我的房子我的地，规矩只有一条：路过要帮别人浇花。' }, { en: 'The big tree was here before all of us.', zh: '那棵大树，比我们谁都来得早。' }),
    say('tree', 6.2, -2.7, 0.6, 2.4, { en: 'The big tree', zh: '大树' }, { en: 'Somebody carved “see you after school tomorrow” into the bark. Nobody has crossed it out.', zh: '树皮上刻着一行字：明天放学还来。一直没有人划掉。' }),
    say('field', -4.6, 6.8, 0.6, 1.4, { en: 'Vegetable patch', zh: '菜地' }, { en: 'Ripe at 3 a.m., of course. Set an alarm, or your friends will help themselves.', zh: '果然又是凌晨三点熟。不定闹钟，就会被好友偷光。' }),
    say('pond', 4.7, 2.6, 0.6, 1.4, { en: 'Pond', zh: '许愿池' }, { en: 'A bottle floats by. The wish inside: “I want to be online all summer.”', zh: '漂来一个瓶子，里面的愿望是：想要一整个暑假都在线。' }),
    say('mill', -5.2, -3.6, 0.6, 2.4, { en: 'Windmill', zh: '风车' }, { en: 'It grinds nothing. It just looks right from every window.', zh: '它其实什么都没在磨，只是从每扇窗户看出去都刚刚好。' }),
    say('bear', 7.6, 0.45, 0.5, 2.6, { en: 'Bear-eared cottage', zh: '熊耳朵小屋' }, { en: 'Dress up, do the room, invite everyone round. Nobody ever finishes decorating.', zh: '换身衣服，布置房间，再喊大家来做客。装修这件事从来没人做完过。' }),
    { id: 'leaf', x: 2.4, z: 5.9, r: 0.7, h: 1.25, name: { en: 'Take the sprout', zh: '带走小芽' }, act: { pet: 'leaf' } },
    { id: 'ember', x: 3.8, z: 5.6, r: 0.7, h: 1.25, name: { en: 'Take the ember', zh: '带走小火苗' }, act: { pet: 'ember' } },
    { id: 'drop', x: 5.2, z: 5.9, r: 0.7, h: 1.25, name: { en: 'Take the drop', zh: '带走小水滴' }, act: { pet: 'drop' } },
  ],
}
const quay: AreaRules = {
  id: 'quay',
  name: { en: "M2's quay", zh: 'M2 的码头' },
  half: [8.6, 4.2],
  origin: [0, -2.1, -2],
  spawn: [0, 2.6, Math.PI],
  blocks: [
    { x: -5.4, z: -2.9, w: 4.9, d: 2.8 },
    { x: 5.6, z: -3.2, w: 4.9, d: 2.8 },
    { x: 0, z: -2.4, r: 0.75 },
    { x: -2.2, z: 0.2, r: 0.4 },
    { x: 3.2, z: 0, r: 0.4 },
    { x: 5.8, z: 0.6, r: 0.4 },
  ],
  spots: [
    { id: 'home', x: -6.4, z: 1.6, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    { id: 'site', x: 0, z: -1.2, r: 0.7, h: 2.7, name: { en: 'Go to the main site', zh: '去官网首页' }, act: { href: '/' } },
    { id: 'blog', x: 3.2, z: 0.75, r: 0.65, h: 2, name: { en: 'Open the letterbox: blog', zh: '打开信箱：博客' }, act: { href: '/blog' } },
    { id: 'lab', x: 5.8, z: 1.35, r: 0.65, h: 2.1, name: { en: 'Giggle Lab', zh: 'Giggle Lab 小玩具' }, act: { href: 'https://giggle-lab.mowtwo.com' } },
    say('cat', -2.2, 0.95, 0.6, 2, { en: 'Neighbour', zh: '邻居' }, { en: 'Every festival on the site is filmed right here. Mind the confetti.', zh: '官网每个节日都是在这个码头拍的，地上的彩纸还没扫完。' }),
  ],
}
/** the four big cards; the first two are one deck, the others the other */
export const CARDS: { id: CardId; x: number; z: number; name: L }[] = [
  { id: 'crescent', x: -5, z: -1.7, name: { en: 'Turn over: the crescent blade', zh: '翻牌：偃月刀' } },
  { id: 'plumes', x: -2.35, z: -1.7, name: { en: 'Turn over: the two plumes', zh: '翻牌：双翎戟' } },
  { id: 'wyrm', x: 2.35, z: -1.7, name: { en: 'Turn over: the white dragon', zh: '翻牌：白龙' } },
  { id: 'mage', x: 5, z: -1.7, name: { en: 'Turn over: the mage', zh: '翻牌：魔法师' } },
]
const cards: AreaRules = {
  id: 'cards',
  name: { en: 'The card table', zh: '牌桌世界' },
  half: [9.4, 6.4],
  spawn: [0, 3.6, Math.PI],
  blocks: [
    ...CARDS.map((c) => ({ x: c.x, z: c.z, r: 0.75 })),
    { x: 0, z: -2.3, r: 1.05 },
    // camp
    { x: -6.9, z: -5, r: 2.05 }, { x: -3.2, z: -5.75, w: 3.4, d: 0.5 }, { x: -8.3, z: -1.5, r: 0.75 }, { x: -8.4, z: 1.2, w: 0.5, d: 2.3 }, { x: -6.8, z: 1, r: 0.4 }, { x: -7.8, z: 4, r: 0.75 }, { x: -5.6, z: 4.6, r: 0.35 },
    // temple
    { x: 6.2, z: -5.9, w: 5, d: 3 }, { x: 3, z: -4.7, r: 0.6 }, { x: 8.9, z: -4.7, r: 0.6 }, { x: 8.5, z: -1.7, r: 0.65 }, { x: 8.6, z: 0.5, r: 0.65 }, { x: 6.9, z: 1.6, r: 0.4 }, { x: 7.2, z: 3.6, r: 0.75 }, { x: 5.2, z: 5.2, r: 0.3 }, { x: 8.9, z: 4.9, r: 0.3 }, { x: 8.7, z: 2.6, r: 0.4 },
    { x: -2.3, z: 5.95, w: 2.4, d: 0.8 }, { x: 2.75, z: 6, w: 1.3, d: 0.7 },
  ],
  spots: [
    { id: 'home', x: 0, z: 4.9, r: 0.9, h: 2.2, name: { en: 'Back to the ship', zh: '回飞船' }, act: { go: 'ship' } },
    ...CARDS.map((c): Spot => ({ id: c.id, x: c.x, z: c.z + 1.65, r: 0.65, h: 0.75, name: c.name, act: { summon: c.id } })),
    { id: 'draw', x: 0, z: -0.85, r: 0.6, h: 1.5, name: { en: 'Draw a card', zh: '抽一张牌' }, act: { draw: [
      { en: 'A peach. Keep it. Somebody always ends up shouting for help.', zh: '抽到一个桃。留着吧，总有人会喊救命。' },
      { en: 'A dodge. Just in time, too.', zh: '抽到一张闪。来得刚刚好。' },
      { en: 'Lightning. It went once round the table and came back to you.', zh: '抽到闪电。它绕着桌子转了一圈，又回到你头上。' },
      { en: 'Still nothing to attack with. Four turns now.', zh: '又没抽到能出的牌，已经第四个回合了。' },
      { en: 'A trap. Put it face down and try not to smile.', zh: '抽到一张陷阱。盖上，然后努力别笑出来。' },
      { en: 'The one card you needed. You believed in the deck, so it had to come.', zh: '抽到的正好是最需要的那张。你相信牌组，它就一定会来。' },
      { en: 'Four stars, no effect. The picture is very cool, though.', zh: '抽到一只四星怪兽，没有效果，但是画得特别帅。' },
      { en: 'You are the traitor. Say nothing.', zh: '抽到身份牌：内奸。别出声。' },
    ] } },
    say('tent', -5.9, -2.75, 0.55, 2.6, { en: 'Command tent', zh: '中军大帐' }, { en: 'The plan for tonight: wait for the east wind. The plan if there is no wind: say it was a test.', zh: '今晚的计划是等东风。要是没等到，就说这是一次演习。' }),
    say('drum', -7.3, -0.7, 0.5, 2.1, { en: 'War drum', zh: '战鼓' }, { en: 'One beat: your turn. Two beats: hurry up. Three beats: somebody has gone to the toilet again.', zh: '敲一下，到你了。敲两下，快点。敲三下，又有人上厕所去了。' }),
    say('peach', -5.6, 3.7, 0.55, 2.9, { en: 'Peach tree', zh: '桃树' }, { en: 'Three people became brothers under a tree like this. They still argued about who paid for the wine.', zh: '有三个人在这样的树下结拜。酒钱谁出，到现在还没吵完。' }),
    say('steps', 6.2, -3.85, 0.6, 2.2, { en: 'Pyramid', zh: '金字塔' }, { en: 'Inside there is a very old game. The rules changed every week, and the hero always knew the new one.', zh: '里面封着一个很古老的游戏。规则每周都在变，而主角总是刚好知道新的那条。' }),
    say('slab', 7.5, -0.6, 0.55, 2.4, { en: 'Stone tablets', zh: '石板' }, { en: 'Before paper, monsters were kept on stone. Shuffling took all day.', zh: '没有纸的时候，怪兽都刻在石板上。洗一次牌要一整天。' }),
    say('pendant', 6.1, 3.6, 0.55, 2.3, { en: 'Gold pendant', zh: '黄金吊坠' }, { en: 'It came in pieces. It took eight years to put together, and then somebody moved in.', zh: '它原本是一盒碎片，拼了八年才拼好，然后里面就住进了一个人。' }),
  ],
}
export const AREAS: Record<AreaId, AreaRules> = { ship, isle, quay, cards }

/** the star map; without `go` the gate is still being built */
export const STARS: { id: string; go?: AreaId; x: number; y: number; color: string; name: L; note: L }[] = [
  { id: 'ship', go: 'ship', x: 50, y: 52, color: '#5fe6ff', name: { en: 'The ship', zh: '飞船' }, note: { en: 'You are aboard', zh: '宇宙探险队' } },
  { id: 'isle', go: 'isle', x: 24, y: 34, color: '#8be08a', name: { en: 'The island nobody left', zh: '没人长大的小岛' }, note: { en: 'Castle, burrows and a big tree', zh: '城堡、地洞和大树' } },
  { id: 'quay', go: 'quay', x: 74, y: 30, color: '#ff9a4a', name: { en: "M2's quay", zh: 'M2 的码头' }, note: { en: 'Main site, blog, toys', zh: '官网、博客、小玩具' } },
  { id: 'pets', x: 16, y: 70, color: '#ffd23d', name: { en: 'Partner land', zh: '伙伴大陆' }, note: { en: 'Being built: creatures that grow up with you', zh: '建造中：会陪你进化的伙伴' } },
  { id: 'cards', go: 'cards', x: 40, y: 82, color: '#c79bff', name: { en: 'The card table', zh: '牌桌世界' }, note: { en: 'Generals against monsters', zh: '武将对上怪兽' } },
  { id: 'heroes', x: 66, y: 78, color: '#ff5a6a', name: { en: 'City of heroes', zh: '英雄之城' }, note: { en: 'Being built: henshin', zh: '建造中：变身' } },
  { id: 'arena', x: 87, y: 62, color: '#7fa8ff', name: { en: 'The arena', zh: '竞技场' }, note: { en: 'Being built: five against five', zh: '建造中：五打五' } },
]
