import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { isOut, swingOf } from './blades.ts'
import type { FighterId } from './friends3d'
import type { FormId, Game, HeroId } from './game'
import type { GuestId } from './guests'
import { bare, parts } from './Hero'
import { isBig, Thing } from './Held'
import type { ItemId } from './items'
import { block, type G, hull, prism, put } from './shape'
import type { WarId } from './war/looks'

/**
 * What you see of yourself through your own eyes. Not the arms of the figure everybody else sees: a pair made to be
 * looked at from here, with a forearm, a palm and fingers that close, through a lens of their own, so that running
 * (which widens the picture) does not stretch them, and so near that no wall ever comes between.
 * Your body below is the figure itself, without its head and arms: see `own` in Hero.
 */
const [LENS, NEAR] = [54, 0.42]
const { PI, sin, cos, tan, min, max, abs, exp } = Math
const CALM = window.matchMedia('(prefers-reduced-motion: reduce)')

type Dress = { sleeve: string; cuff: string; hand: string; claw: boolean }
/** what they are wearing, read off the arm they have */
function dressOf(id: string, mode: number): Dress {
  const arm = parts(id as HeroId, mode).look.arm(1).map((g) => {
    g.computeBoundingBox()
    const { min: a, max: b } = g.boundingBox!
    const c = g.getAttribute('color')
    return { y: (a.y + b.y) / 2, tall: b.y - a.y, big: (b.x - a.x) * (b.y - a.y) * (b.z - a.z), low: a.y, c: '#' + new THREE.Color(c.getX(0), c.getY(0), c.getZ(0)).getHexString() }
  }).sort((p, q) => q.y - p.y)
  if (!arm.length) return { sleeve: '#c8d2dc', cuff: '#5b6470', hand: '#5b6470', claw: false }
  const upper = arm.filter((a) => a.y > -0.19)
  const lower = arm.filter((a) => a.y <= -0.19).sort((p, q) => q.big - p.big)
  const sleeve = (upper.length ? upper : arm).reduce((p, q) => (q.tall > p.tall ? q : p)).c
  const hand = (lower.filter((a) => a.y < -0.25)[0] ?? arm[arm.length - 1]).c
  return { sleeve, hand, cuff: lower.find((a) => a.c !== hand && a.c !== sleeve)?.c ?? hand, claw: arm[arm.length - 1].low < -0.44 }
}
const darker = (c: string) => '#' + new THREE.Color(c).multiplyScalar(0.62).getHexString()
/** the right one; the left is its mirror. It lies palm down, fingers to -Z, the wrist at 0 */
function build(d: Dress) {
  const bone = (l: number, w: number) => put(hull([[w * 0.5, 0.011, 0], [w * 0.5, -0.01, 0], [w * 0.42, 0.009, -l], [w * 0.42, -0.009, -l]]), d.hand)
  const tip = (l: number, w: number) => (d.claw ? put(hull([[w * 0.42, 0.009, 0], [w * 0.42, -0.009, 0], [0, -0.012, -l * 1.7]]), '#e8ecf0') : put(hull([[w * 0.42, 0.009, 0], [w * 0.42, -0.009, 0], [w * 0.3, 0.005, -l], [w * 0.3, -0.007, -l]]), d.hand))
  const row = (f: (x: number, k: number) => G[]) => mergeGeometries([-1, 0, 1].flatMap((i) => f(0.008 + i * 0.0235, 1 - abs(i) * 0.1 - (i > 0 ? 0.08 : 0))))
  return {
    arm: mergeGeometries([
      // sleeve, widening towards the elbow, a seam along it, a cuff, a wrist
      put(hull([[0.036, 0.03, 0.06], [0.036, -0.028, 0.06], [0.058, 0.05, 0.4], [0.058, -0.045, 0.4]]), d.sleeve), put(block(0.02, 0.012, 0.24, 0.003), darker(d.sleeve), [0, 0.041, 0.22], 1, [-0.06, 0, 0]),
      put(hull([[0.044, 0.036, 0.025], [0.044, -0.034, 0.025], [0.047, 0.039, 0.085], [0.047, -0.037, 0.085]]), d.cuff), put(prism(0.026, 0.028, 0.05, 8), darker(d.hand), [0, 0, 0.012], 1, [PI / 2, 0, 0]),
      // the back of the hand and the heel of the thumb
      put(hull([[0.032, 0.016, 0], [0.032, -0.014, 0], [0.047, 0.014, -0.075], [0.047, -0.014, -0.075], [0.04, 0.02, -0.045]]), d.hand), put(block(0.062, 0.008, 0.045, 0.003), d.cuff, [0.002, 0.0205, -0.042]),
      put(hull([[0.014, 0.012, 0.012], [0.014, -0.016, 0.012], [0.012, 0.008, -0.03], [0.012, -0.016, -0.03]]), d.hand, [-0.036, -0.004, -0.024], 1, [0, 0.5, 0]),
    ]),
    thumb: mergeGeometries([bone(0.032, 0.024), tip(0.026, 0.024).translate(0, 0, -0.032)]),
    index: [bone(0.04, 0.0225), tip(0.036, 0.0225)],
    row: [row((x, k) => [bone(0.04 * k, 0.0225).translate(x, 0, 0)]), row((x, k) => [tip(0.036 * k, 0.0225).translate(x, 0, (1 - k) * 0.04)])],
  }
}
/** how far the fingers are closed: index, the others, thumb */
type Hand = { at: [number, number, number]; turn: [number, number, number]; close: [number, number, number] }
const mixed = (a: number, b: number, k: number) => a + (b - a) * k
const eased = (v: number) => v * v * (3 - 2 * v)
/** what this hand is about, i 0 for the right: where the wrist is, which way it faces, how closed it is */
function doing(game: Game, i: number, held: ItemId | undefined, lift: boolean, t: number, wide: number): Hand {
  const s = i ? -1 : 1
  const w = game.stride + (i ? PI : 0)
  const run = game.run ? game.pace : 0
  // at rest they hang just inside the picture; a step swings them; at a run they pump
  const h: Hand = {
    at: [s * (0.2 - run * 0.03) * wide, -0.225 + sin(t * 1.7 + i) * 0.003 + sin(w) * (0.008 * game.pace + 0.028 * run) + run * 0.03, -0.5 - sin(w) * (0.018 * game.pace + 0.07 * run)],
    turn: [0.24 + run * 0.18 + sin(w) * run * 0.16, s * 0.3, s * (-0.45 - run * 0.6)],
    close: [0.32 + run * 0.95, 0.42 + run * 0.95, 0.3 + run * 0.5],
  }
  if (lift) return { at: [s * 0.185, -0.225 + sin(w) * 0.01 * game.pace, -0.52], turn: [0.3, s * 0.12, s * -1.7], close: [0.25, 0.3, 0.1] }
  if (held) Object.assign(h, { at: [s * 0.2 * wide, -0.175 + sin(w) * 0.012 * game.pace, -0.5], turn: [0.34, s * 0.16, s * -1.38], close: [1.35, 1.42, 0.75] } satisfies Hand)
  if (game.swim || (game.area.deep && game.sea.swims)) {
    // breast stroke: out, round, and forward again
    const u = (t * (0.45 + game.pace * 0.5)) % 1
    const [out, back] = [sin(min(1, u / 0.6) * PI), eased(min(1, u / 0.6))]
    return { at: [s * (0.07 + out * 0.3), -0.13 - out * 0.05, -0.66 + (u < 0.6 ? back * 0.3 : (1 - eased((u - 0.6) / 0.4)) * 0.3)], turn: [0.05, s * (0.1 - out * 0.9), s * (-0.2 - out * 0.7)], close: [0.12, 0.12, 0.1] }
  }
  if (game.up) return { at: [s * 0.31, -0.19 + sin(t * 1.3 + i) * 0.01, -0.5], turn: [0.1, s * -0.35, s * 0.2 + sin(t * 2.1) * 0.05], close: [0.1, 0.16, 0.05] }
  if (game.hop.y > 0.02) { const k = min(1, game.hop.y * 2.5); h.at[1] += 0.06 * k; h.at[0] += s * 0.05 * k; h.turn[2] += s * 0.2 * k; if (!held) h.close = [0.15, 0.2, 0.1] }
  return h
}
/** gestures you make on purpose, while they last */
function acting(game: Game, i: number, h: Hand, held: ItemId | undefined, t: number): Hand {
  const s = i ? -1 : 1
  const u = (performance.now() - game.reached) / 460
  // reaching for something: out to the middle of the picture, one finger first, and back
  if (!i === !held && u < 1) { const k = sin(eased(u) * PI); h.at = [mixed(h.at[0], s * 0.08, k), mixed(h.at[1], -0.1, k), mixed(h.at[2], -0.74, k)]; h.turn = [mixed(h.turn[0], 0.3, k), mixed(h.turn[1], s * 0.5, k), mixed(h.turn[2], s * -0.5, k)]; h.close = [mixed(h.close[0], 0.05, k), mixed(h.close[1], 1.25, k), mixed(h.close[2], 0.7, k)] }
  const swing = swingOf(held)
  if (swing) { h.at[0] -= s * max(0, swing) * 0.2; h.at[1] += swing < 0 ? -swing * 0.13 : -swing * 0.05; h.at[2] -= max(0, swing) * 0.16; h.turn[0] += swing < 0 ? -swing * 0.8 : -swing * 1.1; h.turn[1] += s * max(0, swing) * 0.7 }
  if (game.cast) { const k = min(1, game.cast.t * 5); return { at: [mixed(h.at[0], s * 0.09, k), mixed(h.at[1], -0.12, k) + sin(t * 63) * 0.003 * k, mixed(h.at[2], -0.66, k)], turn: [mixed(h.turn[0], 1.15, k), s * 0.1, s * -0.15], close: [0.08, 0.1, 0] } }
  if (game.act) {
    const k = min(1, game.act.t * 5)
    if (game.act.id === 'clap' || game.act.id === 'cheer') { const c = abs(sin(game.act.t * 9)); return { at: [s * (0.03 + c * 0.1), mixed(h.at[1], -0.06, k), -0.56], turn: [0.75, s * 0.2, s * -1.35], close: [0.08, 0.08, 0.1] } }
    if (i === 0) return { at: [mixed(h.at[0], 0.2, k), mixed(h.at[1], -0.02, k), -0.56], turn: [1.35, 0, sin(game.act.t * 9) * 0.4 * k], close: [0.05, 0.08, 0] }
  }
  return h
}
/** the wheel, or the handlebar, of what you are driving */
const BARS = ['bike', 'scoot', 'share']
const WHEEL = () => mergeGeometries([put(new THREE.TorusGeometry(0.15, 0.015, 6, 28).toNonIndexed(), '#16181e', [0, 0, 0]), put(prism(0.045, 0.05, 0.03, 10), '#2a2e38', [0, 0, 0], 1, [PI / 2, 0, 0]), ...[0, 2.2, -2.2].map((a) => put(block(0.026, 0.11, 0.012, 0.003), '#2a2e38', [sin(a) * -0.09, -cos(a) * 0.09, 0], 1, [0, 0, -a]))])
const BAR = () => mergeGeometries([put(prism(0.012, 0.012, 0.5, 8), '#8a94a4', [0, 0, 0], 1, [0, 0, PI / 2]), ...[1, -1].map((s) => put(prism(0.018, 0.018, 0.1, 8), '#16181e', [s * 0.22, 0, 0], 1, [0, 0, PI / 2])), put(prism(0.07, 0.06, 0.03, 12), '#2a2e38', [0, 0.05, -0.02], 1, [1, 0, 0])])

export function OwnArms({ id, mode = 0, held, game }: { id: HeroId | FormId | GuestId | FighterId | WarId; mode?: number; held: ItemId[]; game: Game }) {
  const [root, both, wheel, bar] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  const wrists = useRef<(THREE.Group | null)[]>([])
  const bits = useRef<Record<string, THREE.Object3D | null>>({})
  const four = !!parts(id, mode).look.four
  const made = useMemo(() => build(dressOf(id, mode)), [id, mode])
  const rims = useMemo(() => ({ wheel: WHEEL(), bar: BAR() }), [])
  const now = useRef({ yaw: 0, pitch: 0, dx: 0, dy: 0, steer: 0, drop: 0, last: 0, hands: [0, 1].map((): Hand => ({ at: [0, -0.6, -0.4], turn: [0, 0, 0], close: [0.4, 0.4, 0.3] })) })
  useFrame(({ camera, clock }, delta) => {
    const g = root.current
    if (!g || !both.current) return
    const cam = camera as THREE.PerspectiveCamera
    const n = now.current
    const dt = min(0.05, delta)
    const car = game.ride ? game.car : null
    g.visible = game.view === 'first' && !game.close && !game.hidden && !game.away && !game.morph && !game.shroom && !four && !game.area.drive && !game.flight && !game.bed && (!game.ride || (!!car && car !== 'roll' && car !== 'tank'))
    const yaw = game.look.yaw
    if (!g.visible) { n.yaw = yaw; n.pitch = game.look.pitch; for (const h of n.hands) h.at[1] = -0.6; return }
    g.position.copy(cam.position)
    g.quaternion.copy(cam.quaternion)
    // a lens of their own: the same size whatever the picture does, and pulled in close without looking any different
    const k = tan((cam.fov * PI) / 360) / tan((LENS * PI) / 360)
    both.current.scale.set(NEAR * k, NEAR * k, NEAR)
    // they come round a little after the eyes, and settle
    const calm = CALM.matches ? 0.25 : 1
    const turn = Math.atan2(sin(yaw - n.yaw), cos(yaw - n.yaw))
    n.yaw = yaw - turn * exp(-dt * 13)
    n.pitch += (game.look.pitch - n.pitch) * (1 - exp(-dt * 13))
    n.dx += (THREE.MathUtils.clamp(turn, -0.35, 0.35) - n.dx) * min(1, dt * 16)
    n.dy += (THREE.MathUtils.clamp(game.look.pitch - n.pitch, -0.3, 0.3) - n.dy) * min(1, dt * 16)
    // up in the air they float a little; coming down they sink
    const up = game.hop.y
    n.drop += ((up - n.last) / max(dt, 0.004) * -0.006 - n.drop) * min(1, dt * 14)
    n.last = up
    both.current.position.set(n.dx * 0.1 * calm, (n.dy * 0.1 + THREE.MathUtils.clamp(n.drop, -0.03, 0.03)) * NEAR * calm, 0)
    both.current.rotation.set(n.dy * 0.16 * calm, 0, n.dx * 0.12 * calm)
    const t = clock.elapsedTime
    const lift = !car && held.length > 0 && isBig(held[0])
    n.steer += (THREE.MathUtils.clamp(turn * 9, -1.5, 1.5) - n.steer) * min(1, dt * 7)
    const bars = !!car && BARS.includes(car)
    if (wheel.current) { wheel.current.visible = !!car && !bars; wheel.current.rotation.set(-0.42, 0, n.steer) }
    if (bar.current) { bar.current.visible = bars; bar.current.rotation.set(0, n.steer * 0.25, 0) }
    n.hands.forEach((h, i) => {
      const o = wrists.current[i]
      if (!o) return
      const s = i ? -1 : 1
      const item = car ? undefined : held[i ? 1 : 0]
      let to: Hand
      if (car) {
        // ten to two, and round with it
        const a = (bars ? 0 : 0.32) * s + (bars ? 0 : n.steer)
        const [cx, cy] = bars ? [s * 0.22, -0.2] : [cos(a) * 0.15 * s, -0.215 + sin(a) * 0.15 * s]
        to = { at: [cx, cy - (bars ? -0.02 : 0.02), bars ? -0.46 : -0.445], turn: bars ? [0.1, 0, 0] : [0.55, s * -0.1, s * -0.75], close: [1.2, 1.3, 0.8] }
      } else to = acting(game, i, doing(game, i, item, lift, t, min(1, cam.aspect * 1.25)), item, t)
      const q = 1 - exp(-dt * (car || swingOf(item) || performance.now() - game.reached < 460 ? 30 : 12))
      for (const f of ['at', 'turn', 'close'] as const) for (let j = 0; j < 3; j++) h[f][j] += (to[f][j] - h[f][j]) * q
      o.position.set(...h.at)
      o.rotation.set(h.turn[0], h.turn[1], h.turn[2], 'YXZ')
      const b = (name: string) => bits.current[name + i]
      b('i')?.rotation.set(-h.close[0], 0, 0); b('j')?.rotation.set(-h.close[0] * 1.1, 0, 0)
      b('r')?.rotation.set(-h.close[1], 0, 0); b('s')?.rotation.set(-h.close[1] * 1.1, 0, 0)
      b('t')?.rotation.set(-h.close[2] * 0.6, 0.75 - h.close[2] * 0.9, 0)
      const thing = b('x')
      if (thing) thing.visible = !isOut(item)
    })
  })
  const on = (name: string, i: number) => (o: THREE.Object3D | null) => void (bits.current[name + i] = o)
  const Bit = (g: G) => <mesh geometry={g} material={bare} frustumCulled={false} />
  return (
    <group ref={root} visible={false}>
      <group ref={both}>
        <mesh ref={wheel} geometry={rims.wheel} material={bare} position={[0, -0.215, -0.5]} visible={false} frustumCulled={false} />
        <mesh ref={bar} geometry={rims.bar} material={bare} position={[0, -0.2, -0.55]} visible={false} frustumCulled={false} />
        {[0, 1].map((i) => (
          <group key={i} ref={(o) => void (wrists.current[i] = o)}>
            <group scale={[i ? -1 : 1, 1, 1]}>
              {Bit(made.arm)}
              <group ref={on('t', i)} position={[-0.043, -0.006, -0.045]}>{Bit(made.thumb)}</group>
              <group ref={on('i', i)} position={[-0.036, 0, -0.072]}>{Bit(made.index[0])}<group ref={on('j', i)} position={[0, 0, -0.04]}>{Bit(made.index[1])}</group></group>
              <group ref={on('r', i)} position={[0.004, 0, -0.074]}>{Bit(made.row[0])}<group ref={on('s', i)} position={[0, 0, -0.04]}>{Bit(made.row[1])}</group></group>
            </group>
            {/* in the fist, whichever way the fist is turned: up out of it, facing away from you */}
            {held[i ? 1 : 0] && !isBig(held[0]) && <group ref={on('x', i)} position={[0, -0.038, -0.085]} rotation={[0, 0, (i ? -1 : 1) * 1.38]}><group rotation={[0.12, PI, (i ? -1 : 1) * 0.16]} scale={0.4}><Thing id={held[i ? 1 : 0]} near /></group></group>}
          </group>
        ))}
        {held[0] && isBig(held[0]) && <group position={[0, -0.27, -0.66]} rotation={[0.12, PI, 0]} scale={0.3}><Thing id={held[0]} near /></group>}
      </group>
    </group>
  )
}
