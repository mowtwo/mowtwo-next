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
  sky: '#071226',
  glow: 'rgba(255, 176, 74, 0.65)',
}
export default show
