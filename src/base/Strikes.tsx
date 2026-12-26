import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { FLIGHT } from './blades.ts'
import { Thing } from './Held'
import type { Game, Prop } from './game'
import type { ItemId } from './items'

/** What a blow leaves in the air, a thing thrown out and back, and a parcel from above. */
const TINT: Partial<Record<ItemId, [number, number, number]>> = { saber: [0.5, 1.8, 3.4], halberd: [3, 1, 0.5], crescent: [0.6, 3, 1.5], relic: [1.3, 2, 3.2], butcher: [3.4, 2, 0.3], pan: [2, 2, 2.2], staff: [3, 2, 0.5] }
const fall = (t: number) => Math.max(0, 1 - t / 0.42)
export const LANDED = 0.42
export const STUCK = 1.5
export function Strikes({ game }: { game: Game }) {
  const arc = useRef<THREE.Mesh>(null)
  const gust = useRef<THREE.Mesh>(null)
  const out = useRef<THREE.Group>(null)
  const slam = useRef<THREE.Group>(null)
  const parcel = useRef<THREE.Group>(null)
  const [who, setWho] = useState<{ thrown?: ItemId; drop?: ItemId }>({})
  useFrame(() => {
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    const find = (k: Prop['kind']) => game.props.find((p) => p.kind === k)
    const paint = (m: THREE.Mesh, id: ItemId | undefined, a: number) => {
      const mat = m.material as THREE.MeshBasicMaterial
      mat.color.setRGB(...(TINT[id!] ?? [2, 2, 2]))
      mat.opacity = Math.max(0, a)
    }
    // a cut in the air in front of you, or all the way round
    const cut = find('slash')
    if (arc.current) {
      const t = cut ? cut.t - 0.14 : -1
      arc.current.visible = t > 0 && t < 0.45
      if (cut && arc.current.visible) {
        const round = cut.id === 'halberd'
        arc.current.position.set(ox + cut.x, oy + (cut.y ?? 0) + 0.95, oz + cut.z)
        arc.current.rotation.set(-Math.PI / 2 + (round ? 0 : 0.5), 0, cut.yaw + (round ? -t * 26 : 1.2 - t * 9), 'YXZ')
        arc.current.rotation.y = round ? 0 : cut.yaw
        arc.current.rotation.z = round ? t * 26 : 0.6 + t * 6
        arc.current.scale.setScalar(round ? 1.3 + t * 1.6 : 1.05 + t * 0.9)
        paint(arc.current, cut.id, 0.95 * (1 - t / 0.45))
      }
    }
    // the kind that keeps going
    const wave = find('wave')
    if (gust.current) {
      const t = wave ? wave.t - 0.2 : -1
      gust.current.visible = t > 0 && t < 0.95
      if (wave && gust.current.visible) {
        gust.current.position.set(ox + wave.x + Math.sin(wave.yaw) * t * 8, oy + (wave.y ?? 0) + 0.95, oz + wave.z + Math.cos(wave.yaw) * t * 8)
        gust.current.rotation.set(-Math.PI / 2, 0, wave.yaw, 'YXZ')
        gust.current.rotation.set(0, wave.yaw, wave.id === 'crescent' ? 0.7 : 0, 'YXZ')
        gust.current.rotateX(-Math.PI / 2)
        gust.current.scale.setScalar(0.9 + t * 0.9)
        paint(gust.current, wave.id, 1 - t / 0.95)
      }
    }
    const thrown = find('throw')
    if (thrown?.id !== who.thrown || find('drop')?.id !== who.drop) setWho({ thrown: thrown?.id, drop: find('drop')?.id })
    if (out.current) {
      const t = thrown ? (thrown.t - 0.2) / FLIGHT : -1
      out.current.visible = t > 0 && t < 1
      if (thrown && out.current.visible) {
        // out along a curve, and back to wherever you are by then
        const k = Math.sin(t * Math.PI)
        const [dx, dz] = [Math.sin(thrown.yaw), Math.cos(thrown.yaw)]
        const home = t < 0.5 ? [thrown.x, thrown.z] : [game.x, game.z]
        const side = Math.sin(t * Math.PI * 2) * 0.9
        out.current.position.set(ox + home[0] + dx * k * 5 + dz * side, oy + game.alt + 1.05 + k * 0.35, oz + home[1] + dz * k * 5 - dx * side)
        out.current.rotation.set(thrown.id === 'shield' ? -Math.PI / 2 : thrown.t * 22, thrown.id === 'shield' ? thrown.t * 24 : thrown.yaw, 0, 'YXZ')
        if (thrown.id === 'shield') out.current.rotation.set(-Math.PI / 2, 0, thrown.t * 24)
      }
    }
    // grows, topples, and there is a dent in the ground
    const big = find('slam')
    if (slam.current) {
      slam.current.visible = !!big && big.t < 1.25
      if (big && slam.current.visible) {
        const grow = Math.min(1, big.t / 0.35)
        const over = Math.min(1, Math.max(0, (big.t - 0.38) / 0.24)) ** 2
        slam.current.position.set(ox + big.x, oy + (big.y ?? 0) + 0.25, oz + big.z)
        slam.current.rotation.set(-0.4 + over * 1.5, big.yaw, 0, 'YXZ')
        const s = big.t > 1 ? Math.max(0.001, 1 - (big.t - 1) * 4) : 1
        slam.current.scale.set((1 + grow * 2.6) * s, (1 + grow * 2.9) * s, (1 + grow * 2.6) * s)
      }
    }
    const box = find('drop')
    if (parcel.current) {
      parcel.current.visible = !!box && box.t < STUCK
      if (box) {
        const k = fall(box.t)
        const s = box.t > STUCK - 0.25 ? Math.max(0.001, (STUCK - box.t) * 4) : 1
        parcel.current.position.set(ox + box.x, oy + (box.y ?? 0) + 0.75 + k * k * 14, oz + box.z)
        parcel.current.rotation.set(0, box.yaw + k * 9, k === 0 ? Math.sin(box.t * 40) * 0.12 * Math.max(0, 0.8 - box.t) : 0)
        parcel.current.scale.setScalar(1.25 * s)
      }
    }
  })
  const flat = { transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false } as const
  return (
    <>
      <mesh ref={arc} visible={false}><ringGeometry args={[0.72, 1.05, 32, 1, 0, Math.PI * 1.15]} /><meshBasicMaterial {...flat} /></mesh>
      <mesh ref={gust} visible={false}><ringGeometry args={[0.78, 1, 24, 1, Math.PI * 1.12, Math.PI * 0.76]} /><meshBasicMaterial {...flat} /></mesh>
      <group ref={out} visible={false}>{who.thrown && <Thing id={who.thrown} />}</group>
      <group ref={slam} visible={false}><group position={[0, 0.66, 0.28]}><Thing id="staff" /></group></group>
      {/* blade up in the ground would be more dramatic, but then you could not see which one it is */}
      <group ref={parcel} visible={false}>{who.drop && <Thing id={who.drop} />}</group>
    </>
  )
}
