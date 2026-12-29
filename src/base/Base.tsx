import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import type { EffectComposer as EffectComposerImpl } from 'postprocessing'
import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import * as THREE from 'three'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { BASE_SEO } from '../data/seo'
import { AREAS, setCrew, STARS } from './areas/rules'
import { FLIGHT, struck, THROWN } from './blades.ts'
import { Strikes, STUCK } from './Strikes'
import { ARMS, CALLS, CLUES, COMBO_CLUES, known, PAIRS, RUSH, TRICKS } from './numbers'
import { type Toss, OPEN, Shift, Tossed } from './Carrier'
import { type Modes, nextShape, shapeOf, SHAPES } from './shapes'
import { helpOf } from './pals'
import { add, best, colorOf, drop as dropMon, type Mon, monOf, nameOf as monName, place, type Roster, type Saddle, saddleOf, stageOf as monStage, teach, teamOf } from './mon'
import { about as levelNear, AGAIN, fed, FIRST_LV, hatch, party, RIVALS, spoils, stray, teamOfRival } from './meet'
import type { MonWar } from './monwar'
import { AWAY, regionAt } from './wildland'
import { Wilds } from './Wilds'
import { book, count, type FightId } from './stats'
import { WarPal } from './war/pal'
import type { Ground } from './play/Mon3d'
import type { Report } from './play/MonFight'
import { First, type PalTab, PalsPanel } from './PalsPanel'
import { DISHES, type FishId, hooked, sizeOf } from './fishing'
import { Kitchen } from './Kitchen'
import { Reeling } from './Reeling'
import { ROPE_PRIZES } from './beat'
import { Conduct, RopeHud } from './Conduct'
import { PEOPLE } from './people'
import { CrewPanel } from './CrewPanel'
import { Status, waysOf, nextOf } from './Status'
import { Light } from './areas/light'
import Ship from './areas/Ship'
import Arcade from './arcade/Arcade'
import { CASINGS, readCasing, saveCasing } from './arcade/casing'
import { linkTo, readLink } from './link'
import { Machine } from './arcade/machine'
import { air, blow, clockText, mine, WEATHER_NAME, type Weather, WEATHERS } from './air'
import { type AreaId, type Block, boxOf, CHANGES, type CardId, type Close, closeOf, type FormId, Game, type HeroId, MORPH, HEROES, type Prop, type Spot, type View } from './game'
import { Small } from './Small'
import { Helper } from './Helper'
import { ahead, Hero, maskFor, skin, DIVING } from './Hero'
import { OwnArms } from './Own'
import { drop, GRADES, MOOS } from './arena'
import { add as gain, build, JUNK, MATS, WISH } from './craft'
import { type Clash, FOES, prize } from './clash'
import { Duel } from './Duel'
import { DISH, PLAYERS } from './street'
import { SCROLLERS } from './side'
import { SideHud } from './SideHud'
import { kitFor, KITS as MOVES_OF } from './kits'
import { type Cast, goes, styleOf } from './sign'
import { RaceHud } from './RaceHud'
import { SeaHud } from './SeaHud'
import { carOf, type Guest, type GuestId } from './guests'
import { type ActId, ACTS, frameOf } from './acts'
import { type ArmId, ARMS as RACK, ARMS_IDS } from './war/arms'
import { personOf } from './war/kinds'
import type { ModeId } from './war/modes'
import { FeastHud, FeastShow } from './Feasting'
import { ASK, type FeastCue, IN } from './feast'
import { type Cue, riteOf, stageOf } from './rites'
import { CARD_TABLES } from './play/where'
import { CardTable } from './play/CardTable'
import { PASSIVE, GEAR, type GearId, isVehicle, RIDE, type Vehicle } from './gear'
import { hush as softly, MOTOR, nextLamp, Revs } from './motor'
import { Notice, useNotices } from './Notices'
import { type Trip, TRIPS } from './news'
import { GearInUse, roll, tumble } from './Ride'
import { Faces } from './Faces'
import { keepSize, MiniMap, SIZES, sizeWas } from './MiniMap'
import { Effects } from './Effects'
import { StarMap } from './StarMap'
import { Anywhere, Moves } from './Tools'
import { type DeepNews, FISHES, SURFACE } from './deep'
import { BAR, type CarId, CAR, CARS, FORFEIT, type RaceNews } from './race'
import { aidOf } from './ridealong'
import { BankPanel } from './BankPanel'
import { unset } from './clock'
import { ClockPanel } from './ClockPanel'
import { Quest } from './Quest'
import { DarePanel } from './DarePanel'
import { boutOf, legNo, type Way, yardOf } from './dare'
import { boon as boonOf, boonSay, spend } from './boon'
import { CLANS, clanOf, giftOf } from './clans'
import { CORE, CORE_PAYS, goldLines, golds, KINDLED, litLines, markOf, ripe, second, SPARK, WAKING } from './tale'
import { Aim as Beam } from './areas/Beacons'
import { stroll } from './road'
import { TRACKS } from './tracks'
import type { Sound } from './life'
import { type FindId, FINDS, pickOf } from './finds'
import { odd, type OddId, REST as TIRED } from './odd'
import { Wild } from './Wild'
import { Lens } from './pics'
import { BOXES, COINS, DEN, type Button, type SideNews } from './sideways'
import { VILLAINS } from './dark'
import { craft, HOUSE, KITS, lay, mined, ORES } from './planet'
import { Capped } from './areas/Life'
import { FORMS } from './forms'
import { Morph } from './Morph'
import { Pet } from './Pet'
import { type App, Phone, type Answer, type Station } from './Phone'
import { fitDpr, IDLE_FPS, paceFor, POWERS, readPower, SPEC, strained, tempo, writePower } from './power'
import { useCloud } from './cloud'
import { buy, chore, DECOR, errands, farmed, findMoon, found, land, type News, rainOn, shake, stew } from './life'
import { BOONS, type Did, DOG, feed, levelOf, nextPlot, reclaim, ripeAt, SEED, type SeedId, sell, sow, span, spent, pluck, tend, tendAll, visit, woesOf } from './farm'
import { FarmPanel, type FarmTab } from './FarmPanel'
import { Mouthful, Stray } from './Eating'
import { TRICK } from './trick'
import { POUND } from './ball'
import { type Cash, FULL_PURSE, lasts, Storm, WORTH } from './cash'
import { HURRY, LONG, SAID } from './climb'
import { Money } from './Money'
import { PJ } from './friends3d'
import type { Folk } from './cast'
import { BITS, type Find, PRIZES, ten, WAKE } from './fall'
import { known as met, refresh, remember } from './known'
import { matePic, mug, photo as photoOf, shot } from './things'
import type { G } from './shape'
import { Match } from './war/match'
import { type Sky, Wish, WishSky } from './Wish'
import { DOWN, Grove, HAUL, MOST, type Tree } from './trees'
import { TreePick, Trees } from './Grove'
import { FAR, Legion, postsFor, REST, type Shell } from './legion'
import { LegionShow } from './LegionShow'
import { Sins } from './sins'
import { mayNot, type Want } from './states'
import { ownOf } from './war/own'
import { SinLeft, SinWheel } from './SinWheel'
import { FOLK } from './gold'
import { DOCKS, OUT } from './flight'
import { Pack } from './Pack'
import { Watch } from './Watch'
import { useRobot } from '../robot/Robot'
import { gather, warm } from './warm'
import { wear, worn } from './wrist'
import { MATES } from './dorm'
import { DINERS } from './canteen'
import { type HallId, STAFF } from './halls'
import { PUPILS } from './lesson'
import { READERS } from './library'
import { STUDIO } from './studio'
import { CAMPUS, LOWS } from './peak'
import { COURTS, FANS } from './stadium'
import { Run } from './play/run'
import { Door, type DoorKind, doorOf } from './Door'
import { TENANTS } from './rooms'
import { LEAGUE } from './league'
import { under } from './areas/sky'
import { installSeeThrough, lookAtAll, lookPast } from './seethrough'
import { Range, type ToyId, TOYS } from './war/toys'
import { RangeHud, ToyShow } from './war/ToyShow'
import './war/toys.css'
import { bound, wornBy } from './mate'
import type { MatePic } from './MatePage'
import { readSave, sameGame, type Save, writeSave } from './save'
import SavePanel from './SavePanel'
import { floorAt, Sfx } from './sfx'
import Loading from './Loading'
import { Aim } from './Aim'
import { Pocket, type Tool } from './Bag'
import { Props, VOID } from './Held'
import { DRAWS, roomOf, drop as lose, isArm, GIFT, hold, type ItemId, ITEMS, take, PEACH, STILL, unpack } from './items'
import './bag.css'
import { danceTune, tuneFor } from './tunes'
import { BOSS, CLASH, SLACKERS } from './fairy'
import './base.css'
import './hud.css'

/**
 * The secret base: a teleport deck and the places it reaches. One set of models, three ways to
 * see it: from above like an old web game, over the shoulder, or through the eyes.
 */
const BagPanel = lazy(() => import('./BagPanel'))
const Room = lazy(() => import('./areas/Room'))
const Isle = lazy(() => import('./areas/Isle'))
const Rehearsal = lazy(() => import('./Rehearsal'))
const Quay = lazy(() => import('./areas/Quay'))
const Cards = lazy(() => import('./areas/Cards'))
const CityStreets = lazy(() => import('./areas/City'))
const Planet = lazy(() => import('./areas/Planet'))
const Gold = lazy(() => import('./areas/Gold'))
const Fairy = lazy(() => import('./areas/Fairy'))
const Toys = lazy(() => import('./areas/Toys'))
const Peak = lazy(() => import('./areas/Peak'))
const Farm = lazy(() => import('./areas/Farm'))
const Foot = lazy(() => import('./areas/Foot'))
const Lesson = lazy(() => import('./areas/Lesson'))
const Canteen = lazy(() => import('./areas/Canteen'))
const Library = lazy(() => import('./areas/Library'))
const Studio = lazy(() => import('./areas/Studio'))
const Halls = lazy(() => import('./areas/Halls'))
const Dorm = lazy(() => import('./areas/Dorm'))
const B117 = lazy(() => import('./areas/B117'))
const Rooms = lazy(() => import('./areas/Rooms'))
const Toons = lazy(() => import('./areas/Toons'))
const Dark = lazy(() => import('./areas/Dark'))
const Street = lazy(() => import('./areas/Street'))
const SideWorld = lazy(() => import('./areas/SideWorld'))
const DeepSea = lazy(() => import('./areas/DeepSea'))
const RoadWorld = lazy(() => import('./areas/RoadWorld'))
const ArenaGround = lazy(() => import('./areas/Arena'))
const Partners = lazy(() => import('./areas/Partners'))
const Table = lazy(() => import('./play/Table'))
const CastFx = lazy(() => import('./Burst'))
const Camera = lazy(() => import('./Camera'))
const Cheat = lazy(() => import('./Cheat'))
/** what the key beside the space bar is called here */
const COMMAND = typeof navigator !== 'undefined' && /Mac|iP/.test(navigator.platform) ? '⌘K' : '⌃K'
const Agent = lazy(() => import('./agent/Agent'))
const MonFight = lazy(() => import('./play/MonFight'))
const AutoChess = lazy(() => import('./play/AutoChess'))
const RiftPlay = lazy(() => import('./play/RiftPlay'))
const KitchenPlay = lazy(() => import('./play/KitchenPlay'))
const CellarPlay = lazy(() => import('./play/CellarPlay'))
const Emblem = lazy(() => import('./play/Emblem'))
const Field = lazy(() => import('./play/Field'))
const Score = lazy(() => import('./play/Score'))
const Stadium = lazy(() => import('./areas/Stadium'))
const Front = lazy(() => import('./war/Front'))
const WarPlay = lazy(() => import('./war/WarPlay'))
const Rifle = lazy(() => import('./war/Rifle'))

const VIEWS: { id: View; name: L; d: string }[] = [
  { id: 'classic', name: { en: 'Classic view', zh: '经典视角' }, d: 'M12 4 21 9 12 14 3 9ZM3 14l9 5 9-5' },
  { id: 'third', name: { en: 'Third person', zh: '第三人称' }, d: 'M12 8.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6ZM6 21v-4a6 6 0 0 1 12 0v4' },
  { id: 'first', name: { en: 'First person', zh: '第一人称' }, d: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z' },
]
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)
/* ----------------------------------------------------------- in 3D -- */

const HEAD = 1.25
/** how high the things you cannot walk through stand. One is measured per frame, so nobody notices. */
const TOPS = new Map<Block, number>()
const probe = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0), 0, 13)
function gauge1(game: Game, world: THREE.Object3D | null) {
  if (!world) return
  const b = game.area.blocks.find((q) => !TOPS.has(q))
  if (!b) return
  const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
  let top = 0
  for (const [dx, dz] of 'r' in b ? [[0, 0], [b.r * 0.6, 0]] : [[0, 0], [b.w * 0.35, 0], [-b.w * 0.35, 0]]) {
    probe.ray.origin.set(ox + b.x + dx, oy + 13, oz + b.z + dz)
    const parts: THREE.Object3D[] = []
    world.traverseVisible((o) => { if ((o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.Mesh).castShadow) parts.push(o) })
    top = Math.max(top, 13 - (probe.intersectObjects(parts, false)[0]?.distance ?? 13))
  }
  TOPS.set(b, top)
}
/** the camera would be inside something there */
function within(game: Game, x: number, y: number, z: number) {
  if (game.area.over?.(x, y, z)) return true
  for (const b of game.area.blocks) {
    if ((TOPS.get(b) ?? 0) + 0.15 < y) continue
    if ('r' in b ? Math.hypot(x - b.x, z - b.z) < b.r + 0.3 : Math.abs(x - b.x) < b.w / 2 + 0.3 && Math.abs(z - b.z) < b.d / 2 + 0.3) return true
  }
  return false
}
function Rig({ game, world, landed }: { game: Game; world: RefObject<THREE.Group | null>; landed: RefObject<boolean> }) {
  const v = useMemo(() => ({ at: new THREE.Vector3(), eye: new THREE.Vector3(), want: new THREE.Vector3(), look: new THREE.Vector3(), aim: new THREE.Vector3() }), [])
  const last = useRef<unknown>(null)
  const was = useRef(false)
  const neck = useRef({ y: 0, dip: 0, v: 0, air: 0, lean: 0, x: 0, z: 0 })
  useFrame(({ camera, size, gl }, dt) => {
    const cam = camera as THREE.PerspectiveCamera
    game.step(Math.min(dt, 0.05))
    const { area, view, look } = game
    const [ox, oy, oz] = area.origin ?? [0, 0, 0]
    v.at.set(ox + game.x, oy + game.height, oz + game.z)
    const tall = game.size
    // on a big map the shadows come along with you, a metre at a time so that they do not crawl
    const wide = area.half[0] > 16 && !area.sea && !game.war
    under.x = wide ? Math.round(game.x) : 0
    under.z = wide ? Math.round(game.z) : 0
    const slim = size.width / size.height < 0.8
    let fov = 60
    const near = game.close
    const head = Math.hypot(cam.position.x - v.at.x, cam.position.y - v.at.y - HEAD * tall, cam.position.z - v.at.z)
    // out of the way once the camera has come in, and until it has left again
    game.hidden = !!near && !near.you && (near.hide || !!near.fit || head < 4 * tall) ? true : game.hidden && head < 1.5 * tall && view !== 'first'
    if (near) {
      v.look.set(ox + near.look[0], oy + near.look[1], oz + near.look[2])
      if (near.fit) {
        fov = slim ? 60 : 40
        const { w, h, from } = near.fit
        const tan = Math.tan((fov / 2) * (Math.PI / 180))
        const far = Math.max(h / 2 / tan, w / 2 / (tan * (size.width / size.height)))
        v.want.copy(v.look).addScaledVector(v.aim.set(...from), far)
      } else {
        fov = near.fov ?? (slim ? 72 : 54)
        const [ex, ey, ez] = near.eye!
        v.want.set(ox + ex, oy + ey, oz + ez)
        if (near.self) { v.eye.set(v.at.x, v.at.y - game.ride, v.at.z); v.want.sub(v.eye).multiplyScalar(tall).add(v.eye); v.look.sub(v.eye).multiplyScalar(tall).add(v.eye) }
      }
    } else if (area.drive) {
      const r = game.race
      const foe = r.mode === 'meet' ? r.rival : null
      if (foe) {
        // both of them, from the side of the road
        const [mx, mz] = [(r.x + foe.x) / 2, (r.z + foe.z) / 2]
        const [dx, dz] = [foe.x - r.x, foe.z - r.z]
        const d = Math.max(1, Math.hypot(dx, dz))
        const far = Math.max(5.5, (d / 2 + 2.6) / Math.min(1.1, Math.tan(0.52) * (size.width / size.height)))
        v.look.set(mx, 0.7, mz)
        v.want.set(mx + (dz / d) * far, 2.6, mz - (dx / d) * far)
      } else {
        fov = (slim ? 72 : 62) + (r.fast ? 12 : 0)
        const far = slim ? 8.6 : 7.4
        // behind the car, looking a little into the bend
        const slope = Math.tan(r.tilt)
        v.want.set(r.x - Math.sin(r.yaw) * far, r.y + (slim ? 4.4 : 3.7) + slope * far * 0.8, r.z - Math.cos(r.yaw) * far)
        v.look.set(r.x + Math.sin(r.yaw) * 5, r.y + 1.3 - slope * 5, r.z + Math.cos(r.yaw) * 5)
      }
    } else if (area.side) {
      // straight from the side, a little ahead of you
      fov = 38
      // closer once it comes to blows, with both of you in the picture
      const duel = game.side.fighting && game.height < 4
      const far = duel ? (slim ? 12.5 : 9) : slim ? 19 : 14.5
      const seen = Math.tan((fov / 2) * (Math.PI / 180)) * (size.width / size.height) * far
      const under = game.height < -15
      const x = under ? THREE.MathUtils.clamp(game.x, seen > 11 ? -28.5 : -40.5 + seen, seen > 11 ? -28.5 : -16.5 - seen) : THREE.MathUtils.clamp(duel ? game.x + THREE.MathUtils.clamp((game.side.rival.x - game.x) / 2, -2.4, 2.4) : game.x + game.side.dir * (slim ? 0.6 : 1.4), seen - area.half[0] - 1, area.half[0] + 1 - seen)
      v.look.set(x, under ? DEN + 2.6 : Math.max(-7.5, game.height * (duel ? 0.4 : 1)) + (duel ? 1.35 : slim ? 1.2 : 2), 0)
      v.want.set(x, v.look.y + (under ? 0.5 : duel ? 0.6 : 1.3), far)
      if (Math.abs(cam.position.y - v.want.y) > 14 || Math.abs(cam.position.x - v.want.x) > 18) last.current = null
    } else if (view === 'classic') {
      fov = slim ? 34 : 26
      // follow, but stop at the edges so the place fills the screen
      const wide = Math.tan((fov / 2) * (Math.PI / 180)) * (size.width / size.height)
      // a room that nearly fits is shown whole: a picture that holds still is easier to click
      const d = (area.roof ? THREE.MathUtils.clamp((area.half[0] + 1) / wide, 21.5, slim ? 21.5 : 27) : slim ? 27 : 28) * tall
      const lim = (h: number, seen: number) => Math.max(0, h - seen)
      const halfW = wide * d
      const edge = area.sea && !game.swim && !game.up && game.x < 11.5 ? area.disc! + 1.4 : area.half[1]
      const lx = lim((area.sea && !game.swim && !game.up && game.x < 11.5 ? area.disc! + 1.4 : area.half[0]) + 0.6, halfW)
      v.look.set(ox + THREE.MathUtils.clamp(game.x, -lx, lx), oy + 0.9 * tall + (area.deep ? game.height : 0), oz + THREE.MathUtils.clamp(game.z, -(area.north ?? edge) + 5.4 * tall, (area.south ?? edge) - (area.roof ? 5.3 : 4.4) * tall) - (area.disc ? 2.6 : 0))
      const { yaw: round, up: tilt, zoom: near } = game.tip
      // turned or closer, it is you that should stay in the middle, not the room
      const mine = Math.min(1, Math.abs(round) * 1.6 + (1 - Math.min(1, near)) * 2.5)
      v.look.x += (ox + game.x - v.look.x) * mine
      v.look.z += (oz + game.z - v.look.z) * mine
      const flat = d * near * Math.sqrt(1 - tilt * tilt)
      v.want.set(v.look.x + Math.sin(round) * flat, v.look.y + d * near * tilt, v.look.z + Math.cos(round) * flat)
    } else {
      const c = Math.cos(look.pitch)
      v.aim.set(Math.sin(look.yaw) * c, -Math.sin(look.pitch), Math.cos(look.yaw) * c)
      v.eye.copy(v.at)
      v.eye.y += HEAD * tall
      if (view === 'first') {
        // a neck, not a tripod: a kerb is taken softly, a landing gives at the knees, a step goes up and a little to the side
        const n = neck.current
        const soft = CALM.matches ? 0.2 : 1
        const step = Math.min(dt, 0.05)
        n.y += (v.at.y - n.y) * (Math.abs(v.at.y - n.y) > 0.6 || last.current !== area.id ? 1 : 1 - Math.exp(-step * 16))
        const fell = n.air > 0.05 && game.hop.y <= 0 ? n.air : 0
        n.air = game.hop.y > 0 ? Math.max(n.air, game.hop.y) : 0
        n.v += (-n.dip * 210 - n.v * 19) * step - Math.min(1.5, fell * 1.1)
        n.dip += n.v * step
        const beat = game.pace * (game.run ? 1.5 : 1) * soft
        v.eye.y = n.y + (HEAD + 0.2 + (Math.abs(Math.sin(game.stride)) - 0.5) * 0.034 * beat + n.dip * soft) * tall
        const sway = Math.cos(game.stride) * 0.014 * beat * tall
        v.eye.x -= Math.cos(look.yaw) * sway
        v.eye.z += Math.sin(look.yaw) * sway
        // the head goes over a little when you step sideways
        const side = (game.x - n.x) * -Math.cos(look.yaw) + (game.z - n.z) * Math.sin(look.yaw)
        n.lean += (THREE.MathUtils.clamp(side / Math.max(step, 0.004) / 60, -0.02, 0.02) * soft - n.lean) * Math.min(1, step * 8)
        n.x = game.x
        n.z = game.z
        if (area.deep) v.eye.y = game.sea.out ? Math.max(SURFACE + 0.3, v.eye.y) : Math.min(SURFACE - 0.3, v.eye.y)
        fov = (slim ? 80 : 74) + (game.run ? 6 * game.pace : 0)
        v.want.copy(v.eye)
        v.look.copy(v.eye).add(v.aim)
      } else {
        let far = (slim ? look.zoom + 1 : look.zoom) * tall
        // indoors, come closer rather than go through a wall
        if (area.roof) {
          const inside = (k: number) => Math.abs(game.x - v.aim.x * k) < area.half[0] + 0.1 && Math.abs(game.z - v.aim.z * k) < area.half[1] + 0.1 && HEAD * tall - v.aim.y * k < area.roof!
          while (far > 0.8 * tall && !inside(far)) far -= 0.1
        }
        if (landed.current) gauge1(game, world.current)
        for (let k = 0.7 * tall; k < far; k += 0.15) if (within(game, game.x - v.aim.x * k, game.height + (HEAD + 0.25) * tall - v.aim.y * k, game.z - v.aim.z * k)) { far = Math.max(0.9 * tall, k - 0.25); break }
        v.want.copy(v.eye).addScaledVector(v.aim, -far)
        v.want.y = Math.max(oy + 0.3, v.want.y + 0.25 * tall)
        // never half in the water: under it, or over it
        if (area.deep) v.want.y = game.sea.out ? Math.max(SURFACE + 0.5, v.want.y) : Math.min(SURFACE - 0.6, v.want.y)
        v.look.copy(v.eye).addScaledVector(v.aim, 3)
      }
    }
    // another place, or the same one with everything else cleared away
    const here = area.drive && game.race.track ? game.race.track.id : area.id
    const jump = last.current !== here
    last.current = here
    // first person must not lag behind the mouse
    const k = jump || (!near && view === 'first' && cam.position.distanceTo(v.want) < 0.4) ? 1 : 1 - Math.exp(-dt * (near || area.side || (view === 'classic' && !area.drive) || (area.drive && game.race.mode === 'meet') || was.current ? (near?.quick ? 11 : 5) : area.drive ? 9 : 14))
    // coming back from a close look is as unhurried as going in
    was.current = !!near || (was.current && cam.position.distanceTo(v.want) > 0.3)
    cam.position.lerp(v.want, k)
    if (jump) cam.userData.look = v.look.clone()
    const l = (cam.userData.look ??= v.look.clone()) as THREE.Vector3
    l.lerp(v.look, k)
    // a blow is felt: the picture goes with it, rattles, and closes in for a moment
    const calm = CALM.matches ? 0.25 : 1
    const [jolt, shove, zoom] = area.side ? [game.side.jolt * calm, game.side.shove * calm, game.side.zoom * calm] : [0, 0, 0]
    if (jolt > 0.001 || Math.abs(shove) > 0.002) { const q = performance.now(); const k = Math.min(1, jolt * 3); v.eye.set(l.x + shove + Math.sin(q * 0.083) * jolt * 0.6 * k, l.y + Math.sin(q * 0.117) * jolt * 0.85 * k, l.z); cam.lookAt(v.eye); cam.rotateZ(Math.sin(q * 0.071) * jolt * 0.045 * k) } else { cam.lookAt(l); if (!near && view === 'first' && !area.side && !area.drive) cam.rotateZ(-neck.current.lean) }
    fov -= zoom * 4.5
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov += (fov - cam.fov) * (jump ? 1 : 1 - Math.exp(-dt * 8))
      cam.updateProjectionMatrix()
    }
    v.eye.set(v.at.x, v.at.y + 0.95 * tall, v.at.z)
    lookPast(cam, gl, v.eye, v.at.y, !near && !game.hidden && !game.away && view !== 'first', near ? 0 : view === 'first' ? 0.42 : view === 'third' ? Math.min(1.7, cam.position.distanceTo(v.eye) * 0.72) : 0, dt)
  }, -1)
  return null
}

const CALM = window.matchMedia('(prefers-reduced-motion: reduce)')
const MARKS = 96
/** a small light above everything you can use; the one in reach is bigger */
function Marks({ game }: { game: Game }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const { geo, d, on, off } = useMemo(() => ({ geo: new THREE.OctahedronGeometry(0.13), d: new THREE.Object3D(), on: new THREE.Color(3, 1.9, 0.5), off: new THREE.Color(0.5, 1.7, 2.2) }), [])
  useFrame(({ clock, camera }) => {
    const m = mesh.current
    if (!m) return
    const t = clock.elapsedTime
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    m.count = game.close ? 0 : Math.min(MARKS, game.area.spots.length)
    game.area.spots.forEach((s, i) => {
      const near = game.near === s
      const over = !near && game.hover === s
      d.position.set(ox + s.x, oy + s.h + Math.sin(t * 2.4 + i) * 0.07, oz + s.z)
      d.rotation.y = t * 1.6
      // near the eye they would fill the view
      const hid = s.quiet || game.gone.has(s.id) || (game.area.deep && !!s.y !== game.sea.out)
      d.scale.setScalar(hid || game.posing ? 0.0001 : (near ? (game.labelled ? 0.001 : 1.6) : over ? 1.7 : 1) * THREE.MathUtils.clamp((camera.position.distanceTo(d.position) - 0.6) / 9, 0.001, 1)).multiply(TALL)
      d.updateMatrix()
      if (i >= MARKS) return
      m.setMatrixAt(i, d.matrix)
      m.setColorAt(i, near || over ? on : off)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[geo, undefined, MARKS]} frustumCulled={false}>
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}
const TALL = new THREE.Vector3(1, 1.5, 1)

/** keeps the prompt on the page next to the thing it is about */
function Label({ game, tag, over }: { game: Game; tag: RefObject<HTMLElement | null>; over?: boolean }) {
  const p = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    const [el, s] = [tag.current, over ? game.hover : game.near]
    if (!el || !s) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    p.set(ox + s.x, oy + s.h, oz + s.z).project(camera)
    const behind = p.z > 1
    const w = el.offsetWidth
    const x = behind ? size.width / 2 : THREE.MathUtils.clamp((p.x * 0.5 + 0.5) * size.width, 30, Math.max(30, size.width - w - 6))
    const y = behind ? size.height * 0.62 : THREE.MathUtils.clamp((0.5 - p.y * 0.5) * size.height, el.parentElement?.querySelector('.base-toast') ? Math.min(190, size.height * 0.45) : 90, size.height - 90)
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    el.style.opacity = '1'
  })
  return null
}

/** where you asked to go */
function Target({ game }: { game: Game }) {
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    const m = ring.current
    if (!m) return
    const end = game.path.at(-1)
    m.visible = !!end
    if (!end) return
    const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
    m.position.set(ox + end[0], oy + 0.05 + (game.area.deep ? game.sea.y : 0) + (game.area.steps?.some((s) => Math.hypot(end[0] - s.x, end[1] - s.z) < s.r) ? 0.19 : 0), oz + end[1])
    m.scale.setScalar(1 + Math.sin(clock.elapsedTime * 7) * 0.12)
  })
  return (
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.22, 0.3, 28]} />
      <meshBasicMaterial color={[2.4, 1.8, 0.6]} toneMapped={false} />
    </mesh>
  )
}

const glideOf = (game: Game) => (game.up ? Math.min(1, game.alt / 1.5) : game.swim ? 0.7 : 0)
/** shut in: there is nobody to see */
const PILE: L = { en: 'Pile driver!', zh: '重力坠击！' }
const inside = (game: Game) => (game.car === 'roll' && !!game.ride) || (!!game.area.drive && game.own === 'roll')
function You({ arm, sfx, plain, guest, game, hero, mode, pet, saddle, onMount, capped, form, hands, rite }: { arm: ArmId | null; sfx: Sfx; /** what somebody in no other shape is wearing */ plain: number; rite: boolean; guest: GuestId | null; mode: number; saddle: Saddle | null; onMount: (on: boolean) => void; hands: ItemId[]; game: Game; hero: HeroId; pet: Mon | null; capped: boolean; form: FormId | null }) {
  const cap = useRef<THREE.Group>(null)
  const worn = form
  useFrame(({ clock }) => {
    const g = cap.current
    if (!g) return
    g.visible = game.shroom && game.view !== 'first' && !game.hidden
    const hop = Math.abs(Math.sin(clock.elapsedTime * 8.5)) * game.pace
    g.position.set(game.x, hop * 0.42, game.z)
    g.rotation.y = game.yaw
    // squashes as it lands
    g.scale.set(1.12 - hop * 0.14, 0.9 + hop * 0.22, 1.12 - hop * 0.14)
  })
  const [mounted, setMounted] = useState(false)
  const size = useRef(1)
  const [up, setUp] = useState(false)
  const [down, setDown] = useState(false)
  useFrame(() => {
    if (game.up !== up) setUp(game.up)
    const saddled = !!game.ride && !game.car
    if (saddled !== mounted) { setMounted(saddled); onMount(saddled) }
    const d = game.props.some((p) => p.kind === 'door')
    if (d !== down) setDown(d)
  })
  const four = !!worn && !!SHAPES[worn][mode]?.four
  // one of the wardrobe has a set of clothes for down there
  const suit = guest ? plain : hero === 'tin' && game.area.deep && !worn ? DIVING : 0
  const inHand = four || rite || arm ? [] : hands.filter((i) => !(i === 'door' && down) && !(i === 'copter' && (up || !!form)))
  return (
    <>
      <Aim game={game} />
      {arm && <Suspense fallback={null}><Rifle game={game} arm={arm} sfx={sfx} /></Suspense>}
      {!arm && <OwnArms id={worn ?? guest ?? hero} mode={worn ? mode : suit} held={inHand} game={game} />}
      <Small game={game}>
      <Hero
        id={guest ?? hero}
        mode={suit}
        whirl={up && hands.includes('copter')}
        held={inHand}
        pose={(g, t) => {
          const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
          g.position.set(ox + game.x, THREE.MathUtils.lerp(g.position.y, oy + game.height, game.flight ? 1 : 0.35), oz + game.z)
          g.rotation.y = game.yaw
          if (game.car === 'volt' || game.trick) tumble(g, game, oy + game.height - game.ride, game.ride); else roll(g, game)
          g.scale.setScalar(game.bulk.now)
          // white all over by the middle; then you are the other one
          const k = game.morph ? stageOf(game.morph, MORPH) : null
          skin.emissiveIntensity = k?.shine ?? 0
          return { own: game.inside, gaze: game.gaze, frame: frameOf(game, t), pace: game.ride ? 0 : game.pace, sit: !!game.ride || !!game.area.drive || !!game.flight, glide: game.ride ? 0 : glideOf(game), show: (!!game.morph || !!game.feast || game.view !== 'first' || game.inside) && !game.hidden && !game.shroom && !inside(game) && (k ? k.before < 4 : !form), gone: k?.before ?? 0 }
        }}
      />
      <GearInUse game={game} />
      <Mouthful game={game} />
      {worn && (
        <Hero
          id={worn}
          mode={mode}
          held={inHand}
          pose={(g, t) => {
            const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
            g.position.set(ox + game.x, oy + game.height, oz + game.z)
            g.rotation.y = game.yaw
            if (game.car === 'volt' || game.trick) tumble(g, game, oy + game.height - game.ride, game.ride); else roll(g, game)
            const k = game.morph ? stageOf(game.morph, MORPH) : null
            g.scale.setScalar((k?.size ?? 1) * game.bulk.now)
            return { own: game.inside, gaze: game.gaze, frame: frameOf(game, t), pace: game.ride ? 0 : game.pace, sit: !!game.ride || !!game.area.drive || !!game.flight, glide: game.ride ? 0 : glideOf(game), built: k ? Math.max(0, k.after) : Math.min(4, game.shifted * 9), show: (!!game.morph || !!game.feast || game.view !== 'first' || game.inside) && !game.hidden && !game.shroom && !inside(game) && (!k || k.after >= 0) }
          }}
        />
      )}
      <group
        ref={(g) => {
          cap.current = g
        }}
      >
        {capped && <Capped hop />}
      </group>
      {pet && (
        <Pet
          who={pet.k}
          line={pet.line}
          stage={monStage(pet.lv)}
          pose={(g, t, dt) => {
            const p = game.mate
            const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
            if (p.area !== game.area) Object.assign(p, { x: game.x + 0.7, z: game.z + 0.3, area: game.area })
            // nothing to see until what it rests in has opened
            const out = Math.min(1, Math.max(0, (p.since - OPEN) / 0.4))
            size.current += ((game.ride && !game.car && saddle ? saddle.size : 1) - size.current) * Math.min(1, dt * 7)
            g.scale.setScalar(Math.max(0.01, size.current * (out < 1 ? out * (1 + Math.sin(out * Math.PI) * 0.35) : 1)))
            if (game.ride && !game.car && saddle) {
              const run = Math.abs(Math.sin(t * 9)) * 0.07 * game.pace * (game.up ? 0 : 1)
              Object.assign(p, { x: game.x, z: game.z, y: game.height - game.ride })
              g.visible = !game.hidden && !game.away && game.view !== 'first'
              g.rotation.set(saddle.lean ?? 0, game.yaw, 0, 'YXZ')
              g.position.set(ox + p.x - Math.sin(game.yaw) * saddle.z * saddle.size, oy + p.y + run, oz + p.z - Math.cos(game.yaw) * saddle.z * saddle.size)
              return
            }
            // in a fight it has better things to do than follow
            const ally = game.side.ally
            if (game.area.side && ally.mode !== 'rest') {
              const to = game.side.rival.x > ally.x ? 1 : -1
              Object.assign(p, { x: ally.x, z: 0.25, y: ally.y })
              g.visible = !game.hidden && !game.away
              g.position.set(ally.x, ally.y, 0.25)
              g.rotation.set(ally.mode === 'go' && !ally.done ? 0.35 : 0, (ally.mode === 'back' ? -to : to) * 1.57, 0, 'YXZ')
              g.scale.setScalar(1.15)
              return
            }
            const [dx, dz] = [game.x - p.x, game.z - p.z]
            const d = Math.hypot(dx, dz)
            const go = out < 0.05 ? 0 : Math.max(0, d - (monStage(pet.lv) ? 1.35 : 1))
            if (go > 0.01) {
              const k = Math.min(1, dt * 5) * (go / d)
              p.x += dx * k
              p.z += dz * k
            }
            g.visible = !game.hidden && !game.away && out > 0.02 && !game.area.drive && !game.flight
            g.rotation.x = 0
            g.rotation.y = Math.atan2(dx, dz)
            const hop = Math.min(1, go * 3)
            p.y += ((game.area.side ? game.height : game.up ? game.alt - 0.2 : game.area.islet ? game.trek.dig.at(p.x, p.z) : Math.min(0, game.height * 0.55)) - p.y) * Math.min(1, dt * 4)
            g.position.set(ox + p.x, oy + p.y + Math.abs(Math.sin(t * 9)) * 0.16 * hop + Math.sin(t * 2) * 0.01 + 0.01, oz + p.z)
          }}
        />
      )}
      </Small>
    </>
  )
}

/**
 * Mouse and touch on the picture itself. By touch it is two thumbs: one that lands on the left
 * walks, any other looks around, both at once. A tap without moving still means "go there".
 */
type HandsProps = { game: Game; onUse: () => void; pal: React.RefObject<THREE.Vector3>; onPal: () => void; stick: RefObject<HTMLDivElement | null>; onTouch: () => void; onHover: (s: Spot | null) => void }
function Hands({ game, onUse, pal, onPal, stick, onTouch, onHover }: HandsProps) {
  const { gl, camera, size } = useThree()
  const st = useRef({ camera, size, onUse, onPal, onTouch, onHover })
  useEffect(() => {
    st.current = { camera, size, onUse, onPal, onTouch, onHover }
  })
  useEffect(() => {
    const el = gl.domElement
    const ray = new THREE.Raycaster()
    const [ndc, hit, tmp] = [new THREE.Vector2(), new THREE.Vector3(), new THREE.Vector3()]
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0))
    const box = new THREE.Box3()
    type Press = { id: number; x: number; y: number; lx: number; ly: number; moved: boolean; on?: ReturnType<typeof pick> }
    let press: Press | null = null
    let looked = 0
    let walk: Press | null = null
    const show = (x: number, y: number) => {
      const s = stick.current
      if (!s || !walk) return
      const r = el.getBoundingClientRect()
      s.classList.add('on')
      s.style.left = `${walk.x - r.left}px`
      s.style.top = `${walk.y - r.top}px`
      ;(s.firstElementChild as HTMLElement).style.transform = `translate(${x * REACH}px, ${y * REACH}px)`
    }
    const steer = (e: PointerEvent) => {
      if (!walk) return
      let [dx, dy] = [e.clientX - walk.x, e.clientY - walk.y]
      const l = Math.hypot(dx, dy)
      if (!walk.moved && l < 9) return
      walk.moved = true
      if (l > REACH) {
        // the ring comes along, so turning back is felt at once
        walk.x += dx * (1 - REACH / l)
        walk.y += dy * (1 - REACH / l)
        dx *= REACH / l
        dy *= REACH / l
      }
      const [x, y] = [dx / REACH, dy / REACH]
      show(x, y)
      game.stick = Math.hypot(x, y) < 0.18 ? { x: 0, y: 0 } : { x, y: -y }
    }
    const rest = () => {
      walk = null
      game.stick = { x: 0, y: 0 }
      game.thumb = false
      const s = stick.current
      if (!s) return
      s.classList.remove('on')
      s.style.left = s.style.top = ''
      ;(s.firstElementChild as HTMLElement).style.transform = ''
    }
    const turn = (dx: number, dy: number, k: number) => {
      game.face = null
      game.look.yaw -= dx * k
      game.look.pitch = THREE.MathUtils.clamp(game.look.pitch + dy * k, game.view === 'first' ? -1.2 : -0.25, 1.2)
    }
    const pick = (cx: number, cy: number) => {
      const { camera: cam, size: s } = st.current
      const r = el.getBoundingClientRect()
      const [px, py] = [cx - r.left, cy - r.top]
      const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
      ray.setFromCamera(ndc.set((px / s.width) * 2 - 1, 1 - (py / s.height) * 2), cam)
      plane.constant = -oy - (game.area.deep ? (game.sea.out ? SURFACE + 0.6 : game.sea.y) : 0)
      const ground = ray.ray.intersectPlane(plane, hit)
      let best: Spot | null = null
      let bd = 40
      // the thing itself comes first: whatever box the ray meets nearest to the eye
      let bf = Infinity
      const flatAt = (spot: Spot) => {
        tmp.set(ox + spot.x, oy + spot.h, oz + spot.z).project(cam)
        return Math.hypot((tmp.x * 0.5 + 0.5) * s.width - px, (0.5 - tmp.y * 0.5) * s.height - py)
      }
      for (const spot of game.area.spots) {
        if (game.gone.has(spot.id) || (game.area.deep && !!spot.y !== game.sea.out)) continue
        const b = boxOf(game.area, spot)
        box.min.set(ox + b.x - b.w, oy + (b.y ?? 0), oz + b.z - b.d)
        box.max.set(ox + b.x + b.w, oy + b.h, oz + b.z + b.d)
        const at = ray.ray.intersectBox(box, tmp)
        if (!at) continue
        const f = at.distanceTo(cam.position)
        // two spots on one thing: the nearer light
        if (f < bf - 0.01 || (best && Math.abs(f - bf) <= 0.01 && flatAt(spot) < flatAt(best))) [best, bf] = [spot, f]
      }
      // the light above it is as good as the thing, and wins if the pointer is right on it
      if (best) bd = 18
      for (const spot of game.area.spots) {
        if (game.gone.has(spot.id)) continue
        for (const h of [spot.h, spot.h * 0.55, 0.2]) {
          tmp.set(ox + spot.x, oy + h, oz + spot.z).project(cam)
          if (tmp.z > 1) continue
          const d = Math.hypot((tmp.x * 0.5 + 0.5) * s.width - px, (0.5 - tmp.y * 0.5) * s.height - py)
          if (d < bd) [best, bd] = [spot, d]
        }
      }
      tmp.copy(pal.current).project(cam)
      const friend = tmp.z < 1 && Math.hypot((tmp.x * 0.5 + 0.5) * s.width - px, (0.5 - tmp.y * 0.5) * s.height - py) < (game.view === 'classic' ? 24 : 46)
      return { friend, ground: ground && ground.distanceTo(cam.position) < 60 ? ([ground.x - ox, ground.z - oz] as const) : null, spot: best }
    }
    let mouse: [number, number] | null = null
    game.cursor = () => (mouse && document.pointerLockElement !== el ? pick(...mouse).ground : null)
    // where that is on the plane you walk in
    const upright = (px: number, py: number) => {
      const r = el.getBoundingClientRect()
      ray.setFromCamera(ndc.set(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2), st.current.camera)
      const { origin: o, direction: d } = ray.ray
      return [o.x - (d.x * o.z) / d.z, o.y - (d.y * o.z) / d.z] as const
    }
    game.over = () => (mouse ? upright(...mouse) : null)
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch') { mouse = null; st.current.onTouch() }
      // the other button: thought better of it
      if (game.aiming && e.button === 2) game.aiming = null
      if (game.busy) return
      if (e.pointerType === 'touch' && !walk) {
        const r = el.getBoundingClientRect()
        // from above there is nothing to look around at: the whole picture is the stick
        if (game.view === 'classic' || (e.clientX - r.left < r.width * 0.5 && e.clientY - r.top > r.height * 0.25)) {
          walk = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: 0, ly: 0, moved: false, on: pick(e.clientX, e.clientY) }
          game.thumb = true
          return
        }
      }
      if (press) return
      // something in your hand: the left button is the trigger, unless you are pointing at what is right next to you
      if (game.trigger && e.pointerType === 'mouse' && e.button === 0 && (game.view !== 'first' || document.pointerLockElement === el) && !(game.hover && game.hover === game.near)) return game.trigger(true)
      // two fingers down before either has moved: that is a look round, not a walk
      if (walk && !walk.moved && game.view === 'classic') rest()
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, on: pick(e.clientX, e.clientY) }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY]
      if (document.pointerLockElement === el) {
        if (game.busy) return
        turn(e.movementX, e.movementY, 0.0024)
        // the dot in the middle names what it is on
        if (e.timeStamp - looked > 90) {
          looked = e.timeStamp
          const r = el.getBoundingClientRect()
          const over = pick(r.left + r.width / 2, r.top + r.height / 2).spot
          if (over !== game.hover) st.current.onHover((game.hover = over))
        }
        return
      }
      if (walk?.id === e.pointerId) return steer(e)
      if (!press || press.id !== e.pointerId) {
        if (e.pointerType === 'mouse') {
          const over = !game.busy && e.target === el ? pick(e.clientX, e.clientY).spot : null
          if (over !== game.hover) st.current.onHover((game.hover = over))
          if (e.target === el) el.style.cursor = over ? 'pointer' : 'grab'
        }
        return
      }
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) press.moved = true
      if (press.moved && game.view === 'classic') { if (!game.area.side && !game.area.drive) { const k = e.pointerType === 'mouse' ? 0.0042 : 0.006; game.lean((e.clientX - press.lx) * k, (e.clientY - press.ly) * k * 0.7) } } else if (press.moved) turn(e.clientX - press.lx, e.clientY - press.ly, e.pointerType === 'mouse' ? 0.005 : 0.007)
      press.lx = e.clientX
      press.ly = e.clientY
    }
    const up = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button === 0) game.trigger?.(false)
      let tap: boolean
      // what was under the finger when it came down: the picture may have moved since
      const on = (walk?.id === e.pointerId ? walk : press)?.on
      if (walk?.id === e.pointerId) {
        tap = !walk.moved
        rest()
      } else if (press?.id === e.pointerId) {
        tap = !press.moved
        press = null
      } else return
      if (!tap || e.type === 'pointercancel' || game.busy) return
      if (document.pointerLockElement === el) {
        // what the dot in the middle is on
        const r = el.getBoundingClientRect()
        const { spot } = pick(r.left + r.width / 2, r.top + r.height / 2)
        if (!spot || spot === game.near) return st.current.onUse()
        return game.walkTo(spot.x, spot.z, spot)
      }
      if (game.area.drive) return
      const { ground, spot, friend } = on ?? pick(e.clientX, e.clientY)
      if (game.area.side && !spot) {
        return game.walkTo(upright(e.clientX, e.clientY)[0], 0)
      }
      if (friend) return st.current.onPal()
      if (spot && spot === game.near) return st.current.onUse()
      if (spot) return game.walkTo(spot.x, spot.z, spot)
      // the mouse looks around by itself in first person, as in any shooter
      if (game.view === 'first' && e.pointerType === 'mouse') return void Promise.resolve(el.requestPointerLock?.()).catch(() => {})
      if (ground) game.walkTo(ground[0], ground[1])
    }
    const wheel = (e: WheelEvent) => {
      if (game.view === 'classic') game.tip.zoom = THREE.MathUtils.clamp(game.tip.zoom + e.deltaY * 0.0008, 0.5, 1.15)
      if (game.view === 'third') game.look.zoom = THREE.MathUtils.clamp(game.look.zoom + e.deltaY * 0.004, 2, 7)
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      rest()
      if (document.pointerLockElement === el) document.exitPointerLock()
    }
  }, [gl, game, pal, stick])
  return null
}

function Clock({ time, onTick }: { time: React.RefObject<number>; onTick: (t: number) => void }) {
  useFrame((_, dt) => {
    // oxlint-disable-next-line react/immutability
    time.current += Math.min(dt, 0.1)
    onTick(time.current)
  }, -2)
  return null
}

/* ------------------------------------------------------------ page -- */

class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** the walking stick: rests at the bottom left, jumps to wherever the thumb lands. `Hands` moves it. */
const REACH = 52
const Stick = ({ at }: { at: RefObject<HTMLDivElement | null> }) => (
  <div ref={at} className="base-stick" aria-hidden>
    <i />
  </div>
)

const MOVES: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
const HELPER: L = { en: 'M2, your helper', zh: '助手 M2' }
const GUIDE: Record<AreaId, L[]> = {
  ship: [
    { en: 'Welcome aboard. Step onto the big ring and I will open the star map.', zh: '欢迎登船！站到中间的大圆台上，我就给你打开星图。' },
    { en: 'Four people wait in the pods. There are many more through the door past the last one.', zh: '墙边四个角色舱可以直接换人，最后一个旁边有扇门，里面还有一屋子。' },
    { en: 'Turn round: the big doors at the back open on to the hangar.', zh: '回头看，后面那扇大门通向机库，走近会自己开。' },
    { en: 'You can see this place three ways. Tap the icon at the top right to change.', zh: '这里有三种视角可以看，点右上角的图标就能换。' },
  ],
  room: [
    { en: 'Walk up to anyone and dress as them. The empty stand is yours.', zh: '走到谁面前就能换成谁，空着的那个台子就是你自己。' },
    { en: 'Clothes are one thing, changing is another. Some people here have a second self: look at the bottom right.', zh: '换衣服和变身是两回事。有几位有另一面，看右下角就知道。' },
    { en: 'The round table in the middle decides which four wait by the pods on the ship.', zh: '中间的圆桌可以安排哪四个人站在飞船的角色舱里。' },
  ],
  isle: [
    { en: 'There are three little ones by the landing. One of them would like to come along.', zh: '传送点右边有三只小家伙，挑一只带走吧。' },
    { en: 'A whole day goes by here in one real hour: midnight on the hour, noon at half past.', zh: '现实里过一小时，这里就是一整天：整点是半夜，半点是正午。' },
    { en: 'Turn the weather vane by the landing and the weather turns with it. The clock at the top can be pushed on too.', zh: '传送点左边有个风向标，转一下天气就跟着变。右上角的时钟也能往前拨。' },
    { en: 'The gate in the vegetable patch leads to the farm: eighteen beds, sixty kinds of seed.', zh: '菜地那边能进农场：十八块地，六十种种子，种出来的还能吃。' },
    { en: 'The mole has three errands a day, and the bear-eared cottage takes M2 Coin.', zh: '地鼠人每天有三件小忙要人帮，攒的 M2 Coin 可以去熊耳朵小屋换东西。' },
    { en: 'They say there are three moons on this island. One of them only comes out at night.', zh: '听说岛上藏着三颗月亮，有一颗只在晚上出来。' },
    { en: 'The carpet leads to the castle; the burrow and the farm are on the left.', zh: '红毯通向城堡，左边是地洞和菜地，右边有许愿池。' },
  ],
  pets: [
    { en: 'Six slices of land, each from a different world. The pale paths keep them apart.', zh: '这里切成六块，每一块来自一个不同的世界，中间用浅色小路隔开。' },
    { en: 'One partner lives in each. Take one along, then bring it to the altar in the middle.', zh: '每块地里住着一只伙伴。带上一只，再去中间的进化台试试。' },
    { en: 'On the beach stand two warriors’ spirits. Touch one and you are the one who changes.', zh: '海滩那块地上有两座斗士之魂，碰一下，变身的就是你自己。' },
    { en: 'Look at the tall grass from a distance. Then walk up to it.', zh: '远远地看一眼草丛，再走过去试试。' },
  ],
  city: [
    { en: 'There is a belt on a stand in the lane on the left. Go on, nobody is looking.', zh: '左边巷子里放着一条腰带。去吧，没人在看。' },
    { en: 'Hold up the light in the middle. Twice, if you mean it.', zh: '中间那束光可以举起来。认真的话，就举两次。' },
    { en: 'South of the station there is a square full of capes. Do not mention the last film.', zh: '往南走有个广场，全是穿披风的。别提上一部电影。' },
    { en: 'Five circles in the quarry. Quick feet.', zh: '右边采石场有五个圈，脚步要快。' },
  ],
  gold: [
    { en: 'Everybody here is yellow. You get used to it.', zh: '这个镇上所有人都是黄的，看久了就习惯了。' },
    { en: 'Poke anybody. They all have something to say, and each says more than one thing.', zh: '谁都可以戳一下，每个人都不止一句台词。' },
    { en: 'The choir on the steps is looking for a conductor.', zh: '台阶上的合唱团在找人指挥，曲子你肯定听过。' },
    { en: 'Do not take the big belly personally.', zh: '中间那座山是个肚子，别问是谁的。' },
  ],
  dorm: [
    { en: 'Eleven doors, and four of them open: 501, 502, 503 and 505.', zh: '一共十一扇门，501、502、503、505 的门会自己开。' },
    { en: 'You could go up to six. No, you could not.', zh: '你可以去六楼看看。不，你不可以。' },
    { en: 'There is a balcony at the back of 505. The machine has one minute left.', zh: '505 里面有阳台，洗衣机还剩一分钟。' },
  ],
  castle: [{ en: 'Supper is on. Do not argue with the hat.', zh: '晚饭摆好了。别跟那顶帽子吵架。' }],
  hat: [{ en: 'The fire runs this place. Say hello to it first.', zh: '这家店其实是壁炉里那团火在管，先跟它打个招呼。' }],
  tent: [{ en: 'They are discussing the plan. They have been for a while.', zh: '他们在商量计划，已经商量很久了。' }],
  deep: [
    { en: 'Hold space to swim up; let go and you sink. By touch, the button with the wave.', zh: '按住空格往上游，松开就慢慢沉。手机上按带波浪的那个按钮。' },
    { en: 'Five scales light five lamps. Then swim through the Dragon Gate.', zh: '五片龙鳞点亮五盏灯，然后从龙门里游过去。' },
    { en: 'The column of bubbles carries you all the way up. There is an island up there.', zh: '那股气泡能把你一直托到海面，上面有座岛。' },
    { en: 'Pink jellyfish go in the jar. Yellow ones are having a moment.', zh: '粉色的水母可以抓，发黄光的先别碰。' },
  ],
  road: [
    { en: 'W A S D drives, space slides, and sliding fills the blue bar. Shift spends it. R puts you back on the road.', zh: 'WASD 开车，空格漂移，漂移会攒蓝条，Shift 用掉它。R 回到路上。' },
    { en: 'Meet somebody\u2019s eye in the other lane and you have a race. Win, and their car is yours to drive.', zh: '和对面车道的人对上眼就会开赛。赢了，他的车就能开。' },
    { en: 'If the phone rings you may hang up. Most people do.', zh: '电话响了可以挂掉，大多数人都会挂。' },
    { en: 'South of the loops there is a whole town. Stop and press E to get out and walk.', zh: '往南开有一整座城。停下来按 E 可以下车逛，地上的硬币捡到就是你的。' },
    { en: 'A race has a road of its own. Follow the arrow at the top; giving up costs you.', zh: '比赛会进单独的赛道，看顶上的箭头过弯。中途认输要赔钱。' },
    { en: 'Whoever walks with you sits next to you here. U is their trick.', zh: '身边的宠物会坐副驾驶，按 U 放它的技能。' },
  ],
  side: [
    { en: 'You can only go left and right here. Space jumps, down drops through planks. J light, K heavy, L when full; hold a direction for more.', zh: '这里只能左右走。空格跳，按下穿过木板，J 轻拳，K 重拳，气满按 L；按着方向再出拳，招式不一样。' },
    { en: 'Pipes, then a mine under a hole, then a street. The one in white is waiting at the end. The ring of light by the way in goes straight there.', zh: '先是水管，然后洞里有矿，最后是街头。穿白衣服的那个人在尽头等你。想直接打，进门就有传送阵。' },
  ],
  street: [
    { en: 'Talk to anybody holding something round. Blue corner: tops. Red: marbles. Orange: yo-yos. Green: partners.', zh: '找手里拿着玩具的人比一场。蓝色那边是陀螺，红色是爆丸，橙色是悠悠球，绿色是伙伴。' },
    { en: 'Two children are turning a long rope by the wall. Stand in it and press space.', zh: '墙边有两个小孩在甩长绳，站进去，按空格跳。' },
    { en: 'They run at each other by themselves. You press once, when the two rings meet.', zh: '它们会自己冲过去撞。你只要在两个圈重合的时候按一下。' },
  ],
  dark: [
    { en: 'It is not on the star map. Only holes come here: the hole gun, now and then, or the black door on the little planet.', zh: '星图上没有这里。只有洞能通过来：打洞器偶尔会打到，或者走拓荒星那扇黑石门。' },
    { en: 'Left is hot, right is dim, behind is red. The way home is in the middle, full of stars.', zh: '左边很烫，右边很暗，后面很红。回去的路在正中间，里面全是星星。' },
  ],
  lab: [{ en: 'Nothing on the bench is labelled. Pluck the bass; step through the green if you like.', zh: '桌上的东西都没贴标签，别乱按。贝斯可以拨，绿门可以进。' }],
  couch: [{ en: 'Poke all five. The father says his word.', zh: '五个人都戳一下，爸爸会喊他那句。' }],
  den: [{ en: 'Everything here reminds them of something. Do not mention the coupon.', zh: '什么事都能让他们想起另一件事。别提优惠券。' }],
  cafe: [{ en: 'Sit anywhere. The sofa is always free when it should not be.', zh: '随便坐，那张沙发总是刚好空着。' }],
  b117: [{ en: 'Six beds, six desks. Go up to each one.', zh: '六个床位，六张桌子，走近看看每一个。' }],
  stadium: [{ en: 'Walk up to a court and somebody will play you. The stone tables: chess, five in a row, and Go.', zh: '走到球场边就能开打，对手都等着呢。三张石桌是象棋、五子棋和围棋。' }, { en: 'A smash needs a high ball. A bank shot needs luck.', zh: '羽毛球趁球还高的时候打就是扣杀；投篮要在亮格里松手。' }],
  canteen: [{ en: 'Windows along the back. Ask the small chef to lift the lid.', zh: '打菜窗口在最里面。去找小厨师，让他掀开盖子。' }],
  gym: [{ en: 'Basketball on the left, badminton in the middle, table tennis on the right. All three have somebody waiting.', zh: '左边篮球，中间羽毛球，右边乒乓球，都有人等着跟你打。' }],
  club: [{ en: 'Bang the drums and you run faster. Chess on the left, board games and a workbench on the right.', zh: '敲一下架子鼓会跑得飞快。左边下棋，右边是桌游和手工台。' }],
  bench: [{ en: 'Mix something at the first bench. The telescope on the right shows the star map.', zh: '第一张实验台可以调东西，右边的望远镜能看星图。' }],
  mall: [{ en: 'Tea, print, parcels, hair, groceries. The machine at the end takes M2 Coin.', zh: '奶茶、打印、快递、理发、超市。最右边的售货机收 M2 Coin。' }],
  desk: [{ en: 'Clock in at the machine on the right, once a day. The windows are another matter.', zh: '右边的打卡机每天能签到一次。窗口那边……祝你好运。' }],
  clinic: [{ en: 'Whatever it is: hot water.', zh: '不管哪里不舒服，都是多喝热水。' }],
  studio: [{ en: 'Nobody here has gone home. Somebody at the board will play you.', zh: '这里没人下班。右边那位学长等你下棋，后面那位在给车模装喷口。' }],
  library: [{ en: 'Keep your voice down. One of the books is on a chain.', zh: '小声一点。左边角落锁着一本会动的书。' }],
  lesson: [{ en: 'Room 101 on the left, computers on the right. Mind the back window.', zh: '左边是 101 教室，右边是机房。小心后门那块玻璃。' }],
  dorm4: [{ en: 'Nothing to see here but water. Back up you go.', zh: '四楼除了水什么都没有，回楼上吧。' }],
  farm: [
    { en: 'Tap a bed: sow, water, weed, pick, dig out, whichever it needs. A coloured mark hangs over any that wants something.', zh: '点一块地就行，该种就种，该浇就浇，该收就收。头顶有彩色记号的地，就是需要你照料的。' },
    { en: 'Look after them and there is more to pick. They grow while you are away.', zh: '照料得勤，收得就多。你下线了菜也会接着长。' },
    { en: 'Ripe things left lying about get stolen. Hire the dog in the barn, or go next door and do the same.', zh: '熟了不收会被邻居偷。可以在仓库雇条狗，也可以翻墙去偷回来。' },
    { en: 'You can eat what you grow: quick feet, a jump, large, small, or luck. The basket is in your backpack.', zh: '种出来的能直接吃：跑得快、跳得高、变大、变小、走好运。果篮在背包里，到哪儿都能吃。' },
  ],
  foot: [
    { en: 'You found it. It is not on the star map. The steps go all the way up.', zh: '居然被你找到了，它不在星图上。沿着台阶一直往上爬就是学校。' },
    { en: 'Stand in the road and look up: that is the whole school.', zh: '站在路中间抬头看，整座学校都在山上。' },
  ],
  peak: [
    { en: 'Gate, pond, library: one straight line. Teaching on the left, the field on the right, the east dormitory at the far side.', zh: '校门、水池、图书馆在一条直线上。左边是教学楼，右边是操场，最东边是东区宿舍。' },
    { en: 'Look down the stairs. Then think of doing that with a suitcase.', zh: '去台阶口往下看一眼，再想想拖着行李箱走上来。' },
  ],
  planet: [
    { en: 'Just walk. The line comes with you, and the posts go in by themselves.', zh: '放心往外走，氧气线会跟着你，桩子会自己插好。' },
    { en: 'There is a backpack with a hose by the camp. Put it on, go north over the bridge, and hold the switch.', zh: '营地旁边挂着一个吸土背包，背上它往北过桥，松土地里什么都能吸出来。' },
    { en: 'Bring ore back to the printer by the camp. There is a rover in it for you.', zh: '挖到的矿拿回营地的打印台，能造出一辆越野车。' },
    { en: 'The ground goes square over on the left. Somebody started a house there.', zh: '左边那块地是方的，有人在那儿盖房子盖到一半。' },
  ],
  arena: [
    { en: 'Somebody left a cart on the road down here. Stand beside it.', zh: '南边路上停着一辆车，站到它旁边试试。' },
    { en: 'The chest over there never runs out. The colours matter.', zh: '那边的箱子可以一直开，看颜色就知道运气好不好。' },
    { en: 'Leave the cow alone. Seriously. Do not touch her three times.', zh: '别去惹那头奶牛，尤其别连着点三下。' },
  ],
  cards: [
    { en: 'The tavern is on the far left, the tournament mat on the far right. Every game has its own end of the table.', zh: '最左边是酒馆，最右边是对战垫，每种牌都有自己的地盘。' },
    { en: 'Bring a partner to the card reader. A blue card does wonders.', zh: '带着伙伴去刷卡机那边，刷一张蓝色的卡试试。' },
    { en: 'South, over the bridge of cards, there is a ring of stones with a very long phone bill.', zh: '往南过了卡片桥，有一圈石头。据说它欠了宇宙五千年话费。' },
    { en: 'Four big cards are lying face down. Go and turn one over.', zh: '地上扣着四张大牌，走过去翻一张看看。' },
    { en: 'Turn over one from each side and see how they look at each other.', zh: '左右两边各翻一张，看他们怎么互相瞪眼。' },
    { en: 'You can draw from the pile in the middle as often as you like. That is not in the rules anywhere.', zh: '中间那堆牌可以随便抽，哪本规则书里都没有这一条。' },
  ],
  fairy: [
    { en: 'Go up to the castle first: the queen has something for whoever will dance in public.', zh: '先去城堡门口找女王，她有件东西，专门送给敢当众跳舞的人。' },
    { en: 'Over the rainbow it is always nine in the evening. Change before you go and talk to her.', zh: '彩虹桥那头永远是晚上九点。想跟黑摸仙讲道理，得先变身。' },
  ],
  toys: [
    { en: 'Every house here is a toy that really works. Walk up to the door.', zh: '这里每座房子都是一个能玩的小玩具，走到门口就能进。' },
    { en: 'The landlord is by the lane. Do not sign anything.', zh: '路边那位是狸老板。他递过来的纸，先别签。' },
    { en: 'The plane at the pier goes back to the quay whenever you like.', zh: '栈桥边的飞机随时可以飞回码头。' },
  ],
  quay: [
    { en: 'The desk in front of the big screen plays any festival, any day. Or all of them, one after another.', zh: '大屏幕前面那张台子，哪个节日都能当场放，也能一口气全放一遍。' },
    { en: 'The yellow plane halfway down the pier flies to the island of toys.', zh: '栈桥半路那架黄飞机，是飞去小玩具岛的。' },
    { en: 'The painted planks on the pier are out of tune only if you dawdle. Walk to and fro.', zh: '栈桥上刷了颜色的木板会响，来回走几趟，能走出一首曲子。' },
    { en: 'Follow the pier out to sea. The moon, the tree and the dragon boat out there each start their own festival.', zh: '沿着栈桥往海里走：月亮、圣诞树、龙舟，碰一下就放它们自己的节日。' },
  ],
}
/** sets the pace: no more frames than asked for, and shadows only every few of them */
function Pace({ game, fps, shadow, busy }: { game: Game; fps: number; shadow: number; /** a fight in the dish */ busy?: boolean }) {
  const { gl, advance, clock, scene } = useThree()
  useEffect(() => void (import.meta.env.DEV && Object.assign(window, { m2gl: { gl, advance, clock, scene } })), [gl, advance, clock, scene])
  useEffect(() => {
    let [last, prev, n, id] = [0, performance.now(), 0, 0]
    const touch = () => void (tempo.touched = performance.now())
    const signs = ['pointerdown', 'pointermove', 'keydown', 'keyup', 'wheel', 'touchmove', 'focus'] as const
    touch()
    tempo.awake = performance.now()
    for (const s of signs) window.addEventListener(s, touch, { passive: true })
    const map = gl.shadowMap
    // asking a shader whether it went well makes everything wait for the answer
    gl.debug.checkShaderErrors = import.meta.env.DEV
    map.autoUpdate = false
    const beat = (now: number) => {
      id = requestAnimationFrame(beat)
      const step = 1000 / paceFor(fps, now, game.going || !!busy, document.hasFocus())
      // a little early is on time: screens do not tick exactly
      if (now - last < step - 2) return
      last = now - last > step * 2 ? now : last + step
      // a shadow that keeps up less often than its owner looks like a stutter: only save on it while nobody moves
      if (game.going || busy || n % shadow === 0) map.needsUpdate = true
      n++
      // a tab that slept wakes up where it left off
      const t = clock.elapsedTime + Math.min(0.25, Math.max(0, now - prev) / 1000)
      prev = now
      advance(t)
    }
    id = requestAnimationFrame(beat)
    return () => {
      cancelAnimationFrame(id)
      for (const s of signs) window.removeEventListener(s, touch)
    }
  }, [game, gl, advance, clock, fps, shadow, busy])
  return null
}
/** makes ready what a change will need, whenever the place or the person is a new one */
function Warm({ world, self, show, on }: { world: RefObject<THREE.Group | null>; self: RefObject<THREE.Group | null>; show: RefObject<THREE.Group | null>; on: string }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    // after the first picture of it: the surroundings it is lit by are not there before
    const id = window.setTimeout(() => warm(gl, scene, camera, { world: world.current, self: self.current, show: show.current }), 60)
    return () => window.clearTimeout(id)
  }, [gl, scene, camera, world, self, show, on])
  return null
}
/** and whoever is on your list */
function Gather() {
  const { gl, scene, camera } = useThree()
  // the helmet one of them wears comes from a file: with it here, it can be painted beforehand too
  useRobot('m2')
  useEffect(() => gather(gl, scene, camera, met().map((k) => () => { ahead(k.guest.id); return k.guest.id === 'g3' || k.guest.id === 'g18' ? maskFor(k.guest.id) : null })), [gl, scene, camera])
  return null
}
/** one more frame, kept as a picture */
/** one picture, worked out larger than the screen shows it, so that it can be looked at closely */
function Shutter({ at, lens, long }: { at: RefObject<() => HTMLCanvasElement | null>; lens: RefObject<EffectComposerImpl | null>; /** dots along the long side */ long: number }) {
  const { gl, advance, clock, size } = useThree()
  useEffect(() => {
    at.current = () => {
      const was = gl.getPixelRatio()
      const k = Math.min(4, Math.max(was, long / Math.max(size.width, size.height)))
      const to = (r: number) => { gl.setPixelRatio(r); lens.current?.setSize(size.width, size.height) }
      const out = document.createElement('canvas')
      try {
        if (k > was) to(k)
        gl.shadowMap.needsUpdate = true
        advance(clock.elapsedTime)
        out.width = gl.domElement.width
        out.height = gl.domElement.height
        out.getContext('2d')?.drawImage(gl.domElement, 0, 0)
      } finally { if (k > was) { to(was); advance(clock.elapsedTime) } }
      // a lost picture is all nothing
      const c = document.createElement('canvas')
      c.width = c.height = 4
      const g = c.getContext('2d')
      g?.drawImage(out, 0, 0, 4, 4)
      return out.width && g?.getImageData(0, 0, 4, 4).data.some((v, i) => i % 4 === 3 && v > 0) ? out : null
    }
  }, [at, gl, advance, clock, size, lens, long])
  return null
}
/** who can jump again in the air */
const NIMBLE: HeroId[] = ['jumper', 'sword', 'elf', 'biker']
const NIMBLE_GUESTS: string[] = ['g1', 'g3', 'g4', 'g9', 'g15', 'g17', 'g18', 'g19']
/** the places on earth: one sky over all of them, and whatever comes out of it */
const EARTH: AreaId[] = ['isle', 'farm', 'peak', 'foot']
const OUTSIDE: AreaId[] = ['isle', 'pets', 'quay', 'gold', 'peak', 'foot', 'toys', 'farm']
/** some shapes need no propeller */
/** which of the things in the way stand higher than you fly */
function survey(game: Game, world: THREE.Object3D) {
  const [ox, oy, oz] = game.area.origin ?? [0, 0, 0]
  const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0), 0, 13)
  const parts: THREE.Object3D[] = []
  world.traverse((o) => { if ((o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh) parts.push(o) })
  return new Set(game.area.blocks.filter((b) => {
    const at: [number, number][] = 'r' in b ? [[0, 0]] : [[0, 0], [b.w * 0.35, 0], [-b.w * 0.35, 0]]
    return at.some(([dx, dz]) => {
      ray.ray.origin.set(ox + b.x + dx, oy + 14, oz + b.z + dz)
      return ray.intersectObjects(parts, false).some((h) => h.point.y - oy > 2.7)
    })
  }))
}
const SIGNS: Record<Weather | 'moon', string> = {
  clear: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400',
  moon: 'M18.500 14.500A7.500 7.500 0 0 1 9.500 5.500a7.500 7.500 0 1 0 9 9Z',
  cloudy: 'M7 17.500a3.500 3.500 0 0 1 0-7 5 5 0 0 1 9.600 1A3 3 0 0 1 17 17.500Z',
  windy: 'M3 9h11a2.500 2.500 0 1 0-2.400-3.200M3 13h15a2.500 2.500 0 1 1-2.400 3.200M3 17h7',
  rain: 'M7 14a3.500 3.500 0 0 1 0-7 5 5 0 0 1 9.600 1A3 3 0 0 1 17 14ZM8.500 17l-1 3M12.500 17l-1 3M16.500 17l-1 3',
  snow: 'M12 4v16M5 8l14 8M19 8 5 16M9.500 5 12 7l2.500-2M9.500 19l2.500-2 2.500 2',
  fog: 'M4 8h16M6 12h12M4 16h16M8 20h8',
}
const coarse = () => window.matchMedia('(pointer: coarse)').matches
type Talk = { name: L; lines: L[]; i: number; /** where to look for each line */ sees?: Close[]; href?: string; then?: AreaId }

/** how long a picture stays up at the least, in milliseconds */
const READ = 2900
/** mounts together with an area, after its code has arrived */
function Landed({ flag }: { flag: RefObject<boolean> }) {
  useEffect(() => { flag.current = true }, [flag])
  return null
}
installSeeThrough()
/** everybody who can be poked, by map, and what you hear once you know them all */
const CASTS: Partial<Record<AreaId, { who: Folk[]; all: L }>> = {
  gold: { who: FOLK, all: { en: 'You know the whole town now. You look a little yellow yourself', zh: '全镇的人你都认识了。你看着也有点黄了' } },
  peak: { who: CAMPUS, all: { en: 'You know everybody in the yard. The guard still wants to know who you are', zh: '校园里的人你都认识了，但保安大爷还是要问你是谁' } },
  foot: { who: LOWS, all: { en: 'You know everybody at the bottom. Now the steps', zh: '山脚下的人你都认识了，剩下的就是爬台阶' } },
  stadium: { who: FANS, all: { en: 'You know everybody at the stadium. Lifelong free entry, which it was anyway', zh: '体育场的人你都认识了，送你终身免费入场（本来就免费）' } },
  canteen: { who: DINERS, all: { en: 'You know everybody at lunch. The aunt gives you one more piece', zh: '食堂的人你都认识了，阿姨又给你加了一块肉' } },
  gym: { who: STAFF.gym, all: { en: 'You know everybody in the hall. You have still not run the eight hundred', zh: '体育馆的人你都认识了，八百米还是要测' } },
  club: { who: STAFF.club, all: { en: 'Every club has signed you up. You are now a president', zh: '每个社团都给你报了名，你已经是三个社的社长' } },
  bench: { who: STAFF.bench, all: { en: 'You know the whole lab. Your eyebrows will grow back', zh: '实验楼的人你都认识了，眉毛会长回来的' } },
  mall: { who: STAFF.mall, all: { en: 'You know all the shops. Your purse knows them too', zh: '整条街你都认识了，钱包也认识了' } },
  desk: { who: STAFF.desk, all: { en: 'All the stamps! Now a photocopy of them, please', zh: '章盖齐了！请再复印一份' } },
  clinic: { who: STAFF.clinic, all: { en: 'You are quite well. Drink hot water', zh: '你什么病都没有，多喝热水' } },
  studio: { who: STUDIO, all: { en: 'You know the whole studio. They have put you on the rota', zh: '工作室的人你都认识了，他们把你排进了值班表' } },
  library: { who: READERS, all: { en: 'You have met every reader. Shh', zh: '图书馆的人你都认识了。嘘——' } },
  lesson: { who: PUPILS, all: { en: 'You have met the whole class. The teacher is still not finished', zh: '全班你都认识了，老师还没讲完' } },
  dorm: { who: MATES, all: { en: 'Hello said. Asleep again', zh: '打过招呼了。他又睡着了' } },
  castle: { who: TENANTS.castle, all: { en: 'Ten points for manners', zh: '人都认全了，加十分' } },
  hat: { who: TENANTS.hat, all: { en: 'Everybody in the shop knows you. One of them is following you', zh: '店里的都认识你了，其中一位想跟你走' } },
  tent: { who: TENANTS.tent, all: { en: 'You know them all. Same here!', zh: '人都认全了。俺也一样！' } },
  side: { who: SCROLLERS, all: { en: 'You have met them all. None of them has ever seen your face from the front', zh: '横版世界的人都认识你了。他们从没见过你的正脸' } },
  deep: { who: FISHES, all: { en: 'You know everybody on both streets. The snail knew already', zh: '两条街你都认识了。那只蜗牛早就知道' } },
  street: { who: PLAYERS, all: { en: 'You know the whole street. Your mother is still looking for you', zh: '整条街都认识你了，你妈还在找你' } },
  dark: { who: VILLAINS, all: { en: 'You have met them all. They say you would fit right in', zh: '反面世界的人你都认识了。他们说你挺适合留下' } },
  lab: { who: TENANTS.lab, all: { en: 'Twenty minutes are up. It has been six years', zh: '二十分钟到了，外面过了六年' } },
  couch: { who: TENANTS.couch, all: { en: 'You know all five. There is no room on the sofa', zh: '五个人都认识了，但沙发上没你的位子' } },
  den: { who: TENANTS.den, all: { en: 'This is like that time you met them all', zh: '这让你想起那次你把他们全认识了一遍' } },
  cafe: { who: TENANTS.cafe, all: { en: 'You are a regular now. You still have to pay', zh: '你现在是熟客了，但还是要付钱' } },
  fairy: { who: SLACKERS, all: { en: 'You know the whole castle. Nobody has done any work since you came', zh: '整个摸仙堡都认识你了。从你来到现在，没有一个人干过活' } },
  city: { who: LEAGUE, all: { en: 'You have met the whole league. They have already forgotten your name', zh: '整个联盟你都见过了。他们已经忘了你叫什么' } },
}
export default function Base({ onLeave, onReady }: { onLeave: () => void; /** the first picture is there */ onReady?: () => void }) {
  const { t, locale } = useLocale()
  const [wrist, setWrist] = useState(worn)
  const [calling, setCalling] = useState(false)
  const [mini, setMini] = useState(sizeWas)
  const nextMini = useCallback(() => setMini((m) => { const n = SIZES[(SIZES.indexOf(m) + 1) % SIZES.length]; keepSize(n); return n }), [])
  /** the ten on their way down, and the sky they come out of */
  const [falling, setFalling] = useState<{ n: number; all: Find[]; sky: Sky } | null>(null)
  const lens = useRef<THREE.WebGLRenderer | null>(null)
  const [fight, setFight] = useState<Match | null>(null)
  const fightNo = useRef(0)
  /** where you were when you reached for the rifle */
  /** what you arrive as, and whether the eight keys have been pressed */
  /** the phone, laid over a match that waits */
  const [over, setOver] = useState<App | 'photo' | null>(null)
  const fightNow = useRef<Match | null>(null)
  const warGate = useRef<{ mode: ModeId; arm?: ArmId; from?: AreaId; /** a keeper is waiting for the outcome */ rival?: string; lost?: number } | null>(null)
  const warCheat = useRef(false)
  const [arm, setArm] = useState<ArmId | null>(null)
  /** the hall's own weapons; none of them ever leaves it */
  const [range] = useState(() => new Range())
  const [fray, setFray] = useState(false)
  const [toy, setToy] = useState<ToyId | null>(null)
  const [grove] = useState(() => new Grove())
  /** which half of it is out: both, the one with the printer, the one with the axe */
  const [fur, setFur] = useState(0)
  const [sins] = useState(() => new Sins())
  const furOff = useRef(0)
  const wearFur = useCallback((n: number, long: number) => { window.clearTimeout(furOff.current); setFur(n); furOff.current = window.setTimeout(() => setFur(0), long * 1000) }, [])
  /** on the way to a tree in another place */
  const prey = useRef<Tree | null>(null)
  const waking = useRef(false)
  const wish = () => {
    const all = ten(Math.random)
    const begin = () => {
      game.close = null
      waking.current = false
      setCalling(false)
      if (game.area.id !== 'cards') return
      if (lens.current) for (const f of all) shot(lens.current, f.id)
      setAbout('wish')
      setFalling((w) => ({ n: (w?.n ?? 0) + 1, all, sky: { from: performance.now(), over: false } }))
    }
    if (about === 'wish') return begin()
    // the stones wake first, and you look up
    game.fall = { t: air.t }
    game.close = { look: [1.2, 5.2, 17], eye: [0, 1.7, 26.4], you: true }
    waking.current = true
    setCalling(true)
    sfx.ding('standby')
    window.setTimeout(begin, WAKE * 1000)
  }
  /** the sky of a ten-pull is up: it needs every picture it can get, and what is under it none */
  const [streaking, setStreaking] = useState(true)
  const [about, setAbout] = useState<'dare' | 'photo' | 'menu' | 'how' | 'save' | 'phone' | 'crew' | 'bag' | 'bench' | 'pot' | 'pals' | 'first' | 'battle' | 'pack' | 'wish' | 'war' | 'people' | 'say' | 'moves' | 'gate' | 'trio' | 'xiangqi' | 'go' | 'gomoku' | 'typing' | 'emblem' | 'auto' | 'rift' | 'kitchen' | 'cellar' | 'agent' | 'sins' | 'trees' | 'code' | 'match' | 'farm' | 'show' | 'bank' | 'clock' | null>(null)
  /** a festival being rehearsed: which one it opened with, and whether one is on */
  const [feast, setFeast] = useState<string | null>(null)
  const [rolling, setRolling] = useState(false)
  const onAir = useRef(false)
  const [field, setField] = useState<{ tab: FarmTab; plot: number | null }>({ tab: 'seeds', plot: null })
  const [seed, setSeed] = useState<SeedId | null>(null)
  const [crawl, setCrawl] = useState(false)
  /** the car from back then, or the one from now */
  const old = useRef(false)
  const [wheel, setWheel] = useState(false)
  /** what you are sitting in, on the road as well */
  const [drives, setDrives] = useState<Vehicle | null>(null)
  const [aloft, setAloft] = useState(false)
  /** sitting in the blue one */
  const [run, setRun] = useState<Run | null>(null)
  // an address that asks for a place wins over where you left off
  const [link] = useState(() => readLink(window.location.search))
  const asked = useRef(link)
  const [first] = useState(() => {
    const s = readSave()
    return link ? { ...s, area: link.area, view: link.view ?? s.view } : s
  })
  const [game] = useState(() => {
    const g = new Game(AREAS[first.area])
    g.setView(first.view)
    if (link?.spot) g.standBy(link.spot)
    g.life = first.life
    return g
  })
  useEffect(() => void (import.meta.env.DEV && Object.assign(window, { m2base: game, m2air: air, m2mine: mine })), [game])
  const [area, setArea] = useState<AreaId>(first.area)
  /** out of the car, in the one place where you arrive in it */
  const [afoot, setAfoot] = useState(false)
  const wheels = area === 'road' && !afoot
  if (afoot && area !== 'road') setAfoot(false)
  const [view, setView] = useState<View>(first.view)
  const [{ hero, mons }, setWho] = useState(() => ({ hero: first.hero, mons: first.mons }))
  /** the one walking with you */
  const pet = useMemo(() => monOf(mons, mons.pet), [mons])
  // several things can happen to them within one breath: this is always the latest
  const crewNow = useRef(mons)
  const keepMons = useCallback((r: Roster) => { crewNow.current = r; setWho((w) => ({ ...w, mons: r })) }, [])
  const [toss, setToss] = useState<Toss | null>(null)
  const [mounted, setMounted] = useState(false)
  const [guest, setGuest] = useState(first.guest)
  const [crew, setTeam] = useState(first.crew)
  useState(() => setCrew(first.crew))
  const [called, setCalled] = useState<CardId[]>([])
  const [near, setNear] = useState<Spot | null>(null)
  const [map, setMap] = useState(false)
  const [talk, setTalk] = useState<Talk | null>(null)
  const [warp, setWarp] = useState(false)
  const [geared, setGeared] = useState(false)
  const [sucking, setSucking] = useState(false)
  const [gate, setGate] = useState<{ kind: DoorKind; open: boolean } | null>(null)
  const left = useRef<Partial<Record<AreaId, [number, number, number]>>>({})
  /** the name of the place being loaded, while its picture is up */
  const [to, setTo] = useState<L | null>(null)
  const landed = useRef(false)
  const [playing, setPlaying] = useState(false)
  /** which console it is in, for the one person who brings consoles */
  const [casing, setCasing] = useState(readCasing)
  const [sky, setSky] = useState({ time: clockText(air.hour), weather: air.weather as Weather, night: false })
  const [machine] = useState(() => new Machine())
  const [sfx] = useState(() => new Sfx())
  const [life, setLife] = useState(first.life)
  const [line, setLine] = useState(game.rod.phase)
  /** what is on the line right now */
  const [reel, setReel] = useState<FishId | null>(null)
  const [duel, setDuel] = useState<string | null>(null)
  const [singing, setSinging] = useState(false)
  const [bout, setBout] = useState<Clash | null>(null)
  // nobody takes a fight along to another place
  const [duelAt, setDuelAt] = useState(area)
  if (duelAt !== area) { setDuelAt(area); setDuel(null) }
  const [capped, setCapped] = useState(false)
  const [modes, setModes] = useState<Modes>(first.modes)
  const [form, setForm] = useState<FormId | null>(() => (game.form = first.form))
  const [forms, setForms] = useState(first.forms)
  const world = useRef<THREE.Group>(null)
  const self = useRef<THREE.Group>(null)
  const stage = useRef<THREE.Group>(null)
  const gauge = useRef<HTMLElement>(null)
  const [riding, setRiding] = useState(false)
  const [morphing, setMorphing] = useState(false)
  /** in the middle of the long way of eating one: how red, and whether it is time to ask */
  const [feasting, setFeasting] = useState<{ red: number; fresh: boolean; ask: boolean } | null>(null)
  const [flying, setFlying] = useState(false)
  /** watching the five machines */
  const [watching, setWatching] = useState(false)
  const changing = !!feasting || morphing || watching || flying
  const [station, setStation] = useState<Station | null>(null)
  const snap = useRef<() => HTMLCanvasElement | null>(() => null)
  const glass = useRef<EffectComposerImpl>(null)
  const [toast, setToast] = useState<{ id: number; say: L; big?: boolean } | null>(null)
  // the cap gets bored after a minute
  useEffect(() => {
    if (!capped) return
    const id = window.setTimeout(() => {
      game.shroom = false
      setCapped(false)
      sfx.ding('pop')
    }, 60_000)
    return () => window.clearTimeout(id)
  }, [capped, game, sfx])
  /** something happened on the island: keep it, say it, sound it */
  const tell = useCallback((n: News) => {
    // oxlint-disable-next-line react/immutability
    game.life = n.life
    setLife(n.life)
    if (n.sound) sfx.ding(n.sound)
    const { say, big } = n
    if (say) setToast((was) => ({ id: (was?.id ?? 0) + 1, say, big }))
  }, [game, sfx])
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), toast.big ? 4200 : 3000)
    return () => window.clearTimeout(id)
  }, [toast])
  const [ready, setReady] = useState(false)
  useEffect(() => { if (ready) onReady?.() }, [ready, onReady])
  const [climbing, setClimbing] = useState(false)
  const [muted, setMuted] = useState(first.muted)
  const [hint, setHint] = useState(true)
  const [touch, setTouch] = useState(coarse)
  const [dpr, setDpr] = useState(() => SPEC[readPower()].dpr)
  const [room, setRoom] = useState<[number, number]>(() => [window.innerWidth, window.innerHeight])
  useEffect(() => {
    const on = () => setRoom([window.innerWidth, window.innerHeight])
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  const [power, setPower] = useState(readPower)
  const spec = SPEC[power]
  const retune = () => {
    const p = POWERS[(POWERS.indexOf(power) + 1) % POWERS.length]
    writePower(p)
    setPower(p)
    setDpr(SPEC[p].dpr)
  }
  const tag = useRef<HTMLButtonElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const [hover, setHover] = useState<Spot | null>(null)
  const stick = useRef<HTMLDivElement>(null)
  const onTouch = useCallback(() => setTouch(true), [])
  useEffect(() => void (game.labelled = !touch), [game, touch])
  const time = useRef(0)
  const music = useRef<ReturnType<typeof tuneFor> | null>(null)
  const pal = useRef(new THREE.Vector3())
  /** the place's own music waits while something else is being played */
  const hushed = useRef(false)
  const hushing = useRef(0)
  const hush = useCallback((sec: number | null) => {
    window.clearTimeout(hushing.current)
    if (sec !== 0) { hushed.current = true; music.current?.rest() }
    const back = () => { hushed.current = false; if (document.visibilityState === 'visible') void music.current?.resume() }
    if (sec === 0) back()
    else if (sec) hushing.current = window.setTimeout(back, sec * 1000)
  }, [])

  const roll = useCallback((on: boolean) => { setRolling(on); onAir.current = on; lookAtAll(on); hush(on ? null : 0) }, [hush])
  // the first thing you do at the foot of a mountain is look up
  useEffect(() => {
    if (area !== 'foot' || !ready || game.climb) return
    const up = closeOf(game.area, game.area.spots.find((s) => s.id === 'up')!)
    game.close = up
    const t = setTimeout(() => { if (game.close === up) game.close = null }, 4200)
    return () => clearTimeout(t)
  }, [area, ready, game])
  useEffect(() => {
    game.busy = map || warp || !!about || !!talk || playing || changing || !!reel || !!duel || singing || climbing
    if (!climbing && !talk && !playing && !changing && !reel && !duel && !singing && !game.morph && about !== 'photo' && about !== 'trees') game.close = null
    game.posing = about === 'photo'
    if (game.busy && document.pointerLockElement) document.exitPointerLock()
  }, [game, map, warp, about, talk, playing, changing, reel, duel, singing, climbing])
  useEffect(() => { game.unseen = about === 'wish'; return () => { game.unseen = false } }, [about, game])
  // the ten pictures are taken one at a time beforehand, not all of them as you make the wish
  useEffect(() => {
    if (area !== 'cards' || !ready) return
    const left = [...BITS, ...PRIZES].map((f) => f.id)
    const id = window.setInterval(() => { const next = left.pop(); if (!next) return window.clearInterval(id); if (lens.current) shot(lens.current, next) }, 160)
    return () => window.clearInterval(id)
  }, [area, ready])
  useEffect(() => {
    if (!morphing) return
    // whoever has seen it once may ask for it to go faster; it cannot be left out
    const hurry = (e: Event) => {
      const m = game.morph
      if (!m || !riteOf(m) || m.quick || m.t < 0.8) return
      if (e instanceof KeyboardEvent && !['Space', 'Enter', 'Escape', 'KeyE'].includes(e.code)) return
      m.quick = m.form === 'fairy' ? 3.4 : 2.6
      jig.current?.stop()
      jig.current = null
      if (m.form === 'fairy') setToast((was) => ({ id: (was?.id ?? 0) + 1, say: { en: 'It cannot be skipped. It can be danced faster', zh: '这段不能跳过，但可以跳快一点' } }))
    }
    window.addEventListener('pointerdown', hurry)
    window.addEventListener('keydown', hurry)
    return () => { window.removeEventListener('pointerdown', hurry); window.removeEventListener('keydown', hurry) }
  }, [morphing, game])
  const jig = useRef<ReturnType<typeof danceTune> | null>(null)
  useEffect(() => () => jig.current?.stop(), [])

  // the save follows whatever changes; loading one puts it back into the game
  const kept = useRef(first)
  const [saved, setSaved] = useState(first)
  const apply = useCallback((from: Save) => {
    const s = asked.current ? { ...from, area: asked.current.area } : from
    kept.current = s
    writeSave(s)
    setSaved(s)
    if (game.area.id !== s.area) game.enter(AREAS[s.area])
    if (game.view !== s.view) game.setView(s.view)
    setArea(s.area)
    setView(s.view)
    setMuted(s.muted)
    game.life = s.life
    setLife(s.life)
    crewNow.current = s.mons
    setWho({ hero: s.hero, mons: s.mons })
    setGuest(s.guest)
    setModes(s.modes)
    game.anew()
    setAloft(false)
    setToss(null)
    setCrew(s.crew)
    setTeam(s.crew)
    game.form = s.form
    setForm(s.form)
    setForms(s.forms)
  }, [game])
  const cloud = useCloud(kept, apply)
  const { touch: upload, other } = cloud
  useEffect(() => {
    const now: Save = { ...kept.current, hero, crew, forms, form: form === 'sin' ? null : form, guest, modes, mons, view, area, muted, life }
    if (sameGame(now, kept.current)) return
    kept.current = { ...now, at: Date.now() }
    writeSave(kept.current)
    setSaved(kept.current)
    upload()
  }, [hero, crew, forms, form, guest, modes, mons, view, area, muted, life, upload])
  // two different saves: this needs an answer, so show it
  useEffect(() => {
    if (other) setAbout('save')
  }, [other])
  // the first morning: why it is dark, and where to begin. Once, and not to somebody who came by a direct link
  useEffect(() => {
    if (!ready || about || map || talk || game.life.woke || game.area.id !== 'ship' || link) return
    const id = window.setTimeout(() => {
      if (game.busy) return
      const old = crewNow.current.mons.length > 0
      tell({ life: { ...game.life, woke: true }, sound: 'standby' })
      setTalk({ name: HELPER, i: 0, lines: old ? WAKING.slice(0, 3) : [CLANS[clanOf(guest?.id ?? hero)].woke, ...WAKING] })
    }, 1200)
    return () => window.clearTimeout(id)
  }, [game, area, ready, about, map, talk, link, guest, hero, tell])
  // the island keeps real time: everybody sets their watch once, and again in another part of the world
  const wound = useRef(false)
  useEffect(() => {
    if (!ready || about || map || talk || wound.current || !unset() || game.area.side || game.area.drive) return
    const id = window.setTimeout(() => { if (game.busy || game.war) return; wound.current = true; setAbout('clock') }, 3200)
    return () => window.clearTimeout(id)
  }, [game, area, ready, about, map, talk])

  const look = useCallback((v: View) => {
    if (v !== 'first' && document.pointerLockElement) document.exitPointerLock()
    game.setView(game.area.side || game.area.drive ? 'classic' : v)
    setView(v)
    setHint(true)
  }, [game])
  const turnView = useCallback(() => look(VIEWS[(VIEWS.findIndex((v) => v.id === game.view) + 1) % 3].id), [game, look])
  const go = useCallback((id: AreaId, sky?: 'cloud', to?: string) => {
    setMap(false)
    if (id === game.area.id) return
    // from here on the address no longer says where you are
    if (asked.current) {
      asked.current = null
      window.history.replaceState(window.history.state, '', window.location.pathname)
    }
    const door = sky ?? doorOf(game.area.id, id)
    // indoors and out again: you come back to the door you went in by
    const from = game.area.id
    const inside = STARS.some((s) => s.id === id && s.door)
    if (inside) left.current[from] = [game.x, game.z, game.yaw]
    const back = !inside || STARS.some((s) => s.id === from && s.door) ? left.current[id] : undefined
    if (door) { setGate({ kind: door, open: false }); if (!sky) sfx.ding('door') }
    setWarp(true)
    if (!door) setTo(AREAS[id].name)
    const began = Date.now()
    landed.current = false
    window.setTimeout(() => {
      game.enter(AREAS[id])
      if (back && STARS.some((s) => s.id === from && s.door) && game.free(back[0], back[1])) { [game.x, game.z] = back; game.yaw = back[2] + Math.PI; game.look.yaw = game.yaw }
      // not just there, but right in front of it
      if (to === 'bout') game.bout(); else if (to) game.standBy(to)
      const dock = sky && DOCKS[id]
      if (dock) game.flight = { way: 'in', dock, t: 0, held: true }
      if (id === 'foot' && from === 'peak' && !CALM.matches) { game.climb = { way: 'down', t: 0, quick: 1, held: true }; setClimbing(true) }
      setArea(id)
      setCapped(false)
      setRiding(false)
      setLine('idle')
      // long enough to read one line, and never before the place is there
      const wait = window.setInterval(() => {
        const t = Date.now() - began
        if ((t < (door ? 900 : READ) || !landed.current) && t < 15_000) return
        window.clearInterval(wait)
        if (door) { setGate({ kind: door, open: true }); window.setTimeout(() => setGate(null), 1000) }
        if (game.flight) { game.flight.held = false; window.setTimeout(() => sfx.ding('splash'), 3000) }
        if (game.climb) game.climb.held = false
        setWarp(false)
        window.setTimeout(() => setTo(null), 450)
      }, 80)
    }, 420)
  }, [game])
  /** every one of the 256; they can be hurried, not skipped */
  useEffect(() => {
    if (!climbing) return
    const hurry = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.repeat || !['Space', 'Enter', 'KeyE', 'ShiftLeft'].includes(e.code))) return
      if (game.climb && !game.climb.held) game.climb.quick = HURRY
      if (e instanceof KeyboardEvent) e.preventDefault()
    }
    window.addEventListener('pointerdown', hurry)
    window.addEventListener('keydown', hurry)
    game.onClimb = (n, was) => {
      const c = game.climb
      if (!c) return
      for (const [at, say] of SAID[c.way]) if (c.way === 'up' ? was < at && n >= at : was > at && n <= at) tell({ life: game.life, say })
      if (c.t < LONG[c.way]) return
      setClimbing(false)
      if (c.way === 'up') { game.onClimb = () => {}; go('peak') } else { game.climb = null; game.close = null; game.look.yaw = 0 }
    }
    return () => { window.removeEventListener('pointerdown', hurry); window.removeEventListener('keydown', hurry); game.onClimb = () => {} }
  }, [climbing, game, go, tell])
  /** by seaplane: out along the water, up into the clouds, and down at the other pier */
  const fly = useCallback((to: AreaId) => {
    const dock = DOCKS[game.area.id]
    if (!dock || CALM.matches) return go(to)
    setAbout(null)
    setMap(false)
    game.ride = 0
    setFlying(true)
    game.flight = { way: 'out', dock, t: 0 }
    game.onLand = () => setFlying(false)
    sfx.ding('launch')
    window.setTimeout(() => go(to, 'cloud'), (OUT - 0.75) * 1000)
  }, [game, go, sfx])
  /** before anybody new steps in: whatever the last one was driving, flying or wearing is gone */
  const anew = useCallback(() => {
    game.anew()
    game.form = null
    setForm(null)
    // nor any trick of theirs: a loan, a costume that was to come off by itself, a tree they were on their way to
    sins.drop(performance.now() / 1000)
    window.clearTimeout(furOff.current); setFur(0); prey.current = null
    if (game.morph) { game.morph = null; game.away = false; if (world.current) world.current.visible = true; setMorphing(false); jig.current?.stop(); jig.current = null; void music.current?.resume() }
    game.close = null
    setAloft(false); setWheel(false); setDrives(null); setCrawl(false); setArm(null)
    old.current = false
    sfx.crawl(null)
  }, [game, sfx])
  const onCue = useCallback((c: Cue) => {
    // in a hurry there is no time for the words
    if (c.ding) sfx.ding(c.ding)
    if (c.line && !game.morph?.quick) setToast((was) => ({ id: (was?.id ?? 0) + 1, say: c.line! }))
  }, [game, sfx])
  const onChanged = useCallback(() => {
    const to = game.morph?.to === undefined ? game.morph?.form : undefined
    game.morph = null
    game.away = false
    if (world.current) world.current.visible = true
    setMorphing(false)
    jig.current?.stop()
    jig.current = null
    void music.current?.resume()
    if (to) setToast((was) => ({ id: (was?.id ?? 0) + 1, say: FORMS[to].name, big: true }))
  }, [game])
  /** asks whether who you are may change just now; says why not */
  const barred = useCallback((want: Want, four = false) => {
    const why = mayNot(want, { form: game.form, morph: !!game.morph, cast: !!game.cast, act: game.act?.id ?? null, rolled: game.car === 'roll', flung: !!game.hook || game.jet > 0, seated: !!game.ride, up: game.up }, four)
    if (why) tell({ life: game.life, sound: 'miss', say: why })
    return !!why
  }, [game, tell])
  /** into a change, or out of it: a state of its own, kept until you say so */
  const change = useCallback((to: FormId | null, watch = false) => {
    const four = !!to && !!shapeOf(to, kept.current.modes).four
    if (barred(!to ? 'back' : to === 'sin' ? 'sin' : 'change', four)) return
    // on four feet nobody rides, and there is no hand for a gun
    if (four) { if (game.ride) Object.assign(game, { ride: 0, car: null }); setArm(null) }
    setOver(null)
    setAbout((w) => (w === 'war' ? w : null))
    game.path = []
    if (!to) {
      if (!game.form) return
      const was = FORMS[game.form].name
      game.form = null
      setForm(null)
      tell({ life: game.life, sound: 'back', say: { en: `${was.en}: changed back`, zh: `已解除变身：${was.zh}` } })
      return
    }
    game.form = to
    setForm(to)
    // the last one used is the one the key brings back
    if (to !== 'sin') setForms((f) => [...f.filter((x) => x !== to), to])
    if (game.view === 'classic') game.yaw = 0
    game.morph = { form: to, t: 0, watch }
    game.close = { look: [game.x, 0.85, game.z], eye: [game.x, 1.9, game.z + 3.5], you: true, self: true }
    setMorphing(true)
    const rite = riteOf(game.morph)
    if (to === 'fairy') {
      // its own music, on the beat; the place's own waits
      music.current?.rest()
      jig.current?.stop()
      jig.current = danceTune()
      jig.current.setMuted(quiet.current)
      void jig.current.resume()
    } else tell({ life: game.life, sound: watch ? 'slap' : rite ? 'pick' : 'morph' })
  }, [game, tell, barred])
  /** somebody only a word can call; clothes and changes wait until they have gone */
  /** put the phone away. In the paint yard it lies over the match, and the match is still there */
  const away = useCallback(() => { setOver(null); setAbout((w) => (w === 'war' ? w : null)) }, [])
  const invite = useCallback((g: Guest | null) => {
    if (barred('person')) return
    away()
    anew()
    setGuest(g)
    tell({ life: game.life, sound: g ? 'morph' : 'back', big: !!g, say: g ? (g.say.zh ? { en: `${g.name.en}: ${g.say.en}`, zh: `${g.name.zh}：${g.say.zh}` } : g.name) : { en: 'Yourself again', zh: '变回自己了' } })
  }, [game, tell, anew, away, barred])
  // whoever a word has called once is on the list from then on, on this device
  useEffect(() => { if (guest && !met().some((k) => k.guest.id === guest.id)) remember(guest) }, [guest])
  /** picked from the list: at once, and whatever is new about them follows */
  const pickGuest = useCallback((g: Guest | null) => {
    invite(g)
    if (g) void refresh(g.id).then((now) => now && setGuest((was) => (was?.id === now.id ? now : was)))
  }, [invite])
  const pickHero = useCallback((h: HeroId) => {
    if (barred('person')) return
    away()
    anew()
    setGuest(null)
    setWho((w) => ({ ...w, hero: h }))
    tell({ life: game.life, sound: 'pop', say: PEOPLE[h].say })
  }, [anew, away, game, tell, barred])
  const mateFace = useCallback<MatePic>((...of) => (lens.current ? matePic(lens.current, ...of) : ''), [])
  const face = useCallback((id: HeroId | GuestId | FormId) => (lens.current ? mug(lens.current, id) : ''), [])
  const likeness = useCallback((id: string, make: () => G) => (lens.current ? photoOf(lens.current, id, make) : ''), [])
  /** whoever's word you know may turn up in the endless pot */
  const allies = useMemo(() => (about === 'emblem' || about === 'auto' || about === 'rift' || about === 'kitchen' || about === 'cellar' ? met().map((k) => k.guest) : []), [about])
  // the first four came with theirs; everybody else puts one together
  const tied = bound(hero, !!guest)
  const chum = useMemo(() => wornBy(life.mate, PEOPLE[hero].kit, tied), [life.mate, hero, tied])
  const give = useCallback((id: ItemId, wait = 0) => {
    const got = take(game.life, id)
    if (got === game.life) return
    tell({ life: got })
    window.setTimeout(() => tell({ life: game.life, sound: 'coin', say: { en: `In the backpack: ${ITEMS[id].name.en}`, zh: `背包里多了：${ITEMS[id].name.zh}` } }), wait)
  }, [game, tell])
  // some people come with something in their pockets
  useEffect(() => {
    const id = GIFT[hero]
    if (id) give(id, 3200)
  }, [hero, give])
  const lastPet = useRef(mons.pet)
  /** out of what it rests in, or back into it */
  const callPal = useCallback((k: number | null) => {
    if (game.ride && game.up) return tell({ life: game.life, sound: 'miss', say: { en: 'Not up here! Land first', zh: '在天上可不能收，先落地' } })
    const r = crewNow.current
    const who = monOf(r, k ?? r.pet)
    if (!who) return
    game.ride = 0
    lastPet.current = who.k
    if (k !== null) {
      // where there is room for it: ahead, or else right here
      const [x, z] = [game.x + Math.sin(game.yaw) * 1.4, game.z + Math.cos(game.yaw) * 1.4]
      Object.assign(game.mate, game.free(x, z) ? { x, z } : { x: game.x, z: game.z }, { y: game.up ? game.alt - 0.2 : 0, since: 0, area: game.area })
    }
    const { x, y, z } = game.mate
    setToss((n) => ({ n: (n?.n ?? 0) + 1, mon: who, out: k !== null, x, y, z }))
    keepMons({ ...r, pet: k })
    const name = monName(who)
    tell({ life: game.life, sound: 'pop', say: k !== null ? { en: `${name.en}, out you come!`, zh: `就决定是你了，${name.zh}！` } : { en: `Have a good rest, ${name.en}`, zh: `辛苦了，${name.zh}，回来歇会儿` } })
  }, [game, keepMons, tell])
  /** somebody new, if there is a place left */
  const adopt = useCallback((line: Mon['line'], lv: number, say?: L) => {
    const got = add(crewNow.current, line, lv)
    if (!got) return tell({ life: game.life, sound: 'miss', say: { en: 'The box is full. Let somebody go first', zh: '盒子满了，先放走一只（按 N 打开伙伴）' } })
    if (!game.ride) { game.mate.since = 9; setToss(null); got.r.pet = got.mon.k; lastPet.current = got.mon.k }
    keepMons(got.r)
    const name = monName(got.mon)
    tell({ life: game.life, sound: 'gold', big: true, say: say ? { en: `${say.en} ${name.en} comes along`, zh: `${say.zh}${name.zh}加入了队伍` } : { en: `${name.en} comes along. Press N to see it`, zh: `${name.zh}加入了队伍，按 N 看看它` } })
  }, [game, keepMons, tell])
  const release = useCallback((k: number) => {
    const r = crewNow.current
    const who = monOf(r, k)
    if (!who) return
    if (r.pet === k && game.ride && game.up) return tell({ life: game.life, sound: 'miss', say: { en: 'Land first', zh: '先落地再说' } })
    if (r.pet === k) game.ride = 0
    if (lastPet.current === k) lastPet.current = null
    keepMons(dropMon(r, k))
    const name = monName(who)
    tell({ life: game.life, sound: 'back', say: { en: `${name.en} went back outdoors`, zh: `${name.zh}回野外去了，走之前回头看了你三次` } })
  }, [game, keepMons, tell])
  /** what they have learnt, wherever they learnt it */
  const learnt = useCallback((who: number[], exp: number) => {
    const was = crewNow.current
    const { r, news } = teach(was, who, exp)
    keepMons(r)
    return news.map((q) => ({ ...q, was: monOf(was, q.k)!, now: monOf(r, q.k)! }))
  }, [keepMons])
  // whatever has just been decided goes into the book, and whoever stood beside you has learnt from it
  useEffect(() => {
    book.on = (id: FightId, won: boolean, most?: number) => {
      game.life = { ...game.life, log: count(game.life.log, id, won, most) }
      tell({ life: game.life })
      const was = crewNow.current
      const b = boonOf(id, won, was, game.life.wins, game.life.edge)
      if (b.r !== was) keepMons(b.r)
      if (b.edge !== game.life.edge) tell({ life: { ...game.life, edge: b.edge } })
      const said = boonSay(was, b)
      if (said) window.setTimeout(() => tell({ life: game.life, sound: said.big ? 'morph' : 'gold', big: said.big, say: said.say }), 2600)
    }
    return () => { book.on = () => {} }
  }, [game, tell, keepMons])
  const [bout6, setBout6] = useState<{ us: ReturnType<typeof teamOf>; them: ReturnType<typeof party>; wild: boolean; title: L; before?: L; after?: { won: L; lost: L }; ground: Ground; id?: string; rival?: string; edge: { rage: number; luck: number } } | null>(null)
  const groundHere = useCallback((): Ground => {
    if (game.area.id === 'pets') { const g = regionAt(game.x, game.z)?.id ?? 'grass'; return g === 'top' ? 'stone' : g }
    return ({ street: 'street', planet: 'stone', cards: 'night', dark: 'night', deep: 'sea', quay: 'sea', city: 'street' } as Partial<Record<AreaId, Ground>>)[game.area.id] ?? 'grass'
  }, [game])
  /** six of yours against somebody else’s, or against whatever jumped out */
  const battle = useCallback((b: { line: Mon['line']; lv: number; id?: string } | { rival: string }) => {
    let r = crewNow.current
    if (!r.mons.length) return tell({ life: game.life, sound: 'miss', say: { en: 'You need a partner first: there are three to choose from in partner land', zh: '先得有个伙伴：去伙伴大陆的桌子上三选一' } })
    if (!teamOf(r).length) keepMons(r = best(r))
    const us = teamOf(r)
    sfx.ding('horn')
    game.path = []
    const edge = spend(game.life.edge, !('rival' in b))
    if (edge.rage || edge.luck) tell({ life: { ...game.life, edge: edge.edge } })
    if ('rival' in b) { const q = RIVALS[b.rival]; const again = second(game.life.wins) && b.rival in AGAIN; setBout6({ edge, us, them: teamOfRival(b.rival, Math.random, again), wild: false, title: q.name, before: again ? AGAIN[b.rival].before : q.before, after: { won: q.won, lost: q.lost }, ground: groundHere(), rival: b.rival }) }
    else setBout6({ edge, us, them: party(b.line, levelNear(b.lv, Math.random()), us.length), wild: true, title: { en: 'In the wild', zh: '野外遭遇' }, ground: groundHere(), id: b.id })
    setAbout('battle')
  }, [game, sfx, tell, keepMons, groundHere])
  /** your people, and the small thing they are good at; a change of shape takes neither away */
  const clan = clanOf(guest?.id ?? hero)
  const gift = useMemo(() => giftOf(clan), [clan])
  /** what there is to say once the field is cleared */
  const lit = useRef<{ name: L; lines: L[] } | null>(null)
  /** which keeper is being asked, and which way it is being settled just now, if not by partners */
  const [asking, setAsking] = useState('net')
  const [losses, setLosses] = useState<Record<string, number>>({})
  const daring = useRef<{ rival: string; way: Way } | null>(null)
  /** the first win gives the spark; after that it is only for fun. What it paid */
  const beat = useCallback((id: string, more = 0) => {
    const mark = markOf(id, game.life.wins)
    const first = !game.life.wins[mark]
    const paid = more + Math.round((mark === id ? RIVALS : AGAIN)[id].pays * (first ? 1 : 0.3) * gift.coins)
    const said = !first ? null : mark === id ? litLines(id) : goldLines(id, golds(game.life.wins))
    if (said) lit.current = { name: SPARK, lines: said }
    tell({ life: { ...game.life, shells: game.life.shells + paid, wins: { ...game.life.wins, [mark]: (game.life.wins[mark] ?? 0) + 1 } } })
    return paid
  }, [game, gift, tell])
  /** the ring or the yard is done with: back to whoever sent you */
  const dared = useCallback((won: boolean) => {
    const d = daring.current
    if (!d) return false
    daring.current = null
    const q = RIVALS[d.rival]
    if (won) beat(d.rival)
    setLosses((n) => ({ ...n, [d.rival]: won ? 0 : (n[d.rival] ?? 0) + 1 }))
    lit.current ??= { name: q.name, lines: [won ? q.lost : q.won] }
    go('pets', undefined, d.rival)
    return true
  }, [beat, go])
  useEffect(() => {
    if (area !== 'side') game.side.dare = null
    if (area !== 'side' && area !== 'arena') daring.current = null
  }, [area, game])
  useEffect(() => {
    if (!ready || warp || about || map || talk || area !== 'pets' || !lit.current) return
    const id = window.setTimeout(() => {
      const said = lit.current
      lit.current = null
      if (!said) return
      if (said.name === SPARK) sfx.ding('morph')
      setTalk({ ...said, i: 0 })
    }, 500)
    return () => window.clearTimeout(id)
  }, [ready, warp, about, map, talk, area, sfx])
  /** the moment it is decided */
  const settled = useCallback((w: MonWar): Report => {
    const { exp: learntIt, coins: won } = spoils(w)
    const [exp, coins] = [Math.round(learntIt * gift.exp), Math.round(won * gift.coins)]
    const lessons = learnt(w.all.filter((u) => u.side === 0).map((u) => u.k), exp)
    let full = false
    if (w.caught) {
      const got = add(crewNow.current, w.caught.line, w.caught.lv)
      if (got) keepMons({ ...got.r, pet: crewNow.current.pet, mons: got.r.mons.map((m) => (m.k === got.mon.k ? { ...m, traits: w.caught!.traits } : m)) }); else full = true
    }
    const q = bout6?.rival
    book.on('mon', w.over === 'won', w.over === 'won' ? Math.max(...w.all.filter((u) => u.side === 1).map((u) => u.lv)) : 0)
    if (w.caught) book.on('catch', true)
    const paid = q && w.over === 'won' ? beat(q, coins) : coins
    if (paid === coins) tell({ life: { ...game.life, shells: game.life.shells + coins } })
    if (bout6?.id && w.over === 'won') { const id = bout6.id; game.gone.add(id); window.setTimeout(() => game.gone.delete(id), AWAY * 1000) }
    return { exp, coins: paid, lessons, got: w.caught && { line: w.caught.line, lv: w.caught.lv, traits: w.caught.traits }, full }
  }, [game, bout6, gift, beat, learnt, keepMons, tell])
  /** something else was in the net, or on the hook */
  const strayed = useCallback((from: 'net' | 'line', id: string) => {
    const line = crewNow.current.mons.length ? stray(from, id, Math.random()) : null
    if (!line) return
    const team = teamOf(crewNow.current)
    const lv = Math.max(4, Math.min(38, Math.round(team.reduce((n, q) => n + q.mon.lv, 0) / Math.max(1, team.length)) - 1))
    window.setTimeout(() => { if (!game.busy && !game.up) battle({ line, lv }) }, 1500)
  }, [game, battle])
  /** in the middle of a fight: whoever is next in the line-up comes out instead */
  const swapPal = useCallback(() => {
    const r = crewNow.current
    const team = teamOf(r)
    const a = game.side.ally
    if (!team.length || a.mode !== 'rest') return
    const next = team[(team.findIndex((q) => q.mon.k === r.pet) + 1) % team.length].mon
    if (next.k === r.pet) return
    keepMons({ ...r, pet: next.k })
    a.cool = Math.max(a.cool, 1.4)
    sfx.ding('pop')
  }, [game, keepMons, sfx])
  const [palTab, setPalTab] = useState<PalTab>('team')
  const seePals = useCallback((tab: PalTab) => { setPalTab(tab); setAbout('pals') }, [])
  const saddle = area === 'side' || wheels || area === 'deep' ? null : saddleOf(pet)
  const mount = useCallback((k: number | null = crewNow.current.pet) => {
    if (barred('ride')) return
    const here = crewNow.current.pet
    const seat = saddleOf(monOf(crewNow.current, k))
    const no = (say: L) => tell({ life: game.life, sound: 'miss', say })
    if (game.car) { game.ride = 0; game.car = null }
    if (game.ride && k === here) {
      if (game.up) return no({ en: 'That is a long way down. Land first', zh: '下面还高着呢，先落地' })
      game.ride = 0
      return sfx.ding('back')
    }
    if (!seat || k === null) return
    if (game.area.roof) return no({ en: 'Too cramped in here. Ride outside', zh: '屋里太挤了，去外面再骑' })
    if (game.form && game.shape?.four) return no({ en: 'You have four feet of your own', zh: '你自己就有四条腿，还骑什么' })
    if (game.trek.riding || game.shroom || game.up) return no({ en: 'Not like this', zh: '现在这样没法骑' })
    if (k !== here) {
      setToss(null)
      keepMons({ ...crewNow.current, pet: k })
      lastPet.current = k
    }
    game.mate.since = 9
    game.path = []
    game.ride = seat.h * seat.size - 0.28
    tell({ life: game.life, sound: 'horn', say: seat.flies ? { en: 'Hold on tight. It can fly, too', zh: '抓稳了，它还会飞' } : { en: 'Hold on tight!', zh: '抓稳了，出发！' } })
  }, [game, sfx, tell, keepMons])
  // the bag of somebody with no bottom to it; your own again when they leave
  const sack = !!guest?.gear.includes('sack')
  useEffect(() => { if (!!game.life.sack !== sack) tell({ life: { ...game.life, sack } }); game.own = carOf(guest) }, [game, guest, sack, tell])
  const surveyed = useRef(new Map<AreaId, Set<Block>>())
  const doing = useRef<((s: Spot) => void) | null>(null)
  const toggleFly = useCallback(() => {
    if (game.busy) return
    if (game.fly) {
      game.touchDown()
      setAloft(false)
      return sfx.ding('back')
    }
    if (game.area.roof) return tell({ life: game.life, sound: 'miss', say: { en: 'The ceiling is too low. Try outside', zh: '天花板太矮了，去外面再飞' } })
    if (game.trek.riding || game.shroom) return
    if (!game.area.side) survived()
    game.takeOff()
    if (game.area.side) game.side.vy = 5
    setAloft(true)
    sfx.ding('whirr')
  }, [game, sfx, tell])
  const survived = useCallback(() => {
    // once for each place: what is too tall to pass over
    if (!surveyed.current.has(game.area.id) && world.current) surveyed.current.set(game.area.id, survey(game, world.current))
    game.tall = surveyed.current.get(game.area.id) ?? new Set()
  }, [game])
  const moving = area !== 'side' && !wheels
  const perform = useCallback((id: ActId) => {
    setAbout(null)
    if (game.ride || game.shroom || game.shape?.four) return tell({ life: game.life, sound: 'miss', say: { en: 'Not like this', zh: '现在这样做不了动作' } })
    game.path = []
    game.bed = null
    game.act = { id, t: 0 }
    sfx.ding(id === 'cheer' || id === 'dance' ? 'win' : id === 'clap' ? 'mark' : 'pick')
    if (!ACTS[id].long) tell({ life: game.life, say: { en: 'Until you take a step', zh: '走一步就停' } })
  }, [game, sfx, tell])
  /** what a guest has brought along */
  const cans = useRef(false)
  const keysDown = useRef(new Set<string>())
  /** the music stays down until then */
  const croak = useRef(0)
  /** out, key over the shoulder, and it says goodbye in its own way */
  const lockUp = useCallback(() => {
    if (!game.getOut()) return
    sfx.ding('door')
    const here = game.area.id
    window.setTimeout(() => {
      const p = game.parked
      if (game.area.id !== here || !p) return
      const { sound, say } = MOTOR[p.car].lock
      if (typeof sound === 'string') {
        croak.current = performance.now() + 1700
        music.current?.hush(true)
        window.setTimeout(() => music.current?.hush(false), 1750)
        sfx[sound]()
      } else sfx.blow(sound)
      tell({ life: game.life, big: true, say })
    }, 950)
  }, [game, sfx, tell])
  /** whatever you are sitting in: its horn, and its lamps */
  const honk = useCallback(() => { const v = game.area.drive ? game.own : game.car; if (v) sfx.blow(MOTOR[v].horn); else sfx.ding('horn') }, [game, sfx])
  const [lamps, setLamps] = useState<0 | 1 | 2>(0)
  const shine = useCallback(() => {
    const v = game.area.drive ? game.own : game.car
    if (!v || !MOTOR[v].lamp) return
    setLamps((game.lamps = nextLamp(v, game.lamps)))
    tell({ life: game.life, sound: 'pop', say: [{ en: 'Lights off', zh: '车灯：关' }, MOTOR[v].dim ? { en: 'Light on', zh: '车灯：开' } : { en: 'Dipped beam', zh: '近光灯' }, { en: 'Full beam', zh: '远光灯' }][game.lamps] })
  }, [game, tell])
  const swapCar = useCallback(() => {
    old.current = !old.current
    const to = old.current ? 'zero' : 'yu'
    if (game.own === 'yu' || game.own === 'zero') game.own = to
    if (game.car) Object.assign(game, { car: to, ride: RIDE[to].seat })
    tell({ life: game.life, sound: old.current ? 'horn' : 'launch', say: { en: `${GEAR[to].name.en}. ${GEAR[to].say.en}`, zh: `${GEAR[to].name.zh}：${GEAR[to].say.zh}` } })
  }, [game, tell])
  /** beside it at once, and down it comes */
  const fell = useCallback((t: Tree) => {
    const now = performance.now() / 1000
    const at = Array.from({ length: 12 }, (_, i) => { const a = 0.5 + (i / 12) * Math.PI * 2; return [t.x + Math.sin(a) * 1.05, t.z + Math.cos(a) * 1.05] }).find(([x, z]) => game.free(x, z)) ?? [game.x, game.z]
    Object.assign(game, { x: at[0], z: at[1], yaw: Math.atan2(t.x - at[0], t.z - at[1]), path: [], pace: 0, bed: null, act: { id: 'chop', t: 0 } })
    grove.fell(t, at[0], at[1], now)
    wearFur(2, 2.7)
    // from the side, so that the swing and the fall are both in the picture
    const [mx, mz] = [(at[0] + t.x) / 2, (at[1] + t.z) / 2]
    const side = game.yaw + Math.PI / 2
    const s = Math.cos(side) < 0 ? -1 : 1
    const h = game.height
    const near = { look: [mx, h + 0.95, mz], eye: [mx + Math.sin(side) * s * 4.4, h + 1.7, mz + Math.cos(side) * s * 4.4], you: true } as NonNullable<typeof game.close>
    if (!game.area.roof) game.close = near
    window.setTimeout(() => { if (game.close === near) game.close = null }, 2150)
    tell({ life: game.life, sound: 'rift', say: { en: `${GEAR.axe.say.en}`, zh: `${GEAR.axe.say.zh}` } })
  }, [game, grove, tell, wearFur])
  /** told below, where the way to other places is known */
  const hunt = useRef<(to: AreaId) => void>(() => {})
  useEffect(() => { hunt.current = go }, [go])
  useEffect(() => {
    const t = prey.current
    if (!t || !ready || warp || t.area !== area) return
    prey.current = null
    // a moment to see where you are
    const id = window.setTimeout(() => { if (grove.all.includes(t) && !t.cut) fell(t) }, 500)
    return () => window.clearTimeout(id)
  }, [area, ready, warp, grove, fell])
  const onLegion = useCallback((n: 'fire' | 'down' | 'over', s?: Shell) => {
    if (n === 'over') { setLegion(null); return tell({ life: game.life, sound: 'mark', say: { en: 'That is all of them. My brother needs his sleep', zh: '打完收工，我哥得休息了' } }) }
    if (n === 'fire') { sfx.ding('swing'); if (game.area.side) game.side.shell(game.x, Math.floor(Math.random() * 99)); return }
    if (!s) return
    if (range.on) range.blow(s.x, s.z, 1.7, 30, '#ff9a4a')
    sfx.ding('slap')
  }, [game, sfx, range, tell])
  const closeTrees = useCallback(() => { game.close = null; setAbout((w) => (w === 'trees' ? null : w)) }, [game])
  const cutThis = useCallback((t: Tree) => { closeTrees(); game.busy = false; fell(t) }, [closeTrees, game, fell])
  const onTree = useCallback((n: 'chop' | 'fall' | 'land' | 'lost' | 'slam', t?: Tree) => {
    if (n === 'slam' && t?.fling) { if (game.area.id === 'arena') range.blow(t.fling.x, t.fling.z, 2.4, 80, '#8ad05a'); return sfx.ding('boom') }
    if (n === 'lost') return tell({ life: game.life, sound: 'back', say: { en: 'One of your trees did not see out its minute', zh: '有一棵树没熬过 60 秒，枯掉了' } })
    if (n === 'land') for (const t of grove.all) if (t.cut && t.area === 'arena' && game.area.id === 'arena' && performance.now() / 1000 - t.cut.at < DOWN + 0.3) range.blow(t.x + Math.sin(t.cut.way) * 1.3, t.z + Math.cos(t.cut.way) * 1.3, 1.9, 90, '#8ad05a')
    sfx.ding(n === 'chop' ? 'slap' : n === 'fall' ? 'clang' : 'boom')
    if (n === 'fall') tell({ life: game.life, big: true, say: { en: 'TIMBER!', zh: '顺山倒啦——！' } })
  }, [game, sfx, tell, grove, range])
  const [legion, setLegion] = useState<Legion | null>(null)
  const rang = useRef(0)
  useEffect(() => setLegion(null), [area])
  const wieldGear = useCallback((id: GearId) => {
    if (id !== 'bed') game.bed = null
    if (game.stuck) return
    if (id === 'yu' && old.current) id = 'zero'
    const { name, say } = GEAR[id]
    const no = (say: L) => tell({ life: game.life, sound: 'miss', say })
    if (id === 'sack') return setAbout('bag')
    if (id === 'gate') return setAbout('gate')
    if (id === 'deck') { sfx.ding('standby'); return setAbout('trio') }
    if (id === 'goban') { sfx.ding('standby'); tell({ life: game.life, say }); return setAbout('go') }
    if (id === 'keys') return setAbout('typing')
    if (id === 'agent') { sfx.ding('morph'); return setAbout('agent') }
    if (id === 'emblem') { sfx.ding('standby'); return setAbout('emblem') }
    if (id === 'console') { sfx.ding('standby'); machine.start(); return setPlaying(true) }
    if (id === 'casing') {
      const to = (casing + 1) % CASINGS.length
      setCasing(to); saveCasing(to)
      return tell({ life: game.life, sound: 'pop', say: { en: `Now playing on: ${CASINGS[to].name.en}`, zh: `换成${CASINGS[to].name.zh}，下一局就用它` } })
    }
    if (id === 'cash') {
      if (game.cash && !game.cash.down) return no({ en: 'It is still coming down', zh: '这一波还在天上，落完就能再撒' })
      if (game.busy || game.up || game.swim || game.area.deep || game.fly || game.jet > 0) return no({ en: 'Feet on the ground first', zh: '先站稳再撒钱' })
      if (game.area.id === 'arena') range.dazed = 4
      if (!game.shower()) return no({ en: 'No room here for that much money', zh: '这里太挤，放不下这么多钱' })
      banked.current = 0
      return tell({ life: game.life, sound: 'coin', big: true, say })
    }
    if (id === 'sins') return setAbout((w) => (w === 'sins' ? null : 'sins'))
    if (id === 'print' || id === 'axe') {
      if (game.act?.id === 'plant' || game.act?.id === 'chop') return
      if (game.busy || game.morph || game.ride || game.up || game.swim || game.area.side || game.area.drive || game.area.deep || game.fly || game.jet > 0 || game.hook || game.hop.y > 0) return no({ en: 'Both hind feet on the ground first', zh: '先站稳、落地，再动手' })
      const now = performance.now() / 1000
      if (id === 'axe') {
        const here = grove.here(game.area.id, now)
        // more than one: which is up to you. From above, with all of them in the picture
        if (here.length > 1) {
          const [cx, cz] = [here.reduce((a, t) => a + t.x, 0) / here.length, here.reduce((a, t) => a + t.z, 0) / here.length]
          const far = Math.max(2.2, ...here.map((t) => Math.hypot(t.x - cx, t.z - cz)))
          const up = Math.min(far * 1.9 + 5, (game.area.roof ?? 99) - 0.4)
          const h = game.height
          Object.assign(game, { path: [], close: { look: [cx, h + 0.8, cz], eye: [cx, h + up, cz + far * 0.9 + 4], you: true } })
          return setAbout((w) => (w === 'trees' ? null : 'trees'))
        }
        const t = grove.prey(game.area.id, game.x, game.z, now)
        if (!t) return no(grove.standing(game.area.id, now).length ? { en: 'Let it finish printing first', zh: '还没打印完呢，急什么' } : { en: 'Nothing to cut. Plant something first', zh: '没有树可砍，先去种一棵' })
        if (t.area === game.area.id) return fell(t)
        prey.current = t
        sfx.ding('rift')
        return hunt.current(t.area as AreaId)
      }
      if (grove.standing(game.area.id, now).length >= MOST) return no({ en: 'Five is a forest. Cut one down, or wait a minute', zh: '这里已经有 5 棵了：砍一棵，或者等它们自己枯' })
      // where you pointed; else in front if there is room, else wherever there is
      const fits = (x: number, z: number) => game.free(x, z, 0.5) && !(game.area.sea && game.offshore(x, z) > 0) && grove.standing(game.area.id, now).every((t) => Math.hypot(t.x - x, t.z - z) > 0.9)
      const to = game.aiming ? game.sight() : null
      const there = to?.far ? [game.x + Math.sin(to.yaw) * to.far, game.z + Math.cos(to.yaw) * to.far, to.yaw] : null
      const spot = there && fits(there[0], there[1]) ? there : [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, Math.PI].map((d) => [game.x + Math.sin(game.yaw + d) * 1.25, game.z + Math.cos(game.yaw + d) * 1.25, game.yaw + d]).find(([x, z]) => fits(x, z))
      if (!spot) return no({ en: 'No room for a tree here', zh: '这里太挤，放不下一棵树' })
      grove.plant(game.area.id, spot[0], spot[1], now)
      Object.assign(game, { path: [], yaw: spot[2], bed: null, act: { id: 'plant', t: 0 } })
      wearFur(1, 4.2)
      sfx.ding('whirr')
      const n = grove.standing(game.area.id, now).length
      return tell({ life: game.life, sound: 'plant', say: { en: `Tree ${n} of ${MOST}. ${say.en}`, zh: `第 ${n}/${MOST} 棵：${say.zh}` } })
    }
    if (id === 'racket') {
      if (game.morph || game.hook || game.jet > 0 || game.swim || game.up) return no({ en: 'Feet on the ground first', zh: '先站稳再开场' })
      // sixty metres up, where there is room for a court whatever is down here
      const r = new Run('badminton', [game.x, 60, game.z])
      r.pocket = true; r.ding = (s) => sfx.ding(s); sfx.ding('rift'); setRun(r)
      return setAbout('match')
    }
    if (id === 'can') {
      const blue = (cans.current = !cans.current)
      Object.assign(game, blue ? { rush: 12, boost: 1.9 } : { rush: 8, boost: 4 })
      return tell({ life: game.life, sound: blue ? 'pop' : 'launch', big: !blue, say: blue ? { en: 'Gold can: quick for 12 s. Next up: the blue one', zh: '金罐：加速 12 秒。下一罐是蓝的' } : { en: 'Blue can: FOUR TIMES as fast, 8 s. Next up: the gold one', zh: '蓝罐：四倍速 8 秒！！下一罐是金的' } })
    }
    if (id === 'rifle') {
      if (!arm && (game.ride || game.area.deep || game.up)) return no({ en: 'Both feet on the ground first', zh: '先下车、落地，再掏枪' })
      setArm(arm ? null : 'rifle')
      return tell({ life: game.life, sound: arm ? 'pop' : 'clang', say: arm ? { en: 'Put away', zh: '收枪' } : say })
    }
    if (id === 'army') {
      const now = performance.now() / 1000
      if (game.morph || game.swim || game.area.deep || game.up || game.ride) return no({ en: 'Feet on the ground first', zh: '先站稳再打电话' })
      if (now < rang.current) return no({ en: `My brother needs his rest. ${Math.ceil(rang.current - now)} s`, zh: `我哥得休息，${Math.ceil(rang.current - now)} 秒后再叫他` })
      // a tap is not aiming
      const to = game.aiming && game.aiming.t > 0.22 ? game.sight() : null
      // not pointed at anything: at whoever is nearest, else a little way ahead
      const mob = !to && range.on ? range.nearest(game.x, game.z) : null
      const yaw = game.area.side ? (game.side.rival.x < game.x ? -1 : 1) * Math.PI / 2 : mob ? Math.atan2(mob.x - game.x, mob.z - game.z) : to?.yaw ?? game.yaw
      const far = mob ? Math.min(FAR, Math.hypot(mob.x - game.x, mob.z - game.z)) : Math.max(2, to?.far ?? 5)
      const d = Math.sign(Math.sin(yaw))
      const posts = game.area.side ? [[0.9, -1.2], [-0.4, -1.5], [-1.4, -1.3], [-2.4, -1.5]].map(([a, z]) => [game.x + a * d, z] as [number, number]) : postsFor(game.x, game.z, yaw, (x, z) => game.free(x, z, 0.3))
      rang.current = now + REST
      game.bed = null; game.path = []; game.yaw = yaw
      setLegion(new Legion(game.x + Math.sin(yaw) * far, game.z + Math.cos(yaw) * far, yaw, posts))
      return tell({ life: game.life, sound: 'shout', big: true, say })
    }
    if (game.shroom || game.morph || game.trek.riding || game.hook || game.jet > 0) return
    if (id === 'wingkit') {
      if (game.car !== 'volt') return no({ en: 'It fits one car only. Get in first', zh: '这套件只认一辆车，先把车开出来' })
      if (game.tuned !== null || game.flip !== null) return
      if (!game.winged) {
        Object.assign(game, { winged: true, tuned: 0, path: [] })
        sfx.gas(0.35, 0.5, 0.8)
        return tell({ life: game.life, sound: 'clang', big: true, say: { en: 'Thrusters fitted: eight nozzles of cold air. Once more, and up it goes', zh: '喷气套件装好了：八个喷口。再按一下就起跳' } })
      }
      Object.assign(game, { flip: 0, path: [] })
      // from low down, a little to the side: it is meant to be watched
      const watch = window.setInterval(() => {
        const t = game.flip
        if (t === null || !game.car) { window.clearInterval(watch); game.close = null; return }
        if (t > 0.12 && t < 3.3) game.close = { look: [game.x, 0.7 + game.flipUp * 0.72, game.z], eye: [game.x + 3.4, 2.3 + game.flipUp * 0.3, game.z + 8.6], quick: true, you: true, self: true }
        else game.close = null
      }, 16)
      sfx.gas(0.12, 0, 0.5)
      sfx.gas(1, 0.48, 0.95)
      for (const at of [1.32, 1.56, 1.8, 2.04]) sfx.gas(0.45, at, 0.13)
      sfx.gas(0.75, 2.3, 1.05)
      sfx.gas(1, 3.56, 0.8)
      return tell({ life: game.life, say: { en: 'Air. Just air', zh: '冷气推进，走——' } })
    }
    if (isVehicle(id)) {
      if (game.car === id) { if (id !== 'roll') return lockUp(); game.unroll(); return sfx.ding('back') }
      if (id === 'roll' && game.rollFree > performance.now() / 1000) { const s = Math.ceil(game.rollFree - performance.now() / 1000); return no({ en: `The ball is being mended. ${s} s`, zh: `球还在修，再等 ${s} 秒` }) }
      if (game.area.roof) return no({ en: 'Not indoors!', zh: '屋里不能开车！' })
      if (game.area.deep || game.swim) return no({ en: 'It does not float', zh: '它不会游泳' })
      if (game.up || (game.ride && !game.car)) return no({ en: 'Get down first', zh: '先下来再说' })
      const was = [game.car, game.ride] as const
      game.car = id
      if (!game.free(game.x, game.z)) { [game.car, game.ride] = was; return no({ en: 'Too tight here. Take a few steps', zh: '这里太挤了，走开几步再开出来' }) }
      Object.assign(game, { ride: RIDE[id].seat, path: [], act: null, bed: null })
      if (id !== 'roll') sfx.blow(MOTOR[id].horn)
      return tell({ life: game.life, sound: id === 'roll' ? 'whirr' : 'door', say: { en: `${name.en}. ${say.en}`, zh: `${name.zh}：${say.zh}` } })
    }
    if (game.ride) return no({ en: 'Get down first', zh: '先下来再说' })
    game.act = null
    if (id === 'bed') {
      if (game.bed) { game.bed = null; return }
      const up = game.awake - performance.now() / 1000
      if (up > 0) return no({ en: `Wide awake. ${Math.ceil(up)} s`, zh: `刚醒，还不困，再等 ${Math.ceil(up)} 秒` })
      if (game.area.deep || game.swim || game.up) return no({ en: 'The bed floats away', zh: '床漂走了' })
      game.path = []
      game.bed = { x: game.x, z: game.z, yaw: game.yaw, t: 0 }
      return tell({ life: game.life, sound: 'pop', say })
    }
    if (game.area.deep) return no({ en: 'Not under water', zh: '水里用不了' })
    if (id === 'hook') return game.reachFor() ? tell({ life: game.life, sound: 'swing', say }) : no({ en: 'Nothing to hold on to that way', zh: '那边没有能抓的地方' })
    if (game.area.roof) return no({ en: 'The ceiling is too low. Try outside', zh: '天花板太矮了，去外面再飞' })
    if (game.up) return
    if (!game.area.side) survived()
    game.burn(2.6)
    tell({ life: game.life, sound: 'boom', say })
  }, [game, sfx, tell, survived, lockUp, casing, machine, arm])

  const mode = form ? modes[form] ?? 0 : 0
  useEffect(() => void (game.shape = form ? shapeOf(form, modes) : null), [game, form, modes])
  /** another shape of the same change: quick, on the spot */
  const shift = useCallback((to?: number) => {
    if (!form || SHAPES[form].length < 2 || barred('shape')) return
    if (form === 'sin') {
      const now = performance.now() / 1000
      to ??= sins.next(now) ?? undefined
      if (to === undefined) return tell({ life: game.life, sound: 'miss', say: { en: `Still cooling down: ${Math.ceil(sins.free - now)} s`, zh: `还在冷却，${Math.ceil(sins.free - now)} 秒后才能换` } })
      if (!sins.take(to, now, 2.1)) return
    }
    const next = to === undefined ? nextShape(form, modes) : { ...modes, [form]: to }
    const s = shapeOf(form, next)
    if (s.four && game.ride) {
      if (game.up) return tell({ life: game.life, sound: 'miss', say: { en: 'Land first', zh: '先落地再说' } })
      game.ride = 0
    }
    setOver(null)
    setAbout((w) => (w === 'war' ? w : null))
    // its own few moves; the shape itself comes in the middle of them
    game.path = []
    if (game.view === 'classic') game.yaw = 0
    game.morph = { form, t: 0, to: next[form] ?? 0 }
    game.close = { look: [game.x, 0.95 + game.height, game.z], eye: [game.x, 1.2 + game.height, game.z + 3], you: true, self: true }
    setMorphing(true)
  }, [game, form, modes, sins, tell, barred])
  const onSwap = useCallback((form: FormId, to: number) => {
    const s = SHAPES[form][to]
    game.shifted = 0
    setModes((m) => ({ ...m, [form]: to }))
    tell({ life: game.life, sound: 'gold', say: s.cry ?? { en: `${FORMS[form].name.en}: ${s.name.en}`, zh: `${FORMS[form].name.zh} · ${s.name.zh}` }, big: true })
  }, [game, tell])
  /** one of the seven: again to be rid of it, another to change over */
  const pickSin = useCallback((i: number) => {
    const now = performance.now() / 1000
    if (sins.wait(i, now) > 0) return void sfx.ding('miss')
    setAbout(null)
    if (game.form === 'sin' && sins.on === i) return change(null)
    if (game.form === 'sin') return shift(i)
    if (barred('sin')) return
    sins.take(i, now, 3.8)
    setModes((m) => ({ ...m, sin: i }))
    change('sin')
  }, [game, sins, sfx, change, shift, barred])
  useEffect(() => {
    if (form !== 'sin') return sins.drop(performance.now() / 1000)
    const id = window.setInterval(() => {
      if (game.morph || sins.left(performance.now() / 1000) > 0) return
      change(null)
      tell({ life: game.life, sound: 'back', say: { en: 'Seventy-seven seconds. It has gone to lie down', zh: '77 秒到了，这个毛病先歇 7 秒' } })
    }, 200)
    return () => window.clearInterval(id)
  }, [form, game, sins, change, tell])
  /** F, and the portrait: into the last change you used, or out of this one; the first time you choose */
  const turnInto = useCallback(() => {
    if (barred('key')) return
    if (game.form) return change(null)
    const to = nextOf(hero, forms)
    if (to) change(to); else setAbout('people')
  }, [game, change, forms, hero, barred])
  /** the verb of whatever is in the hand */
  const wield = useCallback((id: ItemId) => {
    if ((game.busy && !about) || barred('hands')) return
    setAbout(null)
    const say = (say: L, sound: News['sound'] = 'pop') => tell({ life: game.life, sound, say })
    const [dx, dz] = [Math.sin(game.yaw), Math.cos(game.yaw)]
    const put = (kind: Prop['kind'], far: number) => {
      const p: Prop = { kind, x: game.x + dx * far, z: game.z + dz * far, yaw: game.yaw + Math.PI, t: 0 }
      game.path = []
      game.props = [...game.props.filter((q) => q.kind === 'block' || q.kind !== kind), p]
    }
    if (isArm(id)) {
      // everything with an edge: the arm, the mark in the air, and a line of its own
      if (performance.now() - struck.at < 650 || ((THROWN as string[]).includes(id) && performance.now() - struck.at < (FLIGHT + 0.25) * 1000)) return
      Object.assign(struck, { id, at: performance.now() })
      const mark = (kind: Prop['kind'], far: number) => {
        game.props = [...game.props.filter((q) => q.kind !== kind), { kind, id, x: game.x + dx * far, y: game.alt, z: game.z + dz * far, yaw: game.yaw, t: 0 }]
      }
      if (id === 'saber') { mark('slash', 0.35); say({ en: 'Vvvvmmm', zh: '嗡——' }, 'hum') }
      else if (id === 'halberd') { mark('slash', 0); say({ en: 'Anybody else?', zh: '还有谁！' }, 'swing') }
      else if (id === 'crescent') { mark('slash', 0.35); mark('wave', 0.6); say({ en: 'Back before the wine is cold', zh: '酒且斟下，某去便来' }, 'swing') }
      else if (id === 'relic') { mark('slash', 0.35); mark('wave', 0.6); say({ en: 'Only works with full hearts', zh: '满血才放得出来，看来你很健康' }, 'beam') }
      else if (id === 'butcher') { mark('slash', 0.35); tell({ life: game.life, sound: 'gold', say: { en: '-999', zh: '-999' }, big: true }) }
      else if (id === 'pan') { mark('slash', 0.35); say({ en: 'Clang!', zh: '铛——！' }, 'clang') }
      else if (id === 'shield') { mark('throw', 0); say({ en: 'It will be back', zh: '它会自己回来的' }, 'swing'); window.setTimeout(() => sfx.ding('clang'), 780) }
      else if (id === 'hammer') {
        mark('throw', 0)
        sfx.ding('swing')
        const here = game.area.id
        window.setTimeout(() => { if (game.area.id === here) put('bolt', 4.6); say({ en: 'And here comes the weather', zh: '雷，来！' }, 'boom') }, 720)
      } else {
        if (game.up || game.swim) { struck.at = -9999; return say({ en: 'It needs ground to stand on', zh: '脚下没有地，撑不起来' }, 'miss') }
        mark('slam', 0.5)
        say({ en: 'Bigger! Bigger! Bigger!', zh: '大！大！大！' }, 'whirr')
        const here = game.area.id
        window.setTimeout(() => { if (game.area.id === here) put('ring', 3.2); sfx.ding('boom') }, 620)
      }
    } else if (id === 'copter') toggleFly()
    else if (id === 'gun') {
      if (game.props.some((p) => p.kind === 'portal')) return
      put('portal', 1.3)
      sfx.ding('rift')
      const far = STARS.flatMap((s) => (s.go && !s.door && s.go !== game.area.id ? [s.go] : []))
      // the one place it reaches that the star map does not
      if (game.area.id !== 'dark') far.push('dark', 'dark', 'dark')
      window.setTimeout(() => go(far[Math.floor(Math.random() * far.length)]), 1300)
    } else if (id === 'door') {
      put('door', 1.5)
      sfx.ding('pick')
      window.setTimeout(() => setMap(true), 1250)
    } else if (id === 'pick') {
      const near = game.props.find((p) => p.kind === 'block' && Math.hypot(p.x - game.x, p.z - game.z) < 1.7)
      if (game.up) return say({ en: 'Nothing up here to dig', zh: '天上没东西可挖' }, 'miss')
      if (near) game.props = game.props.filter((p) => p !== near)
      if (game.life.bag.includes('block')) return near ? sfx.ding('plant') : say({ en: 'There is a brick in the backpack already', zh: '背包里已经有一块砖了，先放下来' }, 'miss')
      sfx.ding('drill')
      give('block')
    } else if (id === 'block') {
      if (game.up || game.swim) return say({ en: 'It would only sink', zh: '在这儿放，会掉下去的' }, 'miss')
      put('block', 1.15)
      tell({ life: lose(game.life, 'block'), sound: 'plant' })
    } else if (id === 'ball') {
      const back = pet ? null : monOf(mons, lastPet.current)?.k ?? mons.mons[0]?.k
      if (back === undefined) return say({ en: 'Empty. Make a friend in partner land first', zh: '球是空的，先去伙伴大陆交个朋友' }, 'miss')
      callPal(back)
    } else if (id === 'bolt') {
      put('bolt', 2.6)
      say({ en: 'It found somebody. Luckily, nobody was standing there', zh: '劈中了！还好那儿没站人' }, 'boom')
    } else if (id === 'peach') {
      game.rush = Math.max(game.rush, PEACH)
      say({ en: `One point better. Fast for ${PEACH} seconds`, zh: `回复一点体力，${PEACH} 秒跑得飞快` }, 'plant')
    } else if (id === 'void') {
      const n = game.props.filter((p) => p.kind === 'block').length
      put('void', 2)
      const here = game.area.id
      window.setTimeout(() => void (game.area.id === here && (game.props = game.props.filter((p) => p.kind === 'void'))), VOID * 1000)
      say(n ? { en: `The field is clear: ${n} brick${n > 1 ? 's' : ''} gone`, zh: `场地清空，吸走了 ${n} 块砖` } : { en: 'The field was empty. Now it is emptier', zh: '场上本来就是空的，现在更空了' }, 'rift')
    } else if (id === 'stone') {
      if (game.area.id === 'ship') return say({ en: 'You are home already', zh: '你已经在家了' }, 'miss')
      if (game.up || game.swim) return say({ en: 'Both feet on the ground first', zh: '先双脚站稳了再用' }, 'miss')
      if (game.props.some((p) => p.kind === 'home')) return
      put('home', 0)
      const from = [game.x, game.z, game.area.id] as const
      say({ en: 'Going home. Do not move', zh: '正在回家，别动' }, 'whirr')
      const wait = window.setInterval(() => {
        const mark = game.props.find((p) => p.kind === 'home')
        const still = !!mark && game.area.id === from[2] && Math.hypot(game.x - from[0], game.z - from[1]) < 0.12
        if (still && mark.t < STILL) return
        window.clearInterval(wait)
        game.props = game.props.filter((p) => p !== mark)
        if (still) go('ship')
        else if (game.area.id === from[2]) say({ en: 'Interrupted. It is always the last second', zh: '被打断了。总是差最后一秒' }, 'miss')
      }, 100)
    } else if (id === 'compact') {
      if (game.area.side || game.area.drive) return say({ en: 'No room to dance here', zh: '这儿没地方跳舞' }, 'miss')
      change(game.form === 'fairy' ? null : 'fairy')
    } else if (id === 'blue') {
      if (!pet) return say({ en: 'Nobody here to swipe it for', zh: '身边没有伙伴，刷给谁呢' }, 'miss')
      seePals('web')
    } else if (id === 'disc') say(DRAWS[Math.floor(Math.random() * DRAWS.length)], 'pick')
    else if (id === 'fan') {
      if (game.area.id !== 'isle') return say({ en: 'No wind here to borrow. Try the island', zh: '这里没有风可借，去小岛上试试' }, 'miss')
      game.busy = false
      doing.current?.({ id: 'fan', x: 0, z: 0, r: 1, h: 1, name: { en: '', zh: '' }, act: { weather: true } })
      say({ en: 'All is ready, and here comes the wind', zh: '万事俱备，东风也来了' }, 'moon')
    } else if (id === 'horn') {
      put('bubbles', 0.2)
      sfx.ding('pop')
    } else if (id === 'mallet') {
      if (game.up || game.swim) return say({ en: 'No ground to thump', zh: '脚下没有地，砸不了' }, 'miss')
      put('ring', 0.9)
      sfx.ding('boom')
      window.setTimeout(() => sfx.ding('plant'), 420)
    } else if (id === 'lantern') say({ en: 'The fireflies hold on tight', zh: '萤火虫们抓稳了扶手' })
    else {
      for (const i of [0, 1, 2]) window.setTimeout(() => sfx.ding('plant'), i * 260)
      say({ en: 'Knock, knock, knock. A bow', zh: '咚，咚，咚。鞠躬。' })
    }
  }, [game, about, sfx, tell, go, give, pet, mons, callPal, toggleFly, seePals])
  const flies = !wheels && area !== 'deep' && (life.hands.includes('copter') || (!!form && !!shapeOf(form, modes).flies) || (mounted && !!saddle?.flies))
  // the wings are gone: come down
  useEffect(() => {
    if (flies || !game.fly) return
    game.touchDown()
    setAloft(false)
  }, [flies, game])
  useEffect(() => setAloft(false), [area])
  const blue = guest?.gear.includes('navy') ?? false
  const fish = guest?.gear.includes('yu') ?? false
  /** anything of theirs that goes by itself */
  const driver = guest?.gear.some(isVehicle) ?? false
  useEffect(() => {
    if (!driver) return
    let [on, loud, burning] = [false, false, false]
    const revs = new Revs()
    let asked = -1e6
    const id = window.setInterval(() => {
      const road = game.area.drive
      const v = road ? game.own : game.ride > 0 ? game.car : null
      setWheel(!road && !!v)
      setDrives(v)
      const h = (v && !game.away && !game.busy && MOTOR[v].hum) || null
      // the blue one in its other gear drowns the music out; everybody else hums underneath it
      const now = !!h && v === 'navy' && game.crawl
      const fast = Math.min(1, road ? Math.abs(game.race.speed) / 14 : game.pace)
      const pushed = game.surge > 0 || ((game.run || game.rush > 0) && fast > 0.08)
      if (pushed) asked = performance.now()
      // half and half: the engine only joins in when asked to, and hangs on for a moment
      const both = !!v && MOTOR[v].power === 'hybrid'
      if (h) sfx.crawl(fast, h, now, both && performance.now() - asked < 900 ? 0 : softly(fast, pushed))
      else if (on) sfx.crawl(null)
      const e = (v && !game.away && !game.busy && (!both || performance.now() - asked < 900) && MOTOR[v].engine) || null
      if (e) sfx.rev(revs.step(0.11, fast, pushed, e.gears), revs.load, e)
      else if (burning) { sfx.rev(null); revs.at = revs.load = 0 }
      burning = !!e
      if (now !== loud) music.current?.hush(now || performance.now() < croak.current)
      on = !!h; loud = now
    }, 110)
    return () => { window.clearInterval(id); sfx.crawl(null); sfx.rev(null); if (loud) music.current?.hush(false) }
  }, [driver, game, sfx, area])
  /* ------------------------------------------------------------ the farm */
  const did = useCallback((d: Did) => tell(farmed(game.life, d, Date.now())), [game, tell])
  /** one tap on a bed: whatever it needs, and a closer look if it needs nothing */
  const dig = useCallback((i: number) => {
    const { farm, shells } = game.life
    const now = Date.now()
    if (i >= farm.open) return did(i === farm.open ? reclaim(farm, shells) : { farm, kind: 'no', say: { en: 'Clear the one with the board first', zh: '先开插着牌子的那块' } })
    if (!farm.plots[i]) {
      if (seed && shells >= SEED[seed].price && levelOf(farm.exp) >= SEED[seed].level) return did(sow(farm, i, seed, now, shells))
      setField({ tab: 'seeds', plot: i })
      return setAbout('farm')
    }
    const d = tend(farm, i, now)
    if (d.kind !== 'wait') return did(d)
    setField({ tab: 'seeds', plot: i })
    setAbout('farm')
  }, [game, seed, did])
  const tidy = useCallback(() => {
    const now = Date.now()
    const { did: all } = tendAll(game.life.farm, now)
    if (!all.length) return tell({ life: game.life, sound: 'miss', say: { en: 'Nothing wants doing', zh: '现在没有要照料的' } })
    let news: News = { life: game.life }
    const was = levelOf(game.life.farm.exp)
    // one thing after another, so that each is paid and counted
    for (const d of all) {
      const i = d.farm.plots.findIndex((p, k) => p !== news.life.farm.plots[k])
      news = farmed(news.life, tend(news.life.farm, i, now), now)
    }
    const n = (k: Did['kind']) => all.filter((d) => d.kind === k).length
    const got = all.reduce((s, d) => s + (d.kind === 'pick' ? d.n ?? 0 : 0), 0)
    const up = levelOf(news.life.farm.exp)
    tell({ life: news.life, sound: got ? 'loot' : 'water', big: up > was, say: { zh: [n('water') && `浇水 ${n('water')}`, n('clear') && `除草捉虫 ${n('clear')}`, got && `收了 ${got} 个`, n('dig') && `铲掉 ${n('dig')} 棵`, up > was && `升到 ${up} 级！`].filter(Boolean).join(' · '), en: [n('water') && `watered ${n('water')}`, n('clear') && `cleared ${n('clear')}`, got && `picked ${got}`, n('dig') && `dug out ${n('dig')}`, up > was && `level ${up}!`].filter(Boolean).join(' · ') } })
  }, [game, tell])
  const fond = guest?.id === 'g10'
  const plain = guest?.id === 'g18' ? fur : fond ? life.red + (life.pyjamas ? PJ : 0) : 0
  const [strays, setStrays] = useState(0)
  const boon = useCallback((id: SeedId, k: number) => {
    const give = (b: (typeof SEED)[SeedId]['boon']) => {
      const sec = BOONS[b].sec * k
      if (b === 'fast') { game.boost = game.rush > 0 ? Math.max(game.boost, 1.9) : 1.9; game.rush = Math.max(game.rush, sec) } else if (b === 'leap') game.spring = Math.max(game.spring, sec)
      else if (b === 'luck') game.luck = Math.max(game.luck, sec)
      else Object.assign(game.bulk, { to: b === 'big' ? 1.55 : 0.55, left: sec })
    }
    give(SEED[id].boon)
    if (id === 'dragon') give('leap')
  }, [game])
  /** eat one, out of the basket in the backpack. Most people just eat it */
  const eat = useCallback((id: SeedId) => {
    if (game.bite || game.feast || game.morph || game.area.drive) return
    const mine = fond && id === 'dragon'
    if (mine && (game.ride || game.up || game.hook || game.jet > 0 || game.bed)) return tell({ life: game.life, sound: 'miss', say: { en: 'Not up here. This needs both hands and both feet', zh: '先站稳了再吃，这可是大事' } })
    const farm = pluck(game.life.farm, id)
    if (!farm) return
    tell({ life: { ...game.life, farm } })
    setAbout(null)
    game.path = []
    if (mine) {
      Object.assign(game, { act: null, feast: { t: 0, quick: 1, from: game.life.red } })
      setToast(null)
      return setFeasting({ red: game.life.red, fresh: false, ask: false })
    }
    game.bite = { id, t: 0 }
    if (!game.ride && !game.up && !game.shape?.four) game.act = { id: 'munch', t: 0 }
    for (const at of [0.55, 1.15, 1.75]) window.setTimeout(() => sfx.ding('plant'), at * 1000)
    window.setTimeout(() => {
      game.bite = null
      const s = SEED[id]
      boon(id, 1)
      tell({ life: game.life, sound: 'pick', say: { zh: `${s.name.zh}真甜。${BOONS[s.boon].say.zh}`, en: `Good ${s.name.en}. ${BOONS[s.boon].say.en}` } })
    }, 2200)
  }, [game, fond, sfx, tell, boon])
  const onFeast = useCallback((c: FeastCue) => {
    if (c === 'kiss') {
      const red = Math.min(5, game.life.red + 1)
      boon('dragon', 2)
      setFeasting({ red, fresh: true, ask: false })
      return tell({ life: { ...game.life, red }, sound: red === 5 ? 'win' : 'gold' })
    }
    if (c === 'ask') return setFeasting((f) => f && { ...f, ask: true })
    sfx.ding(({ out: 'loot', up: 'launch', grab: 'mark', bite: 'clang', last: 'clang' } as const)[c])
    if (c === 'bite' || c === 'last') window.setTimeout(() => sfx.ding('suck'), 160)
  }, [game, sfx, tell, boon])
  const endFeast = useCallback(() => { game.feast = null; game.close = null; setFeasting(null); sfx.ding('back') }, [game, sfx])
  const nextFeast = useCallback(() => {
    const farm = pluck(game.life.farm, 'dragon')
    if (!farm || !game.feast) return endFeast()
    tell({ life: { ...game.life, farm } })
    // no need to be introduced twice
    game.feast = { t: IN - 0.5, quick: 1, from: game.life.red }
    setFeasting({ red: game.life.red, fresh: false, ask: false })
    sfx.ding('loot')
  }, [game, sfx, tell, endFeast])
  const dining = !!feasting
  useEffect(() => {
    if (!dining) return
    // a tap hurries it along; it is still every bit of it
    const hurry = (e: Event) => {
      const f = game.feast
      if (!f) return
      if (e instanceof KeyboardEvent && e.code === 'Escape' && f.t >= ASK) return endFeast()
      if (e instanceof KeyboardEvent && !['Space', 'Enter', 'Escape', 'KeyE'].includes(e.code)) return
      if (f.t > 0.6 && f.t < ASK) f.quick = 2.4
    }
    window.addEventListener('pointerdown', hurry)
    window.addEventListener('keydown', hurry)
    return () => { window.removeEventListener('pointerdown', hurry); window.removeEventListener('keydown', hurry) }
  }, [dining, game, endFeast])
  /** off the ground and into the backpack; when to eat it is up to them */
  const foundIt = useCallback(() => {
    game.stray = null
    const { farm } = game.life
    const n = (farm.bins.dragon ?? 0) + 1
    tell({ life: { ...game.life, farm: { ...farm, bins: { ...farm.bins, dragon: n } } }, sound: 'loot', big: true, say: { zh: `火龙果 ×${n}，放进背包了。打开背包的果篮就能吃`, en: `Dragon fruit ×${n}, in the backpack. Open the basket to eat it` } })
    setStrays((k) => k + 1)
  }, [game, tell])
  useEffect(() => {
    if (!fond || !ready || wheels) return
    const id = window.setTimeout(() => {
      const { side, half } = game.area
      let at: [number, number] | null = null
      if (side) { for (let i = 0; i < 40 && !at; i++) { const x = (Math.random() * 2 - 1) * (half[0] - 4); if (game.side.stands(x)) at = [x, 0] } } else at = game.corner()
      if (!at || game.area.id !== area) return
      game.stray = { x: at[0], z: at[1], t: 0 }
      tell({ life: game.life, sound: 'mark', say: { zh: '有火龙果的味道……就在某个角落里', en: 'Dragon fruit. Somewhere in a corner. You can smell it' } })
    }, strays ? 45_000 : 2600)
    return () => window.clearTimeout(id)
  }, [fond, ready, area, strays, game, tell])
  /** all of it, and then what it is worth here */
  const banked = useRef(0)
  const onCash = useCallback((news: ReturnType<Cash['step']>, c: Cash) => {
    for (const n of news) {
      if (n === 'more') { const more = (c.got - banked.current) * WORTH; banked.current = c.got; tell({ life: { ...game.life, dollars: Math.min(FULL_PURSE, game.life.dollars + more) }, sound: 'coin' }) }
      if (n === 'one') { const all = game.life.dollars; tell({ life: game.life, sound: 'mark', big: true, say: all >= FULL_PURSE ? { zh: `钱包满了：$${all.toLocaleString('en')}。这里没人收现金，但大招可以撒 ${Math.round(lasts(all))} 秒`, en: `The purse is full: $${all.toLocaleString('en')}. Nobody here takes cash, but the big move will rain for ${Math.round(lasts(all))} s` } : { zh: `捡了 $${(c.got * WORTH).toLocaleString('en')}，钱包里有 $${all.toLocaleString('en')}。这里花不出去，但下次大招能多撒 ${lasts(all).toFixed(1)} 秒`, en: `$${(c.got * WORTH).toLocaleString('en')} picked up, $${all.toLocaleString('en')} in the purse. No use in a shop; the next big move rains ${lasts(all).toFixed(1)} s longer` } }) }
      if (n === 'gone') sfx.ding('back')
      if (n === 'over') game.cash = null
    }
  }, [game, sfx, tell])
  const cash = guest?.gear.includes('cash') ? life.dollars : 0
  useEffect(() => { game.storm = null }, [game, area, guest])
  useEffect(() => { game.side.purse = guest?.gear.includes('cash') ? game.life.dollars : 0; game.side.onSpend = (n) => tell({ life: { ...game.life, dollars: Math.max(0, game.life.dollars - n) } }) }, [game, guest, life.dollars, tell])
  const jump = useCallback(() => {
    if (game.stuck) return true
    const n = game.jumpUp()
    if (n) sfx.ding(n > 1 ? 'swing' : 'boing')
    // in the air with nothing left: that was still a jump, not a word with whoever stands near
    return !!n || game.hop.y > 0
  }, [game, sfx])
  // fighters by trade, and anybody who has changed into something
  useEffect(() => { game.nimble = !!form || (guest ? NIMBLE_GUESTS.includes(guest.id) : NIMBLE.includes(hero)) }, [game, form, guest, hero])
  // what becomes of the ball: it lands on people, it runs out, or they break it
  useEffect(() => {
    range.shell = () => { const b = game.ball; if (!b || !game.ride) return false; if (b.crack()) game.unroll('burst'); else sfx.ding('clang'); return true }
    game.onBall = (n) => {
      if (n === 'over') return tell({ life: game.life, sound: 'back', say: { en: 'Dizzy. That is enough rolling', zh: '滚晕了，先出来歇会儿' } })
      if (n === 'burst') return tell({ life: game.life, sound: 'clang', big: true, say: { en: 'They broke the ball!', zh: '球被打破了！' } })
      const { x, z } = game
      sfx.ding('boom')
      game.props = [...game.props.filter((q) => q.kind !== 'ring'), { kind: 'ring', x, z, y: game.alt, yaw: 0, t: 0 }]
      if (!range.on) return
      range.blow(x, z, POUND.wide, POUND.hurt, '#ffb04a')
      // and what it leaves behind
      for (let i = 0; i < 6; i++) window.setTimeout(() => { if (range.on) range.blow(x + Math.sin(i * 1.05) * 2.6, z + Math.cos(i * 1.05) * 2.6, 1.6, 45, '#5ab4ff') }, 380 + i * 60)
    }
    return () => { range.shell = null; game.onBall = () => {} }
  }, [game, range, sfx, tell])
  /** the last move on the list: the one everybody waits for */
  const big = MOVES_OF[kitFor(hero, form, form ? null : guest?.id, mode)].ult
  const unleash = useCallback(() => {
    if (game.cast || game.busy || game.stuck) return
    const no = (say: L) => tell({ life: game.life, sound: 'miss', say })
    // any skill is the end of a nap
    game.bed = null
    // at the wheel it is the car's turn
    if (game.car === 'roll' && game.ride && game.ball) {
      if (game.ball.slam(game.hop)) return tell({ life: game.life, sound: 'launch', big: true, say: PILE })
      return game.ball.pound ? undefined : no({ en: `Not again yet. ${Math.ceil(game.ball.tired)} s`, zh: `再等 ${Math.ceil(game.ball.tired)} 秒` })
    }
    if (game.car && game.ride && game.car !== 'roll') {
      if (game.car === 'volt') return wieldGear('wingkit')
      const k = TRICK[game.car]
      if (!k || !game.show(range.on ? range.nearest(game.x, game.z) : null)) return
      sfx.blow(MOTOR[game.car].horn)
      if (k.way === 'shell') window.setTimeout(() => sfx.ding('boom'), 350)
      return tell({ life: game.life, sound: k.way === 'launch' || k.way === 'last' ? 'launch' : k.way === 'drift' || k.way === 'spin' ? 'swing' : k.way === 'words' || k.way === 'screen' ? 'hum' : 'pop', big: true, say: k.say })
    }
    if (game.ride || game.up || game.swim || game.hook || game.jet > 0 || game.bed || game.shroom || game.hop.y > 0) return no({ en: 'Both feet on the ground first', zh: '先站稳，再放大招' })
    // by touch it finds somebody for itself
    if (range.on && touch) { game.yaw = range.aimFor(game.x, game.z, game.yaw); if (game.view !== 'classic') game.look.yaw = game.yaw }
    if (!game.unleash(big)) return no({ en: 'No room that way', zh: '那边没地方，换个方向' })
    // the rabbit's own: whatever it has planted near by comes out by the roots and goes along
    const c = game.cast as Cast | null
    const now = performance.now() / 1000
    const near = guest?.id === 'g18' && !game.form && c ? grove.here(game.area.id, now).filter((t) => Math.hypot(t.x - game.x, t.z - game.z) < HAUL) : []
    if (c) near.forEach((t, i) => { const a = i * 2.4; const r = i ? 0.9 : 0; grove.fling(t, c.fx + Math.sin(c.yaw) * c.far + Math.sin(a) * r, c.fz + Math.cos(c.yaw) * c.far + Math.cos(a) * r, now + 0.35 + i * 0.13) })
    // the rich one's own: everything in the purse comes down after it, and goes on without you
    const purse = big.prop === 'bill' && guest?.gear.includes('cash') && c ? game.life.dollars : 0
    if (c && purse >= WORTH) {
      const secs = lasts(purse) + (game.storm?.left ?? 0)
      game.storm = new Storm(c.fx + Math.sin(c.yaw) * c.far, c.fz + Math.cos(c.yaw) * c.far, secs)
      return tell({ life: { ...game.life, dollars: 0 }, sound: 'hum', big: true, say: { en: `$${purse.toLocaleString('en')}, all of it! ${secs.toFixed(1)} s of rain`, zh: `$${purse.toLocaleString('en')} 全撒了！连下 ${secs.toFixed(1)} 秒` } })
    }
    if (near.length) { wearFur(2, 2.6); return tell({ life: game.life, sound: 'hum', big: true, say: { en: `${big.name!.en} +${near.length} ${near.length > 1 ? 'trees' : 'tree'}!`, zh: `${big.name!.zh}！+${near.length} 棵树` } }) }
    tell({ life: game.life, sound: 'hum', big: true, say: big.name })
  }, [game, big, guest, grove, wearFur, tell])
  useEffect(() => {
    const kind = styleOf(big)
    game.onCast = (n) => sfx.ding(n === 'hit' ? 'boom' : kind === 'beam' ? 'beam' : kind === 'ride' ? 'horn' : 'swing')
    return () => { game.onCast = () => {} }
  }, [game, big, sfx])
  /** held it shows where it would go; a thumb pulls it round */
  const aimer = useCallback((through: 'no' | 'yes' | 'full', most?: number) => ({
    start: () => { if (!game.busy && !game.ride && !game.up && !game.area.deep && !game.hook && !game.cast) game.aiming = { t: 0, key: '', pull: 'face' as const, through, most } },
    pull: (dx: number, dy: number, mouse: boolean) => { if (game.aiming && Math.hypot(dx, dy) > 14) game.aiming.pull = mouse && game.view === 'classic' ? null : [dx / 90, -dy / 90] },
    stop: () => { game.aiming = null },
  }), [game])
  useEffect(() => { game.gun = arm ? { hold: false, until: 0 } : null }, [arm, game])
  /** off to the paint yard from wherever you are, as whoever you are */
  const word = useNotices(game, ready)
  const { hush: heardIt } = word
  /** the short way: there, and in front of it */
  const trip = useCallback((x: Trip) => {
    setAbout(null)
    heardIt()
    if (x.open) { if (x.open === 'cards') sfx.ding('standby'); return setAbout(x.open === 'cards' ? 'trio' : 'typing') }
    if (!x.to) return
    const [id, spot] = x.to
    if (id !== game.area.id) return go(id, undefined, spot)
    if (spot === 'bout') game.bout(); else if (spot) game.standBy(spot)
  }, [game, go, sfx, heardIt])
  // the paint hall: you walk about in it, and are in a match only once you have gone through a gate
  const newFight = useCallback(() => {
    const gate = warGate.current
    if (!gate) return
    // another go at a keeper straight away: he saw how the last one went
    if (gate.rival && fightNow.current?.war.phase === 'over') gate.lost = (gate.lost ?? 0) + 1
    fightNo.current++
    const m = new Match(gate.rival ? yardOf(gate.rival, gate.lost, second(game.life.wins)) : gate.mode, personNow.current, { arm: gate.arm })
    m.war.cheat = warCheat.current
    const mate = monOf(crewNow.current, crewNow.current.pet)
    if (mate) m.war.pal = new WarPal(mate)
    fightNow.current = m
    Object.assign(game, { war: true, path: [], goal: null, fly: false })
    setFight(m)
    setAbout('war')
  }, [game])
  const leaveFight = useCallback(() => {
    const from = warGate.current?.from
    const w = fightNow.current?.war
    warGate.current = null
    fightNow.current = null
    Object.assign(game, { war: false, close: null })
    setAbout(null); setFight(null)
    if (dared(!!w && w.phase === 'over' && w.score[0] > w.score[1] && !w.cheat)) return
    if (from && from !== 'arena') go(from); else { const [x, z, yaw] = game.area.spawn; Object.assign(game, { x, z, yaw }) }
  }, [game, go, dared])
  /** the keeper has heard which way you want it */
  const dareBy = useCallback((way: Way) => {
    setAbout(null)
    if (way === 'mon') return battle({ rival: asking })
    daring.current = { rival: asking, way }
    if (way === 'side') { game.side.dare = boutOf(asking, losses[asking], second(game.life.wins)); return go('side', undefined, 'bout') }
    warGate.current = { mode: 'team', from: 'pets', rival: asking, lost: losses[asking] }
    go('arena')
  }, [asking, losses, battle, game, go])
  useEffect(() => {
    if (area !== 'arena') { setFight(null); setOver(null); fightNow.current = null; game.war = false; return }
    if (ready && !warp && warGate.current && !fightNow.current) newFight()
  }, [area, ready, warp, newFight, game])
  // whoever you are is who fights; in the middle of it, from the next time you come back
  const person = useMemo(() => personOf(hero, form, guest, form ? modes[form] ?? 0 : 0), [hero, form, guest, modes])
  const personNow = useRef(person)
  useEffect(() => {
    personNow.current = person
    const f = fightNow.current
    if (!f || f.who === person) return
    f.who = person
    if (f.war.mode.powers && !f.war.recast({ kit: person.kit })) tell({ life: game.life, sound: 'pop', say: { en: `Back as ${person.name.en} next time`, zh: `下次复活换成${person.name.zh}` } })
  }, [person, game, tell])
  /** straight to one way of playing, from wherever you are; leaving it brings you back here */
  const toWar = useCallback((mode: ModeId, arm?: ArmId) => {
    if (game.busy || game.war) return
    sfx.ding('clang')
    warGate.current = { mode, arm, from: game.area.id }
    if (game.area.id === 'arena') newFight(); else go('arena')
  }, [game, go, sfx, newFight])
  const nextArm = useCallback(() => {
    if (!arm) return
    const to = ARMS_IDS[(ARMS_IDS.indexOf(arm) + 1) % ARMS_IDS.length]
    setArm(to)
    tell({ life: game.life, sound: 'pop', say: RACK[to].name })
  }, [arm, game, tell])
  const jabs = useMemo(() => (fray && !toy && !arm ? ownOf(MOVES_OF[kitFor(hero, form, form ? null : guest?.id, mode)].f) : null), [fray, toy, arm, hero, form, guest, mode])
  useEffect(() => { const h = pet && helpOf(pet); range.pal = pet && h ? { dmg: h.dmg * 4, rest: h.rest, color: colorOf(pet.line) } : null }, [range, pet])
  useEffect(() => { range.own = jabs; if (!jabs && !toy) range.hold = false }, [range, jabs, toy])
  useEffect(() => { game.trigger = toy || jabs ? (on) => { range.hold = on; if (on) range.until = range.t + 0.05 } : null }, [toy, jabs, game, range])
  // walk out of the hall and it is empty hands again
  useEffect(() => { if (area !== 'arena' || fight) { range.drop(); setToy(null) } }, [area, fight, range])
  /** at the wheel the big button belongs to the car */
  const show = wheel && drives ? (drives === 'roll' ? PILE : drives === 'volt' ? { zh: '喷气空翻', en: 'Over it goes' } : TRICK[drives]?.name ?? null) : null
  const tools = useMemo<Tool[]>(() => [
    ...(toy ? [
      { id: 'fire', key: 'J', name: { en: `${TOYS[toy].name.en} (hold; or the mouse)`, zh: `${TOYS[toy].name.zh}（按住连发，或按住鼠标左键）` }, d: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 11.500v1', color: TOYS[toy].color, on: false, use: () => {}, hold: (on: boolean) => { range.hold = on; if (on) range.until = range.t + 0.05 } },
      { id: 'lay', key: '4', name: { en: 'Put it back', zh: '放回去' }, d: 'M12 4v10M8 10l4 4 4-4M5 19h14', color: '#9fb4cc', on: false, use: () => { range.drop(); setToy(null); sfx.ding('back') } },
    ] : []),
    ...(wheels ? [] : (guest?.gear ?? []).filter((id) => !PASSIVE.includes(id)).map((id, i) => ({ id, key: String(i + 1), name: GEAR[id].name, d: GEAR[id].d, color: GEAR[id].color, on: id === 'rifle' && !!arm, use: () => wieldGear(id), ...(id === 'sins' ? { wait: () => sins.free - performance.now() / 1000 } : id === 'roll' ? { wait: () => game.rollFree - performance.now() / 1000 } : id === 'bed' ? { wait: () => game.awake - performance.now() / 1000 } : id === 'army' ? { wait: () => rang.current - performance.now() / 1000 } : {}), ...(id === 'hook' ? { aim: aimer('no') } : id === 'print' ? { aim: aimer('no', 7) } : id === 'army' ? { aim: aimer('yes', FAR) } : {}) })).filter((x) => area !== 'side' || ['hook', 'jets', 'can', 'army', 'bed', 'sins'].includes(x.id))),
    ...(arm && !toy && !wheel && !(area === 'side' || wheels || area === 'farm') ? [
      { id: 'fire', key: 'J', name: { en: 'Fire (hold)', zh: '开火（按住连发）' }, d: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 11.500v1', color: '#ff7a5a', on: false, use: () => {}, hold: (on: boolean) => { if (game.gun) { game.gun.hold = on; if (on) game.gun.until = performance.now() + 40 } } },
      { id: 'arm', key: '4', name: { en: `Another gun (${RACK[arm].name.en})`, zh: `换一把（现在：${RACK[arm].name.zh}）` }, d: 'M4 9h13l-3-3M20 15H7l3 3', color: RACK[arm].color, on: false, use: nextArm },
      { id: 'war', key: '5', name: { en: 'To the paint yard, with this', zh: '去小镇团战：带着这把枪' }, d: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M9 8l7 4-7 4Z', color: '#ffb04a', on: false, use: () => toWar('team', arm) },
    ] : []),
    ...(jabs ? [{ id: 'fire', key: 'J', name: { en: `${jabs.name.en} (hold; or the mouse)`, zh: `${jabs.name.zh}（按住连发，或按住鼠标左键）` }, d: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 11.500v1', color: jabs.color, on: false, use: () => {}, hold: (on: boolean) => { range.hold = on; if (on) range.until = range.t + 0.05 } }] : []),
    ...(guest?.gear.includes('rifle') && !arm && (area !== 'side' && !wheels) ? [{ id: 'war', key: '3', name: { en: 'Straight to the town battle', zh: '直接去小镇团战' }, d: 'M3 9h15l3-1.500V12h-8l-1.500 3H9l-1 4H4.500l1.500-7H3Z', color: '#7ad0ff', on: false, use: () => toWar('team', 'rifle') }] : []),
    ...(guest && (guest.gear.includes('roll') || guest.gear.includes('jets')) && (area !== 'side' && !wheels) ? [{ id: 'war', key: '3', name: { en: 'Straight to the heroes', zh: '直接去英雄突击' }, d: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M9 8l7 4-7 4Z', color: '#ffa02a', on: false, use: () => toWar('hero') }] : []),
    ...(area === 'side' ? [{ id: 'code', key: COMMAND, name: { en: 'Special command', zh: '特殊指令' }, d: 'M8 8H6a2 2 0 1 1 2-2v12a2 2 0 1 1-2-2h12a2 2 0 1 1-2 2V6a2 2 0 1 1 2 2Z', color: '#ffd83a', on: false, use: () => setAbout('code') }] : []),
    ...(fish && (wheel || wheels) ? [{ id: 'swap', name: { en: 'The other car (Z)', zh: '换另一台车（Z）' }, d: 'M4 9h13l-3-3M20 15H7l3 3', color: '#3ad08a', on: old.current, use: swapCar }] : []),
    ...(blue && (wheel || wheels) ? [{ id: 'gear', name: crawl ? { en: 'Quick gear', zh: '切到加速模式' } : { en: 'Idle gear', zh: '切到怠速模式' }, d: crawl ? 'M4 17a8 8 0 1 1 16 0M12 17 7 12' : 'M4 17a8 8 0 1 1 16 0M12 17l5-5', color: crawl ? '#c79bff' : '#5a8aff', on: crawl, use: () => { game.crawl = !game.crawl; setCrawl(game.crawl); tell({ life: game.life, sound: game.crawl ? 'back' : 'launch', say: game.crawl ? { en: 'Idle. It has started to sing', zh: '怠速模式：它开始自己哼歌了，路人都在回头' } : { en: 'Quick gear. Hold on', zh: '加速模式：坐稳了' } }) } }] : []),
    ...(drives && drives !== 'roll' && (wheel || wheels) ? [
      { id: 'honk', key: 'H', name: drives === 'share' ? { en: 'Bell (H)', zh: '按车铃（H）' } : { en: 'Horn (H)', zh: '按喇叭（H）' }, d: 'M5 9v6h3l6 4V5L8 9ZM17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11', color: '#ffd76a', on: false, use: honk },
      ...(MOTOR[drives].lamp ? [{ id: 'lamp', key: 'L', name: MOTOR[drives].dim ? { en: 'Light', zh: '车灯：开 / 关' } : { en: 'Lights: off, dipped, full beam', zh: '车灯：关 → 近光 → 远光' }, d: lamps === 2 ? 'M4 7c6-2 9 1 9 5s-3 7-9 5c-2-3-2-7 0-10ZM16 8h6M16 12h6M16 16h6' : 'M4 7c6-2 9 1 9 5s-3 7-9 5c-2-3-2-7 0-10ZM16 7l5 3M16 11l5 3M16 15l5 3', color: lamps === 2 ? '#5aa8ff' : lamps ? '#8aff9a' : '#fff0b0', on: lamps > 0, use: shine }] : []),
    ] : []),
    ...(wheel && drives !== 'roll' && !wheels ? [{ id: 'lock', name: { en: 'Out, and lock it', zh: '下车锁车' }, d: 'M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2.500', color: '#9dffb8', on: false, use: lockUp }] : []),
    // whatever else is going on, this one can always change
    ...(fond ? [{ id: 'pyjamas', name: life.pyjamas ? { en: 'Out of the pyjamas', zh: '换回常规形态' } : { en: 'Into pyjamas', zh: '换成睡衣形态' }, d: 'M8 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4-3c-1 2-7 2-8 0ZM12 9v11M10 13h.1M10 16h.1', color: '#8fb4f4', on: life.pyjamas, use: () => tell({ life: { ...game.life, pyjamas: !game.life.pyjamas }, sound: 'pop', say: game.life.pyjamas ? { en: 'Dressed again', zh: '常规形态' } : { en: 'Pyjamas. The day is over when you say so', zh: '睡衣形态，几点下班自己说了算' } }) }] : []),
    ...(fond && life.red ? [{ id: 'wipe', name: { en: `Wipe your mouth (${life.red}/5)`, zh: `擦嘴（红 ${life.red}/5）` }, d: 'M5 5h14v9c-3 4-6 1-9 4-2 2-4 1-5-1ZM8 9h8M8 12h5', color: '#ff7a9a', on: false, use: () => tell({ life: { ...game.life, red: 0 }, sound: 'water', say: { en: 'Clean. Nobody will ever know', zh: '擦干净了，没人知道你吃过几颗' } }) }] : []),
    ...(area === 'farm' ? [
      { id: 'tidy', name: { en: 'See to every bed', zh: '一键打理' }, d: 'M4 20 14 10M14 10l3-6 3 3-6 3ZM4 6h6M4 10h4M14 20h6', color: '#9dffb8', on: false, use: tidy },
      { id: 'barn', name: { en: 'Seeds and barn', zh: '种子和仓库' }, d: 'M4 11 12 4l8 7v9H4ZM9 20v-6h6v6', color: '#ffb46a', on: false, use: () => { setField({ tab: 'seeds', plot: null }); setAbout('farm') } },
    ] : []),
    ...((area === 'side' || wheels || area === 'farm') || game.area.deep ? [] : [{ id: 'ult', key: 'Q', name: show ? { en: `${show.en} (Q)`, zh: `座驾绝活：${show.zh}` } : { en: `${big.name!.en} (Q)`, zh: `大招：${big.name!.zh}` }, d: 'M12 2.500 14.300 9 21 9.300 15.700 13.400 17.600 20 12 16.200 6.400 20 8.300 13.400 3 9.300 9.700 9Z', color: '#ffe27a', on: false, use: unleash, aim: show ? undefined : aimer(styleOf(big) === 'beam' ? 'full' : goes(styleOf(big)) ? 'no' : 'yes') }]),
  ], [big, show, unleash, aimer, area, guest, wieldGear, fond, life.pyjamas, life.red, game, tell, tidy, blue, wheel, crawl, lockUp, fish, swapCar, arm, nextArm, toWar, drives, honk, lamps, shine, toy, jabs, range, sfx])
  const blocked = useCallback((x: number, y: number, z: number) => within(game, x, y, z), [game])
  const rested = useRef<Partial<Record<OddId, number>>>({})
  const trophy = useRef<{ id: FindId; x: number; z: number; t: number } | null>(null)
  useEffect(() => {
    game.wild.on = ({ what, id }) => {
      const { name, kind } = FINDS[id]
      if (what === 'got') {
        trophy.current = { id, x: game.x + Math.sin(game.yaw) * 0.7, z: game.z + Math.cos(game.yaw) * 0.7, t: 0 }
        tell(found(game.life, id, Math.random()))
        if (kind === 'bug') strayed('net', id)
      } else if (what === 'hit') sfx.ding(kind === 'ore' ? 'clang' : 'plant')
      else if (what === 'miss') tell({ life: game.life, sound: 'miss', say: { en: 'Missed. Closer', zh: '扑空了，再近一点' } })
      else tell({ life: game.life, sound: 'miss', say: { en: `${name.en}: gone. It heard you running`, zh: `${name.zh}被脚步声吓跑了，走过去，别跑` } })
    }
  }, [game, sfx, tell, strayed])
  /** the old signposts, which now do what they say */
  const oddly = useCallback((s: Spot, a: { odd: OddId; lines: L[] }) => {
    const talk = () => { game.close = closeOf(game.area, s); setTalk({ name: s.name, lines: a.lines, i: 0 }) }
    const now = performance.now() / 1000
    if ((rested.current[a.odd] ?? 0) > now) return talk()
    rested.current[a.odd] = now + (TIRED[a.odd] ?? 0)
    const r = odd(game.life, a.odd, Math.random(), Date.now())
    if (r.news) tell(r.news)
    if (r.talk) talk()
    if (r.does === 'fast') { game.boost = Math.max(game.rush > 0 ? game.boost : 0, 1.9); game.rush = Math.max(game.rush, 9) }
    else if (r.does === 'leap') game.spring = Math.max(game.spring, 14)
    else if (r.does === 'brew') setAbout('pot')
    else if (r.does === 'craft') setAbout('bench')
    else if (r.does === 'dial') setAbout('say')
    else if (r.does === 'sky') setMap(true)
    else if (r.does === 'sit') game.act = { id: 'sit', t: 0 }
    else if (r.does === 'home') wield('stone')
    else if (r.does === 'grass') {
      const at = [0, 1, 2, 3, 4, 5].map((i) => [game.x + Math.sin(i * 1.05 + now) * 1.5, game.z + Math.cos(i * 1.05 + now) * 1.5]).find(([x, z]) => game.free(x, z, 0.3, false))
      if (!at) return talk()
      const id = pickOf('bug', game.area.id, { night: air.night > 0.5, weather: air.weather }, Math.random())
      game.wild.drop(id, at[0], at[1])
      tell({ life: game.life, sound: 'pick', say: { en: `Something jumped out: ${FINDS[id].name.en}!`, zh: `草里蹦出来一只${FINDS[id].name.zh}！` } })
    } else if (r.does === 'hatch') {
      const e = hatch()
      adopt(e.line, e.lv, { en: 'It hatched!', zh: '孵出来了！' })
    }
  }, [game, tell, adopt, wield])
  const act = useCallback((s: Spot | null) => {
    if (game.stuck) return
    if (!s || game.busy) return
    const a = s.act
    game.reached = performance.now()
    if (game.area.side && s.id.startsWith('bout')) { game.bout(); setAloft(false); sfx.ding('rift'); return }
    if (game.area.side && s.id.startsWith('pipe')) { if (game.side.dive(game.x)) sfx.ding('back'); return }
    if ('say' in a || 'draw' in a || 'href' in a || 'play' in a || ('grow' in a && !pet)) game.close = closeOf(game.area, s)
    if ('play' in a) {
      machine.start()
      setPlaying(true)
    } else if ('weather' in a) {
      const now = mine.weather ?? air.weather
      mine.weather = WEATHERS[(WEATHERS.indexOf(now) + 1) % WEATHERS.length]
      setSky({ time: clockText(air.hour), weather: mine.weather, night: air.night > 0.5 })
      tell(chore({ life: game.life }, 'vane', Date.now()))
    } else if ('barn' in a) { setField({ tab: a.barn, plot: null }); setAbout('farm') }
    else if ('plot' in a) dig(a.plot)
    else if ('errands' in a) setTalk({ name: s.name, lines: [...errands(game.life, Date.now()), a.errands[Math.floor(Math.random() * a.errands.length)]], i: 0 })
    else if ('shake' in a) {
      const n = shake(game.life, Date.now())
      game.shaken = n ? air.t : -99
      if (n) tell(n)
      else {
        game.close = closeOf(game.area, s)
        setTalk({ name: s.name, lines: a.shake, i: 0 })
      }
    } else if ('shop' in a) {
      if (game.life.decor < DECOR.length) tell(buy(game.life))
      else {
        game.close = closeOf(game.area, s)
        setTalk({ name: s.name, lines: a.shop, i: 0 })
      }
    } else if ('sing' in a) {
      game.close = { look: [-9.7, 0.55, -8.7], fit: { w: 5, h: 5.2, from: [0.71, 0.18, 0.68] } }
      hush(null)
      setSinging(true)
    } else if ('fish' in a) {
      if (game.rod.phase === 'idle') {
        game.rod.cast(air.t, Math.random())
        game.close = closeOf(game.area, s)
        sfx.ding('splash')
      } else if (game.rod.pull()) {
        setReel(hooked(s.id === 'cast' ? 'shoal' : 'pier', { night: air.night > 0.5, weather: air.weather }, Math.random()))
        sfx.ding('splash')
      }
      else tell({ life: game.life, sound: 'miss', say: { en: 'Too soon. Wait for the float to go under', zh: '拉早了，等浮标沉下去再拉' } })
      if (game.rod.phase === 'idle') game.close = null
      setLine(game.rod.phase)
    } else if ('pot' in a) {
      if (game.fire > air.t) setAbout('pot')
      else {
        game.fire = air.t + 300
        tell({ life: game.life, sound: 'plant', say: air.night > 0.5 ? { en: 'The fire is lit. The dark steps back a little', zh: '火生起来了，黑夜往后退了一步' } : { en: 'The fire is lit. The pot is all yours', zh: '火生起来了，锅随你用' } })
      }
    } else if ('moon' in a) tell(findMoon(game.life, a.moon))
    else if ('cap' in a) {
      game.shroom = !game.shroom
      setCapped(game.shroom)
      sfx.ding('pop')
      if (game.shroom) tell({ life: game.life, say: { en: 'The cap takes over. You are a toadstool now', zh: '帽子自己戴好了，你变成了一朵蘑菇' } })
    } else if ('map' in a) setMap(true)
    else if ('go' in a && s.id === 'climb' && !CALM.matches) {
      Object.assign(game, { climb: { way: 'up', t: 0, quick: 1 }, car: null, ride: 0, fly: false, alt: 0, act: null, path: [], hop: { y: 0, v: 0, twice: false, spin: 1 } })
      setClimbing(true)
    } else if ('go' in a) go(a.go, undefined, a.to)
    else if ('hero' in a) pickHero(a.hero)
    else if ('crew' in a) setAbout('crew')
    else if ('gift' in a) {
      const next = (['copter', 'door'] as const).find((i) => !game.life.bag.includes(i))
      game.close = closeOf(game.area, s)
      setTalk({ name: s.name, lines: next ? [{ en: 'Wait, not this pocket. Not this one either. Ah, here!', zh: '等等，不是这个口袋……也不是这个……啊，找到了！' }, { en: `${ITEMS[next].name.en}. ${ITEMS[next].say.en}`, zh: `${ITEMS[next].name.zh}！${ITEMS[next].say.zh}` }] : a.gift, i: 0 })
      if (next) give(next)
    }
    else if ('charm' in a) {
      const mine = game.life.bag.includes('compact')
      if (!mine && game.life.bag.length >= roomOf(game.life)) return setTalk({ name: s.name, lines: [{ en: 'I have a present for you, and your backpack is full. Come back lighter.', zh: '本来要送你一件东西，可你的背包满了。先丢一件再来。' }], i: 0 })
      setTalk({ name: s.name, i: 0, lines: mine ? a.charm : [
        { en: 'At last. You are the one the pool foretold: somebody with nothing on this afternoon.', zh: '你终于来了。许愿池早就预言过：会来一个今天下午没什么事的人。' },
        { en: 'This is the compact of Castle Slack. It was mine when I still went to work.', zh: '这是摸仙堡祖传的变身器。我还在上班的时候，用的就是它。' },
        { en: 'Take it out of your backpack, shout the words and dance the whole thing. Then go over the rainbow and tell her what time it is.', zh: '从背包里拿出来，喊口号，把舞跳完。然后过彩虹桥去告诉她：几点了。' },
      ] })
      if (!mine) give('compact', 400)
    } else if ('clash' in a) {
      const since = game.clash.t
      if (since < CLASH.long) return
      if (since < CLASH.hit + CLASH.off) return setTalk({ name: s.name, i: 0, lines: [{ en: 'Do not look at me. I am having a sit-down.', zh: '别看我，我坐一会儿就起来。……五分钟。' }] })
      if (game.form !== 'fairy') return setTalk({ name: s.name, i: 0, lines: [{ en: 'You there, with nothing to do. This plan wants a ninth version by tonight.', zh: '你，看着挺闲的。这个方案今晚改出第九版。' }, { en: 'You want them let off? In those clothes? Go and change first.', zh: '想让他们下班？就你这身打扮？先去变个身再来跟我说话。' }] })
      const far = Math.hypot(game.x - BOSS.x, game.z - BOSS.z)
      game.yaw = Math.atan2(BOSS.x - game.x, BOSS.z - game.z)
      game.clash.t = 0
      game.close = { look: [(game.x + BOSS.x) / 2, 1.05, (game.z + BOSS.z) / 2], fit: { w: far + 2.2, h: 2.9, from: [-0.92, 0.16, 0.36] }, you: true }
      setWatching(true)
      const at = (sec: number, sound: Sound, line: L, big = false) => window.setTimeout(() => game.area.id === 'fairy' && tell({ life: game.life, sound, say: line, big }), sec * 1000)
      at(0.3, 'horn', { en: 'Gunala, powers of darkness: nobody goes home!', zh: '古娜拉，黑暗之神——今晚全员加班！' })
      at(1.9, 'beam', { en: 'Balala energy: home on time!', zh: '巴啦啦能量——准点，下班！' })
      at(CLASH.hit, 'boom', { en: 'It is six o’clock', zh: '叮！六点整，下班' }, true)
      window.setTimeout(() => {
        setWatching(false)
        const first = !game.life.wins.overtime
        const n = first ? 40 : 6
        tell({ life: { ...game.life, shells: game.life.shells + n, wins: { ...game.life.wins, overtime: (game.life.wins.overtime ?? 0) + 1 } }, sound: 'gold', say: first ? { en: `Overtime pay, eight years of it: ${n} M2 Coin`, zh: `补发八年加班费：${n} M2 Coin` } : { en: `Overtime pay: ${n} M2 Coin`, zh: `加班费：${n} M2 Coin` } })
      }, CLASH.long * 1000)
    }
    else if ('form' in a) {
      change(game.form === a.form ? null : a.form)
    }
    else if ('ore' in a) {
      if (game.trek.cut || !game.trek.full(a.ore)) return
      game.path = []
      game.yaw = Math.atan2(ORES[a.ore][0] - game.x, ORES[a.ore][1] - game.z)
      game.trek.cut = { i: a.ore, t: 0 }
      sfx.ding('drill')
    } else if ('kit' in a || 'build' in a) {
      const done = 'kit' in a ? game.life.kit >= KITS.length : game.life.cubes >= HOUSE.length
      if (!done) tell('kit' in a ? craft(game.life) : lay(game.life))
      else {
        game.close = closeOf(game.area, s)
        setTalk({ name: s.name, lines: 'kit' in a ? a.kit : a.build, i: 0 })
      }
    } else if ('ride' in a) {
      game.trek.riding = !game.trek.riding
      if (game.trek.riding) Object.assign(game, { x: game.trek.rover.x, z: game.trek.rover.z, yaw: game.trek.rover.yaw, path: [] })
      setRiding(game.trek.riding)
      sfx.ding(game.trek.riding ? 'horn' : 'back')
    } else if ('launch' in a) {
      if (game.trek.flight >= 0) return
      game.trek.flight = 0
      tell({ life: game.life, sound: 'launch', say: { en: 'Three, two, one', zh: '三、二、一' }, big: true })
    } else if ('reel' in a) {
      game.trek.posts = []
      tell({ life: game.life, sound: 'pick', say: { en: 'Nine posts back in the pack', zh: '九根桩都收回背包了' } })
    } else if ('tour' in a) {
      game.close = a.sees[0]
      setTalk({ name: s.name, lines: a.tour, sees: a.sees, i: 0 })
    } else if ('combine' in a) {
      game.combine.toggle()
      sfx.ding(game.combine.on ? 'launch' : 'back')
      if (!game.combine.on) return
      // watched from close by
      game.close = { look: [7.4, 0.95, 5.4], eye: [5.1, 1.45, 6.5] }
      setWatching(true)
      window.setTimeout(() => setWatching(false), 5800)
    } else if ('raise' in a) {
      const n = game.city.raise()
      if (n === 'come') setForms((f) => (f.includes('giant') ? f : [...f, 'giant']))
      if (n === 'come') tell({ life: game.life, sound: 'moon', say: { en: 'Somebody very tall heard you. Hold it up again', zh: '有个很高的人听见了。再举一次' } })
      else if (n === 'strike') sfx.ding('beam')
      else if (n === 'quiet') tell({ life: game.life, sound: 'miss', say: { en: 'All quiet. Let them rest', zh: '现在很太平，让人家歇一会儿' } })
    } else if ('loot' in a) {
      const last = game.arena.loot
      if (last && last.t < 3) return
      const { grade, find } = drop(Math.random(), Math.random())
      game.arena.loot = { grade, t: 0 }
      const { name } = GRADES[grade]
      tell({ life: game.life, sound: grade === 'legend' || grade === 'set' ? 'gold' : 'loot', say: { en: `${name.en} · ${find.en}`, zh: `${name.zh} · ${find.zh}` } })
    } else if ('same' in a) setAbout('pack')
    else if ('meteor' in a) {
      if (waking.current) return
      wish()
    } else if ('poke' in a) {
      const cast = CASTS[game.area.id]!
      const f = cast.who.find((q) => q.id === a.poke)!
      game.poked = { id: a.poke, n: game.poked.n + 1, t: air.t }
      const fresh = !game.met.has(a.poke)
      game.met.add(a.poke)
      const n = cast.who.filter((q) => game.met.has(q.id)).length
      if (n === cast.who.length && fresh) tell({ life: game.life, sound: 'win', say: cast.all, big: true })
      else tell({ life: game.life, sound: f.sound ?? 'pop', ...(fresh ? { say: { en: `${f.name.en} · ${n} of ${cast.who.length} met`, zh: `认识了${f.name.zh} · ${n}/${cast.who.length}` } } : {}) })
    } else if ('moo' in a) {
      const n = game.arena.poke()
      tell({ life: game.life, sound: 'moo', say: n === 'moo' ? MOOS[game.arena.moos - 1] : n === 'herd' ? { en: 'You did not see this', zh: '你什么都没看见' } : { en: 'She is busy', zh: '她现在很忙' }, big: n === 'herd' })
    }
    else if ('wild' in a) { if (a.first && !crewNow.current.mons.length) adopt(a.wild, FIRST_LV); else battle({ line: a.wild, lv: a.lv, id: s.id }) }
    else if ('rival' in a) { if (legNo(a.rival) < 0) battle({ rival: a.rival }); else { sfx.ding('horn'); game.path = []; setAsking(a.rival); setAbout('dare') } }
    else if ('starter' in a) {
      const r = crewNow.current
      if (!r.mons.length) { sfx.ding('standby'); setAbout('first') }
      else setTalk({ name: s.name, i: 0, lines: [
        r.mons.length < 6 ? { en: `You have ${r.mons.length}. Six can take the field: go north, over the bridge, and catch some more. Weaken them first.`, zh: `你有 ${r.mons.length} 只，上场能带六只。往北过桥就是野外，先打虚弱再抓，更容易成功。` } : { en: 'Six already. Press N and see who stands where: the front row is hit first.', zh: '六只齐了。按 N 摆一下阵型，前排会先挨打，让皮厚的站前面。' },
        { en: 'They grow by themselves at 20 and 40, and not always into what you expect.', zh: '20 级和 40 级会自己进化，而且不一定变成你以为的样子。' },
        { en: 'The green slope is for beginners. East is the bay, west the quarry, then frost and the long wood, and the champion sits at the very top.', zh: '青草坡最适合新手，往东是泡泡湾，往西是矿山，再往北是霜雪原和长夜林，最北边的天顶坐着冠军。' },
      ] })
    }
    else if ('altar' in a) {
      if (pet) seePals('web')
      else setTalk({ name: s.name, lines: a.altar, i: 0 })
    } else if (s.id === 'drill' && game.area.id === 'ship' && (ripe(game.life.wins) || second(game.life.wins))) {
      if (second(game.life.wins)) return setTalk({ name: s.name, i: 0, lines: [{ en: 'Six small fires go round and round in it. It hums.', zh: '六颗火种在里面一圈一圈地转，嗡嗡响。' }] })
      game.path = []
      tell({ life: { ...game.life, shells: game.life.shells + CORE_PAYS, wins: { ...game.life.wins, [CORE]: 1 } }, sound: 'morph', big: true, say: { en: `The core is burning · +${CORE_PAYS} M2 Coin`, zh: `螺旋核心点燃了！+${CORE_PAYS} M2 Coin` } })
      window.setTimeout(() => { if (!game.busy && game.area.id === 'ship') setTalk({ name: s.name, i: 0, lines: KINDLED }); else game.close = null }, 3600)
    } else if ('say' in a) setTalk({ name: s.name, lines: a.say, i: 0, then: a.then })
    else if ('draw' in a && a.pack && unpack(game.life, 0)) {
      game.close = null
      give(unpack(game.life, Math.random())!)
    } else if ('draw' in a) setTalk({ name: s.name, lines: [a.draw[Math.floor(Math.random() * a.draw.length)]], i: 0 })
    else if ('summon' in a && (a.summon === 'wyrm' || a.summon === 'mage') && called.includes(a.summon)) {
      // turned over, it has something to say about that
      setCalled((c) => c.filter((x) => x !== a.summon))
      battle(a.summon === 'wyrm' ? { line: 'snow', lv: 22 } : { line: 'bat', lv: 21 })
    } else if ('suit' in a) {
      const on = !game.trek.dig.geared
      game.trek.dig.geared = on
      game.trek.dig.on = false
      setGeared(on)
      tell({ life: game.life, sound: on ? 'pick' : 'back', say: on ? { en: 'On your back. Over the bridge, find the soft ground, and hold the switch', zh: '背上了。往北过桥，到松土地里，按住就能吸' } : { en: 'Hung up again', zh: '挂回架子上了' } })
    } else if ('swap' in a) {
      const mine = CARS.filter((c) => c === 'granny' || game.life.wins[`car-${c}`])
      const car: CarId = mine[(mine.indexOf(game.race.car) + 1) % mine.length]
      game.race.car = car
      tell({ life: game.life, sound: mine.length > 1 ? 'morph' : 'miss', say: mine.length > 1 ? CAR[car].name : { en: 'Only the one you came in. Win a race and there will be two', zh: '只有你开来的这辆。赢一场比赛就有第二辆' } })
    } else if ('bank' in a) { sfx.ding('door'); setAbout('bank') }
    else if ('board' in a) {
      game.board(AREAS.road)
      sfx.ding('door')
      setAfoot(false)
    } else if ('duel' in a) {
      game.poked = { id: a.duel, n: game.poked.n + 1, t: air.t }
      sfx.ding('standby')
      game.close = { look: [DISH.x, 0.75, DISH.z], eye: [DISH.x, 2.7, DISH.z + 5.4], fit: { w: 6.6, h: 2.4, from: [0, 0.36, 1] } }
      setDuel(a.duel)
    } else if ('bench' in a) setAbout('bench')
    else if ('find' in a) { if (game.wild.strike(a.find, game.x, game.z)) { game.path = []; const o = game.wild.all.find((q) => q.key === a.find)!; game.yaw = Math.atan2(o.x - game.x, o.z - game.z); sfx.ding('swing') } }
    else if ('odd' in a) oddly(s, a)
    else if ('show' in a) { sfx.ding('standby'); setFeast(a.show); setAbout('show') }
    else if ('table' in a) { sfx.ding('standby'); setAbout(a.table) }
    else if ('toy' in a) { const id = range.take(a.toy); setToy(id); setArm(null); tell({ life: game.life, sound: 'loot', say: { zh: `${TOYS[id].name.zh}：${TOYS[id].say.zh}`, en: `${TOYS[id].name.en}. ${TOYS[id].say.en}` } }) }
    else if ('bell' in a) { const on = range.ring(); tell({ life: game.life, sound: 'clang', say: !on ? { zh: '收工，小怪都回去了', en: 'That will do. Off they go' } : range.toy ? { zh: '小怪来了！', en: 'Here they come!' } : { zh: '小怪来了！两边的武器随便拿', en: 'Here they come! Grab something off the racks' } }) }
    else if ('war' in a) { warGate.current = { mode: a.war, arm: arm ?? undefined }; sfx.ding('horn'); newFight() }
    else if ('match' in a) { const r = new Run(a.match, a.at ?? COURTS[a.match]); r.ding = (s) => sfx.ding(s); sfx.ding('horn'); setRun(r); setAbout('match') }
    else if ('summon' in a) setCalled((c) => (c.includes(a.summon) ? c.filter((x) => x !== a.summon) : [...c, a.summon]))
    else if ('fly' in a) fly(a.fly)
    else if ('href' in a) setTalk({ name: s.name, lines: [a.about ?? { en: 'This door leads out of the base.', zh: '从这扇门出去，就离开基地了。' }], i: 0, href: a.href })
  }, [game, go, fly, pet, called, adopt, battle, seePals, give, machine, sfx, tell, change, oddly])
  /** what happens when somebody picks up */
  const rich = useRef(false)
  const lastCall = useRef({ n: '', at: 0 })
  const noLine = (): Answer => ({ say: { en: 'No line out of the paint yard. Only people can be called here', zh: '战场上打不出去，这里只能叫人' } })
  const dial = (n: string): Answer => {
    const later = (a: Spot['act']) => () => {
      setAbout(null)
      window.setTimeout(() => {
        game.busy = false
        act({ id: 'phone', x: game.x, z: game.z, r: 1, h: 1, name: { en: '', zh: '' }, act: a })
      }, 120)
    }
    const into = (to: FormId) => () => change(to)
    const before = lastCall.current
    const quick = performance.now() - before.at < 45000
    lastCall.current = { n, at: performance.now() }
    const pair = quick && PAIRS.find((q) => q.first === before.n && q.then === n)
    if (pair) {
      sfx.ding('standby')
      return { say: pair.say, go: into(pair.to) }
    }
    const to = CALLS[n]
    if (to && game.form === to) {
      sfx.ding('standby')
      return { say: { en: 'Start up: ten seconds, go!', zh: '加速装置启动，只有十秒！' }, go: () => { setAbout(null); game.rush = RUSH; tell({ life: game.life, sound: 'beam', say: { en: 'Ten seconds!', zh: '十秒加速！' }, big: true }) } }
    }
    if (to) {
      sfx.ding('standby')
      return { say: { en: `${FORMS[to].name.en}: standing by`, zh: `${FORMS[to].name.zh}：待命` }, go: into(to) }
    }
    const arm = ARMS[n]
    if (arm) {
      const { name } = ITEMS[arm]
      if (game.life.bag.includes(arm)) return { say: { en: `One of each. ${name.en}: on its way back`, zh: `一人只能领一把。${name.zh}这就收回去` }, go: () => { setAbout(null); tell({ life: lose(game.life, arm), sound: 'back', say: { en: `Sent back: ${name.en}. Same number to call it again`, zh: `${name.zh}收回去了，想要再拨同一个号` } }) } }
      if (game.life.bag.length >= roomOf(game.life)) return { say: { en: 'Your backpack is full. Dial one you have to send it back', zh: '背包满了。拨一个已经有的武器号码，可以先收回去一把' } }
      sfx.ding('standby')
      return { say: { en: `${name.en}: dispatched`, zh: `${name.zh}：已出库，请注意头顶` }, go: () => {
        setAbout(null)
        const [x, z] = [game.x + Math.sin(game.yaw) * 1.3, game.z + Math.cos(game.yaw) * 1.3]
        const at = game.free(x, z) ? { x, z } : { x: game.x + 0.01, z: game.z }
        game.props = [...game.props.filter((q) => q.kind !== 'drop'), { kind: 'drop', id: arm, ...at, y: game.alt, yaw: game.yaw, t: 0 }]
        sfx.ding('whirr')
        window.setTimeout(() => { game.props = [...game.props.filter((q) => q.kind !== 'ring'), { kind: 'ring', ...at, yaw: 0, t: 0 }]; sfx.ding('boom') }, 430)
        window.setTimeout(() => {
          const got = take(game.life, arm)
          // straight into an empty hand, or else it waits in the backpack
          tell({ life: got.hands.length ? got : hold(got, arm), sound: 'gold', say: { en: `You have: ${name.en}`, zh: `获得：${name.zh}` }, big: true })
        }, STUCK * 1000)
      } }
    }
    const trick = TRICKS[n]?.trick
    if (trick === 'random') {
      sfx.ding('standby')
      const rest = CHANGES.filter((f) => f !== game.form)
      return { say: { en: 'Somebody is standing by. It will not say who', zh: '有人待命，但它不肯说是谁' }, go: into(rest[Math.floor(Math.random() * rest.length)]) }
    }
    if (trick === 'back') return game.form ? { say: { en: 'Well done. Get some rest', zh: '辛苦了，回去歇会儿吧' }, go: () => change(null) } : { say: { en: 'You are yourself already', zh: '你现在就是你自己' } }
    if (trick === 'cap') return { say: { en: 'On its way', zh: '帽子已发货，马上就到' }, go: later({ cap: true }) }
    if (trick === 'coins') {
      if (rich.current) return { say: { en: 'Once is luck. Twice is greed', zh: '一次叫运气，两次就是贪心了' } }
      rich.current = true
      tell({ life: { ...game.life, shells: game.life.shells + 88 }, sound: 'coin' })
      return { say: { en: '88 M2 Coin, just arrived. Do not ask', zh: '到账 88 M2 Coin，别问哪来的' } }
    }
    if (trick === 'night') {
      return { say: { en: 'Day and night are kept by the real world now. All I can tell you is to go to bed', zh: '昼夜现在归现实管了，我只能劝你早点睡' } }
    }
    if (trick === 'love') {
      sfx.ding('moon')
      return { say: { en: 'Got it. Same here', zh: '收到。我也是' } }
    }
    if (trick === 'five') {
      sfx.ding('standby')
      return { say: { en: 'Five lights are coming on, one by one', zh: '五盏灯，一盏接一盏亮起来了' }, go: () => { setAbout(null); game.rush = RUSH; tell({ life: game.life, sound: 'boom', say: { en: 'All five, answering!', zh: '五路呼叫，全部接通！' }, big: true }) } }
    }
    if (trick === 'tip') {
      sfx.ding('mark')
      const have = known()
      const clues = CLUES.filter(([k]) => !have.includes(k)).map(([, l]) => l)
      const list = clues.length > 3 ? clues : [...clues, ...COMBO_CLUES]
      return { say: list[Math.floor(Math.random() * list.length)] }
    }
    sfx.ding('miss')
    const away: L[] = [
      { en: 'The person you have called is in a dungeon', zh: '你拨打的用户正在下副本' },
      { en: 'Nobody. Only the sea. Try 114', zh: '没人接，只有海浪声。可以问问 114' },
      { en: 'Wrong number, but they wish you a good evening', zh: '打错了，不过对方祝你今晚愉快' },
    ]
    return { say: away[n.length % away.length] }
  }
  useEffect(() => {
    game.onArrive = act
    doing.current = act
    game.onNear = setNear
    game.onLock = (n) => {
      if (n === 'lock') sfx.ding('mark')
      else tell({ life: game.life, sound: 'boom', say: { en: 'Five into one!', zh: '五机合体，完成！' }, big: true })
    }
    game.onCity = (n) => {
      if (typeof n === 'number') sfx.ding('mark')
      else if (n === 'pose') tell({ life: game.life, sound: 'boom', say: { en: 'All five, assembled!', zh: '五色集合！' }, big: true })
      else if (n === 'won') tell({ life: game.life, sound: 'win', say: { en: 'The town is safe until next week', zh: '小镇平安，下周再见' }, big: true })
      else tell({ life: game.life, sound: 'back', say: { en: 'Out of time. The lamp on the chest was blinking', zh: '时间到了，胸口的灯一直在闪' } })
    }
    game.onDig = (what) => {
      if (what === 'joke') return tell({ life: game.life, sound: 'pop', say: JUNK[Math.floor(Math.random() * JUNK.length)] })
      if (what === 'fresh') return tell({ life: game.life, sound: 'moon', say: { en: 'The ground has grown back, with something else in it', zh: '地长回来了，里面埋的东西也换了一批' } })
      if (what === 'box') {
        // one of the things that can be made, and that you do not have
        const pool = (Object.keys(WISH) as ItemId[]).filter((i) => i !== 'block' && !game.life.bag.includes(i))
        const got = game.life.bag.length < roomOf(game.life) && pool.length ? pool[Math.floor(Math.random() * pool.length)] : null
        return got ? tell({ life: take(game.life, got), sound: 'loot', say: { en: `A parcel! ${ITEMS[got].name.en}`, zh: `吸出一个包裹：${ITEMS[got].name.zh}` }, big: true }) : tell({ life: gain(game.life, 'shell', 25), sound: 'loot', say: { en: 'A parcel! 25 M2 Coin', zh: '吸出一个包裹：25 M2 Coin' }, big: true })
      }
      const n = what === 'shell' ? 3 : 1
      tell({ life: gain(game.life, what, n), sound: 'pick', say: { en: `+${n} ${MATS[what].name.en.toLowerCase()}`, zh: `+${n} ${MATS[what].name.zh}` } })
    }
    game.onTrek = (n) => {
      if (n === 'post') sfx.ding('plant')
      else if (n === 'last') tell({ life: game.life, sound: 'plant', say: { en: 'That was the last post', zh: '这是最后一根桩了' } })
      else if (n === 'ore') tell(mined(game.life))
      else if (n === 'low') tell({ life: game.life, sound: 'miss', say: { en: 'Air is running out. Back to the line', zh: '氧气快没了，快回到缆绳旁边' } })
      else if (n === 'down') tell({ life: game.life, sound: 'win', say: { en: 'Once round the planet and home again', zh: '绕了一圈，稳稳落回来了' } })
      else {
        // out of breath: somebody pulls you in by the line
        setWarp(true)
        window.setTimeout(() => {
          game.enter(AREAS.planet)
          Object.assign(game, { x: 1.2, z: 8.2 })
          Object.assign(game.trek, { air: 1, riding: false, cut: null })
          setRiding(false)
          window.setTimeout(() => {
            setWarp(false)
            tell({ life: game.life, say: { en: 'Somebody pulled you back by the line', zh: '有人顺着缆绳把你拖回来了' } })
          }, 450)
        }, 650)
      }
    }
    game.onCart = (n) => tell(n === 'won' ? { life: game.life, sound: 'win', say: { en: 'Delivered!', zh: '护送成功！' }, big: true } : { life: game.life, sound: 'horn', say: { en: 'Stay by the cart and it moves', zh: '待在车旁边，它就会往前走' } })
    game.onRope = (n) => {
      const r = game.rope
      if (n === 'trip') return tell({ life: game.life, sound: 'boing', say: r.best > 4 ? { en: `Tripped. Your best so far: ${r.best}`, zh: `绊到了！目前最多 ${r.best} 个` } : { en: 'Tripped! Jump just before it reaches your feet', zh: '绊到了！绳子快到脚边时再跳' } })
      sfx.tone([523, 587, 659, 784, 880][r.n % 5], 0.25, 0.6)
      const i = ROPE_PRIZES.findIndex(([at]) => at === r.n)
      if (i < 0 || (game.life.wins.rope ?? 0) > i) return
      const got = ROPE_PRIZES[i][1]
      tell({ life: { ...game.life, shells: game.life.shells + got, wins: { ...game.life.wins, rope: i + 1 } }, sound: 'coin', say: { en: `${r.n} in a row! +${got} M2 Coin`, zh: `连跳 ${r.n} 个！+${got} M2 Coin` } })
    }
    game.onPlank = ({ hz, low, done }) => {
      hush(3)
      if (hz) sfx.tone(hz, 0.7, 1.3)
      if (low) sfx.tone(low, 0.9, 0.9)
      if (!done) return
      const first = !game.life.wins.planks
      tell({ life: { ...game.life, shells: game.life.shells + (first ? 30 : 3), wins: { ...game.life.wins, planks: (game.life.wins.planks ?? 0) + 1 } }, sound: 'win', big: true, say: { en: `You walked the whole tune · +${first ? 30 : 3} M2 Coin`, zh: `你把一整首曲子走完了 +${first ? 30 : 3} M2 Coin` } })
    }
    game.onHop = (n) => {
      const last = (game.area.hops?.length ?? 0) - 1
      sfx.ding(n === last ? 'win' : 'pick')
      if (n === last) tell({ life: game.life, say: { en: 'All the way without touching a line!', zh: '一路没踩线，满分！' } })
    }
    game.onFoot = () => sfx.foot(floorAt(game.area.id, game.x, game.z), game.form)
    machine.onNoise = (n) => sfx.beep(n)
  }, [game, act, machine, sfx, tell, hush])
  useEffect(() => {
    // oxlint-disable-next-line react/immutability
    sfx.muted = muted
    sfx.hero = hero
  }, [sfx, muted, hero])
  useEffect(() => {
    const wake = () => sfx.wake()
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    window.addEventListener('touchend', wake)
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
      window.removeEventListener('touchend', wake)
      sfx.stop()
    }
  }, [sfx])
  const opened = useRef(false)
  useEffect(() => {
    if (!ready || opened.current || !link?.open) return
    opened.current = true
    if (link.open === 'use') act(game.area.spots.find((s) => s.id === link.spot) ?? null)
    else if (link.open === 'map') setMap(true)
    else setAbout('phone')
  }, [ready, link, act, game])
  const ding = useCallback((s: Sound) => sfx.ding(s), [sfx])
  const clack = useCallback((...a: Parameters<Sfx['clack']>) => sfx.clack(...a), [sfx])
  // the paint yard: you are in a match for as long as you are there
  const leaveTable = useCallback(() => { setAbout(null); setRun(null) }, [])
  const wonTable = useCallback(() => tell({ life: { ...game.life, shells: game.life.shells + 8 }, say: { en: '+8 M2 Coin', zh: '+8 M2 Coin' } }), [game, tell])
  const quit = useCallback(() => {
    machine.stop()
    setPlaying(false)
  }, [machine])
  /** the helper says something about the place, a different line each time */
  const said = useRef(0)
  const chat = useCallback(() => {
    if (game.busy) return
    if (guest?.gear.includes('agent')) { sfx.ding('morph'); return setAbout('agent') }
    const lines = GUIDE[game.area.id]
    setTalk({ name: HELPER, lines: [lines[said.current++ % lines.length]], i: 0 })
  }, [game, guest, sfx])
  const next = useCallback(() => {
    if (!talk) return
    if (!talk.href && talk.i < talk.lines.length - 1) {
      if (talk.sees) game.close = talk.sees[talk.i + 1]
      return setTalk({ ...talk, i: talk.i + 1 })
    }
    setTalk(null)
    if (talk.then) go(talk.then)
  }, [talk, go, game])
  const plotName = (i: number): L => {
    const { farm } = life
    const now = Date.now()
    const p = farm.plots[i]
    if (i >= farm.open) { const n = nextPlot(farm.open); return i === farm.open && n ? { en: `Clear this bed: ${n.price} M2 Coin, level ${n.level}`, zh: `开荒：${n.price} M2 Coin，要 ${n.level} 级` } : { en: 'Not cleared yet', zh: '还是荒地' } }
    if (!p) return seed ? { en: `Sow ${SEED[seed].name.en} (${SEED[seed].price})`, zh: `种${SEED[seed].name.zh}（${SEED[seed].price} M2 Coin）` } : { en: 'Choose a seed', zh: '选种子' }
    const { name } = SEED[p.id]
    if (spent(p)) return { en: `Dig out the ${name.en}`, zh: `铲掉枯了的${name.zh}` }
    if (now >= ripeAt(p)) return { en: `Pick: ${name.en}`, zh: `收${name.zh}` }
    const w = woesOf(p, now)[0]?.woe
    return w ? { en: `${name.en}: ${w === 'dry' ? 'water it' : w === 'weed' ? 'pull the weeds' : 'pick off the bugs'}`, zh: `给${name.zh}${w === 'dry' ? '浇水' : w === 'weed' ? '除草' : '捉虫'}` } : { en: `${name.en}, ${span(ripeAt(p) - now).en}`, zh: `${name.zh}，还要 ${span(ripeAt(p) - now).zh}` }
  }
  const nameOf = (s: Spot): L => ('plot' in s.act ? plotName(s.act.plot)
    : 'pot' in s.act ? (game.fire > air.t ? { en: 'See what is in the pot', zh: '煮点什么' } : { en: 'Light the fire', zh: '生火' })
    : 'fish' in s.act ? (line === 'bite' ? { en: 'Pull!', zh: '快拉！' } : line === 'wait' ? { en: 'Wait for it…', zh: '等浮标沉下去…' } : s.name)
    : 'cap' in s.act && capped ? { en: 'Take the cap off', zh: '摘下帽子' }
    : 'ride' in s.act && riding ? { en: 'Get out', zh: '下车' }
    : 'kit' in s.act && KITS[life.kit] ? { en: `Make: ${KITS[life.kit].name.en} (${life.ore}/${KITS[life.kit].price} ore)`, zh: `造${KITS[life.kit].name.zh}（矿石 ${life.ore}/${KITS[life.kit].price}）` }
    : 'build' in s.act && life.cubes >= HOUSE.length ? { en: 'Your house', zh: '你的房子' }
    : 'form' in s.act && form === s.act.form ? { en: 'Change back', zh: '解除变身' }
    : 'shake' in s.act && s === near ? { en: 'Shake the tree', zh: '摇一摇大树' }
    : 'shop' in s.act && DECOR[life.decor] ? { en: `Buy: ${DECOR[life.decor].name.en} (${life.shells}/${DECOR[life.decor].price} M2 Coin)`, zh: `换${DECOR[life.decor].name.zh}（M2 Coin ${life.shells}/${DECOR[life.decor].price}）` }
    : 'weather' in s.act ? { en: `Turn the vane (now: ${WEATHER_NAME[sky.weather].en})`, zh: `转风向标（现在${WEATHER_NAME[sky.weather].zh}）` } : pet && 'altar' in s.act ? { en: 'What will it grow into?', zh: '看看它会变成谁' } : 'summon' in s.act && called.includes(s.act.summon) ? s.act.summon === 'wyrm' || s.act.summon === 'mage' ? { en: 'Challenge it', zh: '跟它打一场' } : { en: 'Back into the card', zh: '收回牌里' } : s.name)

  useEffect(() => {
    if (!hint) return
    const id = window.setTimeout(() => setHint(false), 7000)
    return () => window.clearTimeout(id)
  }, [hint, view])

  /** the hose has the key wherever it can be used, and wherever the hands are empty */
  const hosed = useCallback(() => game.trek.dig.geared && !game.busy && !game.trek.riding && (game.trek.dig.inside(game.x, game.z, 2.4) || !game.life.hands.some((i) => i !== 'copter')), [game])
  const suck = useCallback((on: boolean) => {
    const { dig } = game.trek
    if (on === dig.on) return
    if (on && !dig.inside(game.x, game.z, 2.4)) return tell({ life: game.life, sound: 'miss', say: { en: 'Too hard here. The soft ground is north, over the bridge', zh: '这儿的地太硬，吸不动。往北过桥才是松土地' } })
    dig.on = on
    setSucking(on)
  }, [game, tell])
  useEffect(() => {
    if (!sucking) return
    const id = window.setInterval(() => { if (!game.trek.dig.on) return setSucking(false); if (game.trek.dig.pulling) sfx.ding('suck') }, 340)
    return () => window.clearInterval(id)
  }, [sucking, game, sfx])
  useEffect(() => { if (area !== 'planet') { setGeared(false); setSucking(false) } }, [area])

  // the world seen from the side has a way of looking of its own; yours comes back when you leave
  useEffect(() => { if (area === 'side' || wheels) game.view = 'classic'; else if (game.view !== view) game.setView(view) }, [area, view, game, wheels])
  const fist = useCallback((b: Button = 'J') => {
    if (game.busy) return
    game.bed = null
    game.side.press(b, game.x, game.stick.x, game.stick.y)
    game.reached = performance.now()
  }, [game])
  // whose moves you have, and who fights beside you
  useEffect(() => { game.side.kit = kitFor(hero, form, form ? null : guest?.id, mode); game.side.pal = pet }, [game, hero, form, guest, mode, pet, area])
  useEffect(() => {
    game.onSide = (n) => {
      const heard: Partial<Record<SideNews, Sound>> = { jump: 'boing', coin: 'coin', heart: 'plant', bump: 'clang', stomp: 'pop', lost: 'miss', wreck: 'boom', fire: 'beam', ko: 'boom', charge: 'hum', blast: 'beam', leap: 'boing', spear: 'whirr', bite: 'clang', reel: 'whirr', pipe: 'back', full: 'mark', skill: 'swing', pal: 'whirr' }
      if (heard[n]) sfx.ding(heard[n]!)
      if (n === 'punch' || n === 'blow') sfx.hit(0)
      else if (n === 'hit' || n === 'crack') sfx.hit(1)
      else if (n === 'heavy' || n === 'hurt') sfx.hit(2)
      else if (n === 'ko' || n === 'wreck') sfx.hit(3)
      else if (n === 'guard') sfx.hit(1, true)
      // a phone can be felt as well as heard
      if (touch && (n === 'heavy' || n === 'hurt' || n === 'ko' || n === 'blast')) navigator.vibrate?.(n === 'ko' ? [40, 40, 90] : n === 'heavy' ? 22 : 45)
      const s = game.side
      if (n === 'next' && s.dare) tell({ life: game.life, sound: 'shout', say: touch ? { en: 'One round, for the spark! Light and heavy, down blocks', zh: '守关战，一回合定胜负！轻拳接重拳，往下格挡' } : { en: 'One round, for the spark! J light, K heavy, S blocks', zh: '守关战，一回合定胜负！J 轻 K 重，S 格挡' } })
      else if (n === 'next') tell({ life: game.life, sound: 'shout', say: s.rival.who === 2 ? { en: 'Last round. White robe, white hair, the big knife. Have we met?', zh: '最后一回合！全身惨白，扛着大刀……怎么跟橘子头长得一样？' } : s.rival.who ? { en: 'Round two. Somebody in yellow drops in', zh: '第二回合！一个穿黄衣服的从天上掉了下来' } : touch ? { en: 'Round one! Light and heavy · push the stick and press heavy for more · down blocks', zh: '第一回合！轻拳接重拳 · 推着摇杆按重拳出招 · 往下推格挡' } : { en: 'Round one! J light, K heavy · hold a direction with K for more · S blocks', zh: '第一回合！J 轻拳，K 重拳 · 方向键加 K 出招 · 按住 S 格挡' } })
      if (n === 'full') tell({ life: game.life, say: touch ? { en: 'Full of energy! A new button lights up', zh: '气满了！旁边亮了一颗新按钮' } : { en: 'Full of energy! Press L', zh: '气满了！按 L 放大招' } })
      if (n === 'spear') tell({ life: game.life, say: { en: 'GET OVER HERE!', zh: '「给我过来！」' } })
      if (n === 'ko') book.on('side', true)
      if (n === 'beaten') book.on('side', false)
      if ((n === 'ko' || n === 'beaten') && daring.current) { const won = n === 'ko' && !s.cheat; window.setTimeout(() => dared(won), won ? 2600 : 900) }
      if (n === 'grounded') { setAloft(false); tell({ life: game.life, sound: 'shout', say: { en: 'Referee: feet on the ground, please!', zh: '裁判：比赛中不许一直飞！' } }) }
      if (n === 'lost') tell({ life: game.life, say: { en: 'Back to the last safe place', zh: '回到上一个安全的地方' } })
      if (n === 'wreck') tell({ life: game.life, sound: 'boom', say: { en: 'Bonus stage: perfect. The owner is on his way', zh: '奖励关完成。车主正在赶来' } })
      if (n === 'clear') {
        const first = !game.life.wins.side
        const all = game.side.coins.size === COINS.length + BOXES.filter((b) => b.in === 'coin').length
        // nobody pays for that
        if (game.side.cheat) return tell({ life: game.life, sound: 'win', big: true, say: { en: 'Stage clear · you cheated, so no M2 Coin', zh: '通关！不过开了作弊码，这次没有 M2 Coin' } })
        const got = (first ? 30 : 6) + (all ? 10 : 0)
        tell({ life: { ...game.life, shells: game.life.shells + got, wins: { ...game.life.wins, side: (game.life.wins.side ?? 0) + 1 } }, sound: 'win', big: true, say: { en: `Stage clear · ${all ? 'every coin · ' : ''}+${got} M2 Coin`, zh: `通关！${all ? '金币全收 · ' : ''}+${got} M2 Coin` } })
      }
    }
    return () => { game.onSide = () => {} }
  }, [game, sfx, tell, touch, dared])

  /** E at the wheel: the phone first, then what you are parked at, then whoever is next to you */
  const drive = useCallback(() => {
    const r = game.race
    if (game.busy || r.mode !== 'free') return
    if (r.call) return r.answer(true)
    if (game.near) return act(game.near)
    const by = r.racers.find((q) => Math.hypot(q.x - r.x, q.z - r.z) < 8 && !q.cool)
    if (by && r.barred > Date.now()) return tell({ life: game.life, sound: 'miss', say: { en: 'You are barred from racing for a little longer', zh: '还在禁赛，等倒计时走完再来' } })
    if (by) { r.challenge(by); game.onRace('meet') }
    else if (game.alight()) { sfx.ding('door'); setAfoot(true); if (view === 'classic') look('third') } else honk()
  }, [game, act, sfx, honk, tell, view, look])
  /** what the one in the passenger seat can do */
  const trick = useCallback(() => { if (game.race.trick()) sfx.ding('launch') }, [game, sfx])
  useEffect(() => { game.race.board(pet ? aidOf(pet) : null) }, [game, pet, area])
  const yieldRace = useCallback(() => { if (game.race.quit()) game.onRace('quit') }, [game])
  const surfaced = useRef(false)
  const dressed = useRef(false)
  useEffect(() => {
    if (area !== 'deep' || hero !== 'tin' || form || guest || dressed.current) return
    const id = window.setTimeout(() => { dressed.current = true; tell({ life: game.life, big: true, say: { en: 'Diving suit on. Nobody asked, it just happens down here', zh: '潜水套装，自动穿好了。氧气瓶是满的，虽然铁皮不用呼吸' } }) }, 2600)
    return () => window.clearTimeout(id)
  }, [area, hero, form, guest, game, tell])
  useEffect(() => {
    game.onDeep = (n) => {
      const heard: Partial<Record<DeepNews, Sound>> = { stroke: 'splash', scale: 'gold', all: 'win', gate: 'boom', shut: 'miss', jelly: 'pick', jar: 'win', sting: 'clang', out: 'splash', dive: 'splash', lift: 'rift' }
      if (heard[n]) sfx.ding(heard[n]!)
      const win = (k: string, first: number, again: number) => { const got = game.life.wins[k] ? again : first; return [got, { ...game.life, shells: game.life.shells + got, wins: { ...game.life.wins, [k]: (game.life.wins[k] ?? 0) + 1 } }] as const }
      if (n === 'scale') tell({ life: game.life, say: { en: `Dragon scale ${game.sea.have.size} of 5`, zh: `龙鳞 ${game.sea.have.size}/5` } })
      if (n === 'all') tell({ life: game.life, big: true, say: { en: 'All five! The gate is awake', zh: '五片齐了！龙门醒了' } })
      if (n === 'shut') tell({ life: game.life, say: { en: 'You came out the other side. Still a fish, so to speak', zh: '你从门里过去了，什么也没发生。龙鳞还没集齐' } })
      if (n === 'out' && !surfaced.current) { surfaced.current = true; tell({ life: game.life, big: true, say: { en: 'Air! Press the same key again to dive', zh: '浮出水面了！再按一下同一个键就潜下去' } }) }
      if (n === 'sting') tell({ life: game.life, say: { en: 'Zap! Not while they are yellow', zh: '滋——！发黄光的时候别碰' } })
      if (n === 'gate') { const [got, life] = win('gate', 40, 8); tell({ life, big: true, say: { en: `You jumped the Dragon Gate! +${got}`, zh: `你跃过了龙门！+${got} M2 Coin` } }) }
      if (n === 'jar') { const [got, life] = win('jelly', 20, 5); tell({ life, big: true, say: { en: `A full jar. You let them all go again. +${got}`, zh: `抓满一罐，然后全放了。+${got} M2 Coin` } }) }
    }
    return () => { game.onDeep = () => {} }
  }, [game, sfx, tell])
  useEffect(() => { if (area === 'road') game.race.beaten = new Set(Object.keys(game.life.wins).flatMap((k) => (k.startsWith('car-') ? [k.slice(4)] : []))) ; game.race.barred = life.barred }, [area, game, life.wins, life.barred])
  useEffect(() => {
    game.onRace = (n) => {
      const r = game.race
      const heard: Partial<Record<RaceNews, Sound>> = { meet: 'shout', tick: 'pick', go: 'horn', bump: 'clang', lap: 'mark', won: 'win', lost: 'miss', ring: 'standby', late: 'miss', boost: 'launch', hop: 'shout' }
      if (heard[n]) sfx.ding(heard[n]!)
      const wins = (k: string) => ({ ...game.life.wins, [k]: (game.life.wins[k] ?? 0) + 1 })
      if (n === 'coin') { sfx.ding('coin'); tell({ life: { ...game.life, shells: Math.min(99_999, game.life.shells + 1) }, say: { en: '+1 M2 Coin', zh: '+1 M2 Coin' } }) }
      if (n === 'quit') {
        // it is owed; whoever cannot pay sits out for a while
        const fee = FORFEIT[TRACKS.indexOf(r.track ?? r.next)]
        const short = game.life.shells < fee
        const barred = short ? Date.now() + BAR : game.life.barred
        r.barred = barred
        book.on('race', false)
        tell({ life: { ...game.life, shells: Math.max(0, game.life.shells - fee), barred }, sound: 'miss', big: true, say: short ? game.life.shells ? { en: `They took your last ${game.life.shells} M2 Coin. No racing for three minutes`, zh: `最后 ${game.life.shells} M2 Coin 也赔掉了，禁赛 3 分钟` } : { en: 'Nothing left to take. No racing for three minutes', zh: '一分钱都赔不出来，禁赛 3 分钟' } : { en: `You gave up: -${fee} M2 Coin`, zh: `认输，赔了 ${fee} M2 Coin` } })
      }
      if (n === 'won' || n === 'lost') book.on('race', n === 'won')
      if (n === 'won') { const k = `car-${r.rival!.id}`; const got = game.life.wins[k] ? 8 : 25; tell({ life: { ...game.life, shells: game.life.shells + got, wins: wins(k) }, say: { en: `+${got} M2 Coin`, zh: `+${got} M2 Coin` } }) }
      if (n === 'arrived') { const { done } = r.job!.call; r.job = null; tell({ life: { ...game.life, shells: game.life.shells + 10, wins: wins('calls') }, sound: 'coin', big: true, say: { en: `${done.en} +10`, zh: `${done.zh} +10 M2 Coin` } }) }
      if (n === 'late') tell({ life: game.life, say: { en: 'Too late. They have forgotten why they rang', zh: '太迟了，对方已经忘了为什么打电话' } })
    }
    return () => { game.onRace = () => {} }
  }, [game, sfx, tell])

  // keys
  useEffect(() => {
    // kept from one listener to the next: a key that is down stays down when a button changes
    const held = keysDown.current
    const toolOf = (code: string) => (code === 'KeyQ' || code === 'KeyJ' ? tools.find((x) => x.key === code[3]) : tools.find((x, i) => (x.key ?? String(i + 1)) === code[5]))
    const steer = () => {
      let [x, y] = [0, 0]
      for (const k of held) [x, y] = [x + MOVES[k][0], y + MOVES[k][1]]
      game.stick = { x, y }
    }
    const down = (e: KeyboardEvent) => {
      if (e.code === 'KeyJ' && game.bed && !game.busy) game.bed = null
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && game.area.side && (e.code === 'KeyK' || e.key.toLowerCase() === 'k')) {
        // the browser has plans for this one as well
        e.preventDefault()
        if (!game.busy && !e.repeat) setAbout('code')
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code in MOVES) {
        e.preventDefault()
        held.add(e.code)
        return steer()
      }
      if (e.key === 'Shift') game.run = true
      // the same two keys wherever you are: in a fight J and K are fists
      if ((e.code === 'BracketLeft' || e.code === 'BracketRight') && !game.busy) { e.preventDefault(); if (!e.repeat) setAbout(e.code === 'BracketLeft' ? 'people' : 'say'); return }
      if (game.area.drive && !game.busy) {
        if (/^Digit[1-7]$/.test(e.code)) return tools[Number(e.code[5]) - 1]?.use()
        if (e.code === 'Space') { e.preventDefault(); game.leap = true; return }
        if (e.repeat) return
        if (e.code === 'KeyR') return game.race.rescue()
        if (e.code === 'KeyE') return drive()
        if (e.code === 'KeyU') return trick()
        if (e.code === 'KeyX') return void (game.race.call && game.race.answer(false))
        if (e.code === 'KeyJ' || e.code === 'KeyH') return honk()
        if (e.code === 'KeyL') return shine()
      }
      if (game.area.deep && !game.busy && e.code === 'Space') { e.preventDefault(); game.leap = true; return }
      if (game.area.side && !game.busy && !(e.target instanceof HTMLElement && e.target.closest('a, button') && e.code === 'Space')) {
        if (e.code === 'Space') { e.preventDefault(); game.leap = true; return }
        if (!e.repeat && (e.code === 'KeyJ' || (e.code === 'KeyE' && !game.near))) return fist()
        if (!e.repeat && (e.code === 'KeyK' || e.code === 'KeyL')) return fist(e.code === 'KeyK' ? 'K' : 'L')
        if (e.code === 'KeyU') { if (!e.repeat) swapPal(); return }
      }
      if (e.code === 'KeyR' && hosed()) return suck(true)
      if (e.code === 'Space' && game.area.id === 'street' && game.rope.inside && !game.busy) { e.preventDefault(); if (!e.repeat) game.rope.jump(); return }
      if (e.repeat) return
      if (e.code === 'KeyZ' && fish && !game.busy && (game.area.drive || game.car === 'yu' || game.car === 'zero')) return swapCar()
      if (game.car && game.ride > 0 && !game.busy && (e.code === 'KeyH' || e.code === 'KeyL')) return e.code === 'KeyH' ? honk() : shine()
      const onButton = e.target instanceof HTMLElement && !!e.target.closest('a, button')
      // where you cannot jump, space still does what E does
      if (e.code === 'Space' && !onButton && !talk && !map && jump()) { e.preventDefault(); return }
      if (e.code === 'KeyE' || ((e.code === 'Space' || e.code === 'Enter') && !onButton)) {
        e.preventDefault()
        if (talk) next()
        else if (!map) act(game.near)
      } else if (e.code === 'KeyV') turnView()
      else if (e.code === 'KeyF' && !game.busy) {
        turnInto()
      }
      else if (e.code === 'KeyX' && !game.busy) shift()
      else if (e.code === 'KeyG' && flies) toggleFly()
      else if (e.code === 'KeyC' && !game.busy && saddle) mount()
      else if ((/^Digit[1-7]$/.test(e.code) || e.code === 'KeyQ' || (e.code === 'KeyJ' && !e.repeat && !!toolOf('KeyJ'))) && !game.busy) {
        const tool = toolOf(e.code)
        if (tool?.hold) return tool.hold(true)
        if (tool?.aim) tool.aim.start()
        // held by a key it follows the mouse; what cannot be aimed right now says why
        if (tool?.aim && game.aiming) Object.assign(game.aiming, { key: e.code, pull: null }); else tool?.use()
      }
      else if (e.code === 'KeyZ' && !talk && !map && (about === 'moves' || (!game.busy && moving))) setAbout(about ? null : 'moves')
      else if (e.code === 'KeyN' && (!about || about === 'pals') && !talk && !map) (about ? setAbout(null) : seePals('team'))
      else if (e.code === 'KeyB' && (!about || about === 'bag' || about === 'bench') && !talk && !map) setAbout(about ? null : 'bag')
      else if ((e.code === 'KeyR' || e.code === 'KeyT') && !game.busy) {
        const id = life.hands.filter((i) => i !== 'copter')[e.code === 'KeyR' ? 0 : 1]
        if (id) wield(id)
        else if (e.code === 'KeyR' && flies) toggleFly()
      }
      else if (e.code === 'KeyP' && !game.busy) setAbout('phone')
      else if (e.code === 'Tab' && !game.busy && !e.shiftKey && !game.area.side && !game.area.drive) { e.preventDefault(); if (!e.repeat) nextMini() }
      else if (e.code === 'KeyM') setMap((m) => !m && !talk && !about)
      else if (e.code === 'KeyH') chat()
      else if (e.code === 'Escape') {
        if (game.aiming) game.aiming = null
        else if (about === 'show') { if (!onAir.current) setAbout(null) }
        else if (about) setAbout(null)
        else if (talk) setTalk(null)
        else if (map) setMap(false)
        else setAbout('menu')
      }
    }
    const up = (e: KeyboardEvent) => {
      if (game.gun && e.code === 'KeyJ') game.gun.hold = false
      if (e.code === 'KeyJ') range.hold = false
      if (game.aiming && game.aiming.key === e.code) { if (!game.busy) toolOf(e.code)?.use(); game.aiming = null }
      if (e.key === 'Shift') game.run = false
      if (e.code === 'Space') game.leap = false
      if (e.code === 'KeyR') suck(false)
      if (held.delete(e.code)) steer()
    }
    const blur = () => {
      game.run = game.leap = false
      if (game.gun) game.gun.hold = false
      range.hold = false
      game.aiming = null
      suck(false)
      held.clear()
      steer()
    }
    if (playing || reel || duel || singing || about === 'match' || about === 'battle' || about === 'typing' || about === 'emblem' || about === 'auto' || about === 'rift' || about === 'kitchen' || about === 'cellar' || about === 'agent' || about === 'code') return held.clear() // the console, or the line, has the keys
    steer()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      game.stick = { x: 0, y: 0 }
    }
  }, [game, act, chat, next, turnView, about, talk, map, playing, reel, duel, singing, turnInto, flies, toggleFly, wield, life.hands, saddle, mount, shift, hosed, suck, fist, sfx, drive, tools, moving, fish, swapCar, honk, shine])

  // music: a song per place and one for the console, started by the first click or key
  const song = playing ? 'arcade' : (station ?? area)
  const quiet = useRef(muted)
  useEffect(() => {
    quiet.current = muted
    music.current?.setMuted(muted)
    jig.current?.setMuted(muted)
  }, [muted])
  useEffect(() => {
    const wake = () => {
      if (jig.current || hushed.current) return
      music.current ??= tuneFor(song)
      music.current.setMuted(quiet.current)
      void music.current.resume()
    }
    wake()
    const seen = () => (document.visibilityState === 'visible' ? wake() : music.current?.rest())
    window.addEventListener('pointerdown', wake)
    window.addEventListener('touchend', wake)
    window.addEventListener('keydown', wake)
    document.addEventListener('visibilitychange', seen)
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('touchend', wake)
      window.removeEventListener('keydown', wake)
      document.removeEventListener('visibilitychange', seen)
      music.current?.stop()
      music.current = null
    }
  }, [song])
  const shown = useRef('')
  const misty = useRef(false)
  const tellSky = useCallback(() => {
    const [time, night] = [clockText(air.hour), air.night > 0.5]
    const key = time + air.weather + night
    if (key === shown.current) return
    const fog = air.weather === 'fog'
    if (fog && !misty.current && shown.current) tell({ life: game.life, say: { en: 'Fog is rolling in. It will lift by itself', zh: '起雾了，过一会儿自己会散' } })
    misty.current = fog
    shown.current = key
    setSky({ time, weather: air.weather, night })
  }, [game, tell])
  const last = useRef(0)
  const onTick = useCallback((now: number) => {
    blow(Math.min(0.1, Math.max(0, now - last.current)), EARTH.includes(game.area.id))
    last.current = now
    const out = game.area.id === 'isle'
    const sky = EARTH.includes(game.area.id)
    sfx.weather(sky ? air.rain : 0, sky ? air.wind : 0)
    tellSky()
    if (out) {
      const bite = game.rod.tick(air.t)
      if (bite) {
        setLine(game.rod.phase)
        if (bite === 'bite') sfx.ding('bite')
        else {
          game.close = null
          tell({ life: game.life, sound: 'miss', say: { en: 'It got away', zh: '跑掉了' } })
        }
      }
      // walk off and the line comes in
      if (game.rod.phase !== 'idle' && !(game.near && 'fish' in game.near.act)) {
        game.rod.phase = 'idle'
        game.close = null
        setLine('idle')
      }
      if (air.rain > 0.5) {
        const wet = rainOn(game.life, Date.now())
        if (wet !== game.life) tell({ life: wet })
      }
      for (const s of game.area.spots)
        if ('moon' in s.act) {
          if (game.life.moons.includes(s.act.moon) || (s.act.moon === 'night' && air.night < 0.5)) game.gone.add(s.id)
          else game.gone.delete(s.id)
        }
    }
    if (now > 0.25) setReady(true)
  }, [game, sfx, tellSky, tell])

  const tips: Record<View, L> = touch
    ? { classic: { en: 'Drag to walk · two fingers to look round', zh: '拖动走路 · 双指拖动转视角' }, third: { en: 'Left thumb walks, right thumb looks', zh: '左手拖动走路，右手拖动转视角' }, first: { en: 'Left thumb walks, right thumb looks', zh: '左手拖动走路，右手拖动转视角' } }
    : { classic: { en: 'Click to walk · drag to look round · V changes the view', zh: '点地面走过去 · 拖动转角度 · 按 V 换视角' }, third: { en: 'WASD to walk, Shift to run · drag to look · E to use', zh: 'WASD 走路，Shift 快跑 · 拖动转视角 · E 互动' }, first: { en: 'Click to look · WASD, Shift to run · E', zh: '点画面转头 · WASD 走，Shift 跑 · E 互动' } }

  return (
    <Lens.Provider value={lens}>
    <div className={`base at-${area} ${ready ? 'ready' : ''} ${touch ? 'by-touch' : ''}`} role="dialog" aria-label={t({ en: 'Secret base', zh: '秘密基地' })} data-no-drag>
      <Guard onFail={onLeave}>
        <Canvas frameloop="never" shadows camera={{ position: [0, 15, 20], fov: 26, near: 0.05, far: 120 }} dpr={fitDpr(power, dpr, ...room)} gl={{ antialias: false }}>
          <Pace game={game} fps={rolling ? 0 : map || (about && about !== 'match' && about !== 'war' && about !== 'photo' && about !== 'trees' && !(about === 'wish' && streaking)) ? IDLE_FPS : spec.fps} shadow={spec.shadow} busy={!!bout || about === 'match' || about === 'war' || about === 'photo' || (about === 'wish' && streaking)} />
          {ready && !map && !about && <PerformanceMonitor key={area + power} bounds={() => [spec.fps === 30 ? 20 : 40, 1000]} onDecline={() => strained(performance.now()) && setDpr((d) => Math.max(0.75, d - 0.3))} />}
          <Clock time={time} onTick={onTick} />
          <Rig game={game} world={world} landed={landed} />
          <Shutter at={snap} lens={glass} long={power === 'low' ? 1920 : 2880} />
          <Light area={fight ? 'front' : area} />
          <Label game={game} tag={tag} />
          <WishSky sky={about === 'wish' ? falling?.sky ?? null : null} warm={area === 'cards' && ready} fps={spec.fps} lens={lens} />
          {ready && !duel && <Faces game={game} self={guest?.id ?? hero} plain={guest ? plain : hero === 'tin' && area === 'deep' ? DIVING : 0} form={form} mode={mode} next={nextOf(hero, forms)} nextMode={modes[nextOf(hero, forms) ?? 'mask'] ?? 0} />}
          <Label game={game} tag={tip} over />
          <group ref={world}>
          <Suspense fallback={null}>
            {area === 'ship' && <Ship game={game} hero={hero} crew={crew} machine={machine} />}
            {area === 'room' && <Room hero={hero} crew={crew} />}
            {area === 'isle' && <Isle game={game} decor={life.decor} />}
            {!AREAS[area].side && !AREAS[area].drive && <Beam game={game} />}
            {area === 'quay' && <Quay time={time} game={game} />}
            {area === 'toys' && <Toys game={game} />}
            {area === 'fairy' && <Fairy game={game} />}
            {area === 'cards' && <Cards game={game} called={called} />}
            {area === 'city' && <CityStreets game={game} form={form} />}
            {area === 'planet' && <Planet game={game} kit={life.kit} cubes={life.cubes} gauge={gauge} />}
            {area === 'gold' && <Gold game={game} />}
            {area === 'peak' && <Peak game={game} />}
            {area === 'farm' && <Farm game={game} />}
            {area === 'foot' && <Foot game={game} />}
            {area === 'dorm' && <Dorm game={game} />}
            {area === 'dorm4' && <Dorm game={game} floor={4} />}
            {area === 'lesson' && <Lesson game={game} />}
            {area === 'canteen' && <Canteen game={game} />}
            {area in STAFF && <Halls game={game} id={area as HallId} />}
            {area === 'stadium' && <Stadium game={game} run={about === 'match' ? run : null} />}
            {about === 'match' && run && <Suspense fallback={null}><Field run={run} game={game} me={form ?? guest?.id ?? hero} mode={form ? modes[form] ?? 0 : plain} /></Suspense>}
            {area === 'library' && <Library game={game} />}
            {area === 'studio' && <Studio game={game} />}
            {area === 'b117' && <B117 />}
            {CARD_TABLES[area] && <CardTable key={'cards-' + area} area={area} />}
            {(area === 'castle' || area === 'hat' || area === 'tent' || area === 'cafe') && <Rooms key={area} id={area} game={game} />}
            {area === 'dark' && <Dark game={game} />}
            {area === 'deep' && <DeepSea game={game} />}
            {area === 'road' && <RoadWorld game={game} />}
            {(area !== 'side' && !wheels) && <Suspense fallback={null}><CastFx key={big.id} game={game} move={big} /></Suspense>}
            {area === 'side' && <SideWorld game={game} who={{ id: form ?? hero, mode }} kit={kitFor(hero, form, form ? null : guest?.id, mode)} />}
            {area === 'street' && <Street game={game} duel={bout} />}
            {(area === 'lab' || area === 'couch' || area === 'den') && <Toons key={area} id={area} game={game} />}
            {area === 'arena' && (fight ? <Front key={fightNo.current} match={fight} game={game} /> : <><ArenaGround game={game} range={range} /><ToyShow game={game} range={range} sound={(s) => sfx.ding(s)} onFray={setFray} onWave={(n) => { if (n > game.life.waves) tell({ life: { ...game.life, waves: n } }) }} /></>)}
            {area === 'pets' && <Partners game={game} form={form} />}
            <Landed key={'at' + area} flag={landed} />
            <Props game={game} />
            <Strikes game={game} />
          </Suspense>
          <Suspense fallback={null}>
            <Small game={game}><Helper game={game} {...chum} time={time} at={pal} /></Small>
          </Suspense>
          <Stray game={game} onFound={foundIt} />
          <Wild game={game} trophy={trophy} />
          <Trees game={game} grove={grove} area={area} picking={about === 'trees'} onNews={onTree} />
          {legion && <LegionShow game={game} legion={legion} side={area === 'side'} onNews={onLegion} />}
          {guest?.gear.includes('cash') && <Money game={game} onNews={onCash} />}
          <Marks game={game} />
          <Target game={game} />
          </group>
          <Shift game={game} />
          <Wilds key={'wilds-' + area} game={game} area={area} />
          {toss && <Tossed key={toss.n} toss={toss} game={game} />}
          <group ref={self}><You arm={arm} sfx={sfx} plain={plain} guest={guest?.id ?? null} game={game} hero={hero} mode={mode} pet={pet} saddle={saddle} onMount={setMounted} capped={capped} form={form} hands={life.hands} rite={morphing && !!riteOf(game.morph)} /></group>
          {ready && !touch && <Suspense fallback={null}><Gather /></Suspense>}
          <Warm world={world} self={self} show={stage} on={`${ready}${area}${guest?.id ?? hero}${form}${mode}${pet?.k ?? ''}${plain}`} />
          {fond && <Small game={game}><FeastShow game={game} onCue={onFeast} /></Small>}
          <Small game={game}><Morph game={game} world={world} stage={stage} onCue={onCue} onSwap={onSwap} onDone={onChanged} /></Small>
          <Hands game={game} onUse={() => act(game.near)} pal={pal} onPal={chat} stick={stick} onTouch={onTouch} onHover={setHover} />
          <EffectComposer ref={glass} key={spec.msaa} multisampling={spec.msaa}>
            <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.7} radius={0.62} />
          </EffectComposer>
        </Canvas>
      </Guard>
      <div className={`base-warp ${warp && !gate ? 'on' : ''}`}>{to && <Loading to={to} />}</div>
      {gate && <Door kind={gate.kind} open={gate.open} />}
      <i className="base-vig" aria-hidden />
      {view === 'first' && !map && !talk && !about && !playing && <i className="base-dot" aria-hidden />}

      {playing && <Arcade machine={machine} touch={touch} aboard={area === 'ship'} casing={guest?.gear.includes('casing') ? casing : null} onCasing={(n) => { setCasing(n); saveCasing(n) }} onQuit={quit} />}
      {!map && !talk && !about && !warp && !playing && !changing && !duel && (
        <div className="base-bar">
          {OUTSIDE.includes(area) && (
            <button className="base-clock" aria-label={t({ en: `${sky.time}, the same as where you are`, zh: `现在 ${sky.time}，和你那边一样` })} data-name={t({ en: 'Set the clock', zh: '对表' })} onClick={(e) => { e.currentTarget.blur(); setAbout('clock') }}>
              <Icon d={EARTH.includes(area) && sky.weather !== 'clear' ? SIGNS[sky.weather] : SIGNS[sky.night ? 'moon' : 'clear']} />
              <span>{sky.time}</span>
            </button>
          )}
          <button aria-label={t({ en: 'Be somebody else', zh: '选人' })} data-name={t({ en: 'Be somebody else', zh: '选人' })} onClick={(e) => { e.currentTarget.blur(); setAbout('people') }}>
            <Icon d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.500 19c.500-3.500 2.500-5 5.500-5s5 1.500 5.500 5M16 5l3 3-3 3M19 8h-4" />{!touch && <kbd>[</kbd>}
          </button>
          <button className="to-word" aria-label={t({ en: 'Say the word', zh: '输口令' })} data-name={t({ en: 'Say the word', zh: '输口令' })} onClick={(e) => { e.currentTarget.blur(); setAbout('say') }}>
            <Icon d="M8 11a4 4 0 1 0 0 5.500L10 14.500h9.500v-3H10L8 11ZM5.500 13.500h.1M16 14.500v2.500" />{!touch && <kbd>]</kbd>}
          </button>
          <button aria-label={t({ en: 'Phone', zh: '手机' })} data-name={t({ en: 'Phone', zh: '手机' })} onClick={(e) => { e.currentTarget.blur(); setAbout('phone') }}>
            <Icon d="M8 3.500h8a1.200 1.200 0 0 1 1.200 1.200v14.600a1.200 1.200 0 0 1-1.200 1.200H8a1.200 1.200 0 0 1-1.200-1.200V4.700A1.200 1.200 0 0 1 8 3.500ZM10.800 18h2.400" />
            {!touch && <kbd>P</kbd>}{word.count > 0 && area !== 'farm' && <i className="has-news">{word.count}</i>}
          </button>
          <button aria-label={t({ en: 'Menu', zh: '菜单' })} data-name={t({ en: 'Menu', zh: '菜单' })} onClick={(e) => { e.currentTarget.blur(); setAbout('menu') }}>
            <Icon d="M4 7.5h16M8 12h12M12 16.5h8" />{!touch && <kbd>Esc</kbd>}
          </button>
        </div>
      )}
      {duel && (
        <Duel key={'duel-' + duel} game={game} id={duel} team={teamOf(mons).map((q) => q.mon)} touch={touch} ding={(s) => sfx.ding(s)} onFight={setBout} onClose={() => setDuel(null)} onEnd={(won) => {
          book.on('clash', won)
          const first = won && !game.life.wins[duel]
          const n = won ? prize(FOES[duel], first) : 0
          tell({ life: won ? { ...game.life, shells: game.life.shells + n, wins: { ...game.life.wins, [duel]: (game.life.wins[duel] ?? 0) + 1 } } : game.life, sound: won ? 'win' : 'miss', say: won ? { en: `+${n} M2 Coin${first ? ' · first win' : ''}`, zh: `+${n} M2 Coin${first ? ' · 第一次赢' : ''}` } : undefined })
        }} />
      )}
      {area === 'street' && !duel && !map && !talk && !about && !warp && <RopeHud game={game} touch={touch} onJump={() => game.rope.jump()} />}
      {singing && (
        <Conduct
          game={game}
          sfx={sfx}
          touch={touch}
          onDone={(share) => {
            setSinging(false)
            game.close = null
            hush(share === null ? 0 : 3)
            if (share === null) return
            const well = share >= 0.6
            const first = well && !game.life.wins.choir
            const n = first ? 30 : well ? 6 : 0
            const pc = Math.round(share * 100)
            tell({ life: well ? { ...game.life, shells: game.life.shells + n, wins: { ...game.life.wins, choir: (game.life.wins.choir ?? 0) + 1 } } : game.life, sound: well ? 'win' : 'giggle', big: true, say: share === 1 ? { en: `Not one “ha” out of place · +${n}`, zh: `一声“哈”都没错 +${n} M2 Coin` } : well ? { en: `${pc}% in time. Beethoven heard none of it · +${n}`, zh: `对上了 ${pc}%，贝多芬听了都说没听见 +${n} M2 Coin` } : { en: `${pc}% in time. They laughed anyway`, zh: `对上了 ${pc}%，他们还是笑得很开心` } })
          }}
        />
      )}
      {reel && (
        <Reeling
          id={reel}
          met={!!life.fish[reel]}
          onDone={(won, clean) => {
            setReel(null)
            game.rod.phase = 'idle'
            game.close = null
            setLine('idle')
            if (won) strayed('line', reel)
            tell(won ? land(game.life, reel, sizeOf(reel, Math.min(1, Math.random() + (clean ? 0.2 : 0))), clean, Date.now()) : { life: game.life, sound: 'miss', say: { en: 'It got away. It was this big, honest', zh: '跑掉了。真的有这么大，不骗你' } })
          }}
        />
      )}
      {about === 'farm' && (
        <FarmPanel
          key={`${field.tab}${field.plot}`} life={life} first={field.tab} plot={field.plot} seed={seed} lucky={game.luck > 0} here={area === 'farm'} onClose={() => setAbout(null)}
          act={{
            pick: (id) => { setSeed(id); sfx.ding('mark') },
            sow: (id, all) => {
              setSeed(id)
              const { farm, open } = { farm: game.life.farm, open: game.life.farm.open }
              const free = farm.plots.flatMap((p, i) => (i < open && !p ? [i] : []))
              const at = field.plot !== null && free.includes(field.plot) ? [field.plot, ...free.filter((i) => i !== field.plot)] : free
              const sown = (all ? at : at.slice(0, 1)).flatMap((i) => { const d = sow(game.life.farm, i, id, Date.now(), game.life.shells); did(d); return d.kind === 'sow' ? [i] : [] })
              if (sown.length > 1) tell({ life: game.life, say: { en: `${sown.length} beds of ${SEED[id].name.en}`, zh: `种下了 ${sown.length} 块${SEED[id].name.zh}` } })
              if (sown.length) setAbout(null)
            },
            feed: (kind) => field.plot !== null && did(feed(game.life.farm, field.plot, kind, Date.now(), game.life.shells)),
            tend: () => { if (field.plot !== null) did(tend(game.life.farm, field.plot, Date.now())); setAbout(null) },
            sell: (id) => {
              let { farm, shells } = game.life
              for (const k of id ? [id] : (Object.keys(farm.bins) as SeedId[])) { const s = sell(farm, k, 999, game.luck > 0); farm = s.farm; shells += s.shells }
              const got = shells - game.life.shells
              tell({ life: { ...game.life, farm, shells: Math.min(99_999, shells) }, sound: 'coin', say: { en: `Sold: +${got} M2 Coin`, zh: `卖掉了，+${got} M2 Coin` } })
            },
            eat: (id) => eat(id),
            open: () => did(reclaim(game.life.farm, game.life.shells)),
            dog: () => game.life.shells >= DOG.price && tell({ life: { ...game.life, shells: game.life.shells - DOG.price, farm: { ...game.life.farm, dog: Date.now() + DOG.hours * 3_600_000 } }, sound: 'bark', say: { en: 'On duty. It has already eaten', zh: '上岗了。晚饭已经提前吃过了' } }),
            visit: (m, i) => { const d = visit(game.life.farm, m, i, Date.now(), Math.random(), game.luck > 0); did(d); if (d.kind === 'no' && d.shells) sfx.ding('bark') },
          }}
        />
      )}
      {about === 'pot' && (
        <Kitchen
          life={life}
          onClose={() => setAbout(null)}
          onCook={(pot) => {
            const made = stew(game.life, pot)
            if (!made) return 'mush'
            const d = DISHES[made.dish]
            if (d.rush) game.rush = Math.max(game.rush, d.rush)
            if (d.shroom) { game.shroom = true; setCapped(true) }
            const got: L[] = [...(d.rush ? [{ en: `fast for ${d.rush} s`, zh: `${d.rush} 秒跑得飞快` }] : []), ...(d.shells ? [{ en: `+${d.shells} M2 Coin`, zh: `+${d.shells} M2 Coin` }] : []), ...(d.shroom ? [{ en: 'you are a toadstool', zh: '你变成了蘑菇' }] : [])]
            tell({ life: made.life, sound: 'gold', say: { en: `${d.name.en}: ${got.map((x) => x.en).join(' · ')}`, zh: `${d.name.zh}：${got.map((x) => x.zh).join(' · ')}` } })
            return made.dish
          }}
        />
      )}
      {about === 'phone' && wrist && <Watch form={form} onChange={(f) => change(f, true)} onPhone={() => { wear(false); setWrist(false) }} onClose={() => setAbout(null)} onTick={() => sfx.key('1')} onSlap={() => sfx.ding('mark')} />}
      {(about === 'photo' || over === 'photo') && <Suspense><Camera game={game} free={about === 'photo' && !fight && !game.area.side && !game.area.drive && !game.flight} touch={touch} where={t(AREAS[area].name)} take={snap} blocked={blocked} ding={(s) => sfx.ding(s)} onClose={() => (over ? setOver(null) : setAbout(null))} /></Suspense>}
      {((over && over !== 'photo') || about === 'people' || about === 'say' || (about === 'phone' && !wrist)) && (
        <Phone
          start={(over === 'photo' ? null : over) ?? (about === 'people' ? 'swap' : about === 'say' ? 'dial' : null)}
          touch={touch}
          pic={face}
          mate={{ mate: life.mate, now: chum, tied, pic: mateFace, onMate: (mate) => tell({ life: { ...game.life, mate }, sound: 'pop' }) }}
          onHero={pickHero}
          onMet={pickGuest}
          ways={over ? [] : waysOf(hero, forms)}
          form={form}
          onForm={(f) => change(f === form ? null : f)}
          guest={guest}
          onGuest={invite}
          onWatch={() => { wear(true); setWrist(true) }}
          time={sky.time}
          life={life}
          mons={mons}
          hero={hero}
          station={station}
          onStation={(s) => { setStation(s); if (s) setMuted(false) }}
          onMap={() => { setAbout(null); setMap(true) }}
          onTrip={over || fight ? null : trip}
          count={word.count}
          bell={word.ask && { on: word.loud, refused: word.refused, ask: () => void word.ask?.() }}
          onMenu={() => setAbout('menu')}
          onDial={fight ? noLine : dial}
          onKey={(k) => sfx.key(k)}
          glow={form ? FORMS[form].hex : undefined}
          onShoot={() => { if (over || fight || about === 'match') setOver('photo'); else setAbout('photo') }}
          onClose={() => (over ? setOver(null) : setAbout(null))}
        />
      )}
      {about === 'menu' && (
        <div className="base-map" onClick={(e) => e.target === e.currentTarget && setAbout(null)}>
          <div className="base-menu">
            <button autoFocus onClick={() => setAbout(null)}>{t({ en: 'Resume', zh: '继续' })}</button>
            <button onClick={() => { setAbout(null); setMap(true) }}>{t({ en: 'Star map', zh: '星图' })}</button>
            <button onClick={() => void navigator.clipboard?.writeText(linkTo(area, game.near?.id)).then(() => { setAbout(null); setToast((was) => ({ id: (was?.id ?? 0) + 1, say: { en: 'Copied. That address opens right here', zh: '已复制，打开就直接到这里' } })) }, () => {})}>{t({ en: 'Copy a link to here', zh: '复制到这里的地址' })}</button>
            <div className="base-views">
              {VIEWS.map((v) => (
                <button key={v.id} className={view === v.id ? 'on' : ''} aria-pressed={view === v.id} onClick={() => look(v.id)}>
                  <Icon d={v.d} />
                  {t(v.name)}
                  {view === v.id && !touch && <kbd>V</kbd>}
                </button>
              ))}
            </div>
            <button onClick={() => setAbout('save')}>{t({ en: 'Save', zh: '存档' })}</button>
            <button onClick={() => setAbout('how')}>{t({ en: 'How to play', zh: '玩法说明' })}</button>
            <button onClick={() => setMuted((m) => !m)}>{muted ? t({ en: 'Sound: off', zh: '声音 关' }) : t({ en: 'Sound: on', zh: '声音 开' })}</button>
            <button onClick={retune}>{t({ low: { en: 'Graphics: quiet', zh: '画面 省电' }, mid: { en: 'Graphics: balanced', zh: '画面 均衡' }, high: { en: 'Graphics: best', zh: '画面 最好' } }[power])}</button>
            <button onClick={onLeave}>{t({ en: 'Leave the base', zh: '离开基地' })}</button>
          </div>
        </div>
      )}

      {ready && !warp && !about && !map && !playing && !changing && !talk && <Effects game={game} />}
      {ready && !warp && !about && !map && !playing && !changing && !talk && !riding && !game.war && area !== 'side' && area !== 'deep' && !wheels && <Quest game={game} mons={mons} area={area} onGo={go} />}
      {ready && !warp && !about && !map && !playing && !changing && !talk && (area !== 'side' && !wheels) && <MiniMap game={game} area={afoot ? stroll : AREAS[area]} name={STARS.find((s) => s.go === area)!.name} size={mini} touch={touch} onSize={nextMini} onMap={() => setMap(true)} />}
      {ready && !warp && !about && !map && !playing && !changing && (area === 'side' || wheels) && (
        <p key={'place-' + area} className="base-place" aria-hidden>
          <b>{t(STARS.find((s) => s.go === area)!.name)}</b>
          <small>{t(STARS.find((s) => s.go === area)!.note)}</small>
        </p>
      )}
      {hint && !near && !map && !talk && !about && !warp && !playing && !changing && <p key={'hint-' + view} className="base-hint">{t(area === 'deep' ? (touch ? { en: 'The wave button swims up', zh: '按住波浪按钮往上游' } : { en: 'Hold space to swim up · V for another view', zh: '按住空格往上游 · V 换视角' }) : area === 'side' ? (touch ? { en: 'Left thumb runs, right thumb jumps', zh: '左手跑，右手跳和出拳' } : { en: 'A D run · Space jumps · J hits · S drops down', zh: 'A D 跑 · 空格跳 · J 出招 · S 格挡、钻水管' }) : tips[view])}</p>}
      {!touch && hover && hover !== near && !map && !talk && !about && !warp && !playing && !changing && <span ref={tip} key={'o' + hover.id} className="base-use base-tip" aria-hidden><i /><span>{t(nameOf(hover))}</span></span>}
      {!touch && near && !calling && !map && !talk && !about && !warp && !playing && !changing && (
        <button ref={tag} key={'near-' + near.id} className="base-use" onClick={() => act(near)}>
          <kbd>E</kbd>
          <i />
          <span>{t(nameOf(near))}</span>
        </button>
      )}
      {touch && !map && !talk && !about && !warp && !playing && !changing && (
        <>
          <Stick at={stick} />
          {near && !calling && area !== 'side' && !wheels && (
            <button className="base-act" onClick={() => act(near)}>
              <Icon d="M9 11.500V5.2a1.6 1.6 0 0 1 3.2 0V10l4.900 1.1a2.2 2.2 0 0 1 1.7 2.5L18 18.5a3 3 0 0 1-3 2.5h-2.6a3 3 0 0 1-2.3-1.1L5.600 14.5a1.5 1.5 0 0 1 2.2-2Z" />
              <span>{t(nameOf(near))}</span>
            </button>
          )}
        </>
      )}

      {ready && !map && !talk && !about && !warp && !playing && !changing && <Status guest={guest} hero={hero} form={form} next={nextOf(hero, forms)} modes={modes} touch={touch} onChange={turnInto} onShape={() => shift()} held={form === 'sin'} left={form === 'sin' ? <SinLeft sins={sins} /> : null} />}
      {ready && area === 'arena' && !fight && !map && !about && <RangeHud range={range} best={life.waves} />}
      {ready && !map && !talk && !about && !warp && !playing && !changing && !climbing && <Pocket onJump={(area === 'side' || wheels || area === 'deep') || aloft || (mounted && drives !== 'roll') ? null : jump} cash={cash} tools={tools} onMoves={() => setAbout('moves')} life={form === 'sin' ? { ...life, hands: life.hands.filter((i) => i === 'copter') } : life} touch={touch} flies={flies} up={aloft} mount={saddle && form !== 'sin' ? mounted : null} onPals={() => seePals('team')} onRide={() => mount()} onUse={wield} onFly={toggleFly} onOpen={() => setAbout('bag')} />}
      {about === 'code' && <Suspense fallback={null}><Cheat ding={ding} onClose={() => setAbout(null)} onRight={() => {
        const on = (game.side.cheat = !game.side.cheat)
        setAbout(null)
        tell({ life: game.life, sound: on ? 'win' : 'back', big: true, say: on ? { en: 'Cheat on!', zh: '作弊成功！' } : { en: 'Playing fair again', zh: '作弊码已关，凭实力打' } })
      }} /></Suspense>}
      {about === 'show' && <Suspense fallback={null}><Rehearsal first={feast} onRoll={roll} ding={(s) => sfx.ding(s)} onClose={() => setAbout(null)} /></Suspense>}
      {about === 'auto' && <Suspense fallback={null}><AutoChess self={guest?.id ?? hero} friends={allies} touch={touch} face={face} ding={ding} onRoll={roll} onClose={leaveTable} onWin={wonTable} /></Suspense>}
      {about === 'rift' && <Suspense fallback={null}><RiftPlay self={guest?.id ?? hero} friends={allies} touch={touch} face={face} ding={ding} onRoll={roll} onClose={leaveTable} onWin={wonTable} /></Suspense>}
      {about === 'kitchen' && <Suspense fallback={null}><KitchenPlay self={guest?.id ?? hero} friends={allies} touch={touch} face={face} ding={ding} onRoll={roll} onClose={leaveTable} onWin={wonTable} /></Suspense>}
      {about === 'cellar' && <Suspense fallback={null}><CellarPlay self={guest?.id ?? hero} friends={allies} touch={touch} face={face} ding={ding} onRoll={roll} onClose={leaveTable} onWin={wonTable} /></Suspense>}
      {about === 'emblem' && <Suspense fallback={null}><Emblem self={guest?.id ?? hero} friends={allies} touch={touch} face={face} photo={likeness} ding={ding} onRoll={roll} onClose={leaveTable} onWin={wonTable} /></Suspense>}
      {about === 'agent' && <Suspense fallback={null}><Agent ding={ding} onClose={() => setAbout(null)} /></Suspense>}
      {(about === 'trio' || about === 'xiangqi' || about === 'go' || about === 'gomoku' || about === 'typing') && <Suspense fallback={null}><Table id={about} owner={!!guest?.gear.includes('keys')} touch={touch} clack={clack} flair={guest?.gear.includes('goban')} ding={ding} onClose={leaveTable} onWin={wonTable} /></Suspense>}
      {feasting && <FeastHud red={feasting.red} fresh={feasting.fresh} ask={feasting.ask} left={life.farm.bins.dragon ?? 0} onMore={nextFeast} onStop={endFeast} />}
      {about === 'match' && run && <Suspense fallback={null}><Score run={run} touch={touch} onClose={leaveTable} onWin={wonTable} /></Suspense>}
      {about === 'trees' && <TreePick grove={grove} area={area} touch={touch} onClose={closeTrees} onPick={cutThis} />}
      {about === 'sins' && <SinWheel sins={sins} touch={touch} onPick={pickSin} onClose={() => setAbout(null)} />}
      {about === 'moves' && <Moves touch={touch} onPick={perform} onClose={() => setAbout(null)} />}
      {about === 'gate' && <Anywhere area={area} onClose={() => setAbout(null)} onGo={(id) => { setAbout(null); sfx.ding('rift'); go(id) }} />}
      {about === 'wish' && falling && lens.current && <Wish key={falling.n} n={falling.n} all={falling.all} sky={falling.sky} pic={(id) => shot(lens.current!, id)} ding={(s) => sfx.ding(s)} onSky={setStreaking} onMore={wish} onClose={() => setAbout(null)} />}
      {about === 'war' && fight && <Suspense fallback={null}><WarPlay key={fightNo.current} match={fight} touch={touch} sfx={sfx} phone={!!over || morphing} onPhone={setOver} onAgain={newFight} onLeave={leaveFight} onCheat={() => { warCheat.current = true }} /></Suspense>}
      {about === 'pack' && <Pack ding={(s) => sfx.ding(s)} onClose={() => setAbout(null)} />}
      {about === 'pals' && <PalsPanel mons={mons} larder={life.larder} tab={palTab} riding={mounted} onClose={() => setAbout(null)} onLeave={release} onCall={(k) => { setAbout(null); callPal(k) }} onRide={(k) => { setAbout(null); mount(k) }}
        onPlace={(k, at) => { keepMons(place(crewNow.current, k, at)); sfx.ding('pick') }} onBest={() => { keepMons(best(crewNow.current)); sfx.ding('pick') }}
        onFeed={(k, f) => {
          const m = monOf(crewNow.current, k)
          if (!m || !game.life.larder[f]) return
          const [q] = learnt([k], fed(m))
          const larder = { ...game.life.larder, [f]: game.life.larder[f]! - 1 }
          if (!larder[f]) delete larder[f]
          tell({ life: { ...game.life, larder }, sound: q.grew.length ? 'morph' : q.ups ? 'gold' : 'pop', ...(q.grew.length ? { big: true, say: { en: `${monName(q.was).en} grew into ${monName(q.now).en}!`, zh: `${monName(q.was).zh}进化成了${monName(q.now).zh}！` } } : q.ups ? { say: { en: `${monName(q.now).en} is level ${q.now.lv}`, zh: `${monName(q.now).zh}升到 ${q.now.lv} 级` } } : {}) })
        }} />}
      {about === 'dare' && <DarePanel lost={losses[asking] ?? 0} rival={asking} wins={life.wins} onPick={dareBy} onClose={() => setAbout(null)} />}
      {about === 'first' && <First onClose={() => setAbout(null)} onPick={(line) => { setAbout(null); adopt(line, FIRST_LV) }} />}
      {about === 'battle' && bout6 && <Suspense fallback={null}><MonFight {...bout6} gift={{ rage: gift.rage + bout6.edge.rage, luck: gift.luck + bout6.edge.luck }} touch={touch} ding={ding} onOver={settled} onClose={() => { setBout6(null); leaveTable(); }} /></Suspense>}
      {(about === 'bag' || about === 'bench') && <Suspense fallback={null}><BagPanel area={area} toy={area === 'arena' ? toy : null} onEat={eat} cash={cash} onBasket={() => { setField({ tab: 'bins', plot: null }); setAbout('farm') }} key={'bag-' + about} open={about === 'bench'} life={life} onMake={(laid) => { const b = build(game.life, laid); if (b) tell({ life: b.life, sound: b.got ? 'gold' : 'coin', say: b.got ? { en: `Made it: ${ITEMS[b.got].name.en}`, zh: `做好了：${ITEMS[b.got].name.zh}` } : { en: 'Swapped for M2 Coin', zh: '换成 M2 Coin 了' } }) }} onHold={(i) => { const h = hold(game.life, i); tell({ life: h }); sfx.ding(h.hands.includes(i) ? 'pick' : 'back') }} onUse={wield} onClose={() => setAbout(null)} /></Suspense>}
      {area === 'deep' && !map && !talk && !about && !warp && !changing && <SeaHud game={game} touch={touch} />}
      {wheels && !map && !talk && !about && !warp && !changing && <RaceHud game={game} touch={touch} near={near ? t(nameOf(near)) : null} owned={1 + Object.keys(life.wins).filter((k) => k.startsWith('car-')).length} cash={life.shells} pal={pet} onTrick={trick} onQuit={yieldRace} onUse={drive} onAnswer={(yes) => game.race.answer(yes)} />}
      {area === 'side' && !map && !talk && !about && !warp && !changing && <SideHud game={game} touch={touch} near={near ? t(nameOf(near)) : null} onSwap={teamOf(mons).length > 1 ? swapPal : undefined} onLeave={() => { game.concede(); if (dared(false)) return sfx.ding('back'); tell({ life: game.life, sound: 'back', say: { en: 'Fight called off. He is still in there', zh: '不打了，先出来。对手还在里面等着' } }) }} onHit={(b) => (b === 'J' && near ? act(near) : fist(b))} />}
      {area === 'planet' && geared && !riding && !map && !talk && !about && !warp && !changing && (
        <button className={`base-suck ${sucking ? 'on' : ''}`} aria-label={t({ en: 'Hold to pull up the ground', zh: '按住吸土' })} onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); suck(true) }} onPointerUp={() => suck(false)} onPointerCancel={() => suck(false)} onContextMenu={(e) => e.preventDefault()}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 4l5 6v4l-5 6M20 12h-8M12 12l3-3M12 12l3 3M17 7.500h2M17 16.500h2" /></svg>
          {!touch && <kbd>R</kbd>}
        </button>
      )}
      {area === 'planet' && <i ref={gauge} className="base-air" aria-hidden><b>{t({ en: 'Air', zh: '氧气' })}</b></i>}
      {word.note && !talk && !map && !about && !warp && !playing && <Notice key={word.note.id} say={word.note.say} onGo={() => trip(TRIPS[0])} onClose={word.hush} />}
      {toast && !talk && !map && !about && <p key={'toast-' + toast.id} className={`base-toast ${toast.big ? 'big' : ''}`} role="status">{t(toast.say)}</p>}

      {talk && (
        <div className="base-talk" onClick={talk.href ? undefined : next}>
          <b>{t(talk.name)}{talk.sees && <small>{` ${talk.i + 1} / ${talk.lines.length}`}</small>}</b>
          <p key={talk.i}>{t(talk.lines[talk.i])}</p>
          {talk.href ? (
            <div className="base-out">
              {talk.href === '/' ? <button onClick={onLeave}>{t({ en: 'Go', zh: '出发' })}</button> : <a href={talk.href} {...(talk.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{t({ en: 'Go', zh: '出发' })}</a>}
              <button onClick={() => setTalk(null)}>{t({ en: 'Stay', zh: '再待会儿' })}</button>
            </div>
          ) : (
            <i aria-hidden />
          )}
        </div>
      )}

      {/* always in the page, so it can be read without playing */}
      <div className="base-map" hidden={about !== 'how'} onClick={(e) => e.target === e.currentTarget && setAbout(null)}>
        <article className="base-about">
          <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={() => setAbout(null)}>
            <Icon d="M6 6l12 12M18 6 6 18" />
          </button>
          <h1>{BASE_SEO[locale].h1}</h1>
          {BASE_SEO[locale].intro.map((p) => <p key={p}>{p}</p>)}
          <h2>{t({ en: 'How to play', zh: '怎么玩' })}</h2>
          <ul>{BASE_SEO[locale].how.map((p) => <li key={p}>{p}</li>)}</ul>
          <h2>{t({ en: 'Places to go', zh: '可以去的地方' })}</h2>
          <ul>{STARS.filter((s) => s.go && !s.secret).map((s) => <li key={s.id}><b>{t(s.name)}</b> · {t(s.note)}</li>)}</ul>
          <h2>{t({ en: 'Who you can be', zh: '可以扮演的角色' })}</h2>
          <p>{HEROES.map((h) => t(PEOPLE[h].name)).join(t({ en: ', ', zh: '、' }))}</p>
        </article>
      </div>

      {about === 'clock' && <ClockPanel ding={(s) => sfx.ding(s)} onClose={() => setAbout(null)} />}
      {about === 'bank' && <BankPanel bank={life.bank} coins={life.shells} onClose={() => setAbout(null)} onDeal={(d) => tell({ life: { ...game.life, bank: d.bank, shells: Math.max(0, Math.min(99_999, game.life.shells + d.coins)) }, sound: d.good ? 'win' : d.coins ? 'coin' : 'miss' })} />}

      {about === 'save' && (
        <div className="base-map" onClick={(e) => e.target === e.currentTarget && setAbout(null)}>
          <article className="base-about">
            <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={() => setAbout(null)}>
              <Icon d="M6 6l12 12M18 6 6 18" />
            </button>
            <SavePanel save={saved} cloud={cloud} onImport={(s) => { apply({ ...s, at: Date.now(), synced: kept.current.synced }); upload() }} />
          </article>
        </div>
      )}

      {about === 'crew' && <CrewPanel crew={crew} onClose={() => setAbout(null)} onCrew={(c) => { setCrew(c); setTeam(c); sfx.ding('pick') }} />}

      {map && <StarMap area={area} room={room} onGo={go} onClose={() => setMap(false)} />}
    </div>
    </Lens.Provider>
  )
}
