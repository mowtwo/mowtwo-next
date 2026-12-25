import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { createEraSample, sampleEra } from '../story/eras'
import { currentSkin } from '../robot/store'
import { newPaint, paintMarks, skins, SKIN_IDS, type SkinId } from '../robot/skins'
import type { Story } from '../story/useStory'

/**
 * ===================================================================
 *  M2 MASK — the hero model (original design, built in Blender).
 * ===================================================================
 *  Source: blender/m2-mask.blend → public/models/m2-mask.glb (Draco).
 *  The GLB keeps every part as its own node (Helmet, Visor, Skull,
 *  Cheek_L/R, Antenna_L/C/R, Eye_L/R) so each one can animate alone.
 *  Materials are assigned here, not in Blender, so the look stays in
 *  code next to the audio / scroll wiring.
 *
 *  Owned here:  era → materials (iron → brass → chrome → ceramic → light),
 *               act transitions → explode & reassemble, audio → eye glow,
 *               blinking, click glitch (pulseRef), hover brighten (hoverRef).
 *  Owned by World > Rig:  head pose (pointer, drag, scale, position).
 * ===================================================================
 */

const MODEL_URL = '/models/m2-mask.glb'
const DRACO_PATH = '/draco/'

type Props = {
  emissiveRef: React.MutableRefObject<number>
  storyRef: React.MutableRefObject<Story>
  /** performance.now() of the last click on the mask */
  pulseRef: React.MutableRefObject<number>
  /** 0..1, how close the pointer is to the mask on screen */
  hoverRef: React.MutableRefObject<number>
  /** 0..1 entrance progress — parts fly in from far apart */
  introRef: React.MutableRefObject<number>
  /** 1 = dormant (standby): parts hover apart, eyes breathe dimly */
  dormantRef: React.MutableRefObject<number>
}

/** where each part flies to in the exploded view (model space, ~units) */
const EXPLODE: Record<string, [number, number, number]> = {
  Helmet: [0, 0.05, 0.25],
  Visor: [0, -0.05, 0.7],
  Skull: [0, 0, -1.0],
  Cheek_L: [-1.0, -0.1, -0.1],
  Cheek_R: [1.0, -0.1, -0.1],
  Antenna_L: [-0.55, 0.75, 0],
  Antenna_C: [0, 1.0, 0],
  Antenna_R: [0.55, 0.75, 0],
  Eye_L: [-0.25, 0, 1.05],
  Eye_R: [0.25, 0, 1.05],
}

type Part = {
  obj: THREE.Object3D
  base: THREE.Vector3
  baseRot: THREE.Euler
  out: THREE.Vector3
  seed: number
  isEye: boolean
  /** which faces show this part */
  skins: readonly SkinId[]
}

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b)

export default function ModelSlot({ emissiveRef, storyRef, pulseRef, hoverRef, introRef, dormantRef }: Props) {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH)

  const mats = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({
        color: '#dcebf2',
        metalness: 0.35,
        roughness: 0.3,
        clearcoat: 0.7,
        clearcoatRoughness: 0.22,
      }),
      helmet: new THREE.MeshPhysicalMaterial({ metalness: 0.35, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.22 }),
      accent: new THREE.MeshPhysicalMaterial({ metalness: 0.2, roughness: 0.4, clearcoat: 0.4 }),
      trim: new THREE.MeshPhysicalMaterial({ color: '#8ea5b1', metalness: 0.75, roughness: 0.28 }),
      back: new THREE.MeshStandardMaterial({ color: '#0a0f17', metalness: 0.85, roughness: 0.34 }),
      visor: new THREE.MeshPhysicalMaterial({
        color: '#020409',
        metalness: 0.9,
        roughness: 0.07,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
      // toneMapped off so the cyan stays saturated instead of washing out to white
      eye: new THREE.MeshStandardMaterial({
        color: '#5fe6ff',
        emissive: '#5fe6ff',
        emissiveIntensity: 2,
        toneMapped: false,
      }),
    }),
    [],
  )

  const paint = useMemo(() => newPaint(), [])

  const parts = useMemo(() => {
    const list: Part[] = []
    paintMarks(mats.helmet, paint)
    const finish = { shell: mats.shell, trim: mats.trim, dark: mats.back, glow: mats.eye, accent: mats.accent }
    for (const id of SKIN_IDS)
      for (const e of skins()[id].extras) {
        const name = `${id}:${e.name}`
        if (scene.getObjectByName(name)) continue // kept from an earlier mount
        const m = new THREE.Mesh(e.geo, finish[e.finish])
        m.name = name
        m.userData = { skin: id, finish: e.finish, out: e.out }
        m.position.set(...e.at)
        if (e.rot) m.rotation.set(...e.rot)
        scene.add(m)
      }
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const name = o.name
      const extra = o.userData as { skin?: SkinId; finish?: keyof typeof finish; out?: [number, number, number] }
      const isEye = name.startsWith('Eye')
      mesh.material = extra.finish
        ? finish[extra.finish]
        : name === 'Helmet'
          ? mats.helmet
          : isEye
        ? mats.eye
        : name === 'Visor'
          ? mats.visor
          : name === 'Skull'
            ? mats.back
            : name.startsWith('Cheek')
              ? mats.trim
              : mats.shell
      const out = extra.out ?? EXPLODE[name] ?? [0, 0, 0]
      list.push({
        obj: o,
        base: o.position.clone(),
        baseRot: o.rotation.clone(),
        out: new THREE.Vector3(...out),
        seed: list.length * 1.7 + 0.3,
        isEye,
        skins: extra.skin ? [extra.skin] : SKIN_IDS.filter((id) => !skins()[id].hide.includes(name)),
      })
    })
    return list
  }, [scene, mats, paint])

  // changing faces: one full turn, and the new face is on by the time it comes round (a Gemini has two)
  const root = useRef<THREE.Group>(null)
  const shown = useRef<SkinId>(currentSkin())
  const turn = useRef(1)
  const target = useMemo(() => ({ shell: new THREE.Color(), trim: new THREE.Color(), eye: new THREE.Color(), accent: new THREE.Color() }), [])
  const tint = useRef(paint)
  const nextBlink = useRef(2.5)
  // mutated every frame, so held in refs rather than read off the memoised object
  const eyeMat = useRef(mats.eye)
  const shellMat = useRef(mats.shell)
  const trimMat = useRef(mats.trim)
  const helmetMat = useRef(mats.helmet)
  const accentMat = useRef(mats.accent)
  const sample = useMemo(() => createEraSample(), [])

  useFrame(({ clock, size: view }, dt) => {
    const t = clock.elapsedTime
    const era = storyRef.current.view
    const sinceClick = (performance.now() - pulseRef.current) / 1000
    const glitch = sinceClick < 0.6 ? 1 - sinceClick / 0.6 : 0

    // between two acts the mask comes apart, changes era, and snaps back together
    const frac = era - Math.floor(era)
    const intro = 1 - Math.pow(1 - introRef.current, 3)
    const dormant = dormantRef.current
    const breathe = 0.32 + Math.sin(t * 0.9) * 0.06
    if (turn.current >= 1 && currentSkin() !== shown.current) turn.current = 0
    if (turn.current < 1) {
      turn.current = Math.min(1, turn.current + dt / 1.1)
      if (turn.current >= 0.5) shown.current = currentSkin()
    }
    const flip = Math.sin(turn.current * Math.PI)
    if (root.current) {
      root.current.rotation.y = smooth(0, 1, turn.current) * Math.PI * 2
      // long ears: sit lower and smaller so they stay clear of the headings
      const tall = shown.current === 'rabbit' ? 1 : 0
      const size = THREE.MathUtils.damp(root.current.scale.x, 1 - tall * 0.24, 9, dt)
      root.current.scale.setScalar(size)
      root.current.position.y = (size - 1) * (view.width < view.height * 0.8 ? 0.2 : 1.35) // phones have the text below
    }
    const ex = Math.max(flip * 0.3, Math.sin(Math.PI * smooth(0.05, 0.95, frac)) * 0.85, (1 - intro) * 2.4, dormant * breathe)

    // era look: shell / trim / eyes
    const s = sampleEra(era, sample)
    // the face's own colours come through more as the material gets cleaner: faint in raw iron, full by the end
    const skin = skins()[shown.current]
    const k = shown.current === 'm2' ? 0 : THREE.MathUtils.clamp(0.42 + era * 0.13, 0.42, 0.9)
    shellMat.current.color.copy(s.shell).lerp(target.shell.set(skin.shell), k)
    helmetMat.current.color.copy(shellMat.current.color)
    accentMat.current.color.copy(s.trim).lerp(target.accent.set(skin.accent), k)
    tint.current.accent.value.copy(accentMat.current.color)
    tint.current.kind.value = skin.marks
    shellMat.current.metalness = s.shellMetal
    shellMat.current.roughness = s.shellRough
    shellMat.current.clearcoat = THREE.MathUtils.clamp(era - 1.5, 0, 1) * 0.7 // iron and brass stay raw
    helmetMat.current.metalness = shellMat.current.metalness
    helmetMat.current.roughness = shellMat.current.roughness
    helmetMat.current.clearcoat = shellMat.current.clearcoat
    trimMat.current.color.copy(s.trim).lerp(target.trim.set(skin.trim), k)
    eyeMat.current.color.copy(s.eye).lerp(target.eye.set(skin.eye), k)
    eyeMat.current.emissive.copy(eyeMat.current.color)

    // blink: a quick squash of both eyes every few seconds
    if (t > nextBlink.current + 0.16) nextBlink.current = t + 2.8 + Math.random() * 3.5
    const blinkT = (t - nextBlink.current) / 0.16
    const blink = blinkT > 0 && blinkT < 1 ? 1 - Math.sin(blinkT * Math.PI) * 0.92 : 1

    for (const p of parts) {
      p.obj.visible = p.skins.includes(shown.current)
      if (!p.obj.visible) continue
      const drift = ex * 0.06
      p.obj.position.set(
        p.base.x + p.out.x * ex + Math.sin(t * 0.7 + p.seed) * drift + (glitch ? (Math.random() - 0.5) * 0.08 * glitch : 0),
        p.base.y + p.out.y * ex + Math.cos(t * 0.6 + p.seed) * drift + (glitch ? (Math.random() - 0.5) * 0.08 * glitch : 0),
        p.base.z + p.out.z * ex,
      )
      p.obj.rotation.set(
        p.baseRot.x + Math.sin(t * 0.4 + p.seed) * 0.35 * ex,
        p.baseRot.y + Math.cos(t * 0.3 + p.seed) * 0.45 * ex,
        p.baseRot.z,
      )
      if (p.isEye) p.obj.scale.set(1, blink, 1)
    }

    // eyes: audio + hover + click flash
    const awake = s.eyeGlow * 0.5 + emissiveRef.current * 2.2 + hoverRef.current * 1.6 + glitch * 6
    const asleep = 0.35 + (Math.sin(t * 1.4) * 0.5 + 0.5) * 1.1 // slow breathing glow
    eyeMat.current.emissiveIntensity = THREE.MathUtils.lerp(awake, asleep, dormant)
  })

  return (
    <group ref={root}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload(MODEL_URL, DRACO_PATH)
