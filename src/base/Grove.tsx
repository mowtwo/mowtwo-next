import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../i18n/context'
import type { Game } from './game'
import { useClock } from './SinWheel'
import { AIR, CLEAR, CRUMBLE, DOWN, type Grove, HITS, lean, LIFE, MOST, PRINT, type Tree, wither } from './trees'

/** Printed trees: you can count the layers. The printer stands over each one until it is done. */
const [TRUNK, CROWN] = [9, 19]
const ROWS = TRUNK + CROWN
const H = 0.082
const BITS = 26
const ALL = MOST * 2
const { abs, sin, cos, max, min, floor, PI } = Math
/** how wide each layer is: a trunk, then two tiers of leaves */
const wide = (i: number) => {
  if (i < TRUNK) return 0.135 - i * 0.006
  const u = (i - TRUNK) / (CROWN - 1)
  return u < 0.5 ? 0.66 - u * 0.72 : 0.56 - (u - 0.5) * 1.02
}
const LEAF = ['#5ad06a', '#a8cc3a', '#e0a83a', '#a8683a', '#6a5a50'].map((c) => new THREE.Color(c))
const BARK = ['#a8703c', '#8a6040', '#5e5048'].map((c) => new THREE.Color(c))
const along = (list: THREE.Color[], k: number, out: THREE.Color) => { const v = min(0.9999, k) * (list.length - 1); const i = floor(v); return out.copy(list[i]).lerp(list[i + 1], v - i) }
/** the numbers over them, while you choose: put where the trees are, once a picture */
const tags: (HTMLElement | null)[] = []
export function TreePick({ grove, area, touch, onPick, onClose }: { grove: Grove; area: string; touch: boolean; onPick: (t: Tree) => void; onClose: () => void }) {
  const { t: say } = useLocale()
  const now = useClock()
  const list = grove.here(area, now)
  const none = !list.length
  useEffect(() => { if (none) onClose() }, [none, onClose])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const n = /^(?:Digit|Numpad)([1-5])$/.exec(e.code)?.[1]; const t = n && !e.repeat && grove.here(area, performance.now() / 1000)[Number(n) - 1]; if (t) { e.preventDefault(); e.stopPropagation(); onPick(t) } }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [grove, area, onPick])
  return (
    <div className="tree-pick" role="dialog" aria-label={say({ en: 'Which tree', zh: '砍哪一棵' })} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <p>{say({ en: 'Which one?', zh: '砍哪一棵？' })}</p>
      {list.map((t, i) => <button key={t.born} ref={(e) => { tags[i] = e }} aria-label={say({ en: `Tree ${i + 1}`, zh: `第 ${i + 1} 棵` })} onClick={() => onPick(t)}><b>{i + 1}</b><small>{Math.max(0, Math.ceil(LIFE - (now - t.born)))}{say({ en: ' s', zh: ' 秒' })}</small></button>)}
      {!touch && <kbd onClick={onClose}>Esc</kbd>}
    </div>
  )
}
export function Trees({ game, grove, area, picking, onNews }: { game: Game; grove: Grove; area: string; picking: boolean; onNews: (n: 'chop' | 'fall' | 'land' | 'lost' | 'slam', t?: Tree) => void }) {
  const [rows, bits, rig, nozzle] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const last = useRef(0)
  const v = useMemo(() => ({ layer: new THREE.CylinderGeometry(0.97, 1, 1, 7), bit: new THREE.TetrahedronGeometry(1), base: new THREE.Matrix4(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), axis: new THREE.Vector3(), at: new THREE.Vector3(), o: new THREE.Object3D(), c: new THREE.Color(), one: new THREE.Vector3(1, 1, 1) }), [])
  useFrame(({ camera, size }) => {
    if (picking) grove.here(area, performance.now() / 1000).forEach((t, i) => {
      const e = tags[i]
      if (!e) return
      const [x, y, z] = game.area.origin ?? [0, 0, 0]
      v.at.set(x + t.x, y + 2.5, z + t.z).project(camera)
      e.style.transform = `translate(${((v.at.x + 1) / 2) * size.width}px, ${((1 - v.at.y) / 2) * size.height}px) translate(-50%, -50%)`
    })
    const [r, b, g, n] = [rows.current, bits.current, rig.current, nozzle.current]
    if (!r || !b || !g || !n) return
    const now = performance.now() / 1000
    const was = last.current || now
    last.current = now
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    if (grove.step(now)) onNews('lost')
    let [i, j] = [0, 0]
    g.visible = false
    const layer = (t: Tree) => {
      const age = now - t.born
      const k = wither(t, now)
      const air = t.fling ? (now - t.fling.at) / AIR : -1
      const gone = t.fling ? max(0, min(1, (now - t.fling.at - AIR - 0.1) / 0.6)) : t.cut ? max(0, (now - t.cut.at - DOWN - 0.45) / (CLEAR - DOWN - 0.45)) : max(0, (age - LIFE) / CRUMBLE)
      const y0 = oy + (game.area.islet ? game.trek.dig.at(t.x, t.z) : 0)
      const a = lean(t, now) * (t.cut ? 1 : 0) + (t.cut ? 0 : sin(now * 1.3 + t.seed) * 0.012 + k * 0.05)
      const way = t.cut?.way ?? t.seed
      v.axis.set(cos(way), 0, -sin(way))
      v.base.compose(v.at.set(ox + t.x, y0, oz + t.z), v.q.setFromAxisAngle(v.axis, a), v.one)
      if (t.fling) {
        // it shakes, comes out, goes over twice on the way, and arrives head first
        const u = max(0, min(1, air))
        const go = Math.atan2(t.fling.x - t.x, t.fling.z - t.z)
        v.axis.set(cos(go), 0, -sin(go))
        v.base.compose(v.at.set(ox + t.x + (t.fling.x - t.x) * u, y0 + sin(u * PI) * 3.4 + (air < 0 ? abs(sin(now * 40)) * 0.05 : u * 0.15), oz + t.z + (t.fling.z - t.z) * u), v.q.setFromAxisAngle(v.axis, air < 0 ? sin(now * 46) * 0.07 : u * (PI * 2.5)), v.one)
        if (was < t.fling.at + AIR && now >= t.fling.at + AIR) onNews('slam', t)
      }
      const done = min(ROWS, (age / PRINT) * ROWS)
      for (let l = 0; l < ROWS && l < done; l++) {
        const leaf = l >= TRUNK
        const u = (l - TRUNK) / CROWN
        // it dries from the top; what is left hangs lower and lower
        const dry = min(1, k * (leaf ? 0.85 + u * 0.35 : 1))
        const w = wide(l) * (leaf ? 1 - dry * dry * 0.62 : 1) * (1 + sin(l * 2.7 + t.seed) * 0.05) * (1 - gone)
        // from the cut stump upwards it goes over, the stump stays
        const stump = !!t.cut && l < 3 && now - t.cut.at > HITS[3]
        v.o.position.set(0, (l + 0.5) * H - (leaf ? dry * dry * 0.24 * (1 - u * 0.5) : 0) - gone * l * H * 0.6, 0)
        v.o.rotation.set(0, t.seed + l * 0.11, 0)
        v.o.scale.set(max(0.001, w), H * 0.9, max(0.001, w))
        v.o.updateMatrix()
        if (stump) r.setMatrixAt(i, v.m.makeTranslation(ox + t.x, y0, oz + t.z).multiply(v.o.matrix))
        else r.setMatrixAt(i, v.m.multiplyMatrices(v.base, v.o.matrix))
        along(leaf ? LEAF : BARK, dry, v.c)
        if (l % 2) v.c.multiplyScalar(0.86)
        // the newest layer is still hot
        if (age < PRINT && done - l < 1.6) v.c.set('#fff2b0')
        r.setColorAt(i++, v.c)
      }
      if (age < PRINT && !t.cut) {
        g.visible = true
        g.position.set(ox + t.x, y0, oz + t.z)
        const u = min(ROWS - 1, done)
        n.position.set(sin(now * 21) * wide(floor(u)) * 0.8, u * H + 0.06, cos(now * 17) * wide(floor(u)) * 0.8)
      }
      // leaves that have come off, and chips when it is hit
      for (let q = 0; q < BITS && j < ALL * BITS; q++) {
        const [e, f] = [t.seed + q * 2.4, ((q * 7) % 10) / 10]
        let [x, y, z, s] = [0, 0, 0, 0]
        if (q < 14) {
          const off = (q + 1) / 16
          if (k <= off || gone >= 1) continue
          const d = min(1, (k - off) * LIFE * 0.5)
          const out = 0.3 + f * 0.6
          x = sin(e) * out + sin(now * 2 + q) * 0.1 * (1 - d); z = cos(e) * out; y = (1 - d) * (1.1 + f * 0.6) + 0.03; s = 0.055 * (1 - gone)
          along(LEAF, min(1, off + 0.25), v.c)
        } else {
          if (!t.cut) continue
          const h = HITS.findLast((p) => now - t.cut!.at >= p)
          const d = h === undefined ? 9 : now - t.cut.at - h
          if (d > 0.7) continue
          const back = way + PI + (f - 0.5) * 2.4
          x = sin(back) * d * (1 + f * 1.6); z = cos(back) * d * (1 + f * 1.6); y = max(0.03, 0.3 + d * (1.4 + f * 2) - d * d * 5.4); s = 0.045
          v.c.set(q % 2 ? '#f0c890' : '#c88a50')
        }
        v.o.position.set(ox + t.x + x, y0 + y, oz + t.z + z)
        v.o.rotation.set(e + y * 4, e, y * 3)
        v.o.scale.setScalar(max(0.001, s))
        v.o.updateMatrix()
        b.setMatrixAt(j, v.o.matrix)
        b.setColorAt(j++, v.c)
      }
      if (t.cut) {
        const [p, u] = [was - t.cut.at, now - t.cut.at]
        HITS.forEach((h, x) => { if (p < h && u >= h) onNews(x === 3 ? 'fall' : 'chop') })
        if (p < DOWN && u >= DOWN) onNews('land')
      }
    }
    for (const t of grove.all) if (t.area === area && i + ROWS <= ALL * ROWS) layer(t)
    r.count = i
    b.count = j
    for (const m of [r, b]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
  })
  return (
    <>
      <instancedMesh ref={rows} args={[v.layer, undefined, ALL * ROWS]} frustumCulled={false} castShadow receiveShadow><meshLambertMaterial /></instancedMesh>
      <instancedMesh ref={bits} args={[v.bit, undefined, ALL * BITS]} frustumCulled={false}><meshLambertMaterial /></instancedMesh>
      <group ref={rig} visible={false}>
        {[0, 1, 2].map((k) => { const a = (k / 3) * PI * 2 + 0.5; return <mesh key={k} position={[sin(a) * 0.95, 1.3, cos(a) * 0.95]}><boxGeometry args={[0.05, 2.6, 0.05]} /><meshLambertMaterial color="#e8ecf4" /></mesh> })}
        {[0.02, 2.6].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[PI / 2, 0, 0]}><torusGeometry args={[0.95, 0.035, 5, 18]} /><meshLambertMaterial color={y > 1 ? '#20242e' : '#ff8a3a'} /></mesh>)}
        <group ref={nozzle}>
          <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.09, 0.09, 0.14, 6]} /><meshLambertMaterial color="#20242e" /></mesh>
          <mesh position={[0, 0.02, 0]} rotation={[PI, 0, 0]}><coneGeometry args={[0.06, 0.08, 6]} /><meshBasicMaterial color={[3, 1.6, 0.5]} toneMapped={false} /></mesh>
        </group>
      </group>
    </>
  )
}
