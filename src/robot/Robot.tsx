import { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { type Finish, newPaint, paintMarks, type Skin, type SkinId, skins } from './skins'

const MASK_URL = '/models/m2-mask.glb'
const DRACO_PATH = '/draco/'
useGLTF.preload(MASK_URL, DRACO_PATH)

/** rest pose of each mask part, as exported in m2-mask.glb */
const HOME: Record<string, [number, number, number]> = {
  Antenna_C: [0.0015, 0.7569, 0.008],
  Antenna_L: [-0.8963, 0.8937, -0.2984],
  Antenna_R: [0.8939, 0.892, -0.2969],
  Cheek_L: [-0.9523, -0.2275, -0.3333],
  Cheek_R: [0.9506, -0.2317, -0.3321],
  Eye_L: [-0.4286, -0.2863, -0.0336],
  Eye_R: [0.4242, -0.2309, -0.0302],
  Helmet: [0.0008, -0.1824, -0.1047],
  Skull: [-0.0089, -0.0616, -0.7258],
  Visor: [0.0576, -0.3541, -0.0898],
}

export type RobotModel = {
  model: THREE.Group
  eyes: THREE.Object3D[]
  eyeMat: THREE.MeshStandardMaterial
  /** ears and antennas: whatever a hat has to cover */
  top: THREE.Object3D[]
}

/** an assembled robot for the festival scenes, in its own materials; the main World keeps the original */
export function useRobot(id: SkinId | Skin, wear: SkinId | Skin = id): RobotModel {
  const { scene } = useGLTF(MASK_URL, DRACO_PATH)
  return useMemo(() => { source = scene; return assemble(scene, id, wear) }, [scene, id, wear])
}
let source: THREE.Group | null = null
/** one outside of any scene, for a picture; null until the first has been seen */
export const spareRobot = (id: SkinId | Skin) => (source ? assemble(source, id, id) : null)
/** the same face in other paint */
export const repainted = (id: SkinId, paint: Pick<Skin, 'shell' | 'trim' | 'accent' | 'eye'> | null): SkinId | Skin => (paint ? { ...skins()[id], ...paint, id: `${id}-${paint.shell}` } : id)
function assemble(scene: THREE.Group, id: SkinId | Skin, wear: SkinId | Skin): RobotModel {
    const skin = typeof id === 'string' ? skins()[id] : id
    const parts = typeof wear === 'string' ? skins()[wear] : wear
    const shell = new THREE.MeshPhysicalMaterial({ color: skin.shell, metalness: 0.35, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.22 })
    const helmet = shell.clone()
    paintMarks(helmet, newPaint(skin))
    const trim = new THREE.MeshPhysicalMaterial({ color: skin.trim, metalness: id === 'm2' ? 0.75 : 0.4, roughness: 0.28 })
    const dark = new THREE.MeshStandardMaterial({ color: skin.dark, metalness: 0.85, roughness: 0.34 })
    const visor = new THREE.MeshPhysicalMaterial({ color: '#020409', metalness: 0.9, roughness: 0.07, clearcoat: 1 })
    const accent = new THREE.MeshPhysicalMaterial({ color: skin.accent, metalness: 0.2, roughness: 0.4, clearcoat: 0.4 })
    const eyeMat = new THREE.MeshStandardMaterial({ color: skin.eye, emissive: skin.eye, emissiveIntensity: 1.6, toneMapped: false })
    const other = (color: string) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.35, roughness: 0.3, clearcoat: 0.6 })
    const finish: Record<Finish, THREE.Material> = wear === id ? { shell, trim, dark, accent, glow: eyeMat } : { shell: other(parts.shell), trim: other(parts.trim), dark, accent: other(parts.accent), glow: eyeMat }
    const model = scene.clone(true) as THREE.Group
    model.rotation.set(0, 0, 0)
    const eyes: THREE.Object3D[] = []
    const top: THREE.Object3D[] = []
    const gone: THREE.Object3D[] = []
    model.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      if (parts.hide.includes(o.name) || o.userData.skin) // userData.skin: parts the main World added to the shared original
        return void gone.push(o)
      m.material = o.name.startsWith('Eye') ? eyeMat : o.name === 'Visor' ? visor : o.name === 'Skull' ? dark : o.name === 'Helmet' ? helmet : o.name.startsWith('Cheek') ? trim : shell
      o.visible = true
      // the main World may be animating the shared original: start from the assembled pose
      const home = HOME[o.name]
      if (home) o.position.set(...home)
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(1)
      if (o.name.startsWith('Eye')) eyes.push(o)
      if (o.name.startsWith('Antenna')) top.push(o)
    })
    for (const o of gone) o.removeFromParent()
    for (const e of parts.extras) {
      const m = new THREE.Mesh(e.geo, finish[e.finish])
      m.name = e.name
      m.position.set(...e.at)
      if (e.rot) m.rotation.set(...e.rot)
      model.add(m)
      if (e.ear) top.push(m)
    }
    return { model, eyes, eyeMat, top }
}
