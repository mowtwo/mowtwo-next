// oxlint-disable react/only-export-components
import { createContext, useContext, useEffect, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fruitOf } from './areas/Plants'
import type { MatId } from './craft'
import type { FindId } from './finds'
import { FOOD3, fishOf, MATTER, modelOf } from './finds3d'
import type { FishId, Food } from './fishing'
import type { SeedId } from './farm'
import { partsOf } from './Held'
import { bone, type G, put, rock } from './shape'
import type { ItemId } from './items'
import { photo } from './things'

/** A picture of the thing itself, instead of a drawing of it. Taken one at a time, so nobody notices. */
export type PicKey = `find:${FindId}` | `fish:${FishId}` | `mat:${MatId}` | `food:${Food}` | `item:${ItemId}` | `crop:${SeedId}` | `gear:${string}` | `toy:${string}` | `mon:${string}`
/** models that only some panels need are handed in by them, so that they stay out of the first download */
const MORE: Record<string, (id: string) => G[]> = {}
export const picsOf = (kind: 'gear' | 'toy' | 'mon', make: (id: string) => G[]) => { MORE[kind] = make }
export const lit = (g: G, c: [number, number, number] = [1, 1, 1]) => { const q = g.clone(); const n = q.getAttribute('position').count; const top = Math.max(1, ...c); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n }, () => c.map((v) => Math.min(1, v / top + 0.12))).flat()), 3)); return q }
const FLAT: FindId[] = ['white', 'swallow', 'moth', 'dragon', 'lady', 'cicada', 'bonefish']
const FRUITS: Partial<Record<Food, SeedId>> = { radish: 'radish', berry: 'berry', pumpkin: 'pumpkin' }
const build = (key: PicKey): G => {
  const [kind, id] = key.split(':') as [string, never]
  const all = (): G[] => {
    // wings are for looking at from above
    if (kind === 'find') return FLAT.includes(id) ? modelOf(id).map((g) => (g.index ? g.toNonIndexed() : g.clone()).rotateX(1.05).rotateZ(-0.35)) : modelOf(id)
    if (kind === 'fish') return fishOf(id)
    if (kind === 'mat') return MATTER[id as MatId]()
    const more = MORE[kind]
    if (more) return more(id)
    if (kind === 'crop') return fruitOf(id)
    if (kind === 'food') return FRUITS[id as Food] ? fruitOf(FRUITS[id as Food]!) : id === ('fruit' as never) ? [put(rock, '#ff5a4a', [0, 0.36, 0], [0.34, 0.32, 0.34]), bone('#7a4a2a', [0, 0.62, 0], [0.05, 0.82, 0], 0.03, 0.02), put(rock, '#6ac05a', [0.16, 0.78, 0], [0.13, 0.04, 0.08])] : FOOD3[id as keyof typeof FOOD3]()
    const m = partsOf(id)
    return [m.solid, ...(m.glow ? [lit(m.glow, m.color)] : [])]
  }
  // some come with an index and some without; the picture does not mind which
  return mergeGeometries(all().map((g) => { const q = g.index ? g.toNonIndexed() : g.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(n)) q.deleteAttribute(n); return q }))!
}
export const Lens = createContext<{ current: THREE.WebGLRenderer | null }>({ current: null })
const kept = new Map<PicKey, string>()
const queue: { key: PicKey; gl: THREE.WebGLRenderer; done: ((s: string) => void)[] }[] = []
let busy = false
const next = () => {
  const q = queue.shift()
  if (!q) { busy = false; return }
  busy = true
  let s = ''
  try { s = photo(q.gl, q.key, () => build(q.key)) } catch { /* a drawing will do */ }
  kept.set(q.key, s)
  q.done.forEach((f) => f(s))
  requestAnimationFrame(next)
}
export function Pic({ of, d, dim }: { of: PicKey; /** the drawing, until there is a picture */ d?: string; /** only its shadow */ dim?: boolean }) {
  const lens = useContext(Lens)
  const [src, setSrc] = useState(() => kept.get(of) ?? '')
  useEffect(() => {
    const had = kept.get(of)
    setSrc(had ?? '')
    if (had !== undefined || !lens.current) return
    let on = true
    const got = (s: string) => { if (on) setSrc(s) }
    const q = queue.find((x) => x.key === of)
    if (q) q.done.push(got)
    else queue.push({ key: of, gl: lens.current, done: [got] })
    if (!busy) { busy = true; requestAnimationFrame(next) }
    return () => { on = false }
  }, [of, lens])
  return src ? <img className={dim ? 'pic dim' : 'pic'} src={src} alt="" draggable={false} /> : d ? <svg className="pic" viewBox="0 0 24 24" aria-hidden><path d={d} /></svg> : <i className="pic" aria-hidden />
}
