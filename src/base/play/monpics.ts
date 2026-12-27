import { lookOf } from '../beasts'
import type { LineId, Stage } from '../mon'
import { lit, picsOf } from '../pics'

/** pictures of the partners, taken from the models themselves */
export const monPics = () => picsOf('mon', (id) => { const m = lookOf(id.slice(0, -1) as LineId, Number(id.slice(-1)) as Stage); return [...m.body, ...m.glow.map((g) => lit(g, m.light))] })
