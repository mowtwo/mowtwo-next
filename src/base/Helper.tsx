import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import * as THREE from 'three'
import type { Time } from '../eggs/parts'
import { Actor } from '../robot/Actor'
import { useSkin } from '../robot/store'
import { ball, box, cone, cyl, type G, Lit, put, Solid, torus } from './areas/shared'
import type { Game, HeroId } from './game'
import { PEOPLE, type Person } from './people'

/**
 * The site's own robot, as the companion every one of those games gave you: it flies at your
 * shoulder, knows the place and does the talking. Its head is the mask; the little body it
 * flies with depends on who you are today.
 */
const both = (f: (s: 1 | -1) => G[]) => [...f(1), ...f(-1)]
const WHITE = '#dcebf2'
const STEEL = '#8ea5b1'
/** under every head: a round body with a lamp in the chest */
const body = (c: string): G[] => [put(ball, c, [0, -1.28, -0.05], [0.56, 0.5, 0.48]), put(cyl, STEEL, [0, -0.86, -0.05], [0.24, 0.2, 0.24]), put(torus(0.2, 0.045), STEEL, [0, -1.24, 0.41])]
const KITS: Record<Person['kit'], { still: () => G[]; glow: () => G[]; wing?: (s: 1 | -1) => G[]; spin?: { at: number; build: () => G[] } }> = {
  // hover ring and stubby hands
  tin: {
    still: () => [...body(WHITE), put(torus(0.62, 0.09), '#e07a3a', [0, -1.42, -0.05], 1, [Math.PI / 2, 0, 0]), ...both((s) => [put(ball, WHITE, [s * 0.78, -1.15, 0.12], [0.2, 0.2, 0.2]), put(cyl, STEEL, [s * 0.62, -1.18, 0.04], [0.06, 0.24, 0.06], [0, 0, 1.3])])],
    glow: () => [put(cone, '#fff', [0, -1.98, -0.05], [0.22, 0.5, 0.22], [Math.PI, 0, 0])],
  },
  // a bamboo-copter
  mole: {
    still: () => [...body('#2f62b8'), ...both((s) => [put(box, '#2f62b8', [s * 0.24, -0.98, 0.36], [0.12, 0.4, 0.05], [-0.4, 0, 0]), put(ball, '#ffd23d', [s * 0.24, -1.12, 0.44], 0.055), put(ball, '#d8453c', [s * 0.24, -1.8, 0.05], [0.2, 0.13, 0.27])]), put(cyl, '#a5673c', [0, 1.35, 0], [0.04, 0.6, 0.04])],
    glow: () => [],
    spin: { at: 1.65, build: () => [put(box, '#ffc93c', [0, 0, 0], [2, 0.05, 0.22]), put(ball, '#d8453c', [0, 0.03, 0], 0.1)] },
  },
  // an owl: tufts, spectacle feathers, wings
  elf: {
    still: () => [...body('#a87850'), put(ball, '#f3e0bd', [0, -1.25, 0.12], [0.42, 0.4, 0.36]), ...both((s) => [put(cone, '#8a5f3c', [s * 0.62, 0.98, -0.1], [0.2, 0.7, 0.14], [0, 0, -s * 0.42]), put(cone, '#f0a53a', [s * 0.2, -1.78, 0.18], [0.13, 0.2, 0.18], [0.4, 0, 0])]), put(cone, '#f0a53a', [0, -0.42, 0.92], [0.12, 0.3, 0.12], [2.7, 0, 0])],
    glow: () => [],
    wing: (s) => [put(ball, '#8a5f3c', [s * 0.62, 0, 0], [0.66, 0.1, 0.36]), ...[0, 1, 2].map((i) => put(ball, i % 2 ? '#a87850' : '#c49a6c', [s * (0.85 + i * 0.14), -0.02, 0.2 - i * 0.2], [0.42, 0.06, 0.13], [0, s * (0.3 - i * 0.3), 0]))],
  },
  // a planet's ring and two small wings of light
  nova: {
    still: () => [...body('#f4f8fc'), put(ball, '#2f7fe0', [0, -1.42, -0.05], [0.53, 0.32, 0.46]), put(torus(1.22, 0.05), '#ffc93c', [0, -1.1, -0.05], [1, 1, 0.6], [Math.PI / 2 + 0.3, 0.15, 0])],
    glow: () => [...both((s) => [put(cone, '#fff', [s * 0.8, -0.95, -0.42], [0.14, 0.95, 0.04], [0, 0, -s * 1.05]), put(cone, '#fff', [s * 0.72, -1.24, -0.42], [0.1, 0.65, 0.04], [0, 0, -s * 1.5])])],
  },
}

export function Helper({ game, hero, time, at }: { game: Game; hero: HeroId; time: Time; at: RefObject<THREE.Vector3> }) {
  const skin = useSkin()
  const kit = KITS[PEOPLE[hero].kit]
  const wings = useRef<(THREE.Group | null)[]>([])
  const spin = useRef<THREE.Group>(null)
  const v = useRef({ want: new THREE.Vector3(), area: null as unknown, yaw: 0 })
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    wings.current.forEach((w, i) => w && (w.rotation.z = (i ? -1 : 1) * (0.15 + Math.sin(t * 11) * 0.5)))
    if (spin.current) spin.current.rotation.y = t * 22
  })
  return (
    <Actor
      id={skin}
      time={time}
      beat={0.6}
      move={(g, t) => {
        const slim = window.innerWidth < window.innerHeight * 0.8
        const s = v.current
        const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
        const first = game.view === 'first'
        // at your shoulder; in first person, ahead and to the right, where you can see it
        const a = first ? game.look.yaw : game.yaw
        const [side, ahead, up] = first ? [slim ? -0.5 : -1.15, 2.3, slim ? 1.75 : 1.42] : [0.85, -0.25, 1.62]
        s.want.set(ox + game.x + Math.cos(a) * side + Math.sin(a) * ahead, oy + game.height + up + Math.sin(t * 2.2) * 0.07, oz + game.z - Math.sin(a) * side + Math.cos(a) * ahead)
        // out of the way of the fists
        if (game.area.side && game.side.fighting) s.want.set(game.x - game.side.dir * 2.1, game.height + 2 + Math.sin(t * 2.2) * 0.07, -1.7)
        if (game.area.deep && game.sea.out && game.sea.swims) s.want.y += 0.6
        if (s.area !== game.area) {
          g.position.copy(s.want)
          s.area = game.area
        } else g.position.lerp(s.want, first ? 0.16 : 0.07)
        // looks where you go; when you stop it turns to face you, or the viewer from above
        const rest = first ? a + Math.PI : game.view === 'classic' ? 0 : a + Math.PI * 0.8
        const face = game.pace > 0.3 && !first ? game.yaw : rest
        s.yaw += Math.atan2(Math.sin(face - s.yaw), Math.cos(face - s.yaw)) * 0.08
        g.rotation.set(Math.sin(t * 1.7) * 0.05 + game.pace * 0.12, s.yaw, Math.sin(t * 1.3) * 0.05)
        g.scale.setScalar(first ? 0.2 : 0.27)
        g.visible = !game.close && !game.hidden
        at.current.copy(g.position)
      }}
    >
      <group key={hero} position={[0, 0.16, 0]} scale={1.22}>
        <Solid rough={0.4} metal={0.1} build={kit.still} />
        <Lit color={[0.7, 2.3, 2.7]} build={() => [put(ball, '#fff', [0, -1.24, 0.39], [0.15, 0.15, 0.06]), ...kit.glow()]} />
        {kit.wing &&
          ([1, -1] as const).map((s, i) => (
            <group key={s} ref={(o) => void (wings.current[i] = o)} position={[s * 0.4, -1.05, -0.1]}>
              <Solid rough={0.7} build={() => kit.wing!(s)} />
            </group>
          ))}
        {kit.spin && (
          <group ref={spin} position={[0, kit.spin.at, 0]}>
            <Solid build={kit.spin.build} />
          </group>
        )}
      </group>
    </Actor>
  )
}
