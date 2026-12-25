import { useMemo } from 'react'
import { painted } from './shared'

/** The long picture along the ship's walls: one route, and every place it stops at. */
type X = CanvasRenderingContext2D
const line = (x: X, ...p: [number, number][]) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke() }
const shape = (x: X, c: string, ...p: [number, number][]) => { x.fillStyle = c; x.beginPath(); p.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill() }
const disc = (x: X, c: string, a: number, b: number, r: number) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
/** each is drawn round 0,0 and about 120 across */
const STOPS: ((x: X) => void)[] = [
  // a rocket leaves
  (x) => { shape(x, '#f4ead0', [0, -62], [24, -20], [24, 30], [-24, 30], [-24, -20]); shape(x, '#e0563a', [24, 4], [50, 44], [24, 34]); shape(x, '#e0563a', [-24, 4], [-50, 44], [-24, 34]); disc(x, '#3a8ac0', 0, -12, 12); shape(x, '#ffb82e', [-16, 34], [16, 34], [0, 70]) },
  // an island with a palm
  (x) => { shape(x, '#f0d58a', [-60, 44], [-30, 22], [34, 22], [62, 44]); x.strokeStyle = '#8a5a34'; x.lineWidth = 9; line(x, [-4, 26], [6, -8], [0, -34]); for (const a of [-2.7, -2, -1.1, -0.4, 0.3, 2.9]) shape(x, '#4fbf7a', [0, -36], [Math.cos(a) * 34, -44 + Math.sin(a) * 26], [Math.cos(a) * 54, -26 + Math.sin(a) * 24]); shape(x, '#3a8ac0', [-70, 48], [72, 48], [60, 60], [-58, 60]) },
  // two cards
  (x) => { x.save(); x.rotate(-0.25); x.fillStyle = '#e0563a'; x.fillRect(-46, -50, 60, 88); x.restore(); x.save(); x.rotate(0.18); x.fillStyle = '#f4ead0'; x.fillRect(-10, -48, 60, 88); shape(x, '#3a8ac0', [20, -32], [38, -4], [20, 24], [2, -4]); x.restore() },
  // three partners' tracks round a ball
  (x) => { disc(x, '#f4ead0', 0, 0, 46); x.fillStyle = '#4fbf7a'; x.beginPath(); x.arc(0, 0, 46, Math.PI, 0); x.fill(); x.fillStyle = '#16233c'; x.fillRect(-46, -5, 92, 10); disc(x, '#16233c', 0, 0, 16); disc(x, '#ffd23d', 0, 0, 9) },
  // a boat with a striped sail
  (x) => { shape(x, '#b06a3a', [-58, 20], [58, 20], [38, 50], [-38, 50]); shape(x, '#f4ead0', [-4, -58], [-4, 12], [-50, 12]); shape(x, '#e0563a', [6, -46], [50, 12], [6, 12]); x.strokeStyle = '#3a8ac0'; x.lineWidth = 6; line(x, [-68, 60], [-40, 54], [-14, 62], [14, 54], [42, 62], [68, 54]) },
  // crossed blades
  (x) => { for (const s of [1, -1]) { x.save(); x.scale(s, 1); x.rotate(0.7); x.fillStyle = '#dfe6f0'; x.fillRect(-6, -64, 12, 84); x.fillStyle = '#ffb82e'; x.fillRect(-22, 20, 44, 9); x.fillStyle = '#a8443a'; x.fillRect(-5, 29, 10, 26); x.restore() } },
  // a ringed world with a dome
  (x) => { disc(x, '#c08ae0', 0, 0, 38); x.strokeStyle = '#ffd9a0'; x.lineWidth = 8; x.beginPath(); x.ellipse(0, 4, 66, 16, -0.25, 0, 7); x.stroke(); x.fillStyle = '#8fe0ff'; x.beginPath(); x.arc(4, -34, 16, Math.PI, 0); x.fill() },
  // a skyline and a very tall visitor
  (x) => { for (const [a, h, c] of [[-60, 54, '#5a78a8'], [-34, 82, '#7f9ac8'], [36, 66, '#5a78a8'], [14, 40, '#7f9ac8']] as const) { x.fillStyle = c; x.fillRect(a, 54 - h, 24, h) } shape(x, '#f4ead0', [-10, -60], [6, -60], [12, -34], [8, 54], [-12, 54], [-16, -34]); disc(x, '#8fe0ff', -2, -28, 5) },
]
function mural(from: number, count: number, w: number) {
  return painted(w, 256, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#16233c')
    g.addColorStop(1, '#24476a')
    x.fillStyle = g
    x.fillRect(0, 0, w, 256)
    // far hills in flat paper layers, and stars
    for (const [c, h, k] of [['#2c5a7c', 62, 0.011], ['#1f4460', 40, 0.017]] as const) { x.fillStyle = c; x.beginPath(); x.moveTo(0, 256); for (let a = 0; a <= w; a += 16) x.lineTo(a, 256 - h - Math.sin(a * k + from) * h * 0.45); x.lineTo(w, 256); x.fill() }
    for (let i = 0; i < w / 14; i++) disc(x, `rgba(255,244,214,${0.25 + (i % 4) * 0.18})`, (i * 137.5) % w, (i * 53.7) % 170, 1 + (i % 3) * 0.7)
    const step = w / count
    const at = (i: number): [number, number] => [step * (i + 0.5), 122 + (i % 2 ? 22 : -14)]
    x.strokeStyle = '#ffcf6a'
    x.lineWidth = 4
    x.setLineDash([14, 12])
    x.beginPath()
    x.moveTo(-10, 150)
    for (let i = 0; i < count; i++) { const [a, b] = at(i); x.quadraticCurveTo(a - step / 2, b + (i % 2 ? -90 : 90), a, b) }
    x.quadraticCurveTo(w - step / 4, 210, w + 10, 150)
    x.stroke()
    x.setLineDash([])
    for (let i = 0; i < count; i++) { const [a, b] = at(i); x.save(); x.translate(a, b); disc(x, 'rgba(16,26,46,0.85)', 0, 0, 88); x.strokeStyle = '#ffcf6a'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.stroke(); STOPS[from + i](x); x.restore() }
    x.strokeStyle = '#c9a24a'
    x.lineWidth = 14
    x.strokeRect(5, 5, w - 10, 246)
  })
}
export default function Mural({ hx, hz }: { hx: number; hz: number }) {
  const [side, back] = useMemo(() => [mural(0, 4, 1792), mural(4, 4, 1792)], [])
  const [y, h, w] = [3.72, 1.5, 10.5]
  const parts: [typeof side, [number, number, number], number][] = [[side, [-hx + 0.07, y, 0.2], Math.PI / 2], [back, [0, y, hz - 0.07], Math.PI]]
  return parts.map(([t, p, turn], i) => (
    <mesh key={i} position={p} rotation={[0, turn, 0]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={t} roughness={0.8} emissive="#ffffff" emissiveMap={t} emissiveIntensity={0.42} />
    </mesh>
  ))
}
