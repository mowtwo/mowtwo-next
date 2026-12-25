import type { Show } from '../eggs/EggPlayer'
import XmasScene from '../three/XmasScene'
import { XmasScore } from './score'
import { at, CUE, DURATION } from './timeline'

/** seen in December it greets the coming year, in January the current one */
const now = new Date()
const YEAR = now.getFullYear() + (now.getMonth() > 5 ? 1 : 0)

const show: Show = {
  Scene: XmasScene,
  score: () => new XmasScore(),
  titleAt: at(CUE.star),
  duration: DURATION,
  camera: { position: [2.2, -1.5, 5.2], fov: 40 },
  title: { en: 'Merry Christmas', zh: '圣诞快乐' },
  sub: { en: `& a happy ${YEAR} — from M2`, zh: `${YEAR} 新年快乐 —— M2` },
  captions: [
    [at(1.4), { en: 'Christmas night on Pingtan island', zh: '平潭岛的圣诞夜' }],
    [at(CUE.lights + 1), { en: 'It hardly ever snows here. Tonight it does.', zh: '岛上难得下雪，今晚例外' }],
    [at(CUE.mask + 1), null],
    [at(CUE.starFall - 1.5), { en: 'When the bell rings, everyone is home', zh: '钟声一响，人就到齐了' }],
    [at(CUE.star), null],
  ],
  sky: '#071226',
  glow: 'rgba(255, 176, 74, 0.65)',
}
export default show
