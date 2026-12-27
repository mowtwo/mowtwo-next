import { HALLS } from '../halls'
import { Environment, Lightformer } from '@react-three/drei'
import type { AreaId } from '../game'
import { AREAS } from './rules'
import { Sun } from './shared'
import { Daylight } from './sky'

/**
 * Every place has its own light. The ship is dim and cool, lit by its own lamps and screens; the
 * card table is moonlit, with a fire at each side; outdoors the sun really goes over (see air.ts).
 */
export function Light({ area }: { area: AreaId | 'front' }) {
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
  if (area === 'fairy')
    return (
      <>
        {/* the sun has been going down here for years */}
        <hemisphereLight args={['#ffd8f0', '#a878c8', 1.5]} />
        <Sun at={[-9, 12, 9]} power={2.1} color="#ffd8c0" reach={21} />
        <pointLight position={[0, 3.4, -4.4]} color="#ff9ad0" intensity={22} distance={9} />
        <Environment key="fairy" resolution={128} frames={1} environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={2.6} color="#ffc8e8" position={[0, 4, 3]} scale={[9, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.8} color="#a88aff" position={[5, 1, -2]} scale={[1, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'room')
    return (
      <>
        {/* a dressing room before the show: warm bulbs, everything else in the dark */}
        <hemisphereLight args={['#ffe2c4', '#3a2a3c', 1.25]} />
        <Sun at={[4, 11, 8]} power={1.7} color="#ffe6c8" reach={15} />
        <pointLight position={[-6, 3, -3]} color="#ffb870" intensity={26} distance={9} />
        <pointLight position={[6, 3, -3]} color="#ff9ab0" intensity={26} distance={9} />
        <pointLight position={[0, 2.4, 0.6]} color="#7ad8ff" intensity={14} distance={6} />
        <Environment key="room" resolution={128} frames={1} environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={3} color="#ffdcb0" position={[0, 4, 3]} scale={[9, 1, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.8} color="#ff9ac0" position={[-5, 1, 2]} scale={[1, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'castle' || area === 'hat' || area === 'tent' || area === 'cafe' || area === 'lab' || area === 'couch' || area === 'den') {
    // candles, a window and a fire, two braziers, shaded lamps
    const [top, low, amb, sun, beam, spots] = ({
      castle: ['#ffdca8', '#2a3260', 1.0, '#a8c0ff', 0.9, [[0, 3.4, 1.5, '#ffb45a', 40], [0, 3.2, -4.6, '#ffc070', 34]]],
      hat: ['#fff0d0', '#6a4a3a', 1.1, '#ffe0a8', 2.1, [[-4, 1.3, -1.2, '#ff7a2a', 30], [0.6, 3, -3, '#ffe0b0', 14]]],
      tent: ['#ffdcae', '#5a3a28', 0.95, '#ffd09a', 1.1, [[-4.6, 1.8, -3.4, '#ff8a3a', 34], [4.6, 1.8, -3.4, '#ff8a3a', 34], [0, 3.4, 1, '#ffd8a0', 14]]],
      lab: ['#d8ecff', '#3a4a4a', 1.15, '#e8f4ff', 1.2, [[5, 1.7, 0.2, '#6aff4a', 30], [-1, 3.2, -3, '#d8f0ff', 18]]],
      couch: ['#fff2dc', '#8a6a5a', 1.35, '#fff0c8', 1.7, [[3.8, 1.5, 2.4, '#8ad0ff', 8]]],
      den: ['#fff4e4', '#7a7a6a', 1.35, '#fff0d8', 1.7, [[-4.6, 2.2, 2.4, '#ffd8a0', 10]]],
      cafe: ['#ffe0c0', '#4a3a4a', 0.95, '#ffcf9a', 1.0, [[0, 2.7, 0.4, '#ffc070', 26], [4.4, 2.6, -3, '#ffd090', 18], [-4.4, 2.6, -2.8, '#d89aff', 16]]],
    } as const)[area]
    return (
      <>
        <hemisphereLight args={[top, low, amb]} />
        <Sun at={area === 'hat' ? [10, 8, 3] : [3, 10, 7]} power={beam} color={sun} reach={11} />
        {spots.map(([x, y, z, c, i]) => <pointLight key={`${x}${z}`} position={[x, y, z]} color={c} intensity={i} distance={10} />)}
        <Environment key={area} resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2.4} color={top} position={[0, 4, 1]} scale={[8, 2, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  }
  if (area === 'b117')
    return (
      <>
        {/* the last hour of an afternoon, straight in off the sea */}
        <hemisphereLight args={['#ffe4c0', '#8a7060', 1.15]} />
        <Sun at={[2.5, 6.5, -11]} power={2.6} color="#ffc27a" reach={9} />
        <pointLight position={[2.4, 1.3, -0.3]} color="#6fe0ff" intensity={3} distance={3.5} />
        <Environment key="b117" resolution={128} frames={1} environmentIntensity={0.5}>
          <Lightformer form="rect" intensity={2.6} color="#ffd0a0" position={[0, 1, -5]} scale={[7, 3, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'canteen')
    return (
      <>
        {/* noon, and every lamp on as well */}
        <hemisphereLight args={['#fff6e4', '#a88a6a', 1.75]} />
        <Sun at={[-5, 12, 8]} power={1.7} color="#ffe8c0" reach={18} />
        <Environment key="canteen" resolution={128} frames={1} environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={2.4} color="#fff0d8" position={[0, 4, 0]} scale={[10, 0.6, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area in HALLS)
    return (
      <>
        {/* the rest of the school keeps its lights on all day, and nobody knows who pays */}
        <hemisphereLight args={['#fbf8ee', '#8a8478', 1.65]} />
        <Sun at={[-4, 13, 8]} power={1.7} color="#fff0d4" reach={18} />
        <Environment key="halls" resolution={128} frames={1} environmentIntensity={0.42}>
          <Lightformer form="rect" intensity={2.4} color="#fffaf0" position={[0, 4, 0]} scale={[10, 0.6, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'studio')
    return (
      <>
        {/* well past midnight: lamps on, screens on, somebody asleep */}
        <hemisphereLight args={['#fff2dc', '#5a5a6a', 1.35]} />
        <Sun at={[4, 12, 7]} power={1.5} color="#ffe6c0" reach={12} />
        <pointLight position={[-2.4, 1.9, -1.4]} color="#8adfff" intensity={7} distance={5} />
        <Environment key="studio" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2.2} color="#ffe8c8" position={[0, 4, 0]} scale={[8, 0.6, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'library')
    return (
      <>
        {/* late afternoon on old wood */}
        <hemisphereLight args={['#ffe8c0', '#6a4a34', 1.35]} />
        <Sun at={[6, 13, 7]} power={1.9} color="#ffd090" reach={14} />
        <pointLight position={[0, 4.6, 0]} color="#ffc878" intensity={26} distance={13} />
        <Environment key="library" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2.2} color="#ffd8a0" position={[4, 4, 3]} scale={[6, 2, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'lesson')
    return (
      <>
        {/* a bright morning through a lot of windows */}
        <hemisphereLight args={['#fbfaf0', '#8a9a88', 1.75]} />
        <Sun at={[-4, 12, 7]} power={1.7} color="#fff2d8" reach={18} />
        <Environment key="lesson" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[0, 4, 0]} scale={[10, 0.6, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'dorm' || area === 'dorm4')
    return (
      <>
        {/* strip lights in the corridor, a warmer one in the room */}
        <hemisphereLight args={['#f4f6ee', '#7a8a78', area === 'dorm' ? 1.7 : 1.05]} />
        <Sun at={[3, 11, 6]} power={area === 'dorm' ? 1.3 : 0.7} color="#fff0d8" reach={18} />
        <pointLight position={[4, 2.5, -6]} color="#ffdca8" intensity={area === 'dorm' ? 24 : 0} distance={9} />
        <Environment key="dorm" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2.4} color="#f0fff4" position={[0, 4, 0]} scale={[10, 0.6, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'pets')
    return (
      <>
        <Daylight gain={0.88} />
        <Environment key="pets" resolution={128} frames={1} environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[4, 4, 3]} scale={[4, 3, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} color="#9fdcff" position={[-4, 2, -3]} scale={[8, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'deep')
    return (
      <>
        {/* daylight that has come a long way down */}
        <hemisphereLight args={['#d8fff6', '#7a9aa8', 1.55]} />
        <Sun at={[4, 16, 8]} power={2} color="#fff6e4" reach={22} />
        <Environment key="deep" resolution={128} frames={1} environmentIntensity={0.55}>
          <Lightformer form="rect" intensity={2.6} color="#c8fff4" position={[1, 6, 2]} scale={[7, 5, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'road')
    return (
      <>
        {/* a clear morning, with shadows that travel with the car */}
        <hemisphereLight args={['#eaf4ff', '#8a9a70', 1.7]} />
        <Sun at={[12, 20, 9]} power={2.9} color="#fff0d0" reach={26} />
        <Environment key="road" resolution={128} frames={1} environmentIntensity={0.5}>
          <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[4, 5, 3]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'side')
    return (
      <>
        {/* flat and bright, as on a screen */}
        <hemisphereLight args={['#ffffff', '#8a90b0', 2]} />
        <Sun at={[-7, 13, 11]} power={2.4} color="#fff4dc" reach={16} />
        <Environment key="side" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2} color="#ffffff" position={[-3, 4, 5]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'front')
    return (
      <>
        {/* the last hour of a dry afternoon: hard sun, long shade, dust in between */}
        <hemisphereLight args={['#dcecff', '#a8876a', 1.7]} />
        <Sun at={[-9, 13, 7]} power={3.1} color="#ffe2b4" reach={20} />
        <Environment key="front" resolution={128} frames={1} environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={3} color="#ffe0b0" position={[-5, 4, 3]} scale={[4, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.4} color="#a8d0ff" position={[4, 5, -3]} scale={[8, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'stadium')
    return (
      <>
        {/* night, and four masts: white from above, blue from everywhere else */}
        <hemisphereLight args={['#dfe9ff', '#5a6a88', 1.75]} />
        <Sun at={[-7, 14, 8]} power={2.1} color="#f4f8ff" reach={18} />
        <Environment key="stadium" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[-4, 5, 3]} scale={[4, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.8} color="#8ab0ff" position={[5, 4, -3]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'street')
    return (
      <>
        {/* half past four: a low gold sun and long blue shadows */}
        <hemisphereLight args={['#ffe6cc', '#9a94b0', 1.9]} />
        <Sun at={[-11, 9, 8]} power={2.7} color="#ffc888" reach={18} />
        <Environment key="street" resolution={128} frames={1} environmentIntensity={0.45}>
          <Lightformer form="rect" intensity={2.6} color="#ffc890" position={[-5, 2, 4]} scale={[4, 3, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.5} color="#a8c8f0" position={[4, 4, -3]} scale={[8, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'dark')
    return (
      <>
        {/* a violet sky with no sun in it; every quarter glows by itself */}
        <hemisphereLight args={['#b8a4f0', '#3a2a4a', 1.5]} />
        <Sun at={[4, 14, 9]} power={1.7} color="#dccdff" reach={20} />
        <pointLight position={[-12.4, 1.3, -1.8]} color="#ff7a2a" intensity={26} distance={12} />
        <pointLight position={[12.6, 1.6, 0.6]} color="#ffb05a" intensity={26} distance={7} />
        <pointLight position={[13, 3.4, -4]} color="#5ab8ff" intensity={36} distance={9} />
        <pointLight position={[0, 5, -12]} color="#ff3040" intensity={80} distance={14} />
        <pointLight position={[0, 1.8, 0]} color="#b46aff" intensity={24} distance={6} />
        <Environment key="dark" resolution={128} frames={1} environmentIntensity={0.42}>
          <Lightformer form="rect" intensity={2.4} color="#d0b8ff" position={[3, 4, 4]} scale={[5, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} color="#ff5a6a" position={[0, 2, -5]} scale={[6, 2, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'arena')
    return (
      <>
        {/* a storm overhead: cold violet, and each corner has its own colour */}
        <hemisphereLight args={['#93a4ff', '#3a2a50', 1.15]} />
        <Sun at={[5, 12, 8]} power={1.75} color="#d3d8ff" reach={18} />
        <Environment key="arena" resolution={128} frames={1} environmentIntensity={0.42}>
          <Lightformer form="rect" intensity={2.4} color="#a9b4ff" position={[4, 4, 3]} scale={[5, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.6} color="#d08aff" position={[-5, 2, -3]} scale={[4, 3, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'planet')
    return (
      <>
        {/* a low peach sun and a teal sky underneath: long shadows, all day */}
        <hemisphereLight args={['#ffd9d0', '#4f8f98', 1.25]} />
        <Sun at={[-10, 11, 7]} power={2.7} color="#ffdcae" reach={17} />
        <directionalLight position={[8, 5, -9]} intensity={0.7} color="#8fb8ff" />
        <Environment key="planet" resolution={128} frames={1} environmentIntensity={0.4}>
          <Lightformer form="rect" intensity={2.6} color="#ffd0a0" position={[-5, 3, 4]} scale={[4, 3, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.4} color="#8fd8e0" position={[4, 2, -4]} scale={[8, 4, 1]} target={[0, 0, 0]} />
        </Environment>
      </>
    )
  if (area === 'city')
    return (
      <>
        {/* night after rain: a cold moon behind, shop signs and street lamps in front */}
        <hemisphereLight args={['#8090e0', '#3a2844', 1.2]} />
        <Sun at={[-7, 13, 6]} power={1.5} color="#c0ccff" reach={16} />
        <pointLight position={[-10, 2.8, -5]} color="#ff6aa8" intensity={32} distance={8} />
        <pointLight position={[-5.9, 2.9, 0.6]} color="#ffb76a" intensity={26} distance={7} />
        <pointLight position={[0, 2.6, -1.2]} color="#7ac8ff" intensity={26} distance={8} />
        <pointLight position={[9, 3, -3.4]} color="#ffc08a" intensity={36} distance={9.5} />
        <pointLight position={[3.2, 2.7, 5.8]} color="#ffcf90" intensity={18} distance={7} />
        <pointLight position={[-6.2, 1.6, 6.3]} color="#6af0ff" intensity={12} distance={5} />
        <Environment key="city" resolution={128} frames={1} environmentIntensity={0.5}>
          <Lightformer form="rect" intensity={3} color="#ff7ab4" position={[-5, 2, 2]} scale={[3, 2, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={2.4} color="#6ac8ff" position={[5, 3, 1]} scale={[3, 3, 1]} target={[0, 0, 0]} />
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
      <Daylight at={AREAS[area].origin} gain={isle ? 1 : 0.92} env={isle ? 0.45 : 0.4} />
      <Environment key={area} resolution={128} frames={1} environmentIntensity={isle ? 0.45 : 0.4}>
        <Lightformer form="rect" intensity={3} color={isle ? '#ffe6b8' : '#ffcfa0'} position={[-5, 3, 4]} scale={[4, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color={isle ? '#a8d8ff' : '#9a8cff'} position={[4, 3, -4]} scale={[8, 4, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  )
}
