import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { air } from './air'
import { FINDS, HABITAT, type FindId, STROKE } from './finds'
import { boulder, cross, modelOf, spanOf, TOOL } from './finds3d'
import type { Game } from './game'

const kept = new Map<string, THREE.BufferGeometry>()
const geo = (k: string, make: () => THREE.BufferGeometry[]) => { let g = kept.get(k); if (!g) kept.set(k, (g = mergeGeometries(make())!)); return g }
const MOST = 10
/** what is about in this place, the tool while it moves, and what has just come out of the ground */
export function Wild({ game, trophy }: { game: Game; trophy: { current: { id: FindId; x: number; z: number; t: number } | null } }) {
  const root = useRef<THREE.Group>(null)
  const pool = useRef<(THREE.Mesh | null)[]>([])
  const tool = useRef<THREE.Mesh>(null)
  const prize = useRef<THREE.Mesh>(null)
  const glints = useRef<THREE.InstancedMesh>(null)
  const { mat, spark, bit, d, c } = useMemo(() => ({ mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }), spark: new THREE.MeshBasicMaterial({ toneMapped: false }), bit: new THREE.OctahedronGeometry(0.05), d: new THREE.Object3D(), c: new THREE.Color() }), [])
  useFrame((_, raw) => {
    const [g, stars] = [root.current, glints.current]
    if (!g || !stars) return
    const here = !!HABITAT[game.area.id] && !game.away
    g.visible = here
    if (!here) return
    const dt = Math.min(0.05, raw)
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    g.position.set(ox, oy, oz)
    const w = game.wild
    w.step(dt, { x: game.x, z: game.z, away: game.fly || game.height > 2.2 }, { area: game.area.id, at: () => game.clearing(), free: (x, z) => game.free(x, z, 0.3, false), sky: { night: air.night > 0.5, weather: air.weather } })
    const t = air.t
    let n = 0
    for (let i = 0; i < MOST; i++) {
      const [m, o] = [pool.current[i], w.all[i]]
      if (!m) continue
      m.visible = !!o
      if (!o) continue
      const f = FINDS[o.id]
      const [bug, ore] = [f.kind === 'bug', f.kind === 'ore']
      m.geometry = bug ? geo(o.id, () => modelOf(o.id)) : ore ? geo(`rock-${o.id}`, () => boulder(f.color)) : geo('cross', cross)
      const up = Math.min(1, o.t * 2)
      // struck: it jumps
      const s = w.stroke
      const hurt = s && s.key === o.key && s.hit ? Math.max(0, 1 - (s.t - STROKE.hit) / 0.25) : 0
      m.position.set(o.x + Math.sin(t * 60) * hurt * 0.04, o.y, o.z)
      m.rotation.set(0, o.yaw, 0)
      const k = (bug ? spanOf(o.id) : ore ? 1.05 : 1) * up * (o.gone > 1 ? Math.max(0.01, 1 - (o.gone - 1) / 0.6) : 1)
      // wings: from above, a butterfly is only ever wide or narrow
      const flap = 'way' in f && f.way === 'fly' && o.id !== 'firefly' ? 0.35 + 0.65 * Math.abs(Math.sin(t * (o.id === 'dragon' ? 26 : 9) + o.key)) : 1
      m.scale.set(k * flap * (1 + hurt * 0.12), k * (1 - hurt * 0.14), k * (1 + hurt * 0.12))
      m.castShadow = !bug
      // a glint every now and then; a lamp for as long as it is lit
      const lit = o.id === 'firefly' ? 0.55 + 0.45 * Math.sin(t * 3 + o.key * 2) : ore ? Math.max(0, Math.sin(t * 1.7 + o.key * 1.3) - 0.55) * 2.2 : o.id === 'code' ? 0.5 : 0
      if (lit > 0.02 && n < MOST) {
        d.position.set(o.x + (ore ? 0.18 : -Math.sin(o.yaw) * 0.08), o.y + (ore ? 0.82 : o.id === 'code' ? 0.4 : 0.05), o.z + (ore ? 0.12 : -Math.cos(o.yaw) * 0.08))
        d.rotation.set(0, t * 2, 0)
        d.scale.setScalar(lit * (ore ? 1.7 : 1.1))
        d.updateMatrix()
        stars.setMatrixAt(n, d.matrix)
        stars.setColorAt(n++, c.set(f.color).multiplyScalar(ore ? 3.4 : 2.6))
      }
    }
    stars.count = n
    stars.instanceMatrix.needsUpdate = true
    if (stars.instanceColor) stars.instanceColor.needsUpdate = true
    const [h, s] = [tool.current, w.stroke]
    if (h) {
      h.visible = !!s
      if (s) {
        h.geometry = geo(`tool-${s.kind}`, TOOL[s.kind])
        // back over the shoulder, and down
        const a = s.t < STROKE.hit ? -0.7 + (s.t / STROKE.hit) ** 2 * 2.35 : 1.65 - (s.t - STROKE.hit) * 1.2
        h.position.set(game.x + Math.sin(s.yaw) * 0.3 + Math.cos(s.yaw) * 0.2, 0.95 + game.alt, game.z + Math.cos(s.yaw) * 0.3 - Math.sin(s.yaw) * 0.2)
        h.rotation.set(a, s.yaw, 0, 'YXZ')
      }
    }
    const [p, q] = [prize.current, trophy.current]
    if (p) {
      p.visible = !!q
      if (q) {
        q.t += dt
        p.geometry = geo(q.id, () => modelOf(q.id))
        const u = Math.min(1, q.t / 0.45)
        p.position.set(q.x, 0.25 + 1.25 * (1 - (1 - u) ** 3), q.z)
        p.rotation.set(0.2, q.t * 2.6, 0)
        p.scale.setScalar(0.72 * u * (q.t > 1.9 ? Math.max(0.01, 1 - (q.t - 1.9) / 0.3) : 1))
        if (q.t > 2.2) trophy.current = null
      }
    }
  })
  return (
    <group ref={root}>
      {Array.from({ length: MOST }, (_, i) => <mesh key={i} ref={(m) => { pool.current[i] = m }} material={mat} visible={false} receiveShadow />)}
      <mesh ref={tool} material={mat} visible={false} castShadow />
      <mesh ref={prize} material={mat} visible={false} />
      <instancedMesh ref={glints} args={[bit, spark, MOST]} frustumCulled={false} />
    </group>
  )
}
