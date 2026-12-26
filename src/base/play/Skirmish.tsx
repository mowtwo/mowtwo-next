import { Canvas } from '@react-three/fiber'
import { type ReactNode, type RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import type { Skill, Unit } from '../chess/melee'
import { skillName, steer } from '../chess/melee'
import type { Troop } from '../chess/troop'
import type { FormId, HeroId } from '../game'
import type { Guest, GuestId } from '../guests'
import type { Sound } from '../life'
import { Arena, type Scene } from './Melee3d'
import './melee.css'

/** What the three of them have in common on the glass: the frame, the small map, the thumb, the three buttons. */
export const l = (zh: string, en: string): L => ({ zh, en })
export type Seat = { self: HeroId | GuestId; friends: Guest[]; touch: boolean; face: (id: HeroId | GuestId | FormId) => string; ding: (s: Sound) => void; onRoll: (on: boolean) => void; onClose: () => void; onWin: () => void }
export const Sign = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
export type Word = { word: L; tone: 'good' | 'bad' | 'any'; id: number }
export function useWord() {
  const [news, setNews] = useState<Word | null>(null)
  const n = useRef(0)
  const say = useCallback((word: L, tone: Word['tone'] = 'any') => setNews({ word, tone, id: ++n.current }), [])
  useEffect(() => { if (!news) return; const id = window.setTimeout(() => setNews(null), 2200); return () => window.clearTimeout(id) }, [news])
  return [news, say] as const
}
/** which way the thumb or the keys are pushing */
export function useWalk(on: boolean) {
  const way = useRef({ x: 0, z: 0 }); const keys = useRef(new Set<string>())
  useEffect(() => {
    const held = keys.current; const w = way.current
    const set = () => Object.assign(w, steer((held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) - (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0), (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0) - (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0)))
    const clear = () => { held.clear(); set() }
    if (!on) { clear(); return }
    const down = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); held.add(e.code); set() } }
    const up = (e: KeyboardEvent) => { if (held.delete(e.code)) set() }
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', up, true); window.addEventListener('blur', clear)
    return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); window.removeEventListener('blur', clear); clear() }
  }, [on])
  return way
}
export function Thumb({ way }: { way: RefObject<{ x: number; z: number }> }) {
  const [at, setAt] = useState({ x: 0, y: 0 }); const from = useRef<{ id: number; x: number; y: number } | null>(null)
  const move = (x: number, y: number) => { const k = Math.max(1, Math.hypot(x, y) / 44); setAt({ x: x / k, y: y / k }); Object.assign(way.current, steer(x / k / 40, y / k / 40)) }
  const end = () => { from.current = null; move(0, 0) }
  return <div className="mm-thumb" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const r = e.currentTarget.getBoundingClientRect(); from.current = { id: e.pointerId, x: r.left + r.width / 2, y: r.top + r.height / 2 }; move(e.clientX - from.current.x, e.clientY - from.current.y) }} onPointerMove={(e) => { const f = from.current; if (f?.id === e.pointerId) move(e.clientX - f.x, e.clientY - f.y) }} onPointerUp={end} onPointerCancel={end}><i style={{ transform: `translate(${at.x}px, ${at.y}px)` }} /></div>
}
/** seen from above; drawn a few times a second and no more */
export function Small({ w, h, draw, onGo }: { w: number; h: number; draw: (c: CanvasRenderingContext2D) => void; onGo?: (x: number, z: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null); const act = useRef(draw)
  useEffect(() => { act.current = draw })
  useEffect(() => { const one = () => { const c = ref.current?.getContext('2d'); if (!c) return; c.setTransform(4, 0, 0, 4, 0, 0); c.clearRect(0, 0, w, h); act.current(c) }; one(); const id = window.setInterval(one, 160); return () => window.clearInterval(id) }, [w, h])
  const go = (e: React.PointerEvent<HTMLCanvasElement>) => { if (!onGo || !e.buttons) return; const r = e.currentTarget.getBoundingClientRect(); onGo(((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h) }
  return <canvas ref={ref} className="mm-map" width={w * 4} height={h * 4} style={{ aspectRatio: `${w} / ${h}` }} onPointerDown={go} onPointerMove={go} aria-hidden />
}
/** everything that stands on it; the walls come from the sheet itself */
export function plot(c: CanvasRenderingContext2D, rows: string[], units: Unit[], scene: Scene, ground: string, seen?: (x: number, z: number) => boolean) {
  rows.forEach((r, z) => { for (let x = 0; x < r.length; x++) { if (seen && !seen(x, z)) continue; if (r[x] !== '#') { c.fillStyle = r[x] === ',' ? '#ffffff2e' : ground; c.fillRect(x, z, 1.05, 1.05) } } })
  for (const u of units) { if (u.dead || (seen && !seen(Math.round(u.x), Math.round(u.z)))) continue; c.fillStyle = u === scene.me ? '#fff6a0' : u.side === 0 ? '#5ab4ff' : u.side === 1 ? '#ff5a44' : '#ffd86a'; const s = u.fixed ? u.r * 1.7 : u.kind === 'hero' || u === scene.me || u.boss ? 1.9 : 1; c.fillRect(u.x - s / 2 + 0.5, u.z - s / 2 + 0.5, s, s) }
}
const SKILL: Record<Skill, string> = { q: 'M5 19 15 9M12 4l8 8M9 7l8 8M4 14l6 6', e: 'M12 3l7 3v6c0 5-4 8-7 9-3-1-7-4-7-9V6Z', r: 'M12 2l2.500 6.500L21 6l-2.500 6L22 17l-6.500-.500L12 22l-3-5.500L2 17l3.500-5L3 6l6.500 2.500Z' }
export function Skills({ t: who, u, touch, onCast }: { t: Troop; u: Unit | null; touch: boolean; onCast: (k: Skill) => void }) {
  const { t } = useLocale()
  return <div className="mm-skills">{(['q', 'e', 'r'] as const).map((k) => { const n = skillName(who, k); const left = u?.tag[k] ?? 0; return <button key={k} className={`${k} ${left > 0 || !u || u.dead ? 'wait' : ''}`} title={`${t(n)}：${t(n.does)}`} aria-label={t(n)} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); onCast(k) }}><Sign d={SKILL[k]} /><b>{t(n)}</b>{left > 0.05 && <em>{Math.ceil(left)}</em>}{!touch && <kbd>{k.toUpperCase()}</kbd>}</button> })}</div>
}
/** where a move should go: at the mouse; without one, at whoever is nearest; failing that, straight on */
export function pointAt(scene: Scene, u: Unit, units: Unit[], touch: boolean) {
  if (!touch && scene.aim.has) return { x: scene.aim.x, z: scene.aim.z }
  let [best, d]: [Unit | null, number] = [null, 9]
  for (const o of units) { if (o.dead || o.side === u.side || o.kind === 'pond') continue; const k = Math.hypot(o.x - u.x, o.z - u.z) + (o.fixed ? 3 : 0); if (k < d) { d = k; best = o } }
  return best ? { x: best.x, z: best.z } : { x: u.x + Math.sin(u.yaw) * 5, z: u.z + Math.cos(u.yaw) * 5 }
}
export type Panel = 'help' | 'quit' | null
export function Frame({ name, className, arena, air, news, map, panel, onPanel, help, onClose, kept, children }: { name: L; className: string; arena: Parameters<typeof Arena>[0]; air: RefObject<HTMLDivElement | null>; news: Word | null; map: ReactNode; panel: Panel; onPanel: (p: Panel) => void; help: L[]; onClose: () => void; /** what becomes of it when you go */ kept: L; children: ReactNode }) {
  const { t } = useLocale()
  const { scene } = arena
  useEffect(() => { scene.word = t }, [scene, t])
  return (
    <div className={`melee ${className}`} role="dialog" aria-label={t(name)} onContextMenu={(e) => e.preventDefault()}>
      <Canvas dpr={[1, 1.75]} camera={{ fov: 38, near: 0.3, far: 90 }}><Arena {...arena} /></Canvas>
      <div className="mm-air" ref={air} aria-hidden />
      {map}
      <div className="mm-tools"><button aria-label={t(l('怎么玩', 'How to play'))} title={t(l('怎么玩', 'How to play'))} onClick={() => onPanel('help')}><Sign d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17.500v.1" /></button><button aria-label={t(l('离开', 'Leave'))} title={t(l('离开 Esc', 'Leave Esc'))} onClick={() => onPanel('quit')}><Sign d="M6 6l12 12M18 6 6 18" /></button></div>
      {children}
      {news && <p key={news.id} className={`mm-news ${news.tone}`} role="status">{t(news.word)}</p>}
      {panel === 'help' && <div className="mm-ask"><h2>{t(name)}</h2><ul>{help.map((s) => <li key={s.en}>{t(s)}</li>)}</ul><button className="main" onClick={() => onPanel(null)}>{t(l('知道了', 'All right'))}</button></div>}
      {panel === 'quit' && <div className="mm-ask"><p>{t(kept)}</p><button className="main" onClick={onClose}>{t(l('离开', 'Leave'))}</button><button onClick={() => onPanel(null)}>{t(l('接着玩', 'Stay'))}</button></div>}
    </div>
  )
}
/** the first time somebody opens it, it explains itself */
export const firstTime = (key: string): Panel => { try { if (localStorage.getItem(key)) return null; localStorage.setItem(key, '1') } catch { /* it will explain itself again */ } return 'help' }
/** so many times a second, the numbers on the glass are brought up to date */
export function useBeat(ms = 120) { const [, set] = useState(0); useEffect(() => { const id = window.setInterval(() => set((n) => n + 1), ms); return () => window.clearInterval(id) }, [ms]) }
