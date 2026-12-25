import { profile } from './content.ts'
import type { Locale } from '../i18n/types.ts'

/** each language has its own address, so search engines can list both */
export const HOME: Record<Locale, string> = { en: '/', zh: '/zh/' }

export const SEO: Record<Locale, { title: string; description: string }> = {
  en: {
    title: `M2 · ${profile.name.zh} ${profile.name.en} — ${profile.role.en} | RAG · Agent · SEO / AEO`,
    // kept under ~160 characters so search results show it whole
    description: `${profile.name.en} (${profile.name.zh}, M2) — ${profile.role.en}: React, FastAPI, RAG and agent systems. Senior Developer at RankAI, leading SEO / AEO.`,
  },
  zh: {
    title: `${profile.name.zh}（M2 / mowtwo）— ${profile.role.zh} | RAG · Agent · SEO / AEO`,
    // Baidu cuts at roughly 80 characters
    description: `${profile.name.zh}（M2、mowtwo）的个人网站。${profile.role.zh}，做 React 前端、FastAPI 后端、RAG 与 Agent 系统，现任 RankAI 高级开发，负责 SEO / AEO。`,
  },
}

/** the secret base is a page of its own: a small 3D world you can walk around in */
export const BASE: Record<Locale, string> = { en: '/secret-base', zh: '/zh/secret-base' }
export const isBase = (path: string) => /^(\/zh)?\/secret-base\/?$/.test(path)
/** the page's words: used in <head>, in the plain-HTML copy and in the panel behind "?" */
export const BASE_SEO: Record<Locale, { title: string; description: string; h1: string; intro: string[]; how: string[] }> = {
  en: {
    title: "M2's Secret Base — free 3D browser game, no download",
    description: 'A free 3D browser game on phone and computer: board a teleport ship, pick a character and explore an island with a castle and a card table where monsters stand up.',
    h1: "M2's Secret Base",
    intro: [
      'A free little 3D game that runs in the browser, on phones and computers, with nothing to install and no sign-up. It is a thank-you to the web games, card games and cartoons its maker grew up with.',
      'Start on the teleport deck of a ship, pick who you want to be, open the star map and go. A flying robot helper shows you around.',
    ],
    how: [
      'There is a phone in your pocket: things to do, a camera, radio stations, somebody else to become, and numbers that are not in any book. Press P.',
      'Three views of the same world: from above like an old web game, third person, or first person. Tap the icon at the top right, or press V.',
      'Computer: click the ground to walk, or use WASD. E uses what is in front of you, M opens the star map, H asks the helper, Esc opens the menu.',
      'Phone: drag with your left thumb to walk, in every view. In third and first person your right thumb looks around. The round button at the right uses what is in front of you, and tapping a place walks you there.',
      'On the island, one of three small partners can come along with you. Grow radishes, strawberries and pumpkins, fish from the landing stage, run three small errands a day and spend the shells on things for the island.',
      'On the little planet, walk out on an air line, cut ore, build a rover and a rocket, and lay blocks for a square house.',
      'In the city of heroes, put on a belt and change, call a visitor forty metres tall, or stand on five marks and strike a pose.',
      'In the arena, escort a cart across the front of a storm, open a chest and leave the cow alone.',
      'On the card table, turn over the four big cards and generals and monsters stand up out of them.',
      'In partner land, six creatures live on six pieces of land. Bring one to the altar in the middle and it evolves. On its beach you can change shape yourself.',
      'The big screen on the ship runs a one-level pixel platformer: A and D to run, Space to jump, or the buttons on a phone.',
    ],
  },
  zh: {
    title: 'M2 的秘密基地 — 免费网页 3D 小游戏，不用下载打开就玩',
    description: '免费的网页 3D 小游戏，不用下载，手机电脑都能玩。登上传送飞船，选个角色，去城堡小岛逛逛，再到牌桌世界翻开大牌，让武将和怪兽站起来。',
    h1: 'M2 的秘密基地',
    intro: [
      '一个打开网页就能玩的 3D 小游戏，免费，不用下载也不用注册，手机和电脑都能玩。它致敬的是作者小时候玩过的网页游戏、卡牌，还有看过的动画。',
      '从飞船的传送舱出发，选一个角色，打开星图就能传送。身边还有一个会飞的机器人助手带路。',
    ],
    how: [
      '口袋里有一部手机：看要做的事、拍照、听电台、换个人玩，还能拨一些不外传的号码。按 P 打开。',
      '同一个世界有三种视角：像老网页游戏那样俯视、第三人称、第一人称。点右上角的图标切换，或者按 V。',
      '电脑：点地面走过去，也可以用 WASD。E 互动，M 打开星图，H 问助手，Esc 打开菜单。',
      '手机：左手拇指按住拖动就能走路，三种视角都一样；第三人称和第一人称用右手拖动转视角。走近东西时按右下角的圆钮互动，点一下地面也能走过去。',
      '小岛上有三只小伙伴，可以选一只带走。还能种萝卜、草莓和南瓜，在小码头钓鱼，每天帮三件小忙，攒贝壳换摆设，把小岛布置起来。',
      '小小拓荒星上可以牵着氧气线挖矿，造越野车和火箭，还能用方块盖一间小屋。',
      '英雄之城里能系上腰带变身、请来四十米高的灯塔来客，或者踩满五个圈来一次集体亮相。',
      '竞技场里可以护送小车、开箱子，还有一头最好别惹的奶牛。',
      '牌桌世界的地上扣着四张大牌，翻开以后，武将和怪兽会从牌里站起来。',
      '伙伴大陆分成六块，每块住着一只伙伴，带到中间的进化台就能进化。海滩上还能自己变身成斗士。',
      '飞船的大屏幕上能玩一关像素跑酷：A、D 跑，空格跳；手机上有按钮。',
    ],
  },
}
