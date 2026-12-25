import type { Show } from '../eggs/EggPlayer'
import SpringScene from '../three/SpringScene'
import { SpringScore } from './score'
import { animalOf, NAMES } from '../zodiac/years'
import { at, CUE, DURATION } from './timeline'
import { SHOW_YEAR } from './year'

const animal = NAMES[animalOf(SHOW_YEAR)]

const show: Show = {
  Scene: SpringScene,
  score: () => new SpringScore(),
  titleAt: at(CUE.finale),
  duration: DURATION,
  camera: { position: [0.6, -1.3, 6.4], fov: 40 },
  title: { en: 'Happy Lunar New Year', zh: '新春快乐' },
  sub: { en: `Year of the ${animal.en}, ${SHOW_YEAR} — from M2`, zh: `${SHOW_YEAR} ${animal.zh}年大吉 —— M2` },
  captions: [
    [at(CUE.lanterns) + 0.4, { en: 'New Year on Pingtan island: the lights stay on all night', zh: '平潭海岛过年，灯要亮一整夜' }],
    [at(CUE.boat) + 1, { en: 'However far the sea, home for New Year', zh: '再远，也要漂洋过海回家过年' }],
    [at(CUE.feast), { en: 'Nine dishes for the family. Never ten.', zh: '团年饭要单数，九道，不摆十道' }],
    [at(CUE.crackers), { en: 'Midnight: open the door, let the year in', zh: '零点，开门放炮，迎新年' }],
    [at(CUE.scrolls), null],
  ],
  sky: '#050817',
  glow: 'rgba(255, 92, 48, 0.7)',
}
export default show
