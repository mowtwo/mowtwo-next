import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { rng, softDot, type Time } from '../eggs/parts'
import { clamp01, outBack, outBounce } from '../eggs/timing'
import { put } from '../zodiac/build'
import { GROUND } from './set'
import { at, BEAT, CUE } from './timeline'

/**
 * New Year's Eve dinner the way Pingtan sets it. Nine dishes: the count has to be odd, and ten
 * is what is laid out for ancestors, so nobody serves ten.
 */
const TAU = Math.PI * 2
const ball = new THREE.SphereGeometry(1, 18, 14)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 28)
const TOP = 0.62

const plate = (r = 0.24, color = '#f4f1ea') => [put(cyl, color, [0, 0.012, 0], [r * 0.7, 0.024, r * 0.7]), put(new THREE.CylinderGeometry(1, 0.72, 1, 28), color, [0, 0.035, 0], [r, 0.03, r]), put(new THREE.TorusGeometry(1, 0.045, 8, 36), '#3b78b8', [0, 0.05, 0], r * 0.97, [Math.PI / 2, 0, 0])]
const bowl = (fill: string, r = 0.2) => [put(new THREE.CylinderGeometry(1, 0.55, 1, 28), '#f4f1ea', [0, 0.075, 0], [r, 0.15, r]), put(new THREE.TorusGeometry(1, 0.05, 8, 36), '#c8262c', [0, 0.15, 0], r * 0.98, [Math.PI / 2, 0, 0]), put(cyl, fill, [0, 0.142, 0], [r * 0.93, 0.02, r * 0.93])]
const around = <T,>(n: number, f: (a: number, i: number) => T) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i))

const DISHES: (() => THREE.BufferGeometry[])[] = [
  // 岁饭: rice steamed on the last night and eaten on the first morning; red bucket, ten pairs of chopsticks
  () => [
    put(new THREE.CylinderGeometry(1, 0.86, 1, 32), '#c01f26', [0, 0.17, 0], [0.24, 0.34, 0.24]),
    ...[0.08, 0.27].map((y) => put(new THREE.TorusGeometry(1, 0.05, 8, 40), '#f0b44c', [0, y, 0], y > 0.2 ? 0.24 : 0.222, [Math.PI / 2, 0, 0])),
    put(ball, '#fffdf6', [0, 0.33, 0], [0.215, 0.12, 0.215]),
    ...around(20, (_, i) => { const a = (Math.floor(i / 2) / 10) * TAU + (i % 2 ? 0.05 : -0.05); return put(cyl, '#e0262e', [Math.cos(a) * 0.215, 0.44, Math.sin(a) * 0.215], [0.008, 0.26, 0.008]) }),
  ],
  // 线面 + 一双太平蛋: long noodles and a pair of eggs, for peace
  () => [
    ...bowl('#f0dca8', 0.23),
    ...around(9, (a, i) => put(new THREE.TorusGeometry(0.07 + (i % 3) * 0.022, 0.0085, 6, 30), i % 2 ? '#fff3d0' : '#f7e6b8', [Math.cos(a) * 0.055 - 0.03, 0.158 + (i % 3) * 0.008, Math.sin(a) * 0.055 - 0.03], 1, [Math.PI / 2 + 0.12 * Math.cos(a), 0.12, 0])),
    put(ball, '#fff8ee', [0.09, 0.185, 0.075], [0.062, 0.05, 0.05], [0, 0.5, 0]), put(ball, '#fff8ee', [-0.03, 0.185, 0.125], [0.062, 0.05, 0.05], [0, -0.3, 0]),
  ],
  // 发糕: rises and splits open, brushed red on top
  () => [...plate(0.23, '#d9a441'), put(new THREE.CylinderGeometry(1, 0.85, 1, 28), '#e9b56c', [0, 0.12, 0], [0.165, 0.15, 0.165]), ...around(4, (a) => put(ball, '#f3c98a', [Math.cos(a + 0.4) * 0.08, 0.2, Math.sin(a + 0.4) * 0.08], [0.095, 0.085, 0.095])), ...around(4, (a) => put(ball, '#e2333a', [Math.cos(a + 0.4) * 0.082, 0.242, Math.sin(a + 0.4) * 0.082], [0.07, 0.05, 0.07]))],
  // 时来运转: round sweet-potato dumplings with seafood inside
  () => [...plate(0.25), ...around(6, (a) => put(ball, '#b9824e', [Math.cos(a) * 0.135, 0.1, Math.sin(a) * 0.135], [0.068, 0.062, 0.068])), put(ball, '#c48f5a', [0, 0.155, 0], [0.074, 0.068, 0.074]), ...around(7, (a) => put(ball, '#4f8a3a', [Math.cos(a) * 0.05, 0.215, Math.sin(a) * 0.05], [0.012, 0.007, 0.008], [0, a, 0]))],
  // 天长地久: crescent fritters filled with peanut and sugar
  () => [...plate(0.25), ...around(6, (a) => put(new THREE.TorusGeometry(0.062, 0.034, 10, 18, Math.PI), '#eba63a', [Math.cos(a) * 0.12, 0.075, Math.sin(a) * 0.12], [1, 1, 0.8], [0, -a + Math.PI / 2, 0])), put(new THREE.TorusGeometry(0.062, 0.034, 10, 18, Math.PI), '#f3b54c', [0, 0.11, 0], 1, [0, 0.6, 0])],
  // 一团和气 (八珍炒糕): sweet-potato starch stir-fried with eight treasures
  () => { const r = rng(4); return [...plate(0.25), put(ball, '#a8682c', [0, 0.075, 0], [0.18, 0.09, 0.17]), ...around(22, () => { const a = r() * TAU; const k = Math.sqrt(r()) * 0.82; return put(ball, ['#ff8a5c', '#5fa03e', '#ffe08a', '#f4e9da', '#7a3a1c'][Math.floor(r() * 5)], [Math.cos(a) * k * 0.18, 0.075 + 0.09 * Math.sqrt(1 - k * k), Math.sin(a) * k * 0.17], [0.024, 0.014, 0.017], [r(), r() * 3, r()]) })] },
  // 鱼丸
  () => [...bowl('#e8dfb8', 0.21), ...around(6, (a) => put(ball, '#ffffff', [Math.cos(a) * 0.1, 0.165, Math.sin(a) * 0.1], 0.05)), put(ball, '#ffffff', [0, 0.18, 0], 0.052), ...around(8, (a) => put(ball, '#5fa03e', [Math.cos(a * 2.3) * 0.15, 0.156, Math.sin(a * 2.3) * 0.15], [0.013, 0.005, 0.013]))],
  // red crab
  () => [
    ...plate(0.26), put(ball, '#e8452a', [0, 0.1, 0], [0.13, 0.06, 0.095]),
    ...[1, -1].flatMap((s) => [
      ...[0, 1, 2].map((i) => put(cyl, '#d63a22', [s * 0.15, 0.075, -0.04 + i * 0.045], [0.012, 0.13, 0.012], [0, s * (0.35 - i * 0.35), s * 1.25])),
      put(cyl, '#d63a22', [s * 0.12, 0.1, 0.1], [0.016, 0.1, 0.016], [0.8, 0, s * 0.8]), put(ball, '#f05a36', [s * 0.13, 0.125, 0.155], [0.036, 0.034, 0.056], [0, -s * 0.5, 0]),
      put(ball, '#1c1416', [s * 0.035, 0.145, 0.085], 0.011),
    ]),
  ],
  // steamed fish, for having some left over every year
  () => [
    ...plate(0.27), put(ball, '#d8747a', [0.01, 0.085, 0], [0.17, 0.05, 0.07]), put(new THREE.ConeGeometry(1, 1, 16), '#c75f68', [-0.19, 0.085, 0], [0.06, 0.1, 0.02], [0, 0, -Math.PI / 2]), put(ball, '#ffffff', [0.12, 0.12, 0.03], 0.014), put(ball, '#15131a', [0.124, 0.13, 0.034], 0.008),
    ...around(7, (a, i) => put(cyl, i % 2 ? '#5fa03e' : '#ffd36b', [-0.06 + i * 0.022, 0.136, Math.sin(a * 3) * 0.02], [0.005, 0.09, 0.005], [Math.PI / 2, 0, a])),
  ],
]

export function Feast({ time, narrow }: { time: Time; narrow: boolean }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const table = useRef<THREE.Group>(null)
  const flames = useRef<(THREE.Mesh | null)[]>([])
  const steam = useRef<(THREE.Sprite | null)[]>([])
  const dishes = useMemo(() => DISHES.map((d) => mergeGeometries(d())), [])
  const wood = useMemo(
    () =>
      mergeGeometries([
        put(cyl, '#a3262a', [0, TOP - 0.035, 0], [0.98, 0.07, 0.98]), put(new THREE.TorusGeometry(0.98, 0.028, 10, 64), '#f0b44c', [0, TOP - 0.03, 0], 1, [Math.PI / 2, 0, 0]),
        put(new THREE.CylinderGeometry(0.16, 0.34, TOP - 0.06, 24), '#7d1b1f', [0, (TOP - 0.06) / 2, 0]),
        // red candles and a pair of tangerines beside the rice, as at home
        ...[1, -1].flatMap((s) => [put(cyl, '#e0262e', [s * 0.36, TOP + 0.13, -0.12], [0.028, 0.26, 0.028]), put(cyl, '#f0b44c', [s * 0.36, TOP + 0.012, -0.12], [0.055, 0.024, 0.055]), put(ball, '#ff8a1f', [s * 0.33, TOP + 0.055, 0.13], [0.062, 0.054, 0.062]), put(ball, '#4f8a3a', [s * 0.33 + 0.015, TOP + 0.112, 0.13], [0.026, 0.006, 0.013])]),
      ]),
    [],
  )
  const puff = useMemo(() => softDot(), [])
  useFrame(() => {
    const t = time.current
    if (table.current) table.current.scale.setScalar(Math.max(1e-4, outBack(clamp01((t - at(CUE.feast) + 0.6) / 0.5))) * (narrow ? 0.88 : 1.12))
    refs.current.forEach((m, i) => {
      if (!m) return
      const k = clamp01((t - at(CUE.feast) - i * BEAT) / 0.55) // one dish per beat
      m.visible = k > 0
      m.position.y = TOP + (1 - outBounce(k)) * 1.6
      m.rotation.y = (1 - k) * 4 + i
    })
    flames.current.forEach((f, i) => f?.scale.set(1, 1 + Math.sin(t * 13 + i * 2) * 0.18, 1))
    steam.current.forEach((s, i) => {
      if (!s) return
      const u = (t * 0.32 + i * 0.37) % 1
      s.position.set(Math.sin(u * 5 + i) * 0.05 + (i - 1) * 0.3, TOP + 0.35 + u * 0.75, 0.1 + (i % 2) * 0.25)
      s.scale.setScalar(0.25 + u * 0.5)
      ;(s.material as THREE.SpriteMaterial).opacity = Math.sin(u * Math.PI) * 0.13 * clamp01(t - at(CUE.feast + 2))
    })
  })
  return (
    <group ref={table} position={[0, GROUND, narrow ? 0.35 : 0.45]}>
      <mesh geometry={wood}>
        <meshPhysicalMaterial vertexColors roughness={0.4} clearcoat={0.5} clearcoatRoughness={0.25} />
      </mesh>
      {dishes.map((g, i) => {
        const a = ((i - 0.5) / 8) * TAU
        return (
          <mesh key={i} ref={(m) => void (refs.current[i] = m)} geometry={g} position={i ? [Math.cos(a) * 0.67, TOP, Math.sin(a) * 0.67] : [0, TOP, 0]} visible={false}>
            <meshPhysicalMaterial vertexColors roughness={0.38} clearcoat={0.35} />
          </mesh>
        )
      })}
      {[1, -1].map((s, i) => (
        <mesh key={s} ref={(f) => void (flames.current[i] = f)} position={[s * 0.36, TOP + 0.3, -0.12]}>
          <sphereGeometry args={[0.024, 10, 8]} />
          <meshBasicMaterial color={[3, 1.5, 0.4]} toneMapped={false} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <sprite key={i} ref={(s) => void (steam.current[i] = s)}>
          <spriteMaterial map={puff} color="#ffe9d8" transparent opacity={0} depthWrite={false} />
        </sprite>
      ))}
    </group>
  )
}
