import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Time } from '../../eggs/parts'
import { newLive } from '../../island/kit'
import { Actor } from '../../robot/Actor'
import { useSkin } from '../../robot/store'
import { Seaside } from '../../spring/Village'
import { Gate } from './shared'
import { Floor, Store, Terminal, Theatre } from './Harbour'
import type { Game } from '../game'
import { DOCKS } from '../flight'
import Bank from './Bank'
import Pier from './Pier'
import Plane from './Plane'
import { AREAS } from './rules'
import { air } from '../air'

/** The quay every festival on the site is filmed on, in the last of the sun: a stage with a big screen, a desk to start any of them from, and the ferry to the site. */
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
        <Floor />
        <Terminal glow={glow} />
        <Theatre />
        <Store glow={glow} />
        <Bank glow={glow} />
        <Gate at={[-6.4, 0, 1.6]} color="#4ad2ff" size={0.75} />
        <Pier glow={glow} game={game} />
        <Plane game={game} dock={DOCKS.quay!} />
        <Actor id={skin === 'cat' ? 'rabbit' : 'cat'} time={time} beat={0.7} move={(g, t) => { g.visible = true; g.position.set(-2.2, 0.62 + Math.abs(Math.sin(t * 2.2)) * 0.07, 0.2); g.rotation.y = 0.2 + Math.sin(t * 0.7) * 0.3; g.scale.setScalar(0.45) }} />
      </group>
    </>
  )
}
