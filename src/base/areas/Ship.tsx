import { second } from '../tale'
import { useFrame } from '@react-three/fiber'
import type { Machine } from '../arcade/machine'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Hero } from '../Hero'
import { CREW, type Game, type HeroId } from '../game'
import Gallery from './Gallery'
import Lookout from './Lookout'
import Drifters from './Drifters'
import Hangar from './Hangar'
import Mural from './Mural'
import { ball, box, cone, cyl, flat, type G, Gate, Lit, painted, put, Solid, Spin, torus, type V3 } from './shared'
import { DOOR } from '../hangar'
import { block, bone } from '../shape'
import { PODS, RINGSIDE } from './rules'

/** The teleport deck. Walls and ceiling only show their inside, so the classic view looks straight in. */
const [HX, HZ, H] = [9.8, 7, 5.4]
const PI = Math.PI

const floor = () =>
  painted(1024, 1024, (x) => {
    x.fillStyle = '#3f8d9c'
    x.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const [a, b] = [i * 256, j * 256]
        x.fillStyle = (i + j) % 2 ? '#52a5b2' : '#4a9aa8'
        x.fillRect(a + 4, b + 4, 248, 248)
        x.strokeStyle = 'rgba(255,255,255,0.10)'
        x.lineWidth = 3
        x.strokeRect(a + 12, b + 12, 232, 232)
        x.fillStyle = 'rgba(12,18,34,0.45)'
        for (const [p, q] of [[26, 26], [230, 26], [26, 230], [230, 230]]) x.fillRect(a + p - 4, b + q - 4, 8, 8)
        if ((i * 3 + j) % 5 === 0) for (let k = 0; k < 7; k++) x.fillRect(a + 70, b + 74 + k * 17, 116, 7)
      }
  })
const panels = () =>
  painted(1024, 512, (x) => {
    x.fillStyle = '#d9d2bf'
    x.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i % 2 ? '#efe9da' : '#e6dfcd'
      x.fillRect(i * 256 + 5, 6, 246, 330)
      x.fillStyle = '#7f9ba3'
      x.fillRect(i * 256 + 5, 346, 246, 160)
      x.strokeStyle = 'rgba(20,28,48,0.35)'
      x.lineWidth = 3
      x.strokeRect(i * 256 + 22, 24, 212, 292)
      x.fillStyle = '#20262e'
      x.fillRect(i * 256, 326, 256, 20)
      x.fillStyle = '#ffb52e'
      for (let k = 0; k < 8; k++) { x.beginPath(); x.moveTo(i * 256 + k * 32, 346); x.lineTo(i * 256 + k * 32 + 16, 346); x.lineTo(i * 256 + k * 32 + 28, 326); x.lineTo(i * 256 + k * 32 + 12, 326); x.fill() }
      x.fillStyle = 'rgba(20,28,48,0.5)'
      for (let k = 0; k < 5; k++) x.fillRect(i * 256 + 60, 384 + k * 20, 136, 8)
    }
  })
const planet = () =>
  painted(512, 256, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 256)
    for (const [k, c] of [[0, '#3b5bd0'], [0.3, '#57a6e8'], [0.45, '#f3d9a6'], [0.55, '#e88f6a'], [0.75, '#8a5fd0'], [1, '#33307a']] as [number, string][]) g.addColorStop(k, c)
    x.fillStyle = g
    x.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 70; i++) {
      x.fillStyle = `rgba(255,255,255,${0.03 + (i % 5) * 0.02})`
      x.beginPath()
      x.ellipse((i * 97) % 512, (i * 53) % 256, 40 + (i % 7) * 14, 3 + (i % 4) * 2, 0, 0, PI * 2)
      x.fill()
    }
  })

/** five posters: simple signs, nobody's logo */
const POSTERS: ((x: CanvasRenderingContext2D) => void)[] = [
  (x) => { bg(x, '#ff8a2a', '#7a2a0a'); x.strokeStyle = '#fff1d8'; x.lineWidth = 15; x.beginPath(); for (let a = 0; a < 15; a += 0.1) x.lineTo(128 + Math.cos(a) * a * 5.4, 150 + Math.sin(a) * a * 5.4); x.stroke(); leaf(x, 128, 292, 26, '#4fae4a') },
  (x) => { bg(x, '#1b1e35', '#05060f'); x.fillStyle = '#e8efff'; x.beginPath(); x.arc(128, 130, 66, 0, 7); x.fill(); x.save(); x.translate(128, 184); x.rotate(0.6); x.fillStyle = '#aab8d8'; x.fillRect(-6, -150, 12, 220); x.fillStyle = '#ffb82e'; x.fillRect(-26, 70, 52, 10); x.fillStyle = '#c8262c'; x.fillRect(-7, 80, 14, 56); x.restore() },
  (x) => { bg(x, '#3b4a34', '#10150e'); for (let i = 0; i < 5; i++) { x.save(); x.translate(128, 166); x.rotate((i * PI * 2) / 5); heart(x, 0, -52, 38, '#15180f'); x.restore() } x.strokeStyle = '#15180f'; x.lineWidth = 10; x.beginPath(); x.moveTo(128, 166); x.quadraticCurveTo(120, 250, 158, 296); x.stroke() },
  (x) => { bg(x, '#ffb347', '#a8320c'); x.fillStyle = '#fff4cf'; flame(x, 128, 226, 92); x.fillStyle = '#ff7a1a'; flame(x, 128, 226, 58); x.fillStyle = '#1d1a24'; x.fillRect(66, 238, 124, 58); for (let i = 0; i < 4; i++) x.fillRect(66 + i * 32, 214, 27, 40) },
  (x) => { bg(x, '#d63a4a', '#5a0f22'); x.fillStyle = '#fff1d8'; x.beginPath(); x.moveTo(60, 262); x.bezierCurveTo(70, 90, 190, 70, 204, 84); x.bezierCurveTo(150, 116, 176, 140, 214, 140); x.bezierCurveTo(160, 172, 158, 190, 190, 208); x.bezierCurveTo(130, 206, 116, 236, 60, 262); x.fill() },
]
function bg(x: CanvasRenderingContext2D, a: string, b: string) { const g = x.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 256, 340); x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 6; x.strokeRect(10, 10, 236, 320) }
function leaf(x: CanvasRenderingContext2D, a: number, b: number, r: number, c: string) { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r * 1.5, r * 0.6, -0.4, 0, 7); x.fill() }
function heart(x: CanvasRenderingContext2D, a: number, b: number, r: number, c: string) { x.fillStyle = c; x.beginPath(); x.moveTo(a, b + r); x.bezierCurveTo(a - r * 1.6, b, a - r * 0.7, b - r, a, b - r * 0.4); x.bezierCurveTo(a + r * 0.7, b - r, a + r * 1.6, b, a, b + r); x.fill() }
function flame(x: CanvasRenderingContext2D, a: number, b: number, r: number) { x.beginPath(); x.moveTo(a, b - r * 1.9); x.bezierCurveTo(a + r * 0.4, b - r, a + r, b - r * 0.7, a + r * 0.7, b); x.lineTo(a - r * 0.7, b); x.bezierCurveTo(a - r, b - r * 0.7, a - r * 0.5, b - r * 0.9, a, b - r * 1.9); x.fill() }

function Shell() {
  const m = useMemo(() => {
    const f = floor()
    f.wrapS = f.wrapT = THREE.RepeatWrapping
    f.repeat.set(2.8, 2)
    const wall = (rx: number, ry = 1) => { const t = panels(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t }
    return { f, side: wall(2), south: wall(1), end: wall(0.5), sky: planet(), posters: POSTERS.map((p) => painted(256, 340, p)) }
  }, [])
  const stars = useMemo(() => {
    const p = new Float32Array(900)
    for (let i = 0; i < 300; i++) p.set([Math.sin(i * 12.9) * 105, Math.sin(i * 7.7) * 60 + 8, -100 - (i % 9)], i * 3)
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3))
  }, [])
  // the north wall is cut round a wide window
  const [wx, y0, y1] = [6.2, 1.45, 4.55]
  return (
    <>
      <mesh rotation={flat} receiveShadow>
        <planeGeometry args={[HX * 2, HZ * 2]} />
        <meshStandardMaterial map={m.f} roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, H, 0]}>
        <planeGeometry args={[HX * 2, HZ * 2]} />
        <meshStandardMaterial color="#48556e" roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * HX, H / 2, 0]} rotation={[0, -s * PI / 2, 0]}>
          <planeGeometry args={[HZ * 2, H]} />
          <meshStandardMaterial map={m.side} roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
      {/* cut round the doors to the hangar */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (HX + DOOR.w) / 2, H / 2, HZ]} rotation={[0, PI, 0]}>
          <planeGeometry args={[HX - DOOR.w, H]} />
          <meshStandardMaterial map={m.south} roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, (H + DOOR.h) / 2, HZ]} rotation={[0, PI, 0]}>
        <planeGeometry args={[DOOR.w * 2, H - DOOR.h]} />
        <meshStandardMaterial color="#e6dfcd" roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (HX + wx) / 2, H / 2, -HZ]}>
          <planeGeometry args={[HX - wx, H]} />
          <meshStandardMaterial map={m.end} roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, y0 / 2, -HZ]}>
        <planeGeometry args={[wx * 2, y0]} />
        <meshStandardMaterial color="#7f9ba3" roughness={0.6} />
      </mesh>
      <mesh position={[0, (H + y1) / 2, -HZ]}>
        <planeGeometry args={[wx * 2, H - y1]} />
        <meshStandardMaterial color="#e6dfcd" roughness={0.6} />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial color="#dfe8ff" size={0.42} />
      </points>
      <Spin f={(g, t) => { g.position.set(15, -5, -88); g.rotation.set(0.25, t * 0.03, 0.3) }}>
        <mesh geometry={ball} scale={14}>
          <meshStandardMaterial map={m.sky} roughness={0.9} emissive="#ffffff" emissiveMap={m.sky} emissiveIntensity={0.35} />
        </mesh>
        <mesh rotation={[PI / 2, 0, 0]}>
          <ringGeometry args={[17.5, 24, 80]} />
          <meshBasicMaterial color="#e8c79a" transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      </Spin>
      {m.posters.map((t, i) => (
        <mesh key={i} position={[-9.2 + (i % 5) * 0.62 + 0.15, 3.85 - (i % 2) * 0.12, -HZ + 0.05]}>
          <planeGeometry args={[0.56, 0.74]} />
          <meshStandardMaterial map={t} roughness={0.7} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.25} />
        </mesh>
      ))}
      <Solid
        rough={0.4}
        metal={0.3}
        build={() => [
          // window frame and mullions
          put(box, '#cfc6af', [0, y0, -HZ + 0.12], [wx * 2 + 0.3, 0.2, 0.4]), put(box, '#cfc6af', [0, y1, -HZ + 0.12], [wx * 2 + 0.3, 0.2, 0.4]),
          ...[-1, -0.34, 0.34, 1].map((k) => put(box, '#cfc6af', [k * wx, (y0 + y1) / 2, -HZ + 0.12], [0.18, y1 - y0, 0.36])),
          // ribs along the sides
          ...[-1, 1].flatMap((s) => [-6.6, -3.25, -0.5, 2.15, 5].map((z) => put(box, '#cfc6af', [s * (HX - 0.08), H / 2, z], [0.22, H, 0.3]))),
          // console
          put(box, '#d9d2bf', [0, 0.4, -4.9], [3.1, 0.8, 0.8]), put(box, '#2b5f70', [0, 0.86, -4.8], [3.3, 0.12, 1], [0.3, 0, 0]),
          ...[-1.2, -0.75, 0.75, 1.2].flatMap((x, i) => [put(cyl, ['#ff5a6a', '#ffc93c', '#5fe6ff', '#8be08a'][i], [x, 0.96, -4.62], [0.07, 0.06, 0.07], [0.3, 0, 0])]),
          put(cyl, '#39465e', [0, 0.93, -4.9], [0.3, 0.1, 0.3]),
        ]}
      />
      <Lit
        color={[0.7, 1.9, 2.5]}
        build={() => [
          ...[-1, 1].map((s) => put(box, '#fff', [s * (HX - 0.12), 0.12, 0], [0.05, 0.06, HZ * 2])),
          put(box, '#fff', [0, 0.12, -HZ + 0.1], [HX * 2, 0.06, 0.05]), put(box, '#fff', [0, 1, -4.36], [2.9, 0.03, 0.03]),
        ]}
      />
      {/* ceiling lamps: one-sided like the ceiling, so the view from above looks past them */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 4.6, H - 0.03, 0]} rotation={[PI / 2, 0, 0]}>
          <planeGeometry args={[0.26, 11]} />
          <meshBasicMaterial color={[1.6, 2.1, 2.3]} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

function Pods({ wearing, crew }: { wearing: HeroId; crew: HeroId[] }) {
  return (
    <>
      <Solid rough={0.35} metal={0.35} build={() => PODS.flatMap((z) => [put(cyl, '#d9d2bf', [-8.4, 0.12, z], [0.85, 0.24, 0.85]), put(cyl, '#d9d2bf', [-8.4, 2.5, z], [0.85, 0.26, 0.85]), put(cyl, '#ffb040', [-8.4, 0.25, z], [0.75, 0.03, 0.75])])} />
      {PODS.map((z, i) => [z, crew[i] ?? CREW[i]] as const).map(([z, hero]) => (
        <group key={hero}>
          <mesh position={[-8.4, 1.32, z]}>
            <cylinderGeometry args={[0.74, 0.74, 2.12, 36, 1, true]} />
            <meshPhysicalMaterial color={hero === wearing ? '#5fe6ff' : '#bfe9ff'} transparent opacity={hero === wearing ? 0.3 : 0.13} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          {/* whoever you are now is out walking */}
          <Hero id={hero} pose={(g, t) => { g.position.set(-8.4, 0.28 + Math.sin(t * 1.1 + z) * 0.03, z); g.rotation.y = PI / 2 + Math.sin(t * 0.5 + z) * 0.25; g.scale.setScalar(0.86); return { pace: 0, show: hero !== wearing } }} />
        </group>
      ))}
    </>
  )
}

/** in the west wall, past the last pod: warm light from the room behind */
function Doorway() {
  return (
    <group position={[-HX, 0, 5.65]} rotation={[0, PI / 2, 0]}>
      <Solid rough={0.4} metal={0.3} build={() => [put(box, '#241a1e', [0, 1.2, 0.03], [1.5, 2.4, 0.04]), ...[-1, 1].map((s) => put(box, '#d9d2bf', [s * 0.86, 1.3, 0.12], [0.22, 2.6, 0.3])), put(box, '#d9d2bf', [0, 2.6, 0.12], [1.94, 0.24, 0.3]), put(box, '#39465e', [0, 0.04, 0.3], [1.5, 0.08, 0.6]), put(torus(0.12, 0.02, PI * 1.4), '#ffd9a0', [0, 2.68, 0.3], 1, [0, 0, -0.6]), put(box, '#ffd9a0', [0, 2.56, 0.3], [0.44, 0.03, 0.03])]} />
      <Lit color={[2.6, 1.7, 0.8]} build={() => [...[-1, 1].map((s) => put(box, '#fff', [s * 0.72, 1.24, 0.14], [0.03, 2.3, 0.03])), put(box, '#fff', [0, 2.4, 0.14], [1.4, 0.03, 0.03])]} />
      <mesh position={[0, 1.2, 0.06]}><planeGeometry args={[1.36, 2.3]} /><meshBasicMaterial color="#ffb060" transparent opacity={0.22} /></mesh>
    </group>
  )
}

function Table() {
  const deck = useMemo(() => {
    const back = (a: string, b: string, f: (x: CanvasRenderingContext2D) => void) => painted(128, 180, (x) => { x.fillStyle = a; x.fillRect(0, 0, 128, 180); x.strokeStyle = b; x.lineWidth = 8; x.strokeRect(8, 8, 112, 164); f(x) })
    return [
      back('#7a1f1c', '#e8b85a', (x) => { x.fillStyle = '#e8b85a'; x.font = '700 78px "Kaiti SC", STKaiti, KaiTi, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('蜀', 64, 92) }),
back('#1f3a6a', '#c8d8f0', (x) => { x.fillStyle = '#c8d8f0'; x.font = '700 78px "Kaiti SC", STKaiti, KaiTi, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('魏', 64, 92) }),
    ]
  }, [])
  const cards = useMemo(() => Array.from({ length: 14 }, (_, i) => { const side = i % 2; const k = Math.floor(i / 2); return { side, p: [6.1 + (k - 3) * 0.24, 0.905 + k * 0.001, 2.4 + (side ? -0.62 : 0.62) + Math.abs(k - 3) * (side ? 0.03 : -0.03)] as V3, r: (k - 3) * (side ? 0.09 : -0.09) } }), [])
  return (
    <>
      <Solid rough={0.55} build={() => [put(cyl, '#6b4327', [6.1, 0.84, 2.4], [1.25, 0.1, 1.25]), put(cyl, '#2f6b52', [6.1, 0.892, 2.4], [1.12, 0.015, 1.12]), put(cyl, '#4b5872', [6.1, 0.42, 2.4], [0.22, 0.8, 0.22]), put(cyl, '#39465e', [6.1, 0.05, 2.4], [0.7, 0.1, 0.7]), ...[0.4, 2, 3.6, 5.2].flatMap((a) => [put(ball, '#d63a4a', [6.1 + Math.cos(a) * 0.35, 0.93, 2.4 + Math.sin(a) * 0.16], [0.045, 0.045, 0.045])])]} />
      {cards.map((c, i) => (
        <mesh key={i} position={c.p} rotation={[-PI / 2, 0, c.r]}>
          <planeGeometry args={[0.24, 0.34]} />
          <meshStandardMaterial map={deck[c.side]} roughness={0.6} />
        </mesh>
      ))}
      {/* one from each deck is trying to stand up */}
      {[0, 1].map((s) => (
        <Spin key={s} f={(g, t) => { g.position.set(6.1 + (s ? 0.4 : -0.4), 1.42 + Math.sin(t * 1.4 + s * 2) * 0.06, 2.4); g.rotation.y = Math.sin(t * 0.8 + s) * 0.6 }}>
          <mesh>
            <planeGeometry args={[0.42, 0.6]} />
            <meshStandardMaterial map={deck[s]} emissive="#ffffff" emissiveMap={deck[s]} emissiveIntensity={0.5} side={THREE.DoubleSide} />
          </mesh>
        </Spin>
      ))}
    </>
  )
}

/** four posts, three ropes and two who cannot wait */
function Ringside() {
  const { x, z } = RINGSIDE
  const man = (s: 1 | -1, c: string, d: string) => [put(block(0.2, 0.26, 0.14, 0.04), c, [s * 0.27, 0.86, 0]), put(block(0.17, 0.16, 0.16, 0.05), '#e8b48a', [s * 0.27, 1.09, 0]), put(block(0.19, 0.05, 0.18, 0.02), d, [s * 0.27, 1.14, 0]), ...[-0.06, 0.06].map((q) => put(block(0.08, 0.2, 0.1, 0.02), d, [s * 0.27 + q, 0.66, 0])), put(block(0.1, 0.1, 0.1, 0.03), '#c8302c', [s * 0.1, 0.94, 0.05]), put(block(0.1, 0.1, 0.1, 0.03), '#c8302c', [s * 0.15, 0.86, -0.08])]
  return (
    <group position={[x, 0, z]} rotation={[0, 0.25, 0]}>
      <Solid rough={0.5} build={() => [put(block(1.5, 0.46, 1.5, 0.06), '#26304a', [0, 0.23, 0]), put(block(1.4, 0.06, 1.4, 0.02), '#e8e2d2', [0, 0.5, 0]), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => put(block(0.09, 0.62, 0.09, 0.02), a === b ? '#c8302c' : '#2f6ac8', [a * 0.65, 0.82, b * 0.65])))]} />
      <Lit color={[2.4, 0.9, 0.3]} build={() => [0.72, 0.88, 1.04].flatMap((y) => [-0.65, 0.65].flatMap((s) => [bone('#fff', [-0.65, y, s], [0.65, y, s], 0.011, 0.011), bone('#fff', [s, y, -0.65], [s, y, 0.65], 0.011, 0.011)]))} />
      <Spin f={(g, t) => { g.position.set(Math.sin(t * 5) * 0.03, Math.abs(Math.sin(t * 6)) * 0.03, 0) }}><Solid rough={0.6} build={() => man(1, '#f0c83a', '#2a2a34')} /></Spin>
      <Spin f={(g, t) => { g.position.set(Math.sin(t * 5 + 2) * 0.03, Math.abs(Math.sin(t * 6 + 1)) * 0.03, 0) }}><Solid rough={0.6} build={() => man(-1, '#f4f2ee', '#8a2a24')} /></Spin>
    </group>
  )
}
/** a folding handheld, one that comes apart, and a tall white one, by a big screen */
function GameCorner({ machine }: { machine: Machine }) {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(machine.canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.magFilter = THREE.NearestFilter
    t.minFilter = THREE.LinearFilter
    t.generateMipmaps = false
    return t
  }, [machine])
  useEffect(() => () => tex.dispose(), [tex])
  useFrame((_, dt) => {
    // oxlint-disable-next-line react/immutability
    if (machine.tick(Math.min(dt, 0.1))) tex.needsUpdate = true
  })
  return (
    <>
      <group position={[9.55, 2.55, -2.2]} rotation={[0, -PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[3, 1.69]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
      <Solid
        rough={0.4}
        build={() => {
          const x = 8.65
          const top = 0.85
          const out: G[] = [
            put(box, '#1b2130', [9.62, 2.55, -2.2], [0.1, 1.86, 3.18]), put(box, '#6b4327', [8.75, top - 0.05, -2.2], [1.3, 0.1, 4.5]), put(box, '#4e3120', [8.85, 0.38, -2.2], [1.1, 0.76, 4.3]),
            // folding, two screens
            put(box, '#2f7fd8', [x - 0.1, top + 0.03, -3.75], [0.36, 0.05, 0.56]), put(box, '#2f7fd8', [x + 0.13, top + 0.2, -3.75], [0.05, 0.36, 0.56], [0, 0, -0.3]), put(box, '#0d1420', [x - 0.1, top + 0.06, -3.75], [0.24, 0.01, 0.3]),
            // comes apart
            put(box, '#20242e', [x, top + 0.24, -2.4], [0.05, 0.36, 0.62], [0, 0, -0.25]), put(box, '#ff5a4a', [x, top + 0.24, -2.4 + 0.41], [0.07, 0.36, 0.14], [0, 0, -0.25]), put(box, '#2fc4e8', [x, top + 0.24, -2.4 - 0.41], [0.07, 0.36, 0.14], [0, 0, -0.25]),
            // tall and white
            put(box, '#14181f', [x + 0.1, top + 0.5, -0.7], [0.62, 0.92, 0.2]), ...[-1, 1].map((s) => put(new THREE.BoxGeometry(0.72, 1.06, 0.035, 6, 8, 1), '#f3f6fa', [x + 0.1, top + 0.54, -0.7 + s * 0.13], 1, [s * 0.05, 0, 0])), put(cyl, '#14181f', [x + 0.1, top + 0.02, -0.7], [0.3, 0.04, 0.3]),
            // its controller
            put(ball, '#f3f6fa', [x - 0.25, top + 0.07, -1.35], [0.13, 0.05, 0.17]), ...[-1, 1].map((s) => put(ball, '#f3f6fa', [x - 0.33, top + 0.05, -1.35 + s * 0.15], [0.13, 0.05, 0.06], [0, s * 0.3, 0])),
          ]
          return out
        }}
      />
      <Lit color={[0.6, 1.4, 2.4]} build={() => [put(box, '#fff', [8.44, 1.35, -0.61], [0.02, 0.9, 0.012]), put(box, '#fff', [8.44, 1.35, -0.79], [0.02, 0.9, 0.012]), put(box, '#fff', [8.75, 1.05, -3.75], [0.01, 0.2, 0.4], [0, 0, -0.3]), put(box, '#fff', [8.617, 1.09, -2.4], [0.012, 0.28, 0.5], [0, 0, -0.25])]} />
    </>
  )
}

function Cabinet() {
  const [cx, cz] = [5.2, -5.9]
  return (
    <>
      <Solid
        rough={0.35}
        metal={0.25}
        build={() => [
          put(box, '#d9d2bf', [cx, 0.35, cz], [2.6, 0.7, 1.1]), put(box, '#2a3348', [cx, 2.55, cz], [2.6, 0.1, 1.1]), ...[-1, 1].map((s) => put(box, '#2a3348', [cx + s * 1.26, 1.6, cz], [0.08, 1.9, 1.1])),
          // the belt
          put(torus(0.36, 0.055), '#14181f', [cx - 0.78, 1.0, cz], [1, 1, 1.4], [PI / 2 - 0.25, 0, 0]), put(cyl, '#d8dee8', [cx - 0.78, 1.1, cz + 0.36], [0.19, 0.09, 0.19], [PI / 2 - 0.2, 0, 0]), put(cyl, '#d63a4a', [cx - 0.78, 1.11, cz + 0.41], [0.13, 0.05, 0.13], [PI / 2 - 0.2, 0, 0]),
          // the light held up to the sky
          put(cyl, '#d8dee8', [cx, 0.98, cz + 0.05], [0.07, 0.56, 0.07]), put(cyl, '#d63a4a', [cx, 0.86, cz + 0.05], [0.085, 0.12, 0.085]), put(cone, '#ffb82e', [cx, 1.3, cz + 0.05], [0.13, 0.14, 0.13], [PI, 0, 0]),
          // five beetles under one crown
          ...['#d63a4a', '#ffc93c', '#2f7fd8', '#8a5fd0', '#1d2230'].flatMap((c, i) => { const a = (i - 2) * 0.42; const p: V3 = [cx + 0.82 + Math.sin(a) * 0.36, 0.78, cz + 0.5 - Math.cos(a) * 0.28]; return [put(ball, c, p, [0.075, 0.055, 0.1]), put(ball, '#14181f', [p[0], p[1], p[2] + 0.1], 0.04), put(cone, c, [p[0], p[1] + 0.06, p[2] + 0.16], [0.018, 0.13, 0.018], [0.8, 0, 0])] }),
          put(cyl, '#ffb82e', [cx + 0.82, 1.32, cz + 0.1], [0.2, 0.1, 0.2]), ...[0, 1, 2, 3, 4].map((i) => put(cone, '#ffb82e', [cx + 0.82 + Math.cos(i * 1.257) * 0.18, 1.44, cz + 0.1 + Math.sin(i * 1.257) * 0.18], [0.05, 0.17, 0.05])),
        ]}
      />
      <Lit color={[2.6, 2.2, 1.2]} build={() => [put(ball, '#fff', [cx, 1.42, cz + 0.05], 0.09), put(box, '#fff', [cx, 2.49, cz + 0.3], [2.3, 0.03, 0.08])]} />
      <pointLight position={[cx, 2.2, cz + 0.7]} color="#ffe2b0" intensity={5} distance={4} />
    </>
  )
}

/** the six sparks: they fly in one after another, and from then on they go round with it */
function Sparks({ game }: { game: Game }) {
  const all = useRef<(THREE.Mesh | null)[]>([])
  const at = useRef(second(game.life.wins) ? 99 : -1)
  useFrame(({ clock }, dt) => {
    if (at.current < 0 && second(game.life.wins)) at.current = 0
    if (at.current >= 0) at.current += Math.min(dt, 0.05)
    all.current.forEach((m, i) => {
      if (!m) return
      const u = Math.min(1, Math.max(0, (at.current - i * 0.35) / 0.9))
      m.visible = u > 0
      if (!m.visible) return
      const a = clock.elapsedTime * 1.6 + (i * PI) / 3
      const [x, y, z] = [Math.cos(a) * 0.72, 1.35 + Math.sin(a * 2) * 0.12, Math.sin(a) * 0.72]
      // from whoever brought them, up and over
      const [fx, fz] = [game.x + 5, game.z + 5.8]
      m.position.set(fx + (x - fx) * u, 1 + (y - 1) * u + Math.sin(u * PI) * 0.9, fz + (z - fz) * u)
      m.scale.setScalar(0.075 + Math.sin(u * PI) * 0.08)
    })
  })
  return <>{Array.from({ length: 6 }, (_, i) => <mesh key={i} ref={(o) => void (all.current[i] = o)} visible={false}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial color={[3.2, 1.7, 0.5]} toneMapped={false} /></mesh>)}</>
}

function Drill({ game }: { game: Game }) {
  const spin = useRef({ a: 0, v: 1.6, t: 0 })
  const glow = useRef<THREE.MeshBasicMaterial>(null)
  const core = useMemo(() => {
    const pts = Array.from({ length: 90 }, (_, i) => { const u = i / 89; const a = u * PI * 9; const r = 0.46 * (1 - u); return new THREE.Vector3(Math.cos(a) * r, u * 1.15, Math.sin(a) * r) })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.04, 8)
  }, [])
  return (
    <group position={[-5, 0, -5.8]}>
      <Solid rough={0.35} metal={0.4} build={() => [put(cyl, '#39465e', [0, 0.35, 0], [0.7, 0.7, 0.7]), put(cyl, '#ffb040', [0, 0.72, 0], [0.62, 0.05, 0.62])]} />
      <Spin f={(g, t) => { const [q, lit] = [spin.current, second(game.life.wins)]; const dt = Math.min(0.05, t - (q.t || t)); q.t = t; q.v += ((lit ? 5 : 1.6) - q.v) * dt * 0.7; q.a -= q.v * dt; g.position.y = 0.95 + Math.sin(t * 1.7) * 0.05; g.rotation.y = q.a; glow.current?.color.lerp(lit ? AWAKE : ASLEEP, dt * 1.2) }}>
        <mesh geometry={core}>
          <meshBasicMaterial ref={glow} color={[0.4, 2.6, 1]} toneMapped={false} />
        </mesh>
        <mesh geometry={cone} position={[0, 0.56, 0]} scale={[0.4, 1.12, 0.4]}>
          <meshPhysicalMaterial color="#cfe8dc" metalness={0.8} roughness={0.2} />
        </mesh>
      </Spin>
      <Sparks game={game} />
    </group>
  )
}

const [ASLEEP, AWAKE] = [new THREE.Color(0.4, 2.6, 1), new THREE.Color(2.8, 1.9, 0.5)]

export default function Ship({ game, hero, crew, machine }: { game: Game; hero: HeroId; crew: HeroId[]; machine: Machine }) {
  const lamp = useRef<THREE.PointLight>(null)
  useFrame(({ clock }) => void (lamp.current && (lamp.current.intensity = 16 + Math.sin(clock.elapsedTime * 2) * 3)))
  return (
    <>
      <color attach="background" args={['#070b1c']} />
      <pointLight ref={lamp} position={[0, 1.8, -0.6]} color="#5fe6ff" intensity={16} distance={8} />
      <Shell />
      <Hangar game={game} />
      <Lookout />
      <Mural hx={HX} hz={HZ} />
      <Drifters />
      <Gate at={[0, 0, -0.6]} color="#4ad2ff" size={1.5} />
      <Pods wearing={hero} crew={crew} />
      <Doorway />
      <Table />
      <Ringside />
      <GameCorner machine={machine} />
      <Cabinet />
      <Gallery game={game} />
      <Drill game={game} />
      <Solid rough={0.5} build={() => [put(torus(2.5, 0.05), '#ffb040', [0, 0.012, -0.6], [1, 1, 0.2], flat)]} />
    </>
  )
}
