/**
 * Renders the blog's pictures of the robots. Open /lab.html?strip in a browser and save the canvases:
 *   /lab.html?strip            one robot; window.shot(id, k) poses it, k: 0 in pieces → 1 assembled, eyes lit
 *   /lab.html?strip=family     all four, for the index
 */
import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { useRobot, type RobotModel } from '../robot/Robot'
import { EXPLODE, SKIN_IDS, skins, type SkinId } from '../robot/skins'

declare global {
  interface Window {
    shot?: (id: SkinId, k: number) => void
  }
}
const family = new URLSearchParams(location.search).get('strip') === 'family'
const smooth = (x: number) => x * x * (3 - 2 * x)

// oxlint-disable-next-line react/only-export-components
function Poser() {
  const all = { m2: useRobot('m2'), cat: useRobot('cat'), rabbit: useRobot('rabbit'), tiger: useRobot('tiger') } as Record<SkinId, RobotModel>
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    const home = new Map<THREE.Object3D, { p: THREE.Vector3; r: THREE.Euler }>()
    for (const id of SKIN_IDS) all[id].model.traverse((o) => (o as THREE.Mesh).isMesh && home.set(o, { p: o.position.clone(), r: o.rotation.clone() }))
    window.shot = (id, k) => {
      const apart = 1 - smooth(k)
      const out = Object.fromEntries(skins()[id].extras.map((e) => [e.name, e.out]))
      for (const s of SKIN_IDS) all[s].model.visible = s === id
      const { model, eyeMat } = all[id]
      let n = 0
      model.traverse((o) => {
        const h = home.get(o)
        if (!h) return
        const v = out[o.name] ?? EXPLODE[o.name] ?? [0, 0, 0]
        n++
        o.position.set(h.p.x + v[0] * apart * 0.8, h.p.y + v[1] * apart * 0.62, h.p.z + v[2] * apart * 0.8)
        o.rotation.set(h.r.x + Math.sin(n * 2.1) * 0.5 * apart, h.r.y + Math.cos(n * 1.7) * 0.6 * apart, h.r.z + Math.sin(n) * 0.25 * apart)
      })
      const tall = id === 'rabbit'
      model.rotation.set(0.06, -1.15 * apart - 0.22, 0)
      model.position.y = tall ? -0.5 : -0.02
      model.scale.setScalar((tall ? 0.74 : 0.93) * (1 - 0.3 * apart))
      eyeMat.emissiveIntensity = 0.02 + Math.max(0, (k - 0.75) / 0.25) * 1.5
      eyeMat.color.set(skins()[id].eye).multiplyScalar(0.25 + 0.75 * Math.max(0, (k - 0.75) / 0.25))
      gl.render(scene, camera)
    }
    document.body.dataset.ready = '1'
  })
  const spots: Record<SkinId, [number, number, number, number, number]> = { rabbit: [-3.2, -0.5, -0.9, 0.34, 0.86], cat: [-1.2, -0.12, 0, 0.16, 0.94], m2: [1.05, -0.02, 0.35, -0.14, 1.02], tiger: [3.15, -0.2, -0.5, -0.36, 0.98] }
  return SKIN_IDS.map((id) => {
    const [x, y, z, yaw, s] = spots[id]
    return family ? (
      <group key={id} position={[x, y, z]} rotation={[0.03, yaw, 0]} scale={s}>
        <primitive object={all[id].model} />
      </group>
    ) : (
      <primitive key={id} object={all[id].model} visible={false} />
    )
  })
}

createRoot(document.getElementById('root')!).render(
  <Canvas camera={{ position: [0, 0, family ? 9.4 : 8], fov: family ? 26 : 24 }} dpr={1} gl={{ alpha: true, preserveDrawingBuffer: true, antialias: true }} onCreated={({ gl }) => gl.setClearColor(0, 0)}>
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[3, 3, 4]} scale={[4, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.8} color="#9fc8ff" position={[-5, 0, 1]} scale={[2, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="ring" intensity={1.4} color="#ffffff" position={[0, 4, -3]} scale={3} target={[0, 0, 0]} />
    </Environment>
    <ambientLight intensity={0.3} />
    <directionalLight position={[4, 4, 5]} intensity={1.7} color="#fff0e0" />
    <directionalLight position={[-6, 1, -2]} intensity={3} color="#7fb4ff" />
    <Suspense fallback={null}>
      <Poser />
    </Suspense>
  </Canvas>,
)
