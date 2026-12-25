import type { L } from '../i18n/types.ts'

/** What can be seen from the ship's window, and where the telescope has to point. */
type V3 = [number, number, number]
type View = { id: string; at: V3; far: number; say: L }
export const VIEWS_OUT: View[] = [
  { id: 'egg', at: [-15, 5.5, -34], far: 13, say: { en: 'The old ship that has been out looking for endless energy for well over ten years. The crew are round-headed little robots, there is news every Friday, and people swear that from the side it looks like the map of Henan.', zh: '出门找“用不完的能源”，找了十几年还没找到的那艘老船。船员全是圆脑袋小机器人，一到周五就有新鲜事。还有人说，它侧过来像张河南地图。' } },
  { id: 'brick', at: [17, 7.5, -40], far: 12, say: { en: 'The second ship of the same family: grey, orange edges, a big red wheel on its side. That voyage was told as the legend of a boy called Yue-something.', zh: '同一家的第二代飞船：灰身子、橙边，侧面一个大红轮。那趟航行后来被讲成一部传说，主角名字里有个“约”字。' } },
  { id: 'blade', at: [5.5, 12.5, -47], far: 13, say: { en: 'Say the name of its home star slowly and it sounds like "oh—la—". Everyone aboard brings a team of partners, and every partner has one more evolution to go.', zh: '它老家那颗星，名字念慢一点就像在喊“噢～啦～”。船上人人带着一队伙伴，每只都还能再超进化一次。' } },
  { id: 'green', at: [-7.5, 15, -56], far: 13, say: { en: 'A planet that is one big forest. Most of the little robots caught their first grass partner here.', zh: '整颗星都是森林。圆脑袋小机器人的第一只草系伙伴，多半是在这儿捉到的。' } },
  { id: 'fire', at: [25, -3, -56], far: 13, say: { en: 'The volcano star. Bring water partners. The grass ones asked to stay on the ship.', zh: '火山那颗星。记得带水系，草系说它想留在船上。' } },
  { id: 'gear', at: [32, 14, -62], far: 14, say: { en: 'A star left behind by machines. Something large in the scrap heap is still on guard.', zh: '机械文明留下的星球。废铁堆里，还有个大家伙在站岗。' } },
  { id: 'sea', at: [-33, 10, -60], far: 14, say: { en: 'All sea. Have your capsules ready before you jump in.', zh: '全是海。下水之前，先把捕捉胶囊准备好。' } },
  { id: 'home', at: [15, -5, -88], far: 50, say: { en: 'And this ringed one nobody has landed on yet. Leave something for tomorrow.', zh: '这颗带环的还没人上去过。总要给明天留点什么。' } },
]
/** the second telescope: whoever got lost out there */
export const ODD: View[] = [
  { id: 'still', at: [-7, 3.5, -34], far: 4.6, say: { en: 'The ultimate being. He wanted to go home and could not. He wanted to die and could not. So, in time, he stopped thinking.', zh: '究极生物。想回地球，回不去；想死，也死不了。飘得太久，后来他干脆不想了。' } },
  { id: 'flyer', at: [11, 5, -44], far: 7, say: { en: 'In the last fight he flew into the light, following his father, and never came back. Years later the others still say: he is out in front.', zh: '最后一战，他冲进那道光里，去追他爸爸，再也没有回来。后辈们都说，他没丢，只是一直飞在前面。' } },
  { id: 'heaven', at: [-21, 14.5, -54], far: 13, say: { en: 'Its drill is the one that pierces the heavens. Up here there is no ceiling left, so it throws galaxies instead.', zh: '它的钻头，是突破天际的钻头！到了这儿已经没有天花板可钻了，只好拿星系当飞镖。' } },
  { id: 'car', at: [1.5, 1.2, -30], far: 5.2, say: { en: 'This one is real. In 2018 somebody launched their own red car, with a dummy in a spacesuit at the wheel. Still no parking space.', zh: '这个是真事：2018 年有人把自己的红色跑车送上了太空，开车的是个穿宇航服的假人。到现在还没找到停车位。' } },
  { id: 'small', at: [-10.5, -1, -36], far: 5.6, say: { en: 'A planet with room for one. Move the chair a little and there is another sunset. Do not forget the glass for the rose.', zh: '这颗星球只住得下一个人。挪一挪椅子就能再看一次日落。别忘了给玫瑰盖上罩子。' } },
  { id: 'slab', at: [11.5, 10.2, -37], far: 8, say: { en: 'A black slab, perfectly straight. An ape touched one once and picked up a bone. Better not to think about what we will pick up.', zh: '一块黑得发亮的石板，方方正正。很久以前有只猿猴摸了一下，就学会了用骨头。这算漫游，不算迷路。' } },
]
/** from the window towards each thing: a telescope, not a flight */
const sees = (list: View[]) => list.map(({ at, far }) => {
  const from: V3 = [0, 2.6, -7.6]
  const d = at.map((v, i) => v - from[i])
  const l = Math.hypot(...d)
  return { look: at, eye: at.map((v, i) => v - (d[i] / l) * far) as V3 }
})
export const outSees = sees(VIEWS_OUT)
export const oddSees = sees(ODD)
