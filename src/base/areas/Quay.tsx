import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Time } from '../../eggs/parts'
import { newLive } from '../../island/kit'
import { Actor } from '../../robot/Actor'
import { useSkin } from '../../robot/store'
import { Seaside, StoneHouse } from '../../spring/Village'
import { ball, box, cone, cyl, Gate, Lit, put, Solid } from './shared'
import type { Game } from '../game'
import { DOCKS } from '../flight'
import Pier from './Pier'
import Plane from './Plane'
import { AREAS } from './rules'
import { air } from '../air'

/** The quay every festival on the site is filmed on, in the last of the sun: the way out to the site, the blog and the toys. */
export default function Quay({ time, game }: { time: Time; game: Game }) {
  const skin = useSkin()
  const { live, glow } = useMemo(() => ({ live: newLive(), glow: new THREE.MeshBasicMaterial({ color: '#4a4038' }) }), [])
  const l = useRef(live)
  useFrame(() => {
    l.current.time.value = time.current
    l.current.day.value = 0.16 + air.day * 0.7
    l.current.dawn.value = air.dusk * 0.95
    glow.color.setRGB(0.07 + air.night * 1.5, 0.05 + air.night * 0.95, 0.04 + air.night * 0.4)
  })
  return (
    <>
      <Seaside live={live} time={time} narrow={false} wide />
      <group position={AREAS.quay.origin}>
        {/* the slabs are a shader; this only catches shadows */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
          <planeGeometry args={[19, 9]} />
          <shadowMaterial opacity={0.3} />
        </mesh>
        <group position={[-5.4, 0, -3]} rotation={[0, 0.12, 0]}>
          <StoneHouse glow={glow} seed={5} />
        </group>
        <group position={[5.6, 0, -3.3]} rotation={[0, -0.12, 0]}>
          <StoneHouse glow={glow} seed={8} />
        </group>
        <Gate at={[-6.4, 0, 1.6]} color="#4ad2ff" size={0.75} />
        <Solid
          rough={0.7}
          build={() => [
            // plinth for the mask
            put(cyl, '#8d857a', [0, 0.2, -2.4], [0.85, 0.4, 0.85]), put(cyl, '#a59c8e', [0, 0.45, -2.4], [0.7, 0.12, 0.7]),
            // letterbox
            put(cyl, '#7a4e2c', [3.2, 0.5, 0], [0.07, 1, 0.07]), put(box, '#d63a34', [3.2, 1.15, 0], [0.62, 0.36, 0.42]), put(cyl, '#d63a34', [3.2, 1.33, 0], [0.21, 0.62, 0.31], [0, 0, Math.PI / 2]), put(box, '#fff1d8', [3.2, 1.2, 0.22], [0.36, 0.05, 0.02]), put(box, '#ffd23d', [3.56, 1.38, 0], [0.04, 0.3, 0.12]), put(box, '#ffffff', [3.24, 1.24, 0.27], [0.28, 0.16, 0.02], [-0.3, 0, 0.1]),
            // a bench with flasks
            put(box, '#a5673c', [5.8, 0.55, 0.6], [1, 0.08, 0.6]), ...[-1, 1].map((s) => put(box, '#7a4e2c', [5.8 + s * 0.42, 0.27, 0.6], [0.08, 0.54, 0.5])),
            put(cone, '#58d0a0', [5.6, 0.8, 0.6], [0.24, 0.42, 0.24]), put(cyl, '#d8f4ff', [5.6, 1.05, 0.6], [0.06, 0.22, 0.06]), put(ball, '#ff9ac0', [6.08, 0.75, 0.62], 0.17), put(cyl, '#d8f4ff', [6.08, 0.98, 0.62], [0.05, 0.2, 0.05]),
            // crates and a mooring post
            put(box, '#b98a54', [-2.9, 0.3, -1.6], [0.6, 0.6, 0.6], [0, 0.3, 0]), put(box, '#a87a48', [-2.8, 0.8, -1.62], [0.45, 0.42, 0.45], [0, 0.7, 0]), ...[-2.4, 2.4, 7.6].map((x) => put(cyl, '#5a5048', [x, 0.22, 3.9], [0.16, 0.44, 0.16])),
          ]}
        />
        <Pier glow={glow} game={game} />
        <Plane game={game} dock={DOCKS.quay!} />
        <Lit color={[0.6, 2.4, 1.6]} build={() => [0, 1, 2].map((i) => put(ball, '#fff', [5.56 + i * 0.05, 1.28 + i * 0.13, 0.6], 0.035 + i * 0.008))} />
        <Actor id={skin} time={time} beat={0.7} move={(g, t) => { g.visible = true; g.position.set(0, 1.35 + Math.sin(t * 1.2) * 0.06, -2.4); g.rotation.y = Math.sin(t * 0.5) * 0.35; g.scale.setScalar(0.62) }} />
        <Actor id={skin === 'cat' ? 'rabbit' : 'cat'} time={time} beat={0.7} move={(g, t) => { g.visible = true; g.position.set(-2.2, 0.62 + Math.abs(Math.sin(t * 2.2)) * 0.07, 0.2); g.rotation.y = 0.2 + Math.sin(t * 0.7) * 0.3; g.scale.setScalar(0.45) }} />
      </group>
    </>
  )
}
