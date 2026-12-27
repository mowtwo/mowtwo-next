import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { painted } from './areas/shared'
import { BILLS, type Cash, GONE, KEEP, OVER, PICK } from './cash'
import type { Game } from './game'

/** a note, badly printed on purpose */
const note = () => painted(256, 112, (c) => {
  c.fillStyle = '#8fbf86'; c.fillRect(0, 0, 256, 112)
  c.fillStyle = '#c4dfb4'; c.fillRect(8, 8, 240, 96)
  c.strokeStyle = '#2c6a3a'; c.lineWidth = 4; c.strokeRect(14, 14, 228, 84)
  c.fillStyle = '#2c6a3a'; c.beginPath(); c.ellipse(128, 56, 38, 36, 0, 0, 7); c.fill()
  c.fillStyle = '#e8f6dc'; c.font = '700 58px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 128, 59)
  c.fillStyle = '#2c6a3a'; c.font = '700 26px Georgia, serif'
  for (const [x, y] of [[44, 32], [212, 32], [44, 82], [212, 82]]) c.fillText('100', x, y)
})
const [W, D] = [0.5, 0.22]
const POUR = 72
/** the money coming down, the wad in your hand, and the money going away again */
export function Money({ game, onNews }: { game: Game; onNews: (n: ReturnType<Cash['step']>, cash: Cash) => void }) {
  const [all, wad, pour] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null), useRef<THREE.InstancedMesh>(null)]
  const { o, face, edge, sheet, stack } = useMemo(() => ({
    o: new THREE.Object3D(), face: new THREE.MeshStandardMaterial({ map: note(), roughness: 0.8, side: THREE.DoubleSide, emissive: '#3a6a3a', emissiveIntensity: 0.25 }), edge: new THREE.MeshStandardMaterial({ color: '#d8ecc8', roughness: 0.9 }),
    // bent along its length, or it looks like a tile
    sheet: (() => { const g = new THREE.PlaneGeometry(W, D, 6, 1).rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin((p.getX(i) / W) * 5) * 0.022); g.computeVertexNormals(); return g })(), stack: new THREE.BoxGeometry(W * 0.8, 1, D * 0.9),
  }), [])
  useFrame(({ clock }, delta) => {
    const [m, w, cash] = [all.current, wad.current, game.cash]
    const [p, s] = [pour.current, game.storm]
    if (p) {
      p.visible = !!s
      if (s) {
        const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
        for (let i = 0; i < POUR; i++) {
          // each comes down, lies there a moment, and is the next one
          const u = s.t * 1.25 + i * 0.618; const n = Math.floor(u); const k = u - n
          const [a, r] = [(i * 2.4 + n * 1.7) % 6.283, Math.sqrt(((i * 0.377 + n * 0.231) % 1 + 1) % 1) * 2.3]
          const h = Math.max(0, 1 - k / 0.7)
          o.position.set(ox + s.x + Math.sin(a) * r + Math.sin(k * 14 + i) * 0.16 * h, oy + 0.06 + h * 7, oz + s.z + Math.cos(a) * r)
          o.rotation.set(Math.sin(k * 17 + i) * 1.2 * h, a + k * 9 * h, Math.cos(k * 13 + i) * 1.1 * h)
          o.scale.setScalar(n < 0 || s.t < 0.35 || (s.left < 0.5 && i / POUR > s.left * 2) ? 0.0001 : 1.25 * Math.min(1, (1 - k) * 7))
          o.updateMatrix(); p.setMatrixAt(i, o.matrix)
        }
        p.instanceMatrix.needsUpdate = true
        if (!s.step(Math.min(0.05, delta))) game.storm = null
      }
    }
    if (!m || !w) return
    m.visible = !!cash
    w.visible = false
    if (!cash) return
    const news = cash.step(Math.min(0.05, delta), game.x, game.z, !game.busy && !game.up && game.height < 1.8)
    const t = clock.elapsedTime
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const [sin, cos] = [Math.sin(game.yaw), Math.cos(game.yaw)]
    // held out in front, a little to the right
    const [hx, hy, hz] = [ox + game.x + (sin * 0.42 - cos * 0.24) * game.size, oy + game.height + 0.62 * game.size, oz + game.z + (cos * 0.42 + sin * 0.24) * game.size]
    const off = cash.end === null ? 0 : Math.max(0, cash.end - GONE)
    cash.bills.forEach((b, i) => {
      o.rotation.set(0, b.seed, 0)
      o.scale.setScalar(1)
      if (off > 0) {
        // into the pocket
        const u = off / (OVER - GONE)
        o.position.set(hx - sin * u * 0.35, hy - u * 0.3, hz - cos * u * 0.35)
        o.rotation.set(0, game.yaw, 0)
        o.scale.setScalar(Math.max(0.001, (1 - u) * 0.5))
      } else if (b.got !== null) {
        const u = Math.min(1, b.got / PICK)
        o.position.set(ox + b.x + (hx - ox - b.x) * u, oy + 0.05 + (hy - oy - 0.05) * u + Math.sin(u * Math.PI) * 0.5, oz + b.z + (hz - oz - b.z) * u)
        o.rotation.set(u * 6, b.seed, 0)
        o.scale.setScalar(u < 1 ? 1 - u * 0.4 : 0.001)
      } else {
        const h = cash.high(b)
        // the last second of it: smaller, and smaller
        const going = Math.max(0, Math.min(1, KEEP - cash.lies(b)))
        if (cash.t < b.late || !going) o.scale.setScalar(0.001)
        else if (going < 1) o.scale.setScalar(going)
        const sway = Math.min(1, h)
        o.position.set(ox + b.x + Math.sin(t * 2.6 + b.seed) * 0.42 * sway, oy + 0.045 + (i % 5) * 0.006 + h, oz + b.z + Math.cos(t * 2.1 + b.seed) * 0.3 * sway)
        o.rotation.set(Math.sin(t * 3.4 + b.seed) * 0.9 * sway, b.seed + t * 1.3 * sway, Math.cos(t * 2.9 + b.seed) * 0.7 * sway)
      }
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.count = cash.bills.length
    m.instanceMatrix.needsUpdate = true
    if (cash.got && !off) {
      w.visible = true
      w.position.set(hx, hy, hz)
      w.rotation.set(0, game.yaw + Math.PI / 2, 0)
      w.scale.set(1, 0.02 + (cash.got / BILLS) * 0.2, 1)
    }
    if (news.length) onNews(news, cash)
  })
  return (
    <>
      <instancedMesh ref={all} args={[sheet, face, BILLS]} frustumCulled={false} castShadow />
      <instancedMesh ref={pour} args={[sheet, face, POUR]} frustumCulled={false} visible={false} />
      <group ref={wad} visible={false}><mesh geometry={stack} material={[edge, edge, face, face, edge, edge]} position={[0, 0.5, 0]} castShadow /></group>
    </>
  )
}
