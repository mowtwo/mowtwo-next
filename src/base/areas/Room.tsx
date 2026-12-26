import { useMemo } from 'react'
import * as THREE from 'three'
import type { FormId, HeroId } from '../game'
import { FORMS } from '../forms'
import { skin, statue } from '../Hero'
import { PEOPLE } from '../people'
import { STANDS } from './rules'
import { ball, box, cyl, flat, Gate, type G, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'

/** The changing room: everybody you can be, on stands under their own light, and a table to plan on. */
const PI = Math.PI
const [HX, HZ, H] = [13, 7.1, 5.4]

function Standing({ id }: { id: HeroId | FormId }) {
  const s = statue(id)
  return (
    <>
      <mesh geometry={s.solid} material={skin} castShadow />
      <mesh geometry={s.glow}><meshBasicMaterial color={s.color} toneMapped={false} /></mesh>
    </>
  )
}
const planks = () =>
  painted(1024, 1024, (x) => {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 3; j++) {
        const y = j * 342 + (i % 2) * 170
        x.fillStyle = ['#6b4a3c', '#74513f', '#644436', '#7a5844'][(i * 5 + j * 3) % 4]
        for (const o of [0, -1024]) {
          x.fillRect(i * 128 + 2, y + 2 + o, 124, 338)
          x.fillStyle = 'rgba(30,14,14,0.10)'
          for (let k = 0; k < 4; k++) x.fillRect(i * 128 + 14 + ((k * 37 + i * 11) % 100), y + 10 + o, 2, 320)
          x.fillStyle = ['#6b4a3c', '#74513f', '#644436', '#7a5844'][(i * 5 + j * 3) % 4]
        }
      }
  })
/** quilted panels with a rail of hooks */
const padding = () =>
  painted(512, 512, (x) => {
    x.fillStyle = '#3c2c42'
    x.fillRect(0, 0, 512, 512)
    for (let i = -1; i < 9; i++)
      for (let j = -1; j < 9; j++) {
        const [a, b] = [i * 64 + (j % 2 ? 32 : 0), j * 64]
        const g = x.createLinearGradient(a, b - 32, a, b + 32)
        g.addColorStop(0, '#5a4460')
        g.addColorStop(1, '#46344e')
        x.fillStyle = g
        x.beginPath(); x.moveTo(a, b - 61); x.lineTo(a + 29, b); x.lineTo(a, b + 61); x.lineTo(a - 29, b); x.fill()
      }
  })

export default function Room({ hero, crew }: { hero: HeroId; crew: HeroId[] }) {
  const m = useMemo(() => {
    const f = planks()
    f.wrapS = f.wrapT = THREE.RepeatWrapping
    f.repeat.set(5, 2.8)
    const wall = (rx: number) => { const t = padding(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, 1.5); return t }
    return { f, back: wall(7), side: wall(3.8) }
  }, [])
  return (
    <>
      <color attach="background" args={['#0d0912']} />
      <mesh rotation={flat} receiveShadow><planeGeometry args={[HX * 2, HZ * 2]} /><meshStandardMaterial map={m.f} roughness={0.5} metalness={0.05} /></mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, H, 0]}><planeGeometry args={[HX * 2, HZ * 2]} /><meshStandardMaterial color="#3a2c40" /></mesh>
      <mesh position={[0, H / 2, -HZ]}><planeGeometry args={[HX * 2, H]} /><meshStandardMaterial map={m.back} roughness={0.8} /></mesh>
      <mesh position={[0, H / 2, HZ]} rotation={[0, PI, 0]}><planeGeometry args={[HX * 2, H]} /><meshStandardMaterial map={m.back} roughness={0.8} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * HX, H / 2, 0]} rotation={[0, -s * PI / 2, 0]}><planeGeometry args={[HZ * 2, H]} /><meshStandardMaterial map={m.side} roughness={0.8} /></mesh>
      ))}
      {/* stands, and a frame of bulbs behind each */}
      <Solid
        rough={0.35}
        metal={0.35}
        build={() => {
          const out: G[] = [put(cyl, '#5a2436', [0, 0.012, -0.4], [4.1, 0.02, 2.9]), put(cyl, '#7a3048', [0, 0.018, -0.4], [3.8, 0.02, 2.65])]
          for (const { hero: h, x, z, turn } of STANDS) {
            const [s, c] = [Math.sin(turn), Math.cos(turn)]
            const at = (a: number, y: number, b: number): V3 => [x + a * c + b * s, y, z - a * s + b * c]
            out.push(put(cyl, '#2b2436', [x, 0.1, z], [0.78, 0.2, 0.78]), put(cyl, (h in PEOPLE ? PEOPLE[h as HeroId].color : FORMS[h as FormId].hex), [x, 0.205, z], [0.7, 0.03, 0.7]), put(cyl, '#2b2436', [x, 0.215, z], [0.62, 0.03, 0.62]))
            for (const a of [-0.82, 0.82]) out.push(put(box, '#d8b078', at(a, 1.35, -0.92), [0.1, 2.7, 0.1]))
            out.push(put(box, '#d8b078', at(0, 2.7, -0.92), turn ? [0.1, 0.1, 1.74] : [1.74, 0.1, 0.1]))
          }
          // two rails of clothes in the front corners
          for (const s of [-1, 1]) {
            out.push(...[-0.9, 0.9].map((a) => put(cyl, '#c8a070', [s * 9.4 + a, 0.85, 5.9], [0.04, 1.7, 0.04])), put(box, '#c8a070', [s * 9.4, 1.7, 5.9], [2, 0.06, 0.06]))
            ;['#d8302a', '#2f62b8', '#ff8420', '#2f8a52', '#f4f0e4', '#6a45c0', '#ffcf3a'].forEach((c, i) => out.push(put(box, c, [s * 9.4 - 0.72 + i * 0.24, 1.18 + (i % 3) * 0.04, 5.9], [0.13, 0.86 - (i % 3) * 0.08, 0.5], [0, 0.1 * ((i % 3) - 1), 0])))
          }
          return out
        }}
      />
      <Lit
        color={[2.6, 1.9, 1.05]}
        build={() => STANDS.flatMap(({ x, z, turn }) => {
          const [s, c] = [Math.sin(turn), Math.cos(turn)]
          return [...[-0.82, 0.82].flatMap((a) => [0.6, 1.2, 1.8, 2.4].map((y) => [a, y])), [-0.5, 2.7], [0, 2.7], [0.5, 2.7]].map(([a, y]) => put(ball, '#fff', [x + a * c - 0.84 * s, y, z - a * s - 0.84 * c], 0.055))
        })}
      />
      {STANDS.map(({ hero: h, x, z, turn }) => h !== hero && <group key={h} position={[x, 0.23, z]} rotation={[0, turn, 0]}><Standing id={h} /></group>)}
      {/* the planning table: the ship's four pods, small */}
      <group position={[0, 0, -0.4]}>
        <Solid rough={0.35} metal={0.35} build={() => [put(cyl, '#d9d2bf', [0, 0.36, 0], [1.2, 0.72, 1.2]), put(cyl, '#2b2436', [0, 0.76, 0], [1.42, 0.1, 1.42]), put(torus(1.36, 0.03), '#d8b078', [0, 0.82, 0], 1, flat), ...[0, 1, 2, 3].map((i) => put(cyl, '#5f689a', [(i - 1.5) * 0.62, 0.84, 0.14 - Math.abs(i - 1.5) * 0.14], [0.25, 0.06, 0.25]))]} />
        <Lit color={[0.7, 1.9, 2.5]} build={() => [put(torus(1.12, 0.012), '#fff', [0, 0.82, 0], 1, flat)]} />
        {crew.map((h, i) => (
          <Spin key={h} f={(g, t) => { g.position.set((i - 1.5) * 0.62, 0.88, 0.14 - Math.abs(i - 1.5) * 0.14); g.rotation.y = Math.sin(t * 0.7 + i) * 0.5; g.scale.setScalar(0.5) }}><Standing id={h} /></Spin>
        ))}
      </group>
      <Gate at={[0, 0, 4.9]} color="#ffb870" size={0.9} />
    </>
  )
}
