import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { painted } from './areas/shared'
import { BILLS, type Cash, GONE, OVER, PICK } from './cash'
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
/** the money coming down, the wad in your hand, and the money going away again */
export function Money({ game, onNews }: { game: Game; onNews: (n: ReturnType<Cash['step']>, cash: Cash) => void }) {
  const [all, wad] = [useRef<THREE.InstancedMesh>(null), useRef<THREE.Group>(null)]
  const { o, face, edge, sheet, stack } = useMemo(() => ({
    o: new THREE.Object3D(), face: new THREE.MeshStandardMaterial({ map: note(), roughness: 0.8, side: THREE.DoubleSide, emissive: '#3a6a3a', emissiveIntensity: 0.25 }), edge: new THREE.MeshStandardMaterial({ color: '#d8ecc8', roughness: 0.9 }),
    // bent along its length, or it looks like a tile
    sheet: (() => { const g = new THREE.PlaneGeometry(W, D, 6, 1).rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin((p.getX(i) / W) * 5) * 0.022); g.computeVertexNormals(); return g })(), stack: new THREE.BoxGeometry(W * 0.8, 1, D * 0.9),
  }), [])
  useFrame(({ clock }, delta) => {
    const [m, w, cash] = [all.current, wad.current, game.cash]
    if (!m || !w) return
    m.visible = !!cash
    w.visible = false
    if (!cash) return
    const news = cash.step(Math.min(0.05, delta), game.x, game.z, !game.busy && !game.up && game.height < 1.8)
    const t = clock.elapsedTime
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const [sin, cos] = [Math.sin(game.yaw), Math.cos(game.yaw)]
    // held out in front, a little to the right
    const [hx, hy, hz] = [ox + game.x + sin * 0.42 - cos * 0.24, oy + game.height + 0.62, oz + game.z + cos * 0.42 + sin * 0.24]
    const off = cash.end === null ? 0 : Math.max(0, cash.end - GONE)
    cash.bills.forEach((b, i) => {
      o.rotation.set(0, b.seed, 0)
      o.scale.setScalar(1)
      if (off > 0) {
        // up and out of the hand, and thinner, and not there
        const u = off / (OVER - GONE)
        const a = b.seed + u * 5
        o.position.set(hx + Math.sin(a) * u * 1.9, hy + u * (1.6 + (i % 7) * 0.34), hz + Math.cos(a) * u * 1.9)
        o.rotation.set(t * 5 + i, a, i)
        o.scale.setScalar(Math.max(0.001, (1 - u) ** 0.7))
      } else if (b.got !== null) {
        const u = Math.min(1, b.got / PICK)
        o.position.set(ox + b.x + (hx - ox - b.x) * u, oy + 0.05 + (hy - oy - 0.05) * u + Math.sin(u * Math.PI) * 0.5, oz + b.z + (hz - oz - b.z) * u)
        o.rotation.set(u * 6, b.seed, 0)
        o.scale.setScalar(u < 1 ? 1 - u * 0.4 : 0.001)
      } else {
        const h = cash.high(b)
        if (cash.t < b.late) o.scale.setScalar(0.001)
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
      <group ref={wad} visible={false}><mesh geometry={stack} material={[edge, edge, face, face, edge, edge]} position={[0, 0.5, 0]} castShadow /></group>
    </>
  )
}
