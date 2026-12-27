import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import type { AreaId, Game } from './game'
import { stageOf } from './mon'
import { Pet } from './Pet'
import { WILDS, type WildOne } from './wildland'

/** The partners nobody has yet, going about their business. Only those near you are really there. */
const SEE = 27
export function Wilds({ game, area }: { game: Game; area: AreaId }) {
  const list = WILDS[area] ?? []
  const [near, setNear] = useState<string[]>([])
  const wait = useRef(0)
  useFrame((_, dt) => {
    if ((wait.current -= dt) > 0) return
    wait.current = 0.3
    // one more at a time: each has to be built the first time it is seen
    const want = list.filter((w) => Math.hypot(w.x - game.x, w.z - game.z) < SEE).map((w) => w.id)
    const next = [...near.filter((k) => want.includes(k)), ...want.filter((k) => !near.includes(k)).slice(0, 1)]
    if (next.join() !== near.join()) setNear(next)
  })
  return <>{list.filter((w) => near.includes(w.id)).map((w, i) => <One key={w.id} w={w} i={i} game={game} />)}</>
}
function One({ w, i, game }: { w: WildOne; i: number; game: Game }) {
  const s = useRef({ in: 0 })
  return <Pet line={w.line} stage={stageOf(w.lv)} pose={(g, t, dt) => {
    const here = !game.gone.has(w.id) && !game.hidden
    s.current.in += ((here ? 1 : 0) - s.current.in) * Math.min(1, dt * 7)
    g.visible = s.current.in > 0.03
    if (!g.visible) return
    // a little walk round its own patch, and a look at whoever comes near
    const u = t * 0.35 + w.x * 1.7 + i
    const [dx, dz] = [game.x - w.x, game.z - w.z]
    const close = Math.hypot(dx, dz) < 3.4
    const [px, pz] = [Math.cos(u) * 0.42, Math.sin(u * 1.3) * 0.36]
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const floor = game.area.islet ? game.trek.dig.at(w.x, w.z) : 0
    g.position.x += ((close ? w.x : w.x + px) + ox - g.position.x) * Math.min(1, dt * 4)
    g.position.z += ((close ? w.z : w.z + pz) + oz - g.position.z) * Math.min(1, dt * 4)
    if (Math.hypot(g.position.x - ox - w.x, g.position.z - oz - w.z) > 2) g.position.set(ox + w.x, 0, oz + w.z)
    g.position.y = oy + floor + Math.abs(Math.sin(t * (close ? 5 : 2.4) + i)) * (close ? 0.1 : 0.05)
    const to = close ? Math.atan2(dx, dz) : Math.atan2(-Math.sin(u) * 0.42, Math.cos(u * 1.3) * 0.47)
    g.rotation.y += Math.atan2(Math.sin(to - g.rotation.y), Math.cos(to - g.rotation.y)) * Math.min(1, dt * 5)
    g.scale.setScalar(Math.max(0.01, s.current.in))
  }} />
}
