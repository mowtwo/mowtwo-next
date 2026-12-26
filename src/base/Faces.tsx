import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Frame } from './acts'
import type { FormId, Game, HeroId } from './game'
import type { GuestId } from './guests'
import { faceOf, Hero } from './Hero'
import { unmasked } from './seethrough'

/**
 * The two portraits in the corner, alive: whoever you look like now, large, and whoever
 * the change key brings, small. Drawn straight onto the big picture, in the two holes the corner leaves for them.
 */
export const holes: { big: HTMLElement | null; small: HTMLElement | null } = { big: null, small: null }
type Who = HeroId | FormId | GuestId
const { sin, max, floor } = Math
const DOWN: [number, number] = [0.06, 0.16]
/** what a face gets up to when nothing is happening */
function idle(t: number): Frame {
  const [n, u] = [floor(t / 5), t % 5]
  const k = u < 1.6 ? sin((u / 1.6) * Math.PI) : 0
  const look = sin(t * 0.7) * 0.22
  if (k && n % 4 === 1) return { head: [0.32 * k, look], turn: 0.1, arms: [DOWN, DOWN], legs: [[0, 0], [0, 0]] }
  if (k && n % 4 === 2) return { head: [-0.1, look + 0.75 * k], turn: 0.35 * k, arms: [DOWN, DOWN], legs: [[0, 0], [0, 0]] }
  if (k && n % 4 === 3) return { head: [-0.12 * k, sin(t * 16) * 0.12 * k], y: 0.05 * k, arms: [[-2.6 * k, 0.3], DOWN], legs: [[0, 0], [0, 0]] }
  return { head: [sin(t * 1.1) * 0.05, look], turn: sin(t * 0.45) * 0.14, arms: [DOWN, DOWN], legs: [[0, 0], [0, 0]] }
}
function mood(g: Game, t: number): Frame {
  // it hurts, it shouts, it cheers
  if (g.area.side && g.side.sore < 0.45) return { lean: -0.3, head: [-0.4, sin(t * 40) * 0.2], arms: [[-0.9, 0.9], [-0.9, 0.9]], legs: [[0, 0], [0, 0]] }
  if (g.cast || (g.area.side && g.side.move)) return { lean: 0.22, y: sin(t * 45) * 0.012, turn: 0.3, head: [0.12, -0.2], arms: [[-1.5, 0], [0.6, 0.3]], legs: [[0, 0], [0, 0]] }
  if (g.pace > 0.3) return { lean: 0.1, y: Math.abs(sin(g.stride)) * 0.05, turn: sin(g.stride) * 0.12, head: [0, sin(t * 0.7) * 0.1], arms: [[sin(g.stride) * 0.7, 0.1], [-sin(g.stride) * 0.7, 0.1]], legs: [[0, 0], [0, 0]] }
  return idle(t)
}
function useBooth(id: Who, mode: number) {
  return useMemo(() => {
    const scene = new THREE.Scene()
    const key = new THREE.DirectionalLight('#fff4e4', 2.6)
    key.position.set(2.2, 3.4, 5)
    const rim = new THREE.DirectionalLight('#7fc8ff', 2.4)
    rim.position.set(-3, 2.4, -3)
    scene.add(key, rim, new THREE.HemisphereLight('#dcebff', '#4a4258', 1.5))
    // far off, with a long lens: nobody has a big nose
    const { y, size } = faceOf(id, mode)
    const cam = new THREE.PerspectiveCamera(9, 1, 1, 60)
    const far = (max(0.42, size) * 1.42) / (2 * Math.tan((4.5 * Math.PI) / 180))
    cam.position.set(far * 0.3, y + far * 0.05, far * 0.95)
    cam.lookAt(0, y - size * 0.06, 0)
    return { scene, cam }
  }, [id, mode])
}
function Booth({ game, id, mode, hole }: { game: Game; id: Who; mode: number; hole: 'big' | 'small' }) {
  const { scene, cam } = useBooth(id, mode)
  const { gl, scene: world } = useThree()
  const box = useRef<{ at: number; el: HTMLElement | null; x: number; y: number; w: number; h: number }>({ at: 0, el: null, x: 0, y: 0, w: 0, h: 0 })
  /** 0 not asked, 1 being made ready, 2 can be drawn without anybody waiting for it */
  const stage = useRef({ scene, n: 0 })
  const back = useMemo(() => new THREE.Color(hole === 'big' ? '#1b2a4a' : '#26304a'), [hole])
  useFrame(() => {
    const el = holes[hole]
    if (!el) { box.current.el = null; return }
    const b = box.current
    const now = performance.now()
    // where the hole is: it hardly ever moves
    if (b.el !== el || now - b.at > 400) {
      const [r, c] = [el.getBoundingClientRect(), gl.domElement.getBoundingClientRect()]
      Object.assign(b, { at: now, el, x: r.left - c.left, y: c.bottom - r.bottom, w: r.width, h: r.height })
    }
    if (b.w < 8) return
    scene.environment = world.environment
    scene.environmentIntensity = world.environmentIntensity
    const [target, clear, alpha] = [gl.getRenderTarget(), gl.getClearColor(new THREE.Color()), gl.getClearAlpha()]
    const [port, auto, tone] = [gl.getViewport(new THREE.Vector4()), gl.autoClear, gl.toneMapping]
    gl.setRenderTarget(null)
    gl.autoClear = false
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.setViewport(b.x, b.y, b.w, b.h)
    gl.setScissor(b.x, b.y, b.w, b.h)
    gl.setScissorTest(true)
    gl.setClearColor(back, 1)
    gl.clear(true, true, true)
    const s = stage.current
    if (s.scene !== scene) { s.scene = scene; s.n = 0 }
    if (!s.n) {
      let any = false
      scene.traverse((o) => { any ||= (o as THREE.Mesh).isMesh })
      if (any) { s.n = 1; const go = () => { if (stage.current.scene === scene) stage.current.n = 2 }; gl.compileAsync(scene, cam).then(go, go) }
    }
    if (s.n > 1) unmasked(() => gl.render(scene, cam))
    gl.setScissorTest(false)
    gl.setViewport(port)
    gl.setClearColor(clear, alpha)
    gl.toneMapping = tone
    gl.autoClear = auto
    gl.setRenderTarget(target)
  }, 5)
  return createPortal(<Suspense fallback={null}><Hero key={id + mode} id={id} mode={mode} pose={(g, t) => { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); return { pace: 0, frame: mood(game, t + (hole === 'small' ? 7 : 0)) } }} /></Suspense>, scene)
}
export function Faces({ game, self, plain, form, mode, next, nextMode }: { game: Game; self: HeroId | GuestId; /** what they wear when not changed */ plain: number; form: FormId | null; mode: number; /** who is waiting to come out */ next: FormId | null; nextMode: number }) {
  return (
    <>
      {/* somebody new, a new booth: a portal does not move house */}
      <Booth key={`big-${form ?? self}-${form ? mode : plain}`} game={game} id={form ?? self} mode={form ? mode : plain} hole="big" />
      {form ? <Booth key={`small-${self}-${plain}`} game={game} id={self} mode={plain} hole="small" /> : next && <Booth key={`next-${next}-${nextMode}`} game={game} id={next} mode={nextMode} hole="small" />}
    </>
  )
}
