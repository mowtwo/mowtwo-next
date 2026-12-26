import { picsOf } from '../pics'
import { LOOKS } from './toylooks'
import type { ToyId } from './toys'

// they point away from you when held; for a picture they lie across
picsOf('toy', (id) => LOOKS[id as ToyId]().map((g) => g.rotateY(Math.PI / 2)))
