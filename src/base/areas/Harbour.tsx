import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { useLocale } from '../../i18n/context'
import { EGGS, nextOf } from '../../eggs'
import { air } from '../air'
import { block, bone, hull, pair, plate, prism } from '../shape'
import { ball, box, flat, type G, Lit, painted, put, Solid, Spin, torus } from './shared'

/** What stands on the quay: a stage with a screen for the festivals, a glass ferry terminal, and a store of props with a crane. */
const { PI, sin, cos } = Math
const rnd = (i: number) => { const v = sin(i * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v) }

/* ------------------------------------------------------------- the ground */
/** pale terrazzo, a compass where people meet, and the rails the camera runs on */
export function Floor() {
  const map = useMemo(() => painted(1520, 720, (x) => {
    x.fillStyle = '#d9d2c4'; x.fillRect(0, 0, 1520, 720)
    for (let i = 0; i < 2600; i++) { x.fillStyle = ['#b8a894', '#f2ece0', '#8fa6a8', '#c88a6a'][i % 4]; x.globalAlpha = 0.5; x.beginPath(); x.ellipse(rnd(i) * 1520, rnd(i + 3000) * 720, 1.5 + rnd(i + 7) * 3, 1 + rnd(i + 9) * 2, i, 0, 7); x.fill() }
    x.globalAlpha = 1; x.strokeStyle = 'rgba(120,108,92,.35)'; x.lineWidth = 2
    for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * 152, 0); x.lineTo(i * 152, 720); x.stroke() } for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 144); x.lineTo(1520, i * 144); x.stroke() }
    // the edge: do not step back for a better picture
    x.fillStyle = '#2b3a48'; x.fillRect(0, 684, 1520, 36); for (let i = 0; i < 40; i++) { x.fillStyle = '#ffc93c'; x.beginPath(); x.moveTo(i * 40, 720); x.lineTo(i * 40 + 18, 720); x.lineTo(i * 40 + 36, 684); x.lineTo(i * 40 + 18, 684); x.fill() }
    // red carpet from the pier to the desk
    x.fillStyle = '#b8302c'; x.fillRect(676, 356, 168, 328); x.strokeStyle = '#f0c060'; x.lineWidth = 5; x.strokeRect(686, 350, 148, 340)
    // the compass
    x.translate(400, 470); for (let i = 0; i < 8; i++) { x.rotate(PI / 4); x.fillStyle = i % 2 ? '#2f6a80' : '#b8302c'; x.beginPath(); x.moveTo(0, i % 2 ? -92 : -58); x.lineTo(13, -14); x.lineTo(-13, -14); x.fill() } x.strokeStyle = '#2f6a80'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 104, 0, 7); x.stroke()
    x.setTransform(1, 0, 0, 1, 0, 0)
  }), [])
  return (
    <>
      <mesh rotation={flat} position={[0, 0.012, 0]} receiveShadow><planeGeometry args={[18.9, 8.9]} /><meshStandardMaterial map={map} roughness={0.55} metalness={0.05} /></mesh>
      <Solid rough={0.5} build={() => [
        ...[-0.32, 0.32].map((z) => put(box, '#4a5260', [5, 0.05, 1.1 + z], [3.4, 0.05, 0.07])), ...[0, 1, 2, 3, 4, 5, 6].map((i) => put(box, '#6f5a44', [3.5 + i * 0.5, 0.035, 1.1], [0.12, 0.03, 0.85])),
        ...[-8.6, -2.6, 2.6, 8.6].flatMap((x) => [put(prism(0.17, 0.2, 0.34, 8), '#39424e', [x, 0.17, 3.9]), put(prism(0.24, 0.24, 0.09, 8), '#4c5866', [x, 0.38, 3.9])]),
        // the desk, its chair, and the board that goes clack
        put(hull([[0.92, 0.02, 0.32], [0.92, 0.02, -0.3], [0.98, 0.78, 0.36], [0.98, 0.98, -0.32], [0.98, 0.72, 0.36]]), '#26304a', [0, 0, -0.55]), put(block(1.98, 0.05, 0.1, 0.02), '#e8b04a', [0, 0.76, -0.2]), ...pair((s) => [put(block(0.72, 0.46, 0.05, 0.02), '#1a2030', [s * 0.44, 1.26, -0.8], 1, [-0.12, 0, 0])]),
        ...pair((s) => [bone('#c89a5a', [1.75 + s * 0.24, 0, 0.12], [1.75 + s * 0.24, 0.52, 0.55], 0.025, 0.025), bone('#c89a5a', [1.75 + s * 0.24, 0, 0.55], [1.75 + s * 0.24, 0.52, 0.12], 0.025, 0.025), bone('#c89a5a', [1.75 + s * 0.26, 0.5, 0.56], [1.75 + s * 0.26, 1.06, 0.62], 0.025, 0.025)]), put(block(0.52, 0.04, 0.46, 0.015), '#b8302c', [1.75, 0.52, 0.34]), put(block(0.56, 0.26, 0.04, 0.015), '#b8302c', [1.75, 0.95, 0.61]),
        put(block(0.4, 0.28, 0.03, 0.01), '#20242c', [-0.62, 0.98, -0.42], 1, [-0.5, 0.2, 0]), ...[0, 1, 2, 3].map((i) => put(box, i % 2 ? '#20242c' : '#f4f4f0', [-0.77 + i * 0.1, 1.15, -0.5 + i * -0.02], [0.1, 0.05, 0.03], [-0.5, 0.2, 0.18])),
      ]} />
      <Lit color={[0.5, 1.5, 2.6]} build={() => pair((s) => [0, 1, 2, 3, 4, 5].map((i) => put(box, '#fff', [s * 0.44 - 0.25 + i * 0.1, 1.15 + rnd(i + s) * 0.09, -0.77], [0.055, 0.1 + rnd(i + s) * 0.22, 0.01], [-0.12, 0, 0])))} />
      <Blinks />
      <Jib />
    </>
  )
}
const KEYS = ['#ff5a4a', '#ffb03a', '#ffe25a', '#6ae08a', '#5ac8ff', '#b08aff', '#ff8ac8', '#ffffff']
/** sixteen buttons, one for each festival, and somebody always playing with them */
function Blinks() {
  const m = useRef<THREE.InstancedMesh>(null)
  const [d, c] = useMemo(() => [new THREE.Object3D(), new THREE.Color()], [])
  useFrame(({ clock }) => {
    if (!m.current) return
    for (let i = 0; i < 16; i++) {
      const row = Math.floor(i / 8)
      d.position.set(-0.42 + (i % 8) * 0.17, 0.875 - row * 0.05, -0.62 + row * 0.18); d.rotation.x = 0.3; d.updateMatrix(); m.current.setMatrixAt(i, d.matrix)
      m.current.setColorAt(i, c.set(KEYS[i % 8]).multiplyScalar(Math.floor(clock.elapsedTime * 1.6) % 16 === i ? 2.6 : 0.65))
    }
    m.current.instanceMatrix.needsUpdate = true; if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true
  })
  return <instancedMesh ref={m} args={[undefined, undefined, 16]} frustumCulled={false}><boxGeometry args={[0.11, 0.05, 0.11]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
}
/** a camera on a trolley, going up and down its bit of track */
function Jib() {
  return (
    <Spin f={(g, t) => { g.position.set(5 + sin(t * 0.35) * 1.05, 0, 1.1) }}>
      <Solid rough={0.45} metal={0.2} build={() => [
        put(block(0.8, 0.12, 0.8, 0.03), '#39424e', [0, 0.2, 0]), ...pair((s) => pair((q) => [put(prism(0.1, 0.1, 0.07, 10), '#15181e', [s * 0.3, 0.11, q * 0.34], 1, [PI / 2, 0, 0])])), bone('#8a96a6', [0, 0.25, 0], [0, 1.05, 0], 0.08, 0.05),
        ...[0, 1, 2].map((i) => bone('#4c5866', [cos(i * 2.1) * 0.3, 0.26, sin(i * 2.1) * 0.3], [0, 0.8, 0], 0.03, 0.03)),
      ]} />
      <Spin f={(g, t) => { g.position.y = 1.2; g.rotation.set(-0.08, 0.72 + sin(t * 0.35) * 0.18, 0) }}>
        <Solid rough={0.4} metal={0.2} build={() => [put(block(0.34, 0.36, 0.62, 0.05), '#23282f', [0, 0, 0]), put(prism(0.13, 0.15, 0.24, 10), '#12151a', [0, 0.02, -0.42], 1, [PI / 2, 0, 0]), ...pair((s) => [put(prism(0.17, 0.17, 0.08, 12), '#39424e', [0, 0.32, s * 0.19], 1, [0, 0, PI / 2])]), put(block(0.05, 0.2, 0.24, 0.02), '#4c5866', [0.24, 0.05, 0.12])]} />
        <Lit color={[3, 0.3, 0.2]} build={() => [put(ball, '#fff', [0.1, 0.22, -0.3], 0.03)]} />
      </Spin>
    </Spin>
  )
}

/* ------------------------------------------------------------- the stage */
const [SW, SH] = [6.3, 3.15]
/** a poster for every festival, from its own icon: painted once, shown one after another */
function useBill() {
  const { locale, t } = useLocale()
  const bill = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4
    return { cv, map, pics: [] as HTMLImageElement[], at: -1 }
  }, [])
  useEffect(() => {
    // the icons are drawn by React: let it draw them somewhere nobody looks, and take a picture of each
    const div = document.createElement('div')
    const root = createRoot(div)
    root.render(<>{EGGS.map((e) => <i key={e.id}>{e.icon}</i>)}</>)
    const id = window.setTimeout(() => {
      bill.pics = [...div.querySelectorAll('i')].map((i) => { const svg = i.querySelector('svg')!; svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', '300'); svg.setAttribute('height', '300'); return Object.assign(new Image(), { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.outerHTML)}` }) })
      bill.at = -1; root.unmount()
    }, 300)
    return () => window.clearTimeout(id)
  }, [bill])
  const ref = useRef(bill)
  useFrame(({ clock }) => {
    const b = ref.current
    // whatever is next in the calendar goes first
    const order = EGGS.map((e, i) => ({ i, at: nextOf(e).at ?? Infinity })).sort((p, q) => p.at - q.at)
    const at = Math.floor(clock.elapsedTime / 4.5) % EGGS.length
    if (at === b.at || !b.pics.length || !b.pics[order[at].i].complete) return
    b.at = at
    const e = EGGS[order[at].i]
    const next = nextOf(e)
    const x = b.cv.getContext('2d')!
    const hue = (order[at].i * 47 + 220) % 360
    const g = x.createLinearGradient(0, 0, 1024, 512); g.addColorStop(0, `hsl(${hue} 62% 24%)`); g.addColorStop(1, `hsl(${(hue + 50) % 360} 70% 12%)`); x.fillStyle = g; x.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 40; i++) { x.fillStyle = `hsla(${(hue + i * 20) % 360}, 90%, 75%, ${0.12 + rnd(i) * 0.3})`; x.beginPath(); x.arc(rnd(i + at) * 1024, rnd(i * 3 + at) * 512, 2 + rnd(i + 5) * 9, 0, 7); x.fill() }
    x.drawImage(b.pics[order[at].i], 40, 66, 380, 380)
    x.textAlign = 'left'; x.fillStyle = '#fff8e6'; x.font = `700 ${locale === 'zh' ? 150 : 92}px system-ui, "PingFang SC", sans-serif`; x.fillText(t(e.name).replace('彩蛋', '').replace(/（.*/, ''), 450, 250, 540)
    x.font = '600 62px system-ui, "PingFang SC", sans-serif'; x.fillStyle = '#ffd98a'; x.fillText(next.on ? t({ en: 'On now', zh: '正在过' }) : next.at ? t({ en: `In ${Math.ceil((next.at - Date.now()) / 864e5)} days`, zh: `还有 ${Math.ceil((next.at - Date.now()) / 864e5)} 天` }) : '', 454, 340)
    x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '500 40px system-ui, "PingFang SC", sans-serif'; x.fillText(t({ en: 'Rehearse it at the desk, any day', zh: '等不及？去彩排台现在就放' }), 454, 416, 530)
    b.map.needsUpdate = true
  })
  return bill.map
}
const theatre = (): G[] => [
  // the boards, two steps up to them
  put(block(7.9, 0.4, 2.2, 0.04), '#5a3a2a', [0, 0.2, -3.35]), put(block(7.7, 0.04, 2.1, 0.01), '#8a5a3a', [0, 0.42, -3.35]), put(block(2.2, 0.2, 0.34, 0.03), '#6f4a34', [0, 0.1, -2.12]), ...Array.from({ length: 14 }, (_, i) => put(box, '#74492f', [-3.6 + i * 0.555, 0.442, -3.35], [0.03, 0.01, 2.08])),
  // what holds it up: four lattice legs and a beam
  ...pair((s) => [-3.1, -4.5].flatMap((z) => [put(box, '#59657a', [s * 4.05, 2.35, z], [0.12, 4.7, 0.12]), ...Array.from({ length: 7 }, (_, i) => bone('#6f7d94', [s * 4.05, 0.3 + i * 0.62, -3.1], [s * 4.05, 0.92 + i * 0.62, -4.5], 0.025, 0.025))])), ...[-3.1, -4.5].map((z) => put(box, '#59657a', [0, 4.68, z], [8.3, 0.14, 0.14])), ...Array.from({ length: 12 }, (_, i) => bone('#6f7d94', [-4 + i * 0.69, 4.68, i % 2 ? -3.1 : -4.5], [-3.31 + i * 0.69, 4.68, i % 2 ? -4.5 : -3.1], 0.025, 0.025)),
  // round the screen
  put(block(SW + 0.36, 0.18, 0.24, 0.04), '#1c2330', [0, 0.62, -4.3]), put(block(SW + 0.36, 0.18, 0.24, 0.04), '#1c2330', [0, 0.8 + SH, -4.3]), ...pair((s) => [put(block(0.18, SH + 0.3, 0.24, 0.04), '#1c2330', [s * (SW / 2 + 0.1), 0.7 + SH / 2, -4.3])]), put(box, '#12161e', [0, 0.7 + SH / 2, -4.42], [SW, SH, 0.08]),
  // curtains, drawn back
  ...pair((s) => [0, 1, 2, 3, 4].map((i) => put(hull([[0.13, 1.9, 0.1], [0.13, 1.9, -0.1], [0.09, 0.2, 0.08], [0.09, 0.2, -0.08], [0.1, -1.85, 0.14], [0.1, -1.85, -0.14]]), i % 2 ? '#a8241f' : '#c8342c', [s * (3.9 - i * 0.17), 2.4, -3.6 - (i % 2) * 0.08]))), put(hull([[4, 0.28, 0.08], [4, 0.28, -0.08], [4, -0.18, 0.1], [1.6, -0.38, 0.1], [0, -0.16, 0.12]]), '#b82c26', [0, 4.36, -3.5]), put(block(8.1, 0.06, 0.05, 0.01), '#f0c060', [0, 4.18, -3.4]),
  // speakers
  ...pair((s) => [0, 1, 2].flatMap((i) => [put(block(0.5, 0.52, 0.46, 0.04), '#1c2330', [s * 3.5, 0.72 + i * 0.54, -2.75 + i * 0.03], 1, [0.04 * i, s * -0.2, 0]), put(prism(0.16, 0.18, 0.05, 12), '#4c5866', [s * 3.5 - s * 0.05, 0.72 + i * 0.54, -2.5 + i * 0.03], 1, [PI / 2, 0, 0])])),
  // lamps on the beam, looking down
  ...[-3, -1, 1, 3].flatMap((x) => [put(prism(0.12, 0.2, 0.34, 8), '#23282f', [x, 4.42, -2.95], 1, [-0.7, 0, 0])]),
]
export function Theatre() {
  const { locale } = useLocale()
  const map = useBill()
  const sign = useMemo(() => painted(1024, 128, (x) => { x.clearRect(0, 0, 1024, 128); x.fillStyle = '#7a1c18'; x.fillRect(0, 0, 1024, 128); x.strokeStyle = '#ffce6a'; x.lineWidth = 8; x.strokeRect(10, 10, 1004, 108); x.fillStyle = '#ffe9b8'; x.font = '700 66px system-ui, "PingFang SC", sans-serif'; x.textAlign = 'center'; x.fillText(locale === 'zh' ? '今 日 彩 排' : 'IN REHEARSAL', 512, 87) }), [locale])
  const beams = useRef<(THREE.Mesh | null)[]>([])
  const bulbs = useRef<THREE.InstancedMesh>(null)
  const [d, c] = useMemo(() => [new THREE.Object3D(), new THREE.Color()], [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    beams.current.forEach((m, i) => { if (m) { m.rotation.set(-0.5 + sin(t * 0.5 + i) * 0.14, 0, sin(t * 0.4 + i * 1.7) * 0.3); (m.material as THREE.MeshBasicMaterial).opacity = 0.03 + air.night * 0.1 } })
    const m = bulbs.current
    if (!m) return
    for (let i = 0; i < 28; i++) {
      // round the sign, chasing each other
      const u = i / 28
      const [x, y] = u < 0.4 ? [-1.85 + (u / 0.4) * 3.7, 5.42] : u < 0.5 ? [1.95, 5.36 - ((u - 0.4) / 0.1) * 0.42] : u < 0.9 ? [1.85 - ((u - 0.5) / 0.4) * 3.7, 4.86] : [-1.95, 4.94 + ((u - 0.9) / 0.1) * 0.42]
      d.position.set(x, y, -3); d.scale.setScalar(0.045); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.set('#ffd070').multiplyScalar((i + Math.floor(t * 5)) % 4 ? 0.7 : 2.6))
    }
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <>
      <Solid rough={0.65} build={theatre} />
      <mesh position={[0, 0.7 + SH / 2, -4.3]}><planeGeometry args={[SW, SH]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
      <mesh position={[0, 5.14, -3.04]}><planeGeometry args={[3.7, 0.46]} /><meshBasicMaterial map={sign} toneMapped={false} /></mesh>
      <Solid build={() => [put(block(3.9, 0.62, 0.1, 0.03), '#3a1512', [0, 5.14, -3.12]), ...pair((s) => [put(box, '#59657a', [s * 1.5, 4.76, -3.12], [0.08, 0.3, 0.08])])]} />
      <instancedMesh ref={bulbs} args={[undefined, undefined, 28]} frustumCulled={false}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <Lit color={[2.4, 1.9, 1.1]} build={() => [...Array.from({ length: 12 }, (_, i) => put(ball, '#fff', [-3.4 + i * 0.62, 0.45, -2.3], 0.05)), ...[-3, -1, 1, 3].map((x) => put(prism(0.16, 0.16, 0.03, 8), '#fff', [x, 4.27, -2.82], 1, [-0.7, 0, 0]))]} />
      {[-3, 3].map((x, i) => <mesh key={x} ref={(o) => void (beams.current[i] = o)} position={[x, 4.3, -2.9]}><coneGeometry args={[1, 6, 14, 1, true]} /><meshBasicMaterial color={i ? '#ffd9a0' : '#a0d8ff'} transparent opacity={0.05} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>)}
    </>
  )
}

/* ------------------------------------------------------------- the ferry terminal */
const terminal = (): G[] => [
  put(block(4.7, 0.16, 2.7, 0.04), '#8c96a2', [0, 0.08, 0]), put(block(4.4, 0.12, 2.4, 0.03), '#eef2f4', [0, 0.2, 0]),
  // white ribs that lean out as they go up
  ...[-2.1, -1.26, -0.42, 0.42, 1.26, 2.1].flatMap((x) => [bone('#f4f7f8', [x, 0.2, 1.05], [x, 2.75, 1.42], 0.07, 0.055), bone('#f4f7f8', [x, 0.2, -1.1], [x, 2.75, -1.3], 0.07, 0.055)]), ...[1, 2].map((i) => put(box, '#f4f7f8', [0, i * 0.92 + 0.1, 1.05 + (i * 0.92) * 0.145], [4.2, 0.06, 0.08])),
  // a roof like a wave about to break
  ...Array.from({ length: 13 }, (_, i) => { const u = i / 12; const y = 2.86 + sin(u * PI * 1.5 + 0.3) * 0.42; const y2 = 2.86 + sin(((i + 1) / 12) * PI * 1.5 + 0.3) * 0.42; return put(block(0.46, 0.13, 3.5 + sin(u * PI) * 0.5, 0.03), i % 2 ? '#2f7f9a' : '#37a0b8', [-2.5 + u * 5, (y + y2) / 2, 0.1], 1, [0, 0, Math.atan2(y2 - y, 0.42)]) }),
  // the board with the name on it, stood on the edge of the roof
  put(block(3.56, 0.66, 0.08, 0.03), '#0e2c40', [0.3, 3.29, 2.01], 1, [-0.2, 0, 0]), ...pair((s) => [bone('#f4f7f8', [0.3 + s * 1.3, 2.7, 1.7], [0.3 + s * 1.3, 3.2, 1.98], 0.04, 0.04)]),
  // seats inside, a counter, somebody's suitcase
  ...[-1.5, -0.95, 1, 1.55].flatMap((x) => [put(block(0.42, 0.08, 0.4, 0.02), '#ff9a4a', [x, 0.66, -0.5]), put(block(0.42, 0.42, 0.07, 0.02), '#ff9a4a', [x, 0.9, -0.7]), put(box, '#8c96a2', [x, 0.44, -0.5], [0.07, 0.4, 0.07])]), put(block(1, 0.9, 0.5, 0.04), '#b8583c', [0, 0.7, -0.6]), put(block(0.34, 0.44, 0.2, 0.04), '#d8b04a', [1.9, 0.48, 0.3]),
  // the doors
  put(box, '#26455a', [0, 2.12, 1.24], [1.5, 0.12, 0.16]), ...pair((s) => [put(box, '#26455a', [s * 0.72, 1.15, 1.16], [0.1, 1.9, 0.14])]),
  // a mast with a flag on it, and gulls that never leave
  bone('#e8ecef', [-2, 3.1, -0.9], [-2, 5.1, -0.9], 0.05, 0.025), ...[[1.2, 0.2], [1.75, 0.4]].flatMap(([x, z], i) => [put(hull([[0.09, 0.06, 0.1], [0.05, 0, -0.26], [0, 0.17, 0.05]]), '#fbfbf8', [x, 2.72 - i * 0.13, z], 1, [0, i + 0.4, 0]), put(ball, '#fbfbf8', [x + 0.06, 2.92 - i * 0.13, z + 0.12], 0.075), put(prism(0.005, 0.025, 0.1, 5), '#ffa63a', [x + 0.1, 2.91 - i * 0.13, z + 0.22], 1, [PI / 2, 0, 0])]),
]
export function Terminal({ glow }: { glow: THREE.Material }) {
  const { locale } = useLocale()
  const sign = useMemo(() => painted(1024, 160, (x) => { x.fillStyle = '#14405a'; x.fillRect(0, 0, 1024, 160); x.fillStyle = '#eafcff'; x.font = `700 ${locale === 'zh' ? 88 : 70}px system-ui, "PingFang SC", sans-serif`; x.textAlign = 'center'; x.fillText(locale === 'zh' ? '秘密码头客运站' : 'SECRET FERRY TERMINAL', 512, 112, 960) }), [locale])
  const cloth = useMemo(() => new THREE.PlaneGeometry(0.9, 0.5, 8, 1).translate(0.45, 0, 0), [])
  return (
    <group position={[-6.9, 0, -3.1]}>
      <Solid rough={0.45} build={terminal} />
      <mesh position={[0, 1.45, 1.2]} rotation={[0.145, 0, 0]}><planeGeometry args={[4.2, 2.5]} /><meshPhysicalMaterial color="#9ad8ea" transparent opacity={0.28} roughness={0.08} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 2.12, 1.45, 0]} rotation={[0, PI / 2, 0]}><planeGeometry args={[2.3, 2.5]} /><meshPhysicalMaterial color="#9ad8ea" transparent opacity={0.28} roughness={0.08} side={THREE.DoubleSide} depthWrite={false} /></mesh>)}
      <mesh position={[0, 1.45, -1.16]}><planeGeometry args={[4.2, 2.5]} /><meshStandardMaterial color="#d8e8ea" side={THREE.DoubleSide} roughness={0.7} /></mesh>
      <mesh position={[0.3, 3.3, 2.06]} rotation={[-0.2, 0, 0]}><planeGeometry args={[3.4, 0.53]} /><meshBasicMaterial map={sign} toneMapped={false} /></mesh>
      {[-1.3, 0, 1.3].map((x) => <mesh key={x} position={[x, 2.55, 0.1]} geometry={ball} scale={[0.2, 0.08, 0.2]} material={glow} />)}
      <Spin f={(g, t) => { g.position.set(-2, 4.8, -0.9); g.rotation.y = -0.3 + sin(t * 1.6) * 0.16 }}><mesh geometry={cloth}><meshStandardMaterial color="#ff8a3a" side={THREE.DoubleSide} roughness={0.8} /></mesh></Spin>
    </group>
  )
}

/* ------------------------------------------------------------- the store */
const ribbed = (c: string, dark: string, x: number, y: number, z: number, w: number, h: number, d: number, r = 0): G[] => {
  const at = (g: G[]) => g.map((q) => q.rotateY(r).translate(x, y, z))
  return at([put(block(w, h, d, 0.04), c, [0, h / 2, 0]), ...Array.from({ length: Math.floor(w / 0.26) }, (_, i) => pair((s) => [put(block(0.1, h - 0.26, 0.05, 0.012), dark, [-w / 2 + 0.2 + i * 0.26, h / 2, (s * d) / 2])])).flat(), ...pair((s) => pair((q) => [put(block(0.12, h + 0.02, 0.12, 0.02), '#39424e', [s * (w / 2 - 0.05), h / 2, q * (d / 2 - 0.05)])]))])
}
const store = (): G[] => [
  // one with its side open, one with its doors shut, one that was put on top in a hurry
  put(block(2.5, 0.1, 2.2, 0.02), '#c85a40', [-0.95, 0.06, 0]), put(block(2.5, 0.1, 2.2, 0.02), '#d8674a', [-0.95, 1.6, 0]), put(box, '#a8452e', [-0.95, 0.84, -1.05], [2.5, 1.5, 0.08]), ...pair((s) => [put(box, '#c85a40', [-0.95 + s * 1.21, 0.84, 0], [0.08, 1.5, 2.2])]), ...pair((s) => pair((q) => [put(box, '#39424e', [-0.95 + s * 1.2, 0.84, q * 1.05], [0.12, 1.56, 0.12])])),
  ...ribbed('#3a9a94', '#2f8580', 1.35, 0, 0, 1.9, 1.6, 2.2), ...ribbed('#e8b04a', '#d09a38', -0.4, 1.66, -0.15, 2.9, 1.3, 1.9, 0.16),
  // what is in it
  put(box, '#8a6a48', [-0.95, 0.72, -0.62], [2.2, 0.06, 0.7]), put(ball, '#f0852a', [-1.75, 0.34, 0.35], [0.3, 0.24, 0.3]), put(prism(0.02, 0.05, 0.14, 5), '#4f8f3f', [-1.75, 0.6, 0.35]), put(hull([[0.24, 0, 0.18], [0.24, 0, -0.18], [0, 0.4, 0]]), '#4f8f3f', [-1.1, 0.12, 0.4]), put(block(0.42, 0.36, 0.42, 0.03), '#c8262c', [-0.35, 0.3, 0.35]), put(box, '#ffe2a8', [-0.35, 0.3, 0.35], [0.08, 0.37, 0.43]), ...[-1.7, -1.3].map((x) => put(ball, '#d8281f', [x, 0.96, -0.6], [0.2, 0.17, 0.2])), put(prism(0.06, 0.34, 0.62, 8), '#38896a', [-0.75, 1.06, -0.6]), put(plate([[-0.2, 0], [0, 0.2], [0.2, 0], [0, -0.2]], 0.04), '#ff5a8c', [-0.2, 1.02, -0.55]),
  // the crane
  put(block(0.7, 0.3, 0.7, 0.05), '#39424e', [1.7, 1.75, -0.3]), put(block(0.56, 0.6, 0.6, 0.06), '#ffc93c', [1.7, 2.2, -0.3]), put(box, '#33506a', [1.7, 2.28, 0.02], [0.42, 0.3, 0.02]), bone('#ffc93c', [1.7, 2.45, -0.4], [0.1, 5.2, 0.8], 0.12, 0.06), bone('#e0a820', [1.7, 2.2, 0], [1.05, 3.7, 0.25], 0.05, 0.04),
]
export function Store({ glow }: { glow: THREE.Material }) {
  return (
    <group position={[6.9, 0, -3.1]}>
      <Solid rough={0.55} build={store} />
      <mesh position={[-0.95, 1.5, 0.2]} material={glow}><boxGeometry args={[1.8, 0.05, 0.08]} /></mesh>
      <Spin f={(g, t) => { g.position.set(0.1, 5.15, 0.8); g.rotation.set(sin(t * 0.8) * 0.05, 0, sin(t * 0.62) * 0.07) }}>
        <Solid build={() => [bone('#2a2f38', [0, 0, 0], [0, -0.62, 0], 0.014, 0.014), put(prism(0.18, 0.18, 0.08, 10), '#e8b83a', [0, -0.66, 0]), put(prism(0.18, 0.18, 0.08, 10), '#e8b83a', [0, -1.28, 0]), ...[0, 1, 2].map((i) => bone('#e8b83a', [(i - 1) * 0.06, -1.3, 0], [(i - 1) * 0.07, -1.68, 0], 0.016, 0.012)), ...[0, 1, 2, 3].map((i) => put(torus(0.4, 0.012), '#e8b83a', [0, -0.97, 0], [1, 0.78, 1], [0, (i * PI) / 4, 0]))]} />
        <mesh position={[0, -0.97, 0]} geometry={ball} scale={[0.4, 0.32, 0.4]}><meshStandardMaterial color="#d8281f" emissive="#ff3a18" emissiveIntensity={0.75} roughness={0.7} /></mesh>
      </Spin>
    </group>
  )
}
