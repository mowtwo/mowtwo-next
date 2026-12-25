import { festivalYear } from '../zodiac/years'

/** the lunar year being welcomed; `?year=2030` shows another one (for previews) */
const asked = Number(new URLSearchParams(window.location.search).get('year'))
export const SHOW_YEAR = asked >= 2000 && asked < 2100 ? asked : festivalYear()
