import type { Item, Slot } from '../chess/cellar'
import { GEAR3D } from '../gear3d'
import { type PicKey, picsOf } from '../pics'

picsOf('gear', (id) => { const [slot, what] = id.split('-') as [Slot, string]; return GEAR3D[slot][Number(what)]() })
export const gearPic = (i: Item): PicKey => `gear:${i.slot}-${i.what}`
