import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { Game } from './game'

/** Where the claw would go, laid out on the ground for as long as the key is held: how far it can reach, the way there, and where you land. */
const [FAR, HELD] = [10, 0.14]
const paint = (o: number) => <meshBasicMaterial color={[2.6, 1.3, 0.4]} toneMapped={false} transparent opacity={o} depthWrite={false} side={THREE.DoubleSide} />
export function Aim({ game }: { game: Game }) {
  const [all, way, lane, head, land] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const rim = useRef<THREE.Mesh>(null)
  useFrame(({ clock }, dt) => {
    const [g, w, l, h, q] = [all.current, way.current, lane.current, head.current, land.current]
    if (!g || !w || !l || !h || !q) return
    if (game.aiming) game.aiming.t += dt
    g.visible = !!game.aiming && game.aiming.t > HELD && !game.hidden
    if (!g.visible) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    // sideways the same thing stands upright, around your hand
    const flat = !game.area.side
    if (rim.current) rim.current.scale.setScalar((game.aiming!.most ?? FAR) / FAR)
    const s = flat ? null : game.slant()
    const { yaw, far } = s ? { yaw: Math.atan2(s.dx, -s.dy), far: s.far } : game.sight()
    g.rotation.x = flat ? 0 : Math.PI / 2
    const ok = far > 0
    if (flat) g.position.set(ox + game.x, oy + 0.07, oz + game.z)
    else g.position.set(game.x, game.height + 1, 0.6)
    w.rotation.y = yaw
    const long = ok ? far : flat ? 1.6 : FAR
    l.scale.set(1, long - 0.35, 1); l.position.z = 0.35 + (long - 0.35) / 2
    h.position.z = long
    q.visible = ok
    q.position.z = long
    q.scale.setScalar(1 + Math.sin(clock.elapsedTime * 8) * 0.06)
    for (const m of [l, h, q]) (m.material as THREE.MeshBasicMaterial).color.setRGB(ok ? 2.6 : 2.4, ok ? 1.3 : 0.3, ok ? 0.4 : 0.3)
  })
  return (
    <group ref={all} visible={false}>
      <mesh ref={rim} rotation-x={-Math.PI / 2}><ringGeometry args={[FAR - 0.07, FAR, 72]} />{paint(0.35)}</mesh>
      <group ref={way}>
        <mesh ref={lane} rotation-x={-Math.PI / 2}><planeGeometry args={[0.42, 1]} />{paint(0.32)}</mesh>
        <mesh ref={head} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}><circleGeometry args={[0.42, 3]} />{paint(0.75)}</mesh>
        <mesh ref={land} rotation-x={-Math.PI / 2}><ringGeometry args={[0.5, 0.58, 28]} />{paint(0.8)}</mesh>
      </group>
    </group>
  )
}
