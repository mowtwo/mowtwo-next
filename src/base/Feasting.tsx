import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../i18n/context'
import { dragon } from './areas/Plants'
import { ASK, BITE, CUES, type FeastCue, feastShot, IN, KISS, nearBite } from './feast'
import type { Game } from './game'
import './feast.css'

/** What there is to see of it: the fruit, far too large, then in both hands, then gone; and what flies about meanwhile. */
const [BITS, LEAVES] = [64, 48]
const whole = (g: THREE.BufferGeometry[]) => mergeGeometries(g.map((q) => (q.index ? q.toNonIndexed() : q)))
export function FeastShow({ game, onCue }: { game: Game; onCue: (c: FeastCue) => void }) {
  const root = useRef<THREE.Group>(null)
  const [all, rest, ring] = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const [bits, leaves] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const { d, c, full, half } = useMemo(() => ({ d: new THREE.Object3D(), c: new THREE.Color(), full: whole(dragon()), half: whole(dragon('#f0288a', true)) }), [])
  useFrame((_, dt) => {
    const g = root.current
    const f = game.feast
    if (!g || !all.current || !rest.current || !bits.current || !leaves.current || !ring.current) return
    g.visible = !!f
    if (!f) return
    const from = f.t
    f.t = f.t >= ASK ? f.t + Math.min(dt, 0.05) : Math.min(ASK, f.t + Math.min(dt, 0.05) * f.quick)
    for (const [at, cue] of CUES) if (at > from && at <= f.t) onCue(cue)
    const t = f.t
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    g.position.set(ox + game.x, oy + game.height, oz + game.z)
    g.rotation.y = game.yaw
    const [a, r, high, look] = feastShot(f)
    game.close = { look: [game.x, game.height + look, game.z], eye: [game.x + Math.sin(game.yaw + a) * r, game.height + high, game.z + Math.cos(game.yaw + a) * r], fov: 44, quick: true, you: true, self: true }
    // out of the backpack, up over the head three times too large, and down into both hands
    const s = THREE.MathUtils.smoothstep
    const [out, up, down] = [s(t, 0.35, 0.9), s(t, 0.95, 1.4), s(t, IN - 0.35, IN + 0.1)]
    const near = nearBite(t)
    const one = all.current
    one.visible = t > 0.35 && t < BITE[0]
    one.position.set((1 - up) * -0.32, 0.75 + up * 1.25 - down * 0.92, -0.3 * (1 - up) + down * (0.44 - near * 0.1))
    one.scale.setScalar(out * (0.8 + up * 2.1 - down * 1.55) * (1 + Math.sin(Math.min(1, Math.max(0, (t - 1) / 0.5)) * Math.PI) * 0.25))
    one.rotation.set(0, t * 5 * (1 - down), 0)
    const two = rest.current
    two.visible = t >= BITE[0] && t < BITE[1]
    two.position.set(0, 1.03 - 0.1 * (1 - near), 0.5 - near * 0.1)
    two.scale.setScalar(1.35)
    two.rotation.set(0.9 - near * 0.4, 0, 0)
    // leaves of it going round while it is held up
    const wind = s(t, 0.9, 1.3) * (1 - s(t, IN + 0.1, IN + 0.6))
    for (let i = 0; i < LEAVES; i++) {
      const row = i % 3
      const q = (i / LEAVES) * Math.PI * 2 * 3 + (row - 1 || 0.5) * t * 2.6
      const y = (i * 0.37 + t * 0.9) % 2.4
      d.position.set(Math.cos(q) * (1.05 + row * 0.22), y, Math.sin(q) * (1.05 + row * 0.22))
      d.rotation.set(t * 3 + i, q, 0.5)
      d.scale.set(0.05, 0.16, 0.012).multiplyScalar(wind + 1e-4)
      d.updateMatrix()
      leaves.current.setMatrixAt(i, d.matrix)
      leaves.current.setColorAt(i, c.set(i % 3 ? '#ff2f96' : '#9af05a'))
    }
    // two fountains, and little sparks round the mouth
    const last = t > KISS ? KISS : t > BITE[1] ? BITE[1] : t > BITE[0] ? BITE[0] : -9
    const u = t - last
    const kiss = last === KISS
    for (let i = 0; i < BITS; i++) {
      const q = i * 2.39996
      const v = 0.5 + (i % 6) * 0.2
      if (kiss) d.position.set(Math.cos(q) * u * v * 0.8, 1 + Math.sin(q) * u * v * 0.8, 0.3 + u * 0.12)
      else d.position.set(Math.cos(q) * v * u * 1.1, 1.05 + (1.1 + (i % 5) * 0.4) * u - 4.4 * u * u, 0.42 + Math.abs(Math.sin(q)) * v * u * 0.8)
      d.rotation.set(u * 9 + i, q, 0)
      d.scale.setScalar(kiss ? (i < 26 ? 0.022 * Math.max(0, 1 - u / 0.9) : 0) : u < 0.95 && last > 0 ? 0.026 + (i % 3) * 0.012 : 0)
      d.updateMatrix()
      bits.current.setMatrixAt(i, d.matrix)
      bits.current.setColorAt(i, c.set(i % 4 === 0 ? '#22162a' : i % 4 === 1 ? '#fff4fa' : '#ff2f96'))
    }
    for (const m of [bits.current, leaves.current]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
    const o = Math.min(1, Math.max(0, (t - (t > KISS ? KISS : 1)) / 0.7))
    ring.current.visible = o > 0 && o < 1
    ring.current.position.set(0, t > KISS ? 1 : 1.3, t > KISS ? 0.2 : -0.5)
    ring.current.scale.setScalar((t > KISS ? 0.12 : 0.6) + o * (t > KISS ? 0.7 : 3))
    ;(ring.current.material as THREE.MeshBasicMaterial).opacity = 1 - o
  })
  return (
    <group ref={root} visible={false}>
      <mesh ref={all} geometry={full}><meshStandardMaterial vertexColors roughness={0.45} side={THREE.DoubleSide} /></mesh>
      <mesh ref={rest} geometry={half}><meshStandardMaterial vertexColors roughness={0.45} side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={bits} args={[undefined, undefined, BITS]} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.5} /></instancedMesh>
      <instancedMesh ref={leaves} args={[undefined, undefined, LEAVES]} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial toneMapped={false} side={THREE.DoubleSide} /></instancedMesh>
      <mesh ref={ring}><ringGeometry args={[0.9, 1, 32]} /><meshBasicMaterial color={[3, 0.5, 1.6]} toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
    </group>
  )
}
const LIPS = 'M2 10C5 5 8 4 10 5.500L12 7 14 5.500C16 4 19 5 22 10 19 17 15 19 12 19S5 17 2 10ZM2 10C6 11 9 10.500 12 11.500 15 10.500 18 11 22 10'
export function FeastHud({ red, fresh, left, ask, onMore, onStop }: { red: number; /** this one has just gone red */ fresh: boolean; left: number; ask: boolean; onMore: () => void; onStop: () => void }) {
  const { t } = useLocale()
  return (
    <div className="feast">
      <div className="feast-lips" role="img" aria-label={t({ en: `Red ${red} of 5`, zh: `嘴红 ${red}/5` })}>{[1, 2, 3, 4, 5].map((n) => <svg key={n} viewBox="0 0 24 24" className={`${n <= red ? 'on' : ''} ${fresh && n === red ? 'new' : ''}`} style={{ '--n': n } as React.CSSProperties}><path d={LIPS} /></svg>)}</div>
      {ask && (
        <div className="feast-ask">
          <p>{t(red >= 5 ? { en: 'As red as a mouth gets. It will stay that way', zh: '红透了，不擦就一直这么红' } : { en: `The mouth is redder: ${red} of 5`, zh: `嘴巴又红了一点（${red}/5）` })}</p>
          <div>
            {left > 0 && <button autoFocus onClick={onMore}><b>{t({ en: 'Another one', zh: '再来一颗' })}</b><small>{t({ en: `${left} in the backpack`, zh: `背包里还有 ${left} 颗` })}</small></button>}
            <button autoFocus={left <= 0} onClick={onStop}><b>{t(left > 0 ? { en: 'Enough', zh: '先不吃了' } : { en: 'All gone', zh: '吃完了' })}</b><small>{t({ en: 'back to the place', zh: '回到地图' })}</small></button>
          </div>
        </div>
      )}
    </div>
  )
}
