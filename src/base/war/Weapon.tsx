import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { put } from '../shape'
import type { ArmId } from './arms'
import { ARMOURY, GUNS } from './guns'
import type { KitId } from './kits'

export type Held = Exclude<KitId, 'trooper'> | ArmId
export const isArm = (id: Held): id is ArmId => id in ARMOURY
const guns = new Map<string, { body: THREE.BufferGeometry; lit: THREE.BufferGeometry | null; glow: THREE.Color }>()
function gun(id: Held, bare: boolean) {
  const key = id + (bare ? '-' : '')
  let g = guns.get(key)
  if (!g) { const m = isArm(id) ? ARMOURY[id] : GUNS[id]; g = { body: mergeGeometries([...m.body, ...(bare ? [] : m.hands ?? [])]), lit: m.lit ? mergeGeometries(m.lit.map((q) => put(q, '#fff'))) : null, glow: new THREE.Color(...(m.glow ?? [1, 1, 1])) }; guns.set(key, g) }
  return g
}
const whole = () => {}
export const Weapon = ({ kit, bare = false, near = false }: { /** right in front of your eyes: never thinned out */ near?: boolean; kit: Held; /** nobody is holding it */ bare?: boolean }) => { const g = gun(kit, bare); return <><mesh geometry={g.body} castShadow><meshStandardMaterial key={String(near)} vertexColors roughness={0.45} metalness={0.25} side={THREE.DoubleSide} {...(near ? { onBeforeCompile: whole } : {})} /></mesh>{g.lit && <mesh geometry={g.lit}><meshBasicMaterial color={g.glow} toneMapped={false} side={THREE.DoubleSide} /></mesh>}</> }
