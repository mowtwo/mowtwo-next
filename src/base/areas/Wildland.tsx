import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Game } from '../game'
import { block, bone, hull, plate, prism, rock, solid } from '../shape'
import { BOARDS, REGIONS, type Region, type RegionId, SPAN, THINGS, type Thing, TRAINERS } from '../wildland'
import { Beacons } from './Beacons'
import { stare } from './stare'
import { b, mop, pair, person, spikes } from './person'
import { box, cone, cyl, type G, Lit, painted, put, Solid, Spin, type V3 } from './shared'

/** The wild country, one mesh to a stretch: what the ground is like, what grows on it, who stands about. */
const { sin, cos, PI, sqrt } = Math
const rnd = (i: number) => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
const SOIL: Record<RegionId, { top: string; spot: [string, string, string]; rim: string; under: string }> = {
  grass: { top: '#7cc45e', spot: ['#8fd46c', '#6cb350', '#a4dc7c'], rim: '#5a9a48', under: '#8a6a4a' },
  sea: { top: '#f0dfa8', spot: ['#f8ecc4', '#e2cc8e', '#7fd8dc'], rim: '#3fb0c8', under: '#4a8aa0' },
  stone: { top: '#c09468', spot: ['#cea67c', '#a87c54', '#8f6848'], rim: '#8a5f42', under: '#6a4a38' },
  snow: { top: '#eaf3f8', spot: ['#ffffff', '#d4e6f0', '#bcd8e8'], rim: '#a4c6da', under: '#7a9cb4' },
  night: { top: '#3c3c62', spot: ['#48486f', '#322f54', '#574a86'], rim: '#26244a', under: '#1e1c38' },
  top: { top: '#e8dcc0', spot: ['#f4ecd8', '#d4c49c', '#c8b080'], rim: '#b89a5a', under: '#8a7650' },
}
const land = (g: Region): G[] => {
  const s = SOIL[g.id]
  // each a little lower than the last, so that where two meet neither flickers
  const y = -0.012 * REGIONS.indexOf(g)
  const out: G[] = [put(prism(g.r + 0.35, g.r + 0.1, 0.5, 30), s.rim, [g.x, y - 0.29, g.z]), put(prism(g.r + 0.05, g.r + 0.05, 0.1, 30), s.top, [g.x, y - 0.05, g.z])]
  for (let i = 0; i < 60; i++) { const [a, d] = [rnd(i + g.x) * PI * 2, sqrt(rnd(i * 1.7 + g.z)) * (g.r - 1.2)]; const r = 0.35 + rnd(i * 3.1) * 0.9; out.push(put(prism(r, r, 0.012, 7), s.spot[i % 3], [g.x + cos(a) * d, y + 0.004 + (i % 5) * 0.0016, g.z + sin(a) * d], 1, [0, i, 0])) }
  for (let i = 0; i < 22; i++) { const [a, d] = [i * 2.4, sqrt(rnd(i + 3)) * g.r * 0.92]; const h = (g.r - d) * 0.42 + 0.9; out.push(put(rock, i % 2 ? s.under : s.rim, [g.x + cos(a) * d, -0.6 - h, g.z + sin(a) * d], [1.7 + rnd(i) * 1.5, h, 1.6 + rnd(i + 7) * 1.3])) }
  return out
}
const grow = ({ region, x, z, s, i }: Thing): G[] => {
  const p = (a: number, y: number, c: number): V3 => [x + a * s, y * s, z + c * s]
  if (region === 'grass') return i % 4 === 0
    ? [put(rock, '#9aa49a', p(0, 0.22, 0), [0.5 * s, 0.36 * s, 0.42 * s]), put(rock, '#6fb858', p(0.06, 0.48, 0), [0.32 * s, 0.1 * s, 0.28 * s])]
    : [bone('#8a5c38', p(0, 0, 0), p(0.05, 1.1, 0), 0.17 * s, 0.1 * s), put(rock, '#4f9f45', p(0, 1.75, 0), [0.85 * s, 0.85 * s, 0.8 * s]), put(rock, '#68b954', p(0.3, 2.2, 0.18), [0.5 * s, 0.5 * s, 0.5 * s]), put(rock, i % 3 ? '#5cae4c' : '#f2a8c0', p(-0.42, 1.95, -0.1), [0.48 * s, 0.44 * s, 0.48 * s])]
  if (region === 'sea') return i % 3 === 0
    ? [...[0, 1, 2, 3, 4].map((k) => { const a = k * 1.26; return bone(['#ff8a7a', '#ffb36a', '#e87ab0'][i % 3 === 0 ? k % 3 : 1], p(cos(a) * 0.1, 0, sin(a) * 0.1), p(cos(a) * 0.42, 0.7 + (k % 2) * 0.4, sin(a) * 0.42), 0.12 * s, 0.05 * s) })]
    : i % 3 === 1 ? [...[0, 1, 2, 3].map((k) => bone('#b08a5a', p(k * 0.1, k * 0.55, 0), p((k + 1) * 0.1, (k + 1) * 0.55, 0), (0.17 - k * 0.02) * s, (0.15 - k * 0.02) * s)), ...Array.from({ length: 6 }, (_, k) => { const a = k * 1.05; return put(plate([[0, 0.05], [0.7, 0.14], [1.25, -0.24], [0.7, -0.06], [0, -0.05]], 0.03).rotateY(-a).scale(s, s, s), k % 2 ? '#4fae5a' : '#64c46c', p(0.42, 2.2, 0)) }), put(rock, '#7a5434', p(0.5, 2.08, 0.1), 0.13 * s)]
      : [put(prism(0.5 * s, 0.62 * s, 0.22 * s, 7), '#e8d0a0', p(0, 0.11, 0)), put(rock, '#ffe0d0', p(0, 0.3, 0), [0.34 * s, 0.24 * s, 0.3 * s]), ...[-0.2, 0, 0.2].map((k) => bone('#ff9a8a', p(k, 0.32, 0.28), p(k * 0.3, 0.5, -0.1), 0.03, 0.03))]
  if (region === 'stone') return i % 3 === 0
    ? [put(prism(0.5 * s, 0.5 * s, 0.2 * s, 10), '#8a94a4', p(0, 0.62, 0), 1, [PI / 2, 0, 0.3]), ...Array.from({ length: 8 }, (_, k) => { const a = k * 0.785; return put(block(0.2 * s, 0.2 * s, 0.2 * s), '#8a94a4', p(cos(a) * 0.54, 0.62 + sin(a) * 0.54, 0), 1, [0, 0, a]) }), put(prism(0.16 * s, 0.16 * s, 0.24 * s, 8), '#e0a040', p(0, 0.62, 0), 1, [PI / 2, 0, 0])]
    : [put(solid([[-0.5, 0, -0.4], [0.5, 0, -0.45], [0.55, 0, 0.4], [-0.45, 0, 0.5], [-0.3, 1.1, -0.2], [0.25, 1.7, 0], [0.1, 1.25, 0.3]].map(([a, c, d]): V3 => [a * s, c * s, d * s])), i % 2 ? '#9a7050' : '#84604a', p(0, 0, 0)), ...(i % 5 === 1 ? [put(cone, '#ff9a4a', p(0.4, 0.3, 0.4), [0.12 * s, 0.6 * s, 0.12 * s])] : [])]
  if (region === 'snow') return i % 3 === 0
    ? [-0.25, 0.05, 0.3].map((k, n) => put(solid([[-0.16, 0, -0.14], [0.16, 0, -0.14], [0, 0, 0.18], [0.02, 1.1 + n * 0.35, 0]].map(([a, c, d]): V3 => [a * s, c * s, d * s])), ['#a4d8f0', '#c8ecfa', '#8ac4e4'][n], p(k, 0, n * 0.12), 1, [0, k * 3, k * 0.6]))
    : [bone('#6a5248', p(0, 0, 0), p(0, 0.5, 0), 0.14 * s, 0.12 * s), ...[0, 1, 2].flatMap((k) => [put(prism(0.05, (0.85 - k * 0.2) * s, 0.75 * s, 7), '#4a8474', p(0, 0.75 + k * 0.52, 0)), put(prism(0.04, (0.5 - k * 0.11) * s, 0.4 * s, 7), '#f2f9fc', p(0, 0.95 + k * 0.52, 0))])]
  if (region === 'night') return i % 3 === 0
    ? [bone('#e8dcf0', p(0, 0, 0), p(0, 0.55, 0), 0.12 * s, 0.1 * s), put(prism(0.08 * s, 0.46 * s, 0.34 * s, 9), '#8a5ad0', p(0, 0.72, 0)), bone('#e8dcf0', p(0.35, 0, 0.2), p(0.35, 0.3, 0.2), 0.07 * s, 0.06 * s), put(prism(0.04 * s, 0.26 * s, 0.2 * s, 8), '#5a8ad8', p(0.35, 0.4, 0.2))]
    : [bone('#2a2440', p(0, 0, 0), p(0.12, 1.3, 0), 0.18 * s, 0.1 * s), bone('#2a2440', p(0.12, 1.2, 0), p(0.75, 1.9, 0.1), 0.08 * s, 0.03), bone('#2a2440', p(0.12, 1.3, 0), p(-0.5, 2.1, -0.1), 0.08 * s, 0.03), put(rock, '#4a3f7e', p(0.1, 2.1, 0), [0.8 * s, 0.5 * s, 0.7 * s]), put(rock, '#5c4c98', p(-0.4, 2.3, 0), [0.45 * s, 0.34 * s, 0.45 * s])]
  return [put(prism(0.24 * s, 0.28 * s, (1.4 + (i % 3) * 0.6) * s, 8), '#f0e6cc', p(0, 0.7 + (i % 3) * 0.3, 0)), put(block(0.72 * s, 0.16 * s, 0.72 * s), '#d8c08a', p(0, 0.08, 0)), ...(i % 2 ? [put(block(0.66 * s, 0.14 * s, 0.66 * s), '#d8c08a', p(0, 1.45 + (i % 3) * 0.6, 0))] : [])]
}
const bits = (g: Region): G[] => {
  const out: G[] = []
  // low things you walk straight through
  for (let i = 0; i < 34; i++) {
    const [a, d] = [rnd(i * 7 + g.z) * PI * 2, sqrt(rnd(i * 5 + g.x)) * (g.r - 0.8)]
    const [x, z] = [g.x + cos(a) * d, g.z + sin(a) * d]
    if (g.id === 'grass') out.push(...[-1, 0, 1].map((s) => bone(['#4f9f45', '#68b954', '#3f8f3a'][i % 3], [x + s * 0.05, 0, z], [x + s * 0.17, 0.3 + rnd(i + s) * 0.16, z + s * 0.04], 0.045, 0.004)), ...(i % 3 ? [] : [put(rock, ['#ffe07a', '#ff9ac0', '#fff'][i % 9 / 3 | 0], [x + 0.2, 0.3, z], 0.07)]))
    else if (g.id === 'sea') out.push(put(plate([[0, 0.11], [0.05, 0.03], [0.11, 0.03], [0.05, -0.03], [0.07, -0.1], [0, -0.05], [-0.07, -0.1], [-0.05, -0.03], [-0.11, 0.03], [-0.05, 0.03]], 0.03), ['#ff9a6a', '#ffd0c0', '#f0a8c8'][i % 3], [x, 0.03, z], 1, [PI / 2, 0, i]))
    else if (g.id === 'night') out.push(bone('#5a4a90', [x, 0, z], [x + 0.06, 0.34, z], 0.03, 0.006))
    else out.push(put(rock, SOIL[g.id].spot[i % 3], [x, 0.04, z], [0.13, 0.09, 0.11]))
  }
  return out
}
const bridge = (): G[] => {
  const [z0, z1] = [SPAN.z - SPAN.d / 2 - 0.4, SPAN.z + SPAN.d / 2 + 0.6]
  const out: G[] = []
  for (let z = z0; z < z1; z += 0.42) out.push(put(block(SPAN.w + 0.2, 0.12, 0.36), Math.round(z * 5) % 2 ? '#b0804e' : '#9c6e40', [0, -0.05, z]))
  for (const s of [-1, 1]) { out.push(put(block(0.14, 0.2, z1 - z0), '#7a5430', [s * 1.1, -0.2, (z0 + z1) / 2])); for (let z = z0; z <= z1; z += 1.75) out.push(put(cyl, '#7a5430', [s * 1.36, 0.36, z], [0.07, 0.85, 0.07])); out.push(bone('#e8d8b0', [s * 1.36, 0.7, z0], [s * 1.36, 0.7, z1], 0.028, 0.028)) }
  return out
}
const boards = (): G[] => BOARDS.flatMap(({ x, z }) => [put(cyl, '#7a5430', [x, 0.45, z], [0.06, 0.9, 0.06]), put(block(0.9, 0.46, 0.08, 0.02), '#c89a5e', [x, 1, z]), put(block(0.98, 0.09, 0.12, 0.02), '#8a5f38', [x, 1.27, z])])
/* ---------- the other people ---------- */
const WHO: Record<string, () => G[]> = {
  net: () => person({ top: '#f4f0e0', legs: '#7a8a4a', boots: '#5a4632', arms: ['point', 'hold'], mouth: 'open', brow: '#3a2418', extra: [...mop('#3a2418', 1.66), put(prism(0.42, 0.46, 0.05, 12), '#e8cf8a', [0, 1.84, 0]), put(prism(0.2, 0.24, 0.16, 10), '#f0dca0', [0, 1.92, 0]), bone('#b08a5a', [0.3, 1.1, 0.3], [0.62, 2.3, 0.1], 0.022, 0.018), put(prism(0.24, 0.02, 0.5, 9), '#eef8f0', [0.66, 2.1, 0.1], 1, [PI, 0, 0.3])] }),
  diver: () => person({ top: '#22384e', legs: '#22384e', boots: '#ffb02a', gloves: '#ffb02a', belt: '#ffb02a', wide: 1.1, arms: ['hips', 'hold'], mouth: 'grim', extra: [put(rock, '#e0a04a', [0, 1.66, 0], [0.3, 0.3, 0.3]), put(prism(0.17, 0.19, 0.08, 10), '#8fe0f0', [0, 1.66, 0.25], 1, [PI / 2, 0, 0]), ...pair((s) => [put(prism(0.09, 0.09, 0.62, 8), '#ffd23a', [s * 0.12, 1.16, -0.26])])] }),
  smith: () => person({ top: '#3f5f8a', legs: '#3f5f8a', boots: '#3a2f28', gloves: '#c8b090', belt: '#8a5a34', wide: 1.2, belly: 0.25, arms: [[[0.46, 1.3, 0.1], [0.5, 1.66, 0.3]], 'hips'], mouth: 'smile', brow: '#5a4a3a', extra: [b('#d8483a', [0, 1.82, -0.02], [0.24, 0.1, 0.24]), put(block(0.24, 0.03, 0.16), '#d8483a', [0, 1.78, 0.22]), bone('#b8c0cc', [0.5, 1.6, 0.3], [0.5, 2.15, 0.36], 0.035, 0.035), put(hull([[0.12, 0, 0.04], [-0.12, 0, 0.04], [0.14, 0.2, 0], [-0.14, 0.2, 0], [0, 0.06, -0.04]]), '#b8c0cc', [0.5, 2.12, 0.36])] }),
  frost: stare,
  night: () => person({ top: '#2a3450', legs: '#1e2438', boots: '#14161f', belt: '#c8a04a', arms: ['point', 'hips'], mouth: 'grim', brow: '#2a2a3a', extra: [put(prism(0.25, 0.23, 0.1, 10), '#1e2a48', [0, 1.84, 0]), put(block(0.3, 0.03, 0.16), '#14161f', [0, 1.79, 0.22]), put(plate([[0, 0.05], [0.05, 0], [0, -0.05], [-0.05, 0]], 0.02), '#ffd76a', [0, 1.85, 0.25]), bone('#2a2a34', [-0.3, 1.36, 0.6], [-0.3, 1.36, 0.92], 0.045, 0.07)] }),
  champ: () => person({ top: '#7a1c2e', legs: '#1c1c28', boots: '#c89a3a', gloves: '#1c1c28', belt: '#c89a3a', wide: 1.12, cape: '#a8283a', arms: ['hips', 'hips'], mouth: 'smile', brow: '#e0c060', extra: [...mop('#f0d070', 1.68), ...spikes('#f0d070', 1.72, 0.18, [[0.5, 0.7, 0.2], [-0.5, 0.7, 0.2], [1.6, 0.5, 0.22], [-1.6, 0.5, 0.22], [2.6, 0.4, 0.24], [-2.6, 0.4, 0.24]], 0.09)] }),
}
const chair = (): G[] => [put(block(1, 0.12, 0.9), '#c89a3a', [0, 0.5, -70]), put(block(1, 1.4, 0.14), '#a8283a', [0, 1.2, -70.45]), ...[-0.45, 0.45].flatMap((x) => [put(box, '#8a6420', [x, 0.25, -69.65], [0.1, 0.5, 0.1]), put(box, '#8a6420', [x, 0.25, -70.35], [0.1, 0.5, 0.1]), put(box, '#c89a3a', [x, 0.78, -70], [0.12, 0.1, 0.8])]), put(prism(2.2, 2.5, 0.2, 8), '#d8c08a', [0, 0.04, -70])]
export function Wildland({ game }: { game: Game }) {
  const names = useMemo(() => painted(512, 64 * BOARDS.length, (x) => { x.clearRect(0, 0, 512, 64 * BOARDS.length); x.fillStyle = '#4a2c14'; x.font = '500 46px system-ui, "PingFang SC", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; BOARDS.forEach((q, i) => { const g = REGIONS.find((r) => r.id === q.r)!; x.fillText(`${g.name.zh} Lv${g.lv[0]}+`, 256, 64 * i + 34) }) }), [])
  const plates = useMemo(() => BOARDS.map((_, i) => { const g = new THREE.PlaneGeometry(0.84, 0.4); const uv = g.getAttribute('uv'); for (let k = 0; k < 4; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / BOARDS.length); return g }), [])
  const ground = useRef<(THREE.Group | null)[]>([])
  return (
    <>
      {REGIONS.map((g, i) => <group key={g.id} ref={(o) => void (ground.current[i] = o)}><Solid rough={0.9} build={() => [...land(g), ...THINGS.filter((t) => t.region === g.id).flatMap(grow), ...bits(g)]} /></group>)}
      <Beacons game={game} ground={ground} />
      <Solid rough={0.8} build={() => [...bridge(), ...boards(), ...chair()]} />
      {BOARDS.map((q, i) => <mesh key={q.r} geometry={plates[i]} position={[q.x, 1, q.z + 0.045]}><meshStandardMaterial map={names} transparent roughness={0.8} /></mesh>)}
      <Lit color={[1.5, 0.9, 3]} build={() => THINGS.filter((t) => t.region === 'night' && t.i % 3 === 0).map((t) => put(rock, '#fff', [t.x, 0.95 * t.s, t.z], 0.05))} />
      <Lit color={[2.4, 1, 0.3]} build={() => THINGS.filter((t) => t.region === 'stone' && t.i % 5 === 1).map((t) => put(rock, '#fff', [t.x + 0.4 * t.s, 0.66 * t.s, t.z + 0.4 * t.s], 0.08))} />
      {TRAINERS.map((p, i) => (
        <Spin key={p.id} f={(g, t) => { const near = Math.hypot(game.x - p.x, game.z - p.z) < 4; const to = near ? Math.atan2(game.x - p.x, game.z - p.z) : p.yaw; g.visible = Math.hypot(game.x - p.x, game.z - p.z) < 40; g.position.set(p.x, Math.sin(t * 1.8 + i) * 0.012, p.z); g.rotation.y += Math.atan2(sin(to - g.rotation.y), cos(to - g.rotation.y)) * 0.12; g.scale.setScalar(0.78) }}>
          <Solid rough={0.65} build={WHO[p.id]} />
        </Spin>
      ))}
    </>
  )
}
