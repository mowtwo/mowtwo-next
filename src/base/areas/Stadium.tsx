import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { PERSON } from '../person'
import type { Game } from '../game'
import { Hero } from '../Hero'
import { BadCourt, HoopCourt, Pitch, PongTable } from '../play/courts'
import { frameFor, RIVAL } from '../play/Field'
import type { Run } from '../play/run'
import { type Sport, SPORTS } from '../play/sports'
import { block, bone, hull, pair, prism, put, torus } from '../shape'
import { BOARDS, COURTS, FANS, GROUND } from '../stadium'
import { Chatter, hop, type Move, One, shake } from './cast'
import { box, flat, type G, Gate, Lit, painted, Solid, Spin } from './shared'

/** An evening match: white lights on four masts, a full stand, a dark blue sky. */
const PI = Math.PI
const rnd = (i: number) => { const v = Math.sin(i * 47.3 + 2.1) * 43758.5453; return v - Math.floor(v) }
const [HX, HZ] = GROUND
const ground = () => painted(1344, 768, (x) => {
  const k = 32
  const at = (a: number, b: number): [number, number] => [672 + a * k, 384 + b * k]
  x.fillStyle = '#5f8d86'; x.fillRect(0, 0, 1344, 768)
  for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,20,30,.06)'; x.fillRect(rnd(i) * 1344, rnd(i + 900) * 768, 9, 3) }
  // the running track goes round everything, and past the chess
  x.strokeStyle = '#c2553c'; x.lineWidth = 3.2 * k; x.beginPath(); x.roundRect(...at(-HX + 1, -HZ + 1), (HX * 2 - 2) * k, (HZ * 2 - 2) * k, 90); x.stroke()
  x.strokeStyle = 'rgba(255,248,240,.85)'; x.lineWidth = 2; for (const d of [0.2, 1, 1.8, 2.6]) { x.beginPath(); x.roundRect(...at(-HX + d, -HZ + d), (HX * 2 - d * 2) * k, (HZ * 2 - d * 2) * k, 90 - d * 14); x.stroke() }
  x.fillStyle = 'rgba(255,248,240,.9)'; x.font = '700 22px sans-serif'; x.textAlign = 'center'; ['1', '2', '3'].forEach((n, i) => x.fillText(n, ...at(-3.2, HZ - 0.5 - i * 0.8)))
})
const night = () => painted(64, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0a1440'); g.addColorStop(0.42, '#1c3a7c'); g.addColorStop(0.5, '#6a7ab8'); g.addColorStop(0.53, '#1a2440'); g.addColorStop(1, '#0a1020'); x.fillStyle = g; x.fillRect(0, 0, 64, 512); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + rnd(i) * 0.6})`; x.fillRect(rnd(i + 60) * 64, rnd(i + 90) * 190, 0.5, 1.4) } })
const ROWS = 5
const seat = (r: number): [number, number] => [0.55 + r * 0.55, -HZ - 0.5 - r * 0.85]
const stand = (): G[] => [
  ...Array.from({ length: ROWS }, (_, r) => { const [y, z] = seat(r); return put(block(33, y + 0.1, 0.9, 0.03), r % 2 ? '#40506c' : '#4a5c7c', [0, y / 2, z]) }),
  put(block(33.4, 5.6, 0.3, 0.05), '#2c3850', [0, 2.8, -HZ - 5]), ...[-14, -7, 0, 7, 14].map((x) => bone('#c8d0dc', [x, 0, -HZ - 5], [x, 7, -HZ - 4.6], 0.14, 0.1)),
  // a white roof held up by not very much
  ...Array.from({ length: 8 }, (_, i) => put(hull([[2.08, 0.1, 2.6], [2.08, 0.55, -2.6], [2.08, -0.02, 2.6], [2.08, 0.4, -2.6]]), i % 2 ? '#e8eef6' : '#d2dcea', [-14.6 + i * 4.17, 6.7, -HZ - 2.6])),
  put(block(33, 0.7, 0.1, 0.02), '#d8402e', [0, 0.42, -HZ - 0.02]),
  // four masts
  ...pair((s) => [-1, 1].flatMap((q) => { const [x, z] = [s * (HX + 0.9), q * (HZ + 0.4)]; return [bone('#8a98ac', [x, 0, z], [x, 9, z], 0.2, 0.12), put(prism(0.4, 0.5, 0.3, 8), '#3a4658', [x, 0.15, z]), put(block(2.6, 1.3, 0.24, 0.05), '#3a4658', [x - s * 0.3, 9.5, z - q * 0.2], 1, [q * 0.5, s * -0.5, 0])] })),
  // low wall, sides and front, open at the gate
  ...pair((s) => [put(block(0.3, 0.8, HZ * 2 + 1, 0.05), '#3a4a68', [s * (HX + 0.35), 0.4, 0]), put(block(HX - 1.6, 0.8, 0.3, 0.05), '#3a4a68', [s * (HX / 2 + 1.1), 0.4, HZ + 0.35]), put(block(0.6, 2.7, 0.6, 0.06), '#d8402e', [s * 2, 1.35, HZ + 0.35]), put(block(0.8, 0.2, 0.8, 0.04), '#f4f6f8', [s * 2, 2.8, HZ + 0.35])]),
]
const lamps = (): G[] => pair((s) => [-1, 1].flatMap((q) => [-0.8, 0, 0.8].flatMap((dx) => [-0.3, 0.3].map((dy) => put(new THREE.CircleGeometry(0.24, 10), '#fff', [s * (HX + 0.9) - s * 0.3 + dx * Math.cos(s * -0.5) + (q > 0 ? -0.02 : 0.02), 9.5 + dy, q * (HZ + 0.4) - q * 0.38 - dx * Math.sin(s * -0.5)], 1, [0, q > 0 ? PI : 0, 0])))))
/** three stone tables with a game on each, and stools nobody has ever managed to move */
const tables = (): G[] => BOARDS.flatMap(({ id, x, z }) => [
  put(prism(0.62, 0.58, 0.12, 12), '#b8b4aa', [x, 0.76, z]), put(prism(0.2, 0.3, 0.72, 8), '#8f8b82', [x, 0.36, z]), put(block(0.72, 0.03, 0.72, 0.008), id !== 'xiangqi' ? '#dcb066' : '#e6cf9c', [x, 0.835, z]),
  ...Array.from({ length: 9 }, (_, i) => -0.3 + i * 0.075).flatMap((d) => [put(box, '#4a3420', [x + d, 0.852, z], [0.005, 0.002, 0.6]), put(box, '#4a3420', [x, 0.852, z + d], [0.6, 0.002, 0.005])]),
  ...Array.from({ length: 15 }, (_, i) => { const [a, b] = [Math.floor(rnd(i + { go: 40, gomoku: 21, xiangqi: 3 }[id]) * 9) - 4, Math.floor(rnd(i + 77) * 9) - 4]; return put(prism(0.03, 0.034, id !== 'xiangqi' ? 0.018 : 0.03, 10), id !== 'xiangqi' ? (i % 2 ? '#1c1c22' : '#f8f8f4') : i % 2 ? '#c8402c' : '#2a5a3a', [x + a * 0.075, 0.866, z + b * 0.075]) }),
  ...[0, 1, 2, 3].map((i) => put(prism(0.21, 0.24, 0.42, 9), '#a29e94', [x + Math.sin((i * PI) / 2) * 1, 0.21, z + Math.cos((i * PI) / 2) * 1])),
])
const extras = (): G[] => [
  // cups for everybody
  put(block(1.7, 0.9, 0.8, 0.04), '#5a3a28', [12.3, 0.45, 7.4]), ...[-0.5, 0, 0.5].map((d) => put(block(0.4, 0.06, 0.5, 0.01), '#e8d8b8', [12.3 + d, 0.93, 7.4])),
  ...[-0.5, 0.5].flatMap((d, i) => [put(prism(0.16, 0.06, 0.26, 8), i ? '#dfe6ee' : '#ffc93a', [12.3 + d, 1.26, 7.4]), put(prism(0.03, 0.09, 0.16, 8), i ? '#dfe6ee' : '#ffc93a', [12.3 + d, 1.04, 7.4]), ...pair((s) => [put(torus(0.06, 0.014), i ? '#dfe6ee' : '#ffc93a', [12.3 + d + s * 0.17, 1.28, 7.4])])]),
  // balls left lying about, a rack of rackets, a bench with a towel on it
  ...[[-8.4, 3.2, '#e8742a'], [-9, 3.7, '#e8742a'], [8, 5.6, '#ffffff']].map(([x, z, c]) => put(new THREE.IcosahedronGeometry(0.17, 1), c as string, [x as number, 0.17, z as number])),
  put(block(2.2, 0.08, 0.5, 0.02), '#c8a070', [-12.6, 0.46, 5.6]), ...pair((s) => [put(block(0.1, 0.42, 0.46, 0.02), '#4a5a70', [-12.6 + s * 0.9, 0.21, 5.6])]), put(block(0.5, 0.03, 0.56, 0.01), '#7ad0e8', [-12.1, 0.52, 5.6]),
]
/* the four who hang about */
const body = (coat: string, legs: string, skin = '#f0c8a0'): G[] => [put(prism(0.26, 0.32, 0.62, 8), coat, [0, 0.86, 0], [1, 1, 0.78]), ...pair((s) => [bone(legs, [s * 0.13, 0.6, 0], [s * 0.15, 0.08, 0.02], 0.11, 0.09), put(block(0.18, 0.12, 0.3, 0.04), '#23262e', [s * 0.15, 0.06, 0.05])]), put(prism(0.23, 0.2, 0.42, 9), skin, [0, 1.42, 0]), ...pair((s) => [put(block(0.045, 0.07, 0.02, 0.006), '#1c1a20', [s * 0.09, 1.44, 0.21])])]
const FACES: Record<string, { build: () => G[]; move: Move }> = {
  whistle: { build: () => [...body('#ffd23a', '#22262e'), ...Array.from({ length: 5 }, (_, i) => put(block(0.03, 0.56, 0.02, 0.004), '#22262e', [-0.18 + i * 0.09, 0.86, 0.24])), put(prism(0.24, 0.25, 0.12, 9), '#22262e', [0, 1.64, 0]), put(block(0.3, 0.03, 0.16, 0.01), '#22262e', [0, 1.6, 0.24]), put(prism(0.05, 0.05, 0.08, 8), '#c8ccd4', [0.03, 1.3, 0.27], 1, [0, 0, PI / 2]), put(block(0.09, 0.03, 0.05, 0.008), '#c8ccd4', [-0.02, 1.32, 0.24]), bone('#ffd23a', [0.28, 1.08, 0], [0.62, 1.5, 0.1], 0.08, 0.06), put(block(0.13, 0.18, 0.012, 0.004), '#ff3a2a', [0.66, 1.66, 0.12]), bone('#ffd23a', [-0.28, 1.08, 0], [-0.4, 0.7, 0.16], 0.08, 0.06)], move: (g, t, p) => { g.rotation.y = Math.sin(t * 0.9) * 0.5; g.position.y = Math.abs(Math.sin(p * 9)) * 0.18 * shake(p) } },
  cheer: { build: () => [...body('#ff5a8a', '#f0c8a0'), put(prism(0.27, 0.44, 0.22, 10), '#ffffff', [0, 0.6, 0]), put(prism(0.25, 0.24, 0.22, 9), '#5a3020', [0, 1.58, -0.03]), ...pair((s) => [bone('#5a3020', [s * 0.24, 1.6, -0.05], [s * 0.42, 1.2, -0.1], 0.1, 0.04), bone('#f0c8a0', [s * 0.27, 1.08, 0], [s * 0.52, 1.55, 0.12], 0.07, 0.05), ...Array.from({ length: 9 }, (_, i) => bone(i % 2 ? '#ffe04a' : '#ff8ab0', [s * 0.55, 1.62, 0.14], [s * 0.55 + Math.sin(i * 0.7) * 0.2, 1.62 + Math.cos(i * 0.7) * 0.2, 0.14 + (i % 3) * 0.06], 0.03, 0.045))])], move: (g, t, p) => { g.position.y = Math.abs(Math.sin(t * 5)) * 0.16 + Math.abs(Math.sin(p * 9)) * 0.4 * shake(p); g.rotation.z = Math.sin(t * 5) * 0.1 } },
  elder: { build: () => [...body('#f2f0e8', '#6a7078'), put(prism(0.2, 0.235, 0.1, 9), '#e4e4e0', [0, 1.6, -0.06]), ...pair((s) => [put(block(0.12, 0.03, 0.02, 0.006), '#e4e4e0', [s * 0.1, 1.52, 0.21])]), put(hull([[0.09, 1.32, 0.2], [0.04, 1.16, 0.24], [0.08, 1.3, 0.14]]), '#e4e4e0'), bone('#f2f0e8', [-0.26, 1.08, 0], [-0.5, 1.02, 0.42], 0.08, 0.05), bone('#f0c8a0', [-0.5, 1.02, 0.42], [-0.56, 1.03, 0.66], 0.03, 0.02), bone('#f2f0e8', [0.26, 1.08, 0], [0.4, 0.86, 0.24], 0.08, 0.05), put(hull([[0.18, 0.2, 0], [0.12, 0.3, 0.02], [0.05, 0, 0]]), '#c8a468', [0.42, 0.9, 0.3])], move: (g, t, p) => { g.rotation.x = Math.max(0, Math.sin(t * 1.4)) * 0.12; g.position.y = Math.abs(Math.sin(p * 10)) * 0.2 * shake(p) } },
  water: { build: () => [...body('#3a9ad8', '#3a4a62').map((q) => q.translate(0, 0, -0.55)), put(prism(0.24, 0.27, 0.1, 9), '#ff7a3a', [0, 1.65, -0.55]), put(block(0.3, 0.03, 0.18, 0.01), '#ff7a3a', [0, 1.61, -0.3]), put(block(1.7, 0.8, 0.6, 0.05), '#e8eef4', [0, 0.42, 0.1]), put(block(1.8, 0.07, 0.7, 0.02), '#3a9ad8', [0, 0.85, 0.1]), ...[-0.6, -0.36, -0.12, 0.4, 0.64].flatMap((x) => [put(prism(0.075, 0.085, 0.26, 8), '#8fdcf4', [x, 1.02, 0.12]), put(prism(0.04, 0.045, 0.05, 8), '#ff7a3a', [x, 1.18, 0.12])])], move: hop },
}
/** a hundred and fifty of them, in one draw: they bob, and jump when something happens */
function Crowd({ run }: { run: Run | null }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const { geo, all, d } = useMemo(() => {
    const all = Array.from({ length: ROWS * 31 }, (_, i) => ({ r: Math.floor(i / 31), x: (i % 31) - 15 + (rnd(i) - 0.5) * 0.3, p: rnd(i + 5) * 7, k: rnd(i + 9) })).filter((q) => q.k > 0.12)
    const g = new THREE.CapsuleGeometry(0.24, 0.42, 3, 7)
    return { geo: g, all, d: new THREE.Object3D() }
  }, [])
  const joy = useRef({ until: 0, seen: 0 })
  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const t = clock.elapsedTime
    const sum = run ? run.match.score[0] + run.match.score[1] : 0
    if (sum !== joy.current.seen) { if (sum) joy.current.until = t + 1.8; joy.current.seen = sum }
    const up = joy.current.until > t ? 1 : 0
    all.forEach((q, i) => {
      const [y, z] = seat(q.r)
      // a wave goes along the stand now and then
      const w = Math.max(0, 1 - Math.abs(((t * 9 + q.p * 0.2) % 60) - 15 - q.x) / 1.6)
      d.position.set(q.x, y + 0.45 + Math.abs(Math.sin(t * (up ? 9 : 2) + q.p)) * (up ? 0.34 : 0.04) + w * 0.4, z)
      d.scale.set(1, 1 + w * 0.2, 1)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
      if (!m.userData.done) m.setColorAt(i, new THREE.Color(['#e8604a', '#f4c84a', '#5aa8e8', '#f0f2f6', '#7ac87a', '#c88ae0', '#3a5a9a'][Math.floor(q.k * 97) % 7]))
    })
    m.instanceMatrix.needsUpdate = true
    if (!m.userData.done && m.instanceColor) { m.instanceColor.needsUpdate = true; m.userData.done = true }
  })
  const heads = useRef<THREE.InstancedMesh>(null)
  useFrame(() => {
    const [a, b] = [mesh.current, heads.current]
    if (!a || !b) return
    for (let i = 0; i < all.length; i++) { a.getMatrixAt(i, d.matrix); d.matrix.elements[13] += 0.56; b.setMatrixAt(i, d.matrix) }
    b.instanceMatrix.needsUpdate = true
  })
  return <><instancedMesh ref={mesh} args={[geo, undefined, all.length]} frustumCulled={false}><meshLambertMaterial /></instancedMesh><instancedMesh ref={heads} args={[undefined, undefined, all.length]} frustumCulled={false}><icosahedronGeometry args={[0.2, 1]} /><meshLambertMaterial color="#f0c49a" flatShading /></instancedMesh></>
}
/** the big board over the stand: the score of whatever is on, otherwise a slogan */
function Big({ run }: { run: Run | null }) {
  const { locale } = useLocale()
  const s = useMemo(() => { const c = document.createElement('canvas'); c.width = 768; c.height = 192; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return { x: c.getContext('2d')!, map, key: '' } }, [])
  useFrame(() => {
    const key = locale + (run ? run.match.score.join(' : ') : '-')
    if (key === s.key) return
    s.key = key
    const { x } = s
    x.fillStyle = '#0a0f1c'; x.fillRect(0, 0, 768, 192); x.fillStyle = run ? '#ffd24a' : '#7ae0ff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = run ? '700 150px ui-monospace, monospace' : '600 74px "PingFang SC", system-ui, sans-serif'
    x.fillText(run ? run.match.score.join(' : ') : locale === 'zh' ? '重在参与 先赢再说' : 'TAKING PART. AND WINNING', 384, 102, 730)
    x.fillStyle = 'rgba(0,0,0,.32)'; for (let i = 0; i < 192; i += 6) x.fillRect(0, i, 768, 2)
    s.map.needsUpdate = true
  })
  return <mesh position={[0, 5.4, -HZ - 0.4]} rotation={[0.12, 0, 0]}><planeGeometry args={[7.4, 1.85]} /><meshBasicMaterial map={s.map} toneMapped={false} /></mesh>
}
/** who you play against, waiting on their side until you turn up */
const WAIT: Record<Sport, [number, number]> = { badminton: [0, -2.6], pong: [0, -2.05], hoops: [0, -1.4], kick: [0, -1.4] }
const STILL = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, swing: 9, load: 0, slide: 0, down: 0 }
export default function Stadium({ game, run }: { game: Game; run: Run | null }) {
  const m = useMemo(() => ({ floor: ground(), sky: night() }), [])
  return (
    <>
      <mesh><sphereGeometry args={[90, 24, 16]} /><meshBasicMaterial map={m.sky} side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
      <mesh rotation={flat} position={[0, 0, 0]} receiveShadow><planeGeometry args={[HX * 2 + 2, HZ * 2 + 2]} /><meshStandardMaterial map={m.floor} roughness={0.85} /></mesh>
      <mesh rotation={flat} position={[0, -0.06, 0]}><circleGeometry args={[80, 40]} /><meshStandardMaterial color="#1c3040" roughness={1} /></mesh>
      <Solid rough={0.7} build={stand} /><Solid rough={0.8} build={tables} /><Solid rough={0.5} build={extras} />
      <Lit color={[3, 3.1, 3.3]} build={lamps} />
      <Crowd run={run} /><Big run={run} />
      <group position={COURTS.badminton}><BadCourt /></group><group position={COURTS.pong}><PongTable /></group><group position={COURTS.hoops}><HoopCourt /></group><group position={COURTS.kick}><Pitch /></group>
      {SPORTS.filter((s) => s !== run?.sport).map((s) => { const [x, , z] = COURTS[s]; return <Hero key={s} id={RIVAL[s]} pose={(g, t) => { g.position.set(x + WAIT[s][0], 0, z + WAIT[s][1]); g.scale.setScalar(PERSON); return { pace: 0, frame: { ...frameFor(s === 'kick' ? 'hoops' : s, STILL, t + x, false)!, y: Math.abs(Math.sin(t * 2.4 + x)) * 0.05 } } }} /> })}
      {FANS.map((f) => <One key={f.id} who={f} game={game} move={FACES[f.id].move}><Solid rough={0.75} build={FACES[f.id].build} /></One>)}
      <Chatter game={game} cast={FANS} />
      <Spin f={(g, t) => { g.position.y = Math.sin(t * 1.5) * 0.06 }}><Solid rough={0.3} build={() => [put(prism(0.03, 0.1, 0.1, 8), '#ffe9a0', [12.3, 1.5, 7.4]), put(new THREE.OctahedronGeometry(0.12), '#ffe9a0', [12.3, 1.68, 7.4])]} /></Spin>
      <Gate at={[0, 0, 9.7]} color="#6ab8ff" size={0.8} />
    </>
  )
}
