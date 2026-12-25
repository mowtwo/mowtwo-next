/** Model review page for development only (`npm run dev` → /lab.html); it is not part of the build. */
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { createRoot } from 'react-dom/client'
import { Suspense } from 'react'
import { useRobot } from '../robot/Robot'
import { SKIN_IDS, type SkinId } from '../robot/skins'
import { Critter } from '../zodiac/Critter'
import { ANIMALS } from '../zodiac/years'

const q = new URLSearchParams(location.search)
const only = q.get('only')
const list = only ? ANIMALS.filter((a) => a === only) : ANIMALS
const cols = only ? 1 : 6
const asleep = q.has('sleep')
const yaw = Number(q.get('yaw') ?? -0.35)

// oxlint-disable-next-line react/only-export-components
function Robot({ id }: { id: SkinId }) {
  return <primitive object={useRobot(id).model} />
}
const robots = q.has('robots') || q.has('strip')
const strip = q.has('strip')

if (strip) void import('./strip')
else createRoot(document.getElementById('root')!).render(
  <Canvas camera={{ position: [0, robots ? 0.3 : 0.6, only ? 4.4 : 9.2], fov: 32 }} dpr={1.5}>
    <color attach="background" args={['#2a1c2c']} />
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={1.6} color="#ffd0a8" position={[3, 3, 4]} scale={[4, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.9} color="#9fb0ff" position={[-5, 0, 1]} scale={[2, 6, 1]} target={[0, 0, 0]} />
    </Environment>
    <hemisphereLight args={['#ffe9dc', '#5a3a4a', 1.1]} />
    <directionalLight position={[3, 5, 5]} intensity={1.8} color="#ffe2c4" />
    {robots && (
      <Suspense fallback={null}>
        {SKIN_IDS.map((id, i) => (
          <group key={id} position={[(i - 1.5) * 2.25, 0.2, 0]} rotation={[0, yaw, 0]} scale={0.78}>
            <Robot id={id} />
          </group>
        ))}
      </Suspense>
    )}
    {!robots && list.map((k, i) => (
      <group key={k} position={only ? [0, -0.1, 0] : [((i % cols) - (cols - 1) / 2) * 1.55, i < cols ? 0.75 : -1.25, 0]} rotation={[0, yaw, 0]}>
        <Critter
          kind={k}
          pose={(p) => {
            const t = performance.now() / 1000
            p.sleep = asleep ? 1 : 0
            p.arms = 0.1
            return t
          }}
        />
      </group>
    ))}
  </Canvas>,
)
