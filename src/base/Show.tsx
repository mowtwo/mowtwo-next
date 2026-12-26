import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { FORMS } from './forms'
import type { Frame } from './acts'
import type { Game } from './game'
import { Thing } from './Held'
import { BEAT, riteOf } from './rites'
import { plate, star } from './shape'
import { SHAPES } from './shapes'

/**
 * What there is to see round somebody who changes in a way of their own (rites.ts): belts throw
 * rings, giants come up a tunnel of light, and the slackers have the whole pink sky to themselves.
 */
const { sin, cos, max, min, floor } = Math
const PI = Math.PI
const s = THREE.MathUtils.smoothstep
const STARS = 90
const HEARTS = 34
const PETALS = 72
const RAYS = 130
const HEART: [number, number][] = [[0, -0.95], [-0.62, -0.4], [-1, 0.12], [-0.98, 0.52], [-0.7, 0.8], [-0.34, 0.78], [0, 0.44], [0.34, 0.78], [0.7, 0.8], [0.98, 0.52], [1, 0.12], [0.62, -0.4]]
/** where a hand is: the shoulder, turned the way the arm is, then everything the whole body does */
const [e, p] = [new THREE.Euler(), new THREE.Vector3()]
export function handOf(f: Frame, right: boolean) {
  const [x, z] = f.arms[right ? 1 : 0]
  const k = right ? -1 : 1
  p.set(k * 0.07, -0.36, 0.05).applyEuler(e.set(x, 0, z * k)).add(new THREE.Vector3(k * 0.27, 0.78, 0))
  p.applyEuler(e.set(f.lean ?? 0, f.turn ?? 0, f.roll ?? 0))
  p.y += f.y ?? 0
  return p
}
const dome = () => {
  const g = new THREE.SphereGeometry(15, 24, 16)
  const at = g.getAttribute('position')
  const [a, b, c, out] = [new THREE.Color('#ff9fd0'), new THREE.Color('#7a3fc0'), new THREE.Color('#1c0f4a'), new THREE.Color()]
  const col = new Float32Array(at.count * 3)
  for (let i = 0; i < at.count; i++) {
    const h = at.getY(i) / 15
    out.copy(a).lerp(b, s(h, -0.25, 0.3)).lerp(c, s(h, 0.2, 0.9)).multiplyScalar(0.62)
    col.set([out.r, out.g, out.b], i * 3)
  }
  return g.setAttribute('color', new THREE.BufferAttribute(col, 3))
}
/** a circle on the floor with a star in it, the kind nobody draws freehand */
const circle = () => {
  const seg: number[] = []
  const line = (a: number, r: number, b: number, q: number) => seg.push(sin(a) * r, 0, cos(a) * r, sin(b) * q, 0, cos(b) * q)
  for (const r of [1.75, 1.62, 0.95]) for (let i = 0; i < 48; i++) line((i / 48) * PI * 2, r, ((i + 1) / 48) * PI * 2, r)
  for (let i = 0; i < 5; i++) line((i / 5) * PI * 2, 1.62, ((i + 2) / 5) * PI * 2, 1.62)
  for (let i = 0; i < 24; i++) line((i / 24) * PI * 2, 1.62, (i / 24) * PI * 2, 1.75)
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(seg, 3))
}
const KINDS = ['bit', 'puff', 'shard', 'star'] as const
const MANY = 200
/** bits in the air, as a rite asks for them */
function Bits({ game }: { game: Game }) {
  const m = useMemo(() => {
    const g = { bit: new THREE.BoxGeometry(0.35, 1.5, 0.35), puff: new THREE.IcosahedronGeometry(1, 1), shard: new THREE.ConeGeometry(0.4, 2, 4), star: plate(star(1, 0.45), 0.25, 0.04) }
    return { mesh: Object.fromEntries(KINDS.map((k) => { const q = new THREE.InstancedMesh(g[k], new THREE.MeshBasicMaterial({ toneMapped: false }), MANY); q.frustumCulled = false; q.setColorAt(0, new THREE.Color()); q.count = 0; return [k, q] })) as unknown as Record<(typeof KINDS)[number], THREE.InstancedMesh>, d: new THREE.Object3D(), c: new THREE.Color() }
  }, [])
  useEffect(() => () => { for (const k of KINDS) { m.mesh[k].geometry.dispose(); m.mesh[k].dispose() } }, [m])
  useFrame(() => {
    const r = riteOf(game.morph)
    const t = game.morph?.t ?? 0
    const { d, c } = m
    for (const k of KINDS) m.mesh[k].count = 0
    if (!r?.fx || !game.away) return
    for (const q of r.fx) {
      if (t < q.from || t > q.to) continue
      const mesh = m.mesh[q.kind]
      const u = (t - q.from) / (q.to - q.from)
      const soft = min(1, (t - q.from) * 5) * min(1, (q.to - t) * 4)
      for (let i = 0; i < q.n && mesh.count < MANY; i++) {
        const [a, w] = [i * 2.39996, ((i * 7) % 10) / 10]
        let size = q.size * (0.55 + w * 0.9) * soft
        d.rotation.set(0, -a, 0)
        if (q.move === 'rise') { const v = (w * 0.6 + i * 0.137 + (t - q.from) * (0.8 + w)) % 1; d.position.set(cos(a) * q.r * (0.5 + w * 0.6), v * 2.6 - 0.1, sin(a) * q.r * (0.5 + w * 0.6)); size *= sin(v * PI) + 0.05 }
        else if (q.move === 'fall') { const v = (i * 0.137 + (t - q.from) * (0.16 + w * 0.2)) % 1; d.position.set(cos(a) * q.r * (0.4 + w), 3 - v * 3.2, sin(a) * q.r * (0.4 + w)); d.rotation.set(t * 2 + i, a, t) }
        else if (q.move === 'orbit') { const row = i % 5; const b = a + (row % 2 ? -1 : 1) * t * (2.4 + row * 0.4); d.position.set(cos(b) * q.r, 0.15 + row * 0.38 + sin(t * 3 + i) * 0.05, sin(b) * q.r); d.rotation.y = -b }
        else if (q.move === 'gather') { const v = (i * 0.137 + u * 2.2) % 1; const far = q.r * (1 - v * v) + 0.15; const y = 0.3 + w * 1.2; d.position.set(cos(a) * far, y + (1 - v) * (w - 0.4) * 2, sin(a) * far); d.rotation.set(0, -a, PI / 2) }
        else { const v = 1 - Math.exp(-u * 3.4); d.position.set(cos(a) * q.r * v * (0.5 + w * 0.7), 0.8 + (w - 0.35) * 2.6 * v, sin(a) * q.r * v * (0.5 + w * 0.7)); d.rotation.set(t * 4 + i, a, t * 3); size *= 1 - u * 0.7 }
        // none in front of the face
        if (d.position.z > 0.7) size *= max(0.12, 1 - (d.position.z - 0.7) * 1.1)
        d.scale.setScalar(max(1e-4, size))
        d.updateMatrix()
        mesh.setMatrixAt(mesh.count, d.matrix)
        mesh.setColorAt(mesh.count++, c.set(q.colors[i % q.colors.length]).multiplyScalar(1.35))
      }
    }
    for (const k of KINDS) { m.mesh[k].instanceMatrix.needsUpdate = true; m.mesh[k].instanceColor!.needsUpdate = true }
  })
  return <>{KINDS.map((k) => <primitive key={k} object={m.mesh[k]} />)}</>
}
export function Show({ game }: { game: Game }) {
  const root = useRef<THREE.Group>(null)
  const [pink, belt, light] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const [stars, hearts, petals, rays] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const [floorRing, flash, big, wheel, buckle, stick, compact, phone] = [useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const m = useMemo(() => ({ star: plate(star(1, 0.45), 0.25, 0.04), heart: plate(HEART, 0.4, 0.08), box: new THREE.BoxGeometry(1, 1, 1), dome: dome(), circle: circle(), d: new THREE.Object3D(), c: new THREE.Color(), v: new THREE.Vector3() }), [])
  useFrame(({ camera }) => {
    const g = root.current
    if (!g) return
    const now = game.morph
    const r = riteOf(now)
    g.visible = !!r
    if (!r || !now || !pink.current || !belt.current || !light.current || !flash.current || !stick.current || !compact.current || !phone.current) return
    const { d, c } = m
    const t = now.t
    const { scene } = r
    pink.current.visible = scene === 'stars' && game.away
    belt.current.visible = scene === 'belt'
    light.current.visible = scene === 'light' && game.away
    c.setRGB(...FORMS[now.form].color)
    if (now.to !== undefined && SHAPES[now.form][now.to]?.hex) c.set(SHAPES[now.form][now.to].hex!)
    g.rotation.y = game.yaw
    const f = r.frame(t)
    // one white moment for every part that changes
    const since = min(...r.parts.map((q) => (t >= q ? t - q : 9)))
    const wide = r.parts[3] - r.parts[0] < 1
    flash.current.visible = since < (wide ? 0.4 : 0.16)
    flash.current.position.set(0, (f.y ?? 0) + 0.7, 0)
    flash.current.scale.setScalar(wide ? 0.5 + since * 5 : 0.5 + since * 4)
    ;(flash.current.material as THREE.MeshBasicMaterial).opacity = max(0, wide ? 0.7 - since * 2 : 0.4 - since * 2.5)
    // what is in the hand
    const hand = handOf(f, true)
    compact.current.visible = now.form === 'fairy' && now.to === undefined
    compact.current.position.copy(hand)
    compact.current.rotation.set(0, f.turn ?? 0, 0)
    phone.current.visible = (r.prop === 'device' || (now.form === 'beetle' && now.to === undefined)) && t > 0.35 && t < r.parts[0] + 0.2
    phone.current.position.copy(hand)
    phone.current.rotation.set(t < 1.5 ? -0.5 : 0, 0, 0)
    stick.current.visible = scene === 'light' && now.form !== 'mask' && t > (now.form === 'horn' ? 0.9 : 0.5) && t < r.parts[0]
    stick.current.position.copy(hand)
    const glow = 0.045 + s(t, r.parts[0] - 0.9, r.parts[0]) * 0.24 + sin(t * 30) * 0.008
    stick.current.scale.setScalar(glow)

    if (scene === 'stars') {
      const beat = t / BEAT
      const kick = max(0, 1 - (beat % 1) * 2.2)
      if (floorRing.current) {
        floorRing.current.rotation.y = t * 0.5
        floorRing.current.scale.setScalar((1 + kick * 0.05) * s(t, 0.2, 1.2) + 0.001)
      }
      for (let i = 0; i < STARS; i++) {
        const a = i * 2.39996 + t * 0.06
        const far = 5 + (i % 9) * 0.95
        d.position.set(cos(a) * far, ((i * 1.73 + t * (0.25 + (i % 4) * 0.12)) % 11) - 4, sin(a) * far)
        d.rotation.set(0, -a - PI / 2, t * (i % 2 ? 0.8 : -0.8) + i)
        d.scale.setScalar((0.05 + (i % 5) * 0.03) * (1 + kick * (i % 3 ? 0.15 : 0.7)))
        d.updateMatrix()
        stars.current?.setMatrixAt(i, d.matrix)
      }
      // out they go when the pose is struck, and a few drift by all the while
      const burst = t - BEAT * 28
      for (let i = 0; i < HEARTS; i++) {
        const a = i * 2.39996
        if (burst > 0) {
          const k = 1 - Math.exp(-burst * 2.4)
          d.position.set(sin(a) * (0.4 + k * (1.7 + (i % 5) * 0.5)), 0.95 + cos(a) * (0.3 + k * (1.3 + (i % 4) * 0.45)) - burst * burst * 0.05, -0.7 - (i % 3) * 0.5)
          d.scale.setScalar((0.07 + (i % 4) * 0.035) * min(1, burst * 6) * max(0, 1 - s(burst, 2.6, 3.6)))
        } else {
          d.position.set(sin(a) * (2.6 + (i % 4)), ((i * 0.83 + t * 0.6) % 5) - 0.6, cos(a) * (2.6 + (i % 4)))
          // none between you and the dancer
          d.scale.setScalar(i % 2 || d.position.z > -0.4 ? 0 : 0.07 + kick * 0.02)
        }
        m.v.copy(camera.position)
        g.worldToLocal(m.v)
        d.rotation.set(0, Math.atan2(m.v.x - d.position.x, m.v.z - d.position.z), sin(t * 2 + i) * 0.25)
        d.updateMatrix()
        hearts.current?.setMatrixAt(i, d.matrix)
      }
      // two ribbons of petals wind up round whoever it is
      const up = s(t, BEAT * 3, BEAT * 6) * (1 - s(t, BEAT * 28, BEAT * 29.5))
      const tight = s(t, BEAT * 19, BEAT * 21)
      for (let i = 0; i < PETALS; i++) {
        const [k, side] = [floor(i / 2) / (PETALS / 2), i % 2 ? PI : 0]
        const a = k * PI * (3 + tight * 2) + side + t * (1.5 + tight * 2.2)
        const w = 1.05 - tight * 0.25 + sin(k * PI) * 0.15
        d.position.set(sin(a) * w, (f.y ?? 0) * 0.8 + 0.05 + k * 1.75, cos(a) * w)
        d.rotation.set(0.5, a + PI / 2, 0.3)
        d.scale.set(0.14 * up + 1e-4, 0.035 + tight * 0.02, 0.012)
        d.updateMatrix()
        petals.current?.setMatrixAt(i, d.matrix)
      }
      for (const q of [stars, hearts, petals]) if (q.current) q.current.instanceMatrix.needsUpdate = true
    } else if (scene === 'belt' && buckle.current && wheel.current) {
      const hit = now.form === 'sun' ? 3.2 : 2.7
      buckle.current.visible = t > 0.25 && t < r.long - 0.1
      buckle.current.position.set(0, 0.5 + (f.y ?? 0), 0).add(m.v.set(0, 0, 0.27).applyAxisAngle(THREE.Object3D.DEFAULT_UP, f.turn ?? 0))
      buckle.current.rotation.y = f.turn ?? 0
      buckle.current.scale.setScalar(s(t, 0.25, 0.6) * (1 + s(t, hit - 0.1, hit + 0.1) * (1 - s(t, hit + 0.2, hit + 1.2)) * 0.9))
      wheel.current.rotation.z = -(t < hit ? t * 1.5 : hit * 1.5 + (t - hit) * 22 - s(t, hit, r.long) * 12)
      if (big.current) {
        const k = s(t, hit, hit + 0.35)
        big.current.visible = k > 0
        big.current.position.set(0, 1, -2.8)
        big.current.rotation.z = t * 0.7
        big.current.scale.setScalar(k * 2.1 + 0.001)
      }
      rings.current.forEach((q, i) => {
        if (!q) return
        // out of the buckle, one after another
        const k = t - hit - i * 0.17
        q.visible = k > 0 && k < 1.1
        q.position.copy(buckle.current!.position)
        q.rotation.y = f.turn ?? 0
        q.position.z += k * 1.2
        q.scale.setScalar(0.1 + k * 2.8)
        ;(q.material as THREE.MeshBasicMaterial).opacity = max(0, 0.8 - k * 0.75)
        ;(q.material as THREE.MeshBasicMaterial).color.copy(c)
      })
    }
    if (rays.current) {
      rays.current.visible = scene !== 'stars' && scene !== 'own' && game.away
      const horn = now.form === 'horn'
      const dark = now.form === 'mask'
      const fast = scene === 'light' ? (t < r.parts[0] ? 0.5 : 2.4) : t < 2.6 ? 0.35 : 1.5
      for (let i = 0; i < RAYS; i++) {
        const a = i * 2.39996
        const far = 2.3 + (i % 8) * 0.8
        if (scene === 'light') {
          // up from below, wound a little: the way they always come
          const y = ((i * 0.97 + t * fast * (5 + (i % 4) * 2)) % 15) - 7
          d.position.set(cos(a + y * 0.12) * far, y, sin(a + y * 0.12) * far)
          const w = d.position.z > 0.2 ? 0 : 0.03 + (i % 3) * 0.02
          d.scale.set(w, w && 1.1 + fast * (0.6 + (i % 3) * 0.5), w)
        } else {
          // sideways, behind: speed lines
          const x = ((i * 1.31 + t * fast * (7 + (i % 5) * 2)) % 18) - 9
          d.position.set(x, ((i * 0.77) % 6.4) - 1.6, -3.4 - (i % 6) * 0.7)
          d.scale.set(0.5 + fast * (0.5 + (i % 4) * 0.4), 0.018 + (i % 3) * 0.012, 0.02)
        }
        d.rotation.set(0, 0, 0)
        d.updateMatrix()
        rays.current.setMatrixAt(i, d.matrix)
        if (scene === 'light') rays.current.setColorAt(i, dark ? (i % 4 ? RED : NIGHT) : i % 3 ? (horn ? RED : i % 2 ? RED : BLUE) : horn ? AMBER : PALE)
        else rays.current.setColorAt(i, c)
      }
      rays.current.instanceMatrix.needsUpdate = true
      if (rays.current.instanceColor) rays.current.instanceColor.needsUpdate = true
    }
  })
  return (
    <group ref={root} visible={false}>
      <Bits game={game} />
      <group ref={pink}>
        <mesh geometry={m.dome}><meshBasicMaterial vertexColors side={THREE.BackSide} toneMapped={false} /></mesh>
        <group ref={floorRing} position={[0, 0.02, 0]}><lineSegments geometry={m.circle}><lineBasicMaterial color={[2.6, 1.5, 2.4]} toneMapped={false} /></lineSegments></group>
        <instancedMesh ref={stars} args={[m.star, undefined, STARS]} frustumCulled={false}><meshBasicMaterial color={[2, 1.7, 0.9]} toneMapped={false} /></instancedMesh>
        <instancedMesh ref={hearts} args={[m.heart, undefined, HEARTS]} frustumCulled={false}><meshBasicMaterial color={[2, 0.55, 1.1]} toneMapped={false} /></instancedMesh>
        <instancedMesh ref={petals} args={[m.box, undefined, PETALS]} frustumCulled={false}><meshBasicMaterial color={[2, 1.1, 1.7]} toneMapped={false} /></instancedMesh>
      </group>
      <group ref={belt}>
        <mesh ref={big}><ringGeometry args={[0.94, 1, 6]} /><meshBasicMaterial color={[1.6, 1.3, 0.7]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
        <group ref={buckle}>
          <mesh rotation={[PI / 2, 0, 0]}><cylinderGeometry args={[0.105, 0.115, 0.05, 12]} /><meshStandardMaterial color="#c8ccd8" metalness={0.8} roughness={0.3} /></mesh>
          <group ref={wheel} position={[0, 0, 0.032]}>
            {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, (i * PI * 2) / 3]}><ringGeometry args={[0.02, 0.085, 6, 1, 0, 1.25]} /><meshBasicMaterial color={[3, 0.45, 0.3]} toneMapped={false} side={THREE.DoubleSide} /></mesh>)}
          </group>
        </group>
        {[0, 1, 2, 3].map((i) => <mesh key={i} ref={(q) => void (rings.current[i] = q)}><ringGeometry args={[0.9, 1, 32]} /><meshBasicMaterial transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>)}
        <mesh ref={phone}><boxGeometry args={[0.1, 0.19, 0.045]} /><meshBasicMaterial color={[1.6, 1.3, 0.5]} toneMapped={false} /></mesh>
      </group>
      <group ref={light} />
      <instancedMesh ref={rays} args={[m.box, undefined, RAYS]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <mesh ref={stick}><icosahedronGeometry args={[1, 1]} /><meshBasicMaterial color={[3, 3, 3.4]} toneMapped={false} /></mesh>
      <group ref={compact}><Thing id="compact" /></group>
      <mesh ref={flash}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
    </group>
  )
}
const NIGHT = new THREE.Color(0.02, 0.02, 0.04)
const [RED, BLUE, PALE, AMBER] = [new THREE.Color(1.5, 0.16, 0.1), new THREE.Color(0.15, 0.4, 1.7), new THREE.Color(1.5, 1.6, 1.8), new THREE.Color(1.9, 1.1, 0.25)]
