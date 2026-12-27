import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Game } from '../game'
import type { Sfx } from '../sfx'
import { type ArmId, ARMS } from './arms'
import { ARMOURY } from './guns'
import { Weapon } from './Weapon'

/** The gun out in the ordinary world: paint, and nobody minds. */
const DROPS = 60
const COLOURS = ['#3a9af0', '#ff6a4a', '#ffd23a', '#5ad87a', '#c77aff'].map((c) => new THREE.Color(c))
type Shot = { a: THREE.Vector3; b: THREE.Vector3; t: number; c: number; wall: boolean; yaw: number }
export default function Rifle({ game, arm, sfx }: { game: Game; arm: ArmId; sfx: Sfx }) {
  const [hold, streaks, drops, flash] = [useRef<THREE.Group>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Mesh>(null)]
  const s = useMemo(() => ({ cool: 0, since: 9, shots: [] as Shot[], n: 0, d: new THREE.Object3D(), stick: new THREE.CylinderGeometry(1, 1, 1, 5, 1).rotateX(Math.PI / 2).translate(0, 0, 0.5) }), [])
  const spec = ARMS[arm]
  const [eyes, setEyes] = useState(game.view === 'first')
  useFrame(({ camera }, delta) => {
    const g = hold.current
    const gun = game.gun
    if (!g || !gun || !streaks.current || !drops.current || !flash.current) return
    const dt = Math.min(0.1, delta)
    const first = game.view === 'first' && !game.close
    if (first !== eyes) setEyes(first)
    const out = armed(game) && !game.hidden && !game.shroom
    g.visible = out
    s.cool -= dt
    s.since += dt
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const size = game.bulk.now * game.size
    // the kick: straight back, and a little up
    const kick = Math.max(0, 1 - s.since / 0.14) * (spec.melee ? 0 : 1)
    const swing = spec.melee ? Math.max(0, 1 - s.since / 0.4) : 0
    const want = out && (gun.hold || performance.now() < gun.until)
    const yaw = want ? game.sight(14, 'full').yaw : first ? game.look.yaw : game.yaw
    if (want) { game.yaw = yaw; game.path = []; game.goal = null }
    if (first) {
      const [hx, hy, hz] = ARMOURY[arm].hip
      g.position.copy(camera.position)
      g.quaternion.copy(camera.quaternion)
      g.translateX(hx * 0.9); g.translateY(hy - Math.abs(Math.sin(game.stride)) * 0.01 * game.pace); g.translateZ(-hz + kick * 0.05)
      g.rotateY(Math.PI); g.rotateX(-kick * 0.05 + Math.sin(swing * Math.PI) * 1.1)
      g.scale.setScalar(1)
    } else {
      g.position.set(ox + game.x, oy + game.height + 0.86 * size, oz + game.z)
      g.rotation.set(-kick * 0.07 + Math.sin(swing * Math.PI) * 1.2, yaw, 0, 'YXZ')
      g.scale.setScalar(1.25 * size)
      g.translateX(-0.12 * size); g.translateZ((0.42 - kick * 0.06) * size)
    }
    if (want && s.cool <= 0) {
      s.cool = spec.every
      s.since = 0
      if (spec.melee) { sfx.ding('swing'); game.onBullet?.(yaw, 1.7, 40) }
      else {
        sfx.bang(spec.deep ?? 1, 0.4)
        for (let i = 0; i < (spec.pellets ?? 1); i++) {
          const w = yaw + (Math.random() - 0.5) * 2 * (spec.pellets ? 0.12 : spec.wide)
          // as far as there is room, or as far as it goes
          let far = 0.6
          while (far < 11 && game.free(game.x + Math.sin(w) * far, game.z + Math.cos(w) * far)) far += 0.25
          const wall = far < 11
          game.onBullet?.(w, far, 12 / (spec.pellets ? 2.4 : 1) + spec.every * 26)
          const from = new THREE.Vector3(...ARMOURY[arm].mouth).applyMatrix4(g.updateMatrixWorld() ?? g.matrixWorld)
          const up = first ? Math.max(-0.3, Math.min(0.5, game.look.pitch)) : 0
          s.shots.push({ a: from, b: new THREE.Vector3(ox + game.x + Math.sin(w) * far, wall ? Math.max(oy + 0.15, from.y + Math.tan(up) * far + (Math.random() - 0.5) * 0.3) : oy + game.height + 0.03, oz + game.z + Math.cos(w) * far), t: 0, c: s.n++ % COLOURS.length, wall, yaw: w })
        }
        if (s.shots.length > DROPS) s.shots.splice(0, s.shots.length - DROPS)
      }
    }
    flash.current.visible = !spec.melee && s.since < 0.05
    flash.current.position.set(...ARMOURY[arm].mouth)
    flash.current.scale.setScalar(0.06 + Math.random() * 0.04)
    // a streak, and then what it leaves: that stays for a while
    const { d } = s
    let [i, k] = [0, 0]
    for (const q of s.shots) {
      q.t += dt
      const len = q.a.distanceTo(q.b)
      const head = Math.min(1, (q.t * 70 + 1) / len)
      const tail = Math.max(0, head - 2 / len)
      if (tail < 1 && q.t < 0.35) { d.position.lerpVectors(q.a, q.b, tail); d.lookAt(q.b); d.scale.set(0.014, 0.014, Math.max(0.001, (head - tail) * len)); d.updateMatrix(); streaks.current.setMatrixAt(i, d.matrix); streaks.current.setColorAt(i++, COLOURS[q.c]) }
      if (head >= 1) {
        d.position.copy(q.b)
        if (q.wall) d.rotation.set(0, q.yaw + Math.PI, 0); else d.rotation.set(-Math.PI / 2, 0, q.yaw)
        d.scale.setScalar((0.08 + ((q.c * 7) % 5) * 0.025) * Math.min(1, q.t * 8) * Math.max(0, Math.min(1, 9 - q.t)))
        d.updateMatrix(); drops.current.setMatrixAt(k, d.matrix); drops.current.setColorAt(k++, COLOURS[q.c])
      }
    }
    s.shots = s.shots.filter((q) => q.t < 9)
    for (const [m, n] of [[streaks.current, i], [drops.current, k]] as const) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
  })
  return (
    <>
      <group ref={hold} visible={false}><Weapon kit={arm} bare={!eyes} near={eyes} /><mesh ref={flash} visible={false} rotation={[0, 0, 0]}><circleGeometry args={[1, 5]} /><meshBasicMaterial color={[2.4, 1.7, 0.7]} toneMapped={false} side={THREE.DoubleSide} transparent opacity={0.9} /></mesh></group>
      <instancedMesh ref={streaks} args={[s.stick, undefined, DROPS]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={drops} args={[undefined, undefined, DROPS]} frustumCulled={false}><circleGeometry args={[1, 9]} /><meshBasicMaterial side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-3} /></instancedMesh>
    </>
  )
}
/** both hands free, and somewhere to stand */
export const armed = (g: Game) => !!g.gun && !g.ride && !g.area.drive && !g.area.side && !g.area.deep && !g.flight && !g.morph && !g.bed && !g.cast && !g.hook && !g.feast && !g.act && !g.busy && !g.up && !g.war
