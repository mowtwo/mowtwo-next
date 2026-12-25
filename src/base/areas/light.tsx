import { Environment, Lightformer } from '@react-three/drei'
import type { AreaId } from '../game'
import { Sun } from './shared'

/**
 * Every place has its own light. The ship is dim and cool, lit by its own lamps and screens; the
 * island has a warm afternoon sun with long shadows; the quay is the hour before dusk; the card
 * table is moonlit, with a fire at each side; partner land is mid-morning, high in clear air.
 */
export function Light({ area }: { area: AreaId }) {
  if (area === 'ship')
    return (
      <>
        <hemisphereLight args={['#8fb0ea', '#1c2338', 0.85]} />
        <Sun at={[3, 9, 6]} power={0.95} color="#c4d8ff" />
        {/* what comes in at the window, and the two warm corners */}
        <pointLight position={[0, 2.6, -6]} color="#5a7dff" intensity={22} distance={10} />
        <pointLight position={[-7.2, 2.6, 0.5]} color="#4ad2ff" intensity={16} distance={7} />
        <pointLight position={[6.1, 2.6, 2.4]} color="#ffb35c" intensity={20} distance={6.5} />
        <pointLight position={[8, 2.6, -2.2]} color="#7ec4ff" intensity={9} distance={5} />
        <Environment key="ship" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={3} color="#8fdcff" position={[0, 4, 1]} scale={[8, 0.5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2} color="#5a78ff" position={[-5, 1, -2]} scale={[1, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} color="#ffb060" position={[5, 1, 2]} scale={[1, 3, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'pets')
    return (
      <>
        {/* nine in the morning, high up: clear and a little cool */}
        <hemisphereLight args={['#cdeaff', '#8aa890', 1.25]} />
        <Sun at={[8, 14, 7]} power={2.5} color="#fffaf0" />
        <Environment key="pets" resolution={128} frames={1} environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[4, 4, 3]} scale={[4, 3, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} color="#9fdcff" position={[-4, 2, -3]} scale={[8, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'cards')
    return (
      <>
        <hemisphereLight args={['#a08ae0', '#4a2c38', 1.05]} />
        {/* moonlight, and a fire on either side */}
        <Sun at={[-6, 11, 8]} power={1.5} color="#cdc4ff" reach={17} />
        <pointLight position={[-12.8, 1.7, -4.4]} color="#ff9040" intensity={30} distance={8.5} />
        <pointLight position={[12.8, 3.6, 0.5]} color="#bfe4ff" intensity={26} distance={8.5} />
        <pointLight position={[-6.6, 1.9, 1.3]} color="#ff8a3c" intensity={26} distance={8.5} />
        <pointLight position={[6.7, 1.9, 1.9]} color="#ffb04a" intensity={26} distance={8.5} />
        <pointLight position={[0, 3.2, -1]} color="#b48aff" intensity={16} distance={8} />
        <Environment key="cards" resolution={128} frames={1} environmentIntensity={0.42}>
          <Lightformer form="rect" intensity={2.4} color="#c0aaff" position={[-4, 4, 3]} scale={[4, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2} color="#ff9a50" position={[5, 1, 3]} scale={[2, 2, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  const isle = area === 'isle'
  return (
    <>
      <hemisphereLight args={isle ? ['#bfe0ff', '#7d8a48', 1.05] : ['#c3c6ee', '#80675c', 1.15]} />
      <Sun at={isle ? [-10, 10.5, 9] : [-11, 6.5, 9]} power={isle ? 3 : 2.7} color={isle ? '#ffdba0' : '#ffbd8a'} />
      <Environment key={area} resolution={128} frames={1} environmentIntensity={isle ? 0.45 : 0.4}>
        <Lightformer form="rect" intensity={3} color={isle ? '#ffe6b8' : '#ffcfa0'} position={[-5, 3, 4]} scale={[4, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color={isle ? '#a8d8ff' : '#9a8cff'} position={[4, 3, -4]} scale={[8, 4, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  )
}
