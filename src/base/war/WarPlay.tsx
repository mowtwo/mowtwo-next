import { tally } from '../stats'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { Sfx } from '../sfx'
import { l } from '../cast'
import Cheat from '../Cheat'
import { type ArmId, ARMS, ARMS_IDS, armOf, HELM, LONG, nameOf, PRICE, TINT, VEST } from './arms'
import { HEROES, type KitId, KITS } from './kits'
import { picOf } from '../PalsPanel'
import { Pic } from '../pics'
import type { Match } from './match'
import type { Ground } from './ground'
import { glassy, gunOf, magOf, type Man, type News, zoomOf } from './war'
import './war.css'

/** The glass in front of your eyes, and everything your hands do. */
const MOVES: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
type Hold = 'jump' | 'run' | 'load' | 'q' | 'e' | 'ult' | 'grab' | 'swap'
const HOLD: Record<string, Hold> = { Space: 'jump', ShiftLeft: 'run', ShiftRight: 'run', KeyR: 'load', KeyF: 'grab', KeyZ: 'swap' }
/** the same two fingers do something else where nobody has any powers */
const POWERS: Record<string, Hold> = { ...HOLD, KeyQ: 'q', KeyE: 'e', KeyX: 'ult' }
const PLAIN: Record<string, Hold> = { ...HOLD, KeyG: 'q', KeyH: 'e' }
const TILT: Record<string, number> = { KeyQ: -1, KeyE: 1 }
/** how deep each one sounds */
const DEEP: Record<KitId, number> = { trooper: 1.15, flash: 0.65, vet: 0.85, hammer: 1.6, blade: 0.7, comet: 1.7, scope: 1.9, ball: 0.7, nap: 1 }
/** who you can be, once you know the keys: by number */
const ANYBODY: KitId[] = [...HEROES, 'ball', 'nap']
const HELMET = 'M4 14a8 8 0 0 1 16 0v2h-4l-1-3H9l-1 3H4Z'
const JACKET = 'M8 4 5 6v13h14V6l-3-2c-1 3-7 3-8 0ZM12 8v11'
const SIGNS = {
  low: 'M12 5v13M6 12l6 6 6-6M5 21h14', left: 'M15 5a4 4 0 1 0 0 .1M13 9 8 20M4 9l-2 3 2 3', right: 'M9 5a4 4 0 1 1 0 .1M11 9l5 11M20 9l2 3-2 3',
  jump: 'M12 19V6M6 12l6-6 6 6', load: 'M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4', aim: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 11.500v1', fire: 'M12 4.500c3 3.500 5 6 5 9a5 5 0 0 1-10 0c0-1.600.7-3 1.700-4 .3 1.300 1 2 1.800 2.200C10 9 10.600 6.500 12 4.500Z',
}
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>

export default function WarPlay({ match, touch, sfx, phone, onPhone, onAgain, onLeave, onCheat }: { match: Match; touch: boolean; sfx: Sfx; /** the phone is out, and has the keys */ phone: boolean; onPhone: (page: 'swap' | 'dial') => void; onAgain: () => void; onLeave: () => void; onCheat: () => void }) {
  const { t } = useLocale()
  const [, tick] = useState(0)
  const [on, setOn] = useState(false)
  const [aiming, setAiming] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const locked = useRef(false)
  const w = match.war
  const me = w.me
  const kit = KITS[me.kit]
  const gun = gunOf(me)
  /** the box for the eight keys is open */
  const [coding, setCoding] = useState(false)
  const typing = useRef(false)
  typing.current = coding || phone
  const over = w.phase === 'over'
  const { mode } = w
  const powers = !!mode.powers
  /** what can be bought, as long as nobody has opened the doors */
  const shop = mode.pay && w.phase === 'count' && !me.dead

  // what you hear, from where it is
  useEffect(() => {
    const side = (x: number, z: number) => { const [dx, dz] = [x - me.x, z - me.z]; const d = Math.hypot(dx, dz); return { d, pan: d < 0.5 ? 0 : -(dx * Math.cos(me.yaw) - dz * Math.sin(me.yaw)) / d } }
    match.hear = (n: News) => {
      if (n.k === 'shot' || n.k === 'throw' || n.k === 'swing') { if ('more' in n) return; const m = w.men[n.by]; const { d, pan } = side(m.x, m.z); if (n.k === 'swing') { if (d < 8) sfx.hit(0) } else sfx.bang(gunOf(m).deep ?? DEEP[m.kit], n.by ? 0.34 / (1 + d * 0.22) : 0.55, n.by ? pan : 0) }
      else if (n.k === 'pal') sfx.ding('pop')
      else if (n.k === 'boom') { const { d, pan } = side(n.at.x, n.at.z); sfx.bang(n.soft ? 1.6 : 3, 1 / (1 + d * 0.12), pan) }
      else if (n.k === 'mark') sfx.tone(n.head ? 1760 : 1175, 0.06, 0.5)
      else if (n.k === 'ouch') sfx.hit(1)
      else if (n.k === 'down') { if (n.by === 0 && n.who !== 0) sfx.ding('mark'); if (n.who === 0) sfx.ding('back') }
      else if (n.k === 'hero' && n.who === 0) sfx.ding('morph')
      else if (n.k === 'took' && n.by === 0) sfx.ding(armOf(n.what) ? 'clang' : 'pop')
      else if (n.k === 'crate') sfx.ding('launch')
      else if (n.k === 'landed') { const { d, pan } = side(n.at.x, n.at.z); sfx.bang(2.4, 0.7 / (1 + d * 0.1), pan) }
      else if (n.k === 'ult' || n.k === 'scout') sfx.ding('launch')
      else if (n.k === 'closing') sfx.ding('horn')
      else if (n.k === 'off' && !n.who) sfx.ding('launch')
      else if (n.k === 'open' && !n.who) sfx.ding('pop')
      else if (n.k === 'land' && !n.who) sfx.ding('clang')
      else if (n.k === 'point' || n.k === 'round') sfx.ding(n.team ? 'miss' : 'mark')
      else if (n.k === 'tick') { if (n.n) sfx.ding('pick'); else sfx.ding('horn') }
      else if (n.k === 'over') { const won = mode.alone ? w.place === 1 : w.score[0] >= w.score[1]; sfx.ding(won ? 'win' : 'miss'); tally(`war-${mode.id}`, won, w.me.down) }
      else if ('by' in n && n.by === 0) { const s = ({ load: 'pop', blink: 'rift', rewind: 'whirr', dash: 'launch', shield: 'clang', back: 'clang', jet: 'launch', hook: 'swing', heal: 'plant', jump: 'boing', swap: 'pop', slam: 'clang' } as const)[n.k as 'load']; if (s) sfx.ding(s) }
      else if (n.k === 'clink') { if (side(n.at.x, n.at.z).d < 9) sfx.tone(2600, 0.09, 0.35) }
    }
    return () => { match.hear = () => {} }
  }, [match, me, mode, sfx, w])
  useEffect(() => {
    let step = 0
    const id = window.setInterval(() => {
      if (document.hidden) return
      tick((n) => n + 1)
      if (match.live && !me.dead && me.ground && me.pace > 0.3 && (step += me.pace * 80) > 330) { step = 0; sfx.foot('stone', null) }
      if (w.phase === 'over' && document.pointerLockElement) document.exitPointerLock()
    }, 80)
    return () => window.clearInterval(id)
  }, [match, me, sfx, w])

  const start = useCallback(() => {
    match.live = true
    match.touch = touch
    setOn(true)
    // on a computer the mouse belongs to the game until Esc
    if (!touch) { try { void Promise.resolve(box.current?.requestPointerLock()).catch(() => {}) } catch { /* then you drag */ } }
  }, [match, touch])
  const pause = useCallback(() => { match.live = false; Object.assign(me.will, { x: 0, z: 0, fire: false, aim: false, run: false, jump: false, load: false, q: false, e: false, ult: false, grab: false, swap: false, tilt: 0 }); setOn(false); setAiming(false) }, [match, me])
  useEffect(() => {
    const down = new Set<string>()
    const HAS = powers ? POWERS : PLAIN
    const since = new Map<string, number>()
    const late = new Map<string, number>()
    const go = () => { let [x, z] = [0, 0]; for (const k of down) if (k in MOVES) { x += MOVES[k][0]; z += MOVES[k][1] } me.will.x = x; me.will.z = z }
    const key = (e: KeyboardEvent) => {
      if (typing.current) return
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyK' || e.key.toLowerCase() === 'k')) { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'keydown' && !e.repeat && w.phase !== 'over') { pause(); if (document.pointerLockElement) document.exitPointerLock(); setCoding(true) } return }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const was = e.type === 'keydown'
      // everything else on the board belongs to the base, and the base is not here
      const mine = e.code in MOVES || e.code in HAS || e.code in TILT || e.code === 'KeyC' || e.code === 'Tab'
      if (e.code === 'BracketLeft' || e.code === 'BracketRight') { e.preventDefault(); e.stopImmediatePropagation(); if (was && !e.repeat && w.phase !== 'over') { pause(); if (document.pointerLockElement) document.exitPointerLock(); onPhone(e.code === 'BracketLeft' ? 'swap' : 'dial') } return }
      if (!match.live && e.code !== 'Escape' && !(e.code in MOVES)) { if (e.code !== 'Enter' && e.code !== 'Space' && e.code !== 'Tab') e.stopImmediatePropagation(); return }
      if (mine || e.code === 'Escape') e.preventDefault()
      e.stopImmediatePropagation()
      if (e.code === 'Escape') { if (was && match.live) pause(); return }
      if (!match.live) return
      if (/^Digit[1-9]$/.test(e.code)) {
        if (!was || e.repeat) return
        const n = Number(e.code[5]) - 1
        if (mode.pay && w.phase === 'count') { if (PRICE[n]) w.buy(PRICE[n][0]) } else if (w.cheat && powers) { if (ANYBODY[n]) w.become(ANYBODY[n]) } else if (n < 4) me.will.slot = n
        return
      }
      if (e.code === 'KeyT') { if (was && !e.repeat && w.cheat) nextGun(w); return }
      if (e.code === 'KeyC') { if (was && !e.repeat) me.will.low = !me.will.low; return }
      if (!powers && e.code in TILT) { if (was) me.will.tilt = TILT[e.code]; else if (me.will.tilt === TILT[e.code]) me.will.tilt = 0; return }
      if (e.code in MOVES) { if (was) down.add(e.code); else down.delete(e.code); go() } else if (e.code in HAS) {
        // a quick tap stays down until somebody has had time to see it
        const k = HAS[e.code]
        // you get up to run or to jump
        if (was && (k === 'run' || k === 'jump')) me.will.low = false
        if (was) { if (!e.repeat) since.set(k, performance.now()); window.clearTimeout(late.get(k)); me.will[k] = true } else { const left = 90 - (performance.now() - (since.get(k) ?? 0)); if (left > 0) late.set(k, window.setTimeout(() => { me.will[k] = false }, left)); else me.will[k] = false }
      }
    }
    // for long enough to be seen once
    const tap = (k: 'swap') => { me.will[k] = true; window.setTimeout(() => { me.will[k] = false }, 90) }
    const roll = (e: WheelEvent) => { if (match.live && !touch && Math.abs(e.deltaY) > 4 && !me.will.swap) tap('swap') }
    const move = (e: MouseEvent) => {
      if (touch || !match.live || (!locked.current && !e.buttons) || me.dead) return
      // slower the closer you look
      const k = 0.0021 * (1 - me.aim * (1 - closer(me)))
      me.yaw -= Math.max(-120, Math.min(120, e.movementX)) * k
      me.pitch = Math.max(-1.35, Math.min(1.35, me.pitch - Math.max(-120, Math.min(120, e.movementY)) * k))
    }
    const press = (e: MouseEvent) => { if (touch || !match.live) return; if (e.button === 0) me.will.fire = e.type === 'mousedown'; if (e.button === 2) me.will.aim = e.type === 'mousedown' }
    const lock = () => { const now = !!document.pointerLockElement; if (locked.current && !now && match.live && w.phase !== 'over') pause(); locked.current = now }
    const blur = () => { down.clear(); if (match.live && w.phase !== 'over') pause() }
    const menu = (e: Event) => e.preventDefault()
    window.addEventListener('keydown', key, true); window.addEventListener('keyup', key, true); window.addEventListener('mousemove', move); window.addEventListener('mousedown', press); window.addEventListener('mouseup', press); window.addEventListener('blur', blur); window.addEventListener('wheel', roll, { passive: true }); window.addEventListener('contextmenu', menu)
    document.addEventListener('pointerlockchange', lock)
    return () => {
      window.removeEventListener('keydown', key, true); window.removeEventListener('keyup', key, true); window.removeEventListener('mousemove', move); window.removeEventListener('mousedown', press); window.removeEventListener('mouseup', press); window.removeEventListener('blur', blur); window.removeEventListener('wheel', roll); window.removeEventListener('contextmenu', menu)
      document.removeEventListener('pointerlockchange', lock)
      if (document.pointerLockElement) document.exitPointerLock()
    }
  }, [match, me, mode, powers, touch, w, pause, onPhone])

  // two thumbs: the left one walks from wherever it lands, the right one looks, and may do so from the trigger
  const thumbs = useRef(new Map<number, { x: number; y: number; ox: number; oy: number; walk: boolean }>())
  const [stick, setStick] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null)
  const finger = (e: React.PointerEvent, trigger = false) => {
    if (!touch || !match.live) return
    e.stopPropagation()
    const all = thumbs.current
    if (e.type === 'pointerdown') {
      e.currentTarget.setPointerCapture(e.pointerId)
      const walk = !trigger && e.clientX < window.innerWidth * 0.42
      all.set(e.pointerId, { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, walk })
      if (walk) setStick({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 })
      if (trigger) me.will.fire = true
      return
    }
    const p = all.get(e.pointerId)
    if (!p) return
    if (e.type === 'pointermove') {
      if (p.walk) {
        const [dx, dy] = [e.clientX - p.ox, e.clientY - p.oy]
        const n = Math.hypot(dx, dy)
        const k = Math.min(1, n / 46) / Math.max(1, n)
        me.will.x = dx * k; me.will.z = -dy * k; me.will.run = n > 66 && dy < -40
        setStick({ x: p.ox, y: p.oy, dx: dx * k * 38, dy: dy * k * 38 })
      } else if (!me.dead) { const k = 0.0062 * (1 - me.aim * (1 - closer(me)) * 0.7); me.yaw -= (e.clientX - p.x) * k; me.pitch = Math.max(-1.3, Math.min(1.3, me.pitch - (e.clientY - p.y) * k)) }
      p.x = e.clientX; p.y = e.clientY
      return
    }
    all.delete(e.pointerId)
    if (p.walk) { Object.assign(me.will, { x: 0, z: 0, run: false }); setStick(null) }
    if (trigger) me.will.fire = false
  }
  const look = { onPointerDown: finger, onPointerMove: finger, onPointerUp: finger, onPointerCancel: finger }
  const pull = { onPointerDown: (e: React.PointerEvent) => finger(e, true), onPointerMove: (e: React.PointerEvent) => finger(e, true), onPointerUp: (e: React.PointerEvent) => finger(e, true), onPointerCancel: (e: React.PointerEvent) => finger(e, true) }
  const push = (k: 'jump' | 'load' | 'q' | 'e' | 'ult' | 'grab' | 'swap' | 'aim') => ({ onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); me.will[k] = true }, onPointerUp: () => { window.setTimeout(() => { me.will[k] = false }, 60) }, onPointerCancel: () => { me.will[k] = false }, onPointerLeave: () => { me.will[k] = false } })

  const wide = gun.melee ? 0 : (gun.wide + (gun.tight - gun.wide) * me.aim) * (1 + Math.min(1, me.pace) * 0.5 + (me.ground ? 0 : 0.8))
  const gap = 5 + wide * 330 + match.kick * 5
  const hit = w.t - match.mark.t
  const armed = me.kit === 'trooper'
  /** still who came in: their own name, and the name of their own big one */
  const mine = powers && match.who?.kit === me.kit
  const shout = match.shout && w.t - match.shout.t < 2.4 ? match.shout : null
  const low = me.dead ? 0 : Math.max(0, 1 - me.hp / (kit.hp * 0.45))
  const time = `${Math.floor(Math.ceil(w.clock) / 60)}:${String(Math.ceil(w.clock) % 60).padStart(2, '0')}`
  const skill = (key: string, name: string, wait: number, of: number, stock?: number, use?: 'q' | 'e' | 'ult') => (
    <button key={key} className={`war-skill ${wait > 0 ? 'wait' : ''} ${use === 'ult' && wait <= 0 ? 'full' : ''}`} style={{ '--k': of ? Math.min(1, wait / of) : 0 } as React.CSSProperties} aria-label={name} tabIndex={-1} {...(touch && use ? push(use) : {})}>
      <b>{use === 'ult' && wait > 0 ? `${Math.floor((1 - wait) * 100)}%` : wait > 0 ? Math.ceil(wait) : touch ? key : ''}{wait <= 0 && !touch ? key : ''}</b><small>{name}</small>{stock !== undefined && <i>{stock}</i>}
    </button>
  )
  const near = w.near ? nameOf(w.near.what) : null
  const ring = w.zone
  const out = ring && !me.dead && Math.hypot(me.x - ring.x, me.z - ring.z) > ring.r
  const c = w.cart
  const mineNow = c?.side === 0
  const won = mode.alone ? w.place === 1 : w.faster !== null ? w.faster === 0 : w.score[0] > w.score[1]
  const rows = mode.alone ? [[...w.men].sort((a, b) => b.down - a.down).slice(0, 6), [...w.men].sort((a, b) => b.down - a.down).slice(6)] : [0, 1].map((s) => w.men.filter((m) => m.team === s).sort((a, b) => b.down - a.down))
  return (
    <div ref={box} className={`war ${touch ? 'touch' : ''} ${on ? 'on' : ''}`} {...look}>
      <div className="war-low" style={{ opacity: Math.min(1, low * 0.8 + match.ouch * 0.7) }} />
      {on && !over && !me.dead && (
        <>
          {glassy(me) ? <div className="war-glass"><i /><i /></div> : !(me.aim > 0.6 && me.kit === 'trooper' && !gun.melee) && !me.roll && <div className="war-cross" style={{ '--g': `${gap}px` } as React.CSSProperties}>{gun.melee ? <u /> : <><i /><i /><i /><i /></>}</div>}
          {hit < 0.28 && <div className={`war-hit ${match.mark.head ? 'head' : ''} ${match.mark.down ? 'down' : ''}`} style={{ opacity: 1 - hit / 0.28 }}><i /><i /><i /><i /></div>}
          {match.from.filter((f) => w.t - f.t < 1).map((f, i) => <div key={i} className="war-from" style={{ transform: `rotate(${me.yaw - f.yaw}rad)`, opacity: 1 - (w.t - f.t) }}><i /></div>)}
        </>
      )}
      {!mode.alone && <div className="war-top" role="status"><b>{Math.floor(w.score[0])}{powers && '%'}</b><span>{w.phase === 'count' ? t(l('准备', 'Ready')) : time}<small>{t(c ? w.clock <= 0 && w.phase === 'play' ? l('加时：守住车就还没完', 'Overtime: as long as somebody is at the cart') : mineNow ? l('你们推车', 'You push') : l('你们拦车', 'You stop it') : mode.pay ? l(`第 ${w.round} 局，先赢 ${w.to} 局`, `Round ${w.round}, first to ${w.to}`) : l(`先到 ${w.to}`, `First to ${w.to}`))}</small></span><b>{Math.floor(w.score[1])}{powers && '%'}</b></div>}
      {c && (
        <div className={`war-road ${c.fight ? 'fight' : ''}`} style={{ '--c': c.side ? '#ff7a5a' : '#6ab8ff', '--k': c.u / c.all } as React.CSSProperties} aria-label={t(l(`车走了 ${Math.floor(c.done)}%`, `Cart at ${Math.floor(c.done)}%`))}>
          <i />{c.stops.map((u, k) => <u key={k} className={k < c.stop ? 'done' : ''} style={{ left: `${(u / c.all) * 100}%` }} />)}
          {w.round > 1 && w.score[1 - c.side] < 100 && <s style={{ left: `${w.score[1 - c.side]}%` }} />}
          <b>{c.fight ? '!' : c.by ? '›'.repeat(c.by) : c.idle > 9 && c.u > 0 ? '‹' : ''}</b>
        </div>
      )}
      {c && on && !over && w.phase !== 'play' && <p className="war-goal">{t(w.phase === 'pause' ? l('换边！', 'Change ends!') : mineNow ? l('站到车旁边，车才会走', 'It only moves with one of you next to it') : l('站到车旁边，车就停', 'It stops with one of you next to it'))}</p>}
      {c && on && !over && !me.dead && w.phase === 'play' && <CartSign match={match} />}
      {mode.pay && w.phase !== 'count' && <p className="war-up"><span className="s0">{'●'.repeat(w.up(0))}</span><span className="s1">{'●'.repeat(w.up(1))}</span></p>}
      {mode.alone && <div className="war-left" role="status"><b>{w.up()}</b><span>{t(l('还活着', 'left'))}</span><b>{me.down}</b><span>{t(l('你放倒', 'by you'))}</span>{ring && ring.t !== Infinity && <small>{t(ring.moving ? l('圈正在缩', 'The ring is closing') : l('下次缩圈', 'Closing in'))} {ring.moving ? '' : `${Math.floor(Math.ceil(ring.t) / 60)}:${String(Math.ceil(ring.t) % 60).padStart(2, '0')}`}</small>}</div>}
      {on && !over && <Chart match={match} />}
      {on && !over && me.sky && !['pod', 'rope'].includes(me.sky) && <div className="war-sky"><b>{me.sky === 'ride' ? t(w.phase === 'count' ? l('坐稳，马上起飞', 'Hold on, about to go') : l('看好地方，按空格跳', 'Pick a place, then Space')) : `${Math.max(0, Math.round(me.y))} m`}</b><span>{t(me.sky === 'ride' ? l('飞到头会把你踢下去', 'At the far end you get pushed') : me.sky === 'fall' ? l('往下看掉得快，WASD 换方向，空格提前开伞', 'Look down to dive, WASD to steer, Space opens early') : l('WASD 换方向，落地就去搜枪', 'WASD to steer, then go and find a gun'))}</span></div>}
      {out && !over && on && !me.sky && <p className="war-out">{t(l('你在圈外，一直掉血，看左上角地图往圈里跑', 'Outside the ring, and losing blood: the map shows where to run'))}</p>}
      <ul className="war-feed">{match.feed.filter((f) => w.t - f.t < 6).map((f) => <li key={f.id} className={f.by === 0 || f.who === 0 ? 'me' : ''}><b className={`s${Math.min(1, w.men[f.by].team)}`}>{t(w.men[f.by].name)}</b><span>{f.head ? '◎' : '›'} {t(f.how)}</span><b className={`s${Math.min(1, w.men[f.who].team)}`}>{t(w.men[f.who].name)}</b></li>)}</ul>
      {w.phase === 'count' && on && w.wait <= 3 && <p className="war-count" key={Math.ceil(w.wait)}>{Math.max(1, Math.ceil(w.wait))}</p>}
      {shop && on && <div className="war-shop" onPointerDown={(e) => e.stopPropagation()}><p><b>${me.cash}</b>{t(l('买完等开门', 'Doors open in'))} {Math.ceil(w.wait)}</p>{PRICE.map(([what, price], k) => { const has = armOf(what) ? me.bag.includes(armOf(what)) : what === 'dot' ? !!me.glass : what.startsWith('helm') ? me.helm > 1 : me.vest > 1; return <button key={what} tabIndex={-1} className={has ? 'has' : ''} disabled={has || me.cash < price} onClick={() => w.buy(what)}>{!touch && <kbd>{k + 1}</kbd>}<span>{t(nameOf(what))}</span><i>{has ? '✓' : `$${price}`}</i></button> })}</div>}
      {shout && !over && (shout.text !== 'hero' && shout.text !== 'ult' && shout.text !== 'crate' ? <p className="war-shout" style={{ '--c': shout.text === 'closing' ? '#5ab4ff' : shout.by ? '#ff5a3a' : '#3a9aff' } as React.CSSProperties}>{t(shout.text === 'closing' ? l('圈开始缩了', 'The ring is closing') : shout.text === 'scout' ? (shout.by ? l('对面叫了侦察机', 'They have a plane up') : l('侦察机来了，九秒内看得见所有人', 'Plane up: nine seconds of seeing everybody')) : shout.text === 'point' ? (shout.by ? l('车到检查点了，往后退着守', 'They reached a stop. Fall back') : l('到检查点了，加 60 秒', 'A stop! Sixty seconds more')) : c ? l(`推到 ${Math.floor(w.score[shout.by])}%，换边`, `${Math.floor(w.score[shout.by])}% of the way. Change ends`) : shout.by ? l('这一局输了', 'Round lost') : l('这一局赢了', 'Round won'))}</p> : shout.text === 'crate' ? <p className="war-shout" style={{ '--c': '#ffb02a' } as React.CSSProperties}><small>{t(l('往光柱那边跑', 'Run for the light'))}</small>{t(l('空投来了', 'A crate is coming down'))}</p> : shout.text === 'hero' ? <p className="war-shout" style={{ '--c': KITS[shout.kit].color } as React.CSSProperties}><small>{t(l('变成了', 'You are now'))}</small>{t(KITS[shout.kit].name)}</p> : <p className={`war-shout cry s${w.men[shout.by].team}`} style={{ '--c': KITS[shout.kit].color } as React.CSSProperties}><small>{t(w.men[shout.by].name)}</small>{t(KITS[shout.kit].cry)}</p>)}
      {on && !over && me.dead > 0 && <p className="war-dead">{mode.again && <b>{Math.ceil(me.dead)}</b>}{me.by >= 0 ? t(l(`被「${w.men[me.by].name.zh}」放倒了`, `${w.men[me.by].name.en} got you`)) : t(l('自己把自己放倒了', 'You got yourself'))}{mode.pay && t(l('，等下一局', '. Wait for the next round'))}</p>}
      {on && !over && (
        <>
          <div className="war-hp"><span>{t(mine ? match.who!.name : kit.name)}{me.low > 0.5 && <small>{t(l('蹲着', 'Low'))}</small>}</span><b>{Math.ceil(me.hp)}<small>/ {kit.hp}</small></b><i style={{ '--k': me.hp / kit.hp } as React.CSSProperties} />{me.up && <i className="shield" style={{ '--k': Math.max(0, me.shield / 450) } as React.CSSProperties} />}{me.extra > 0 && <i className="shield" style={{ '--k': Math.min(1, me.extra / 325) } as React.CSSProperties} />}
            {(me.helm > 0 || me.vest > 0) && <p className="war-worn">{me.helm > 0 && <span style={{ color: TINT[me.helm], '--k': me.helmHp / HELM[me.helm] } as React.CSSProperties}><Icon d={HELMET} /></span>}{me.vest > 0 && <span style={{ color: TINT[me.vest], '--k': me.vestHp / VEST[me.vest] } as React.CSSProperties}><Icon d={JACKET} /></span>}</p>}
          </div>
          {near && <button className="war-take" style={{ '--c': ARMS[armOf(w.near!.what)!].color } as React.CSSProperties} tabIndex={-1} {...(touch ? push('grab') : {})}>{!touch && <kbd>F</kbd>}{t(l(`捡起${near.zh}，放下手里同类的`, `Take ${near.en}, leave yours`))}</button>}
          {!near && w.pad && <button className="war-take" style={{ '--c': KITS[w.pad.kit].color } as React.CSSProperties} tabIndex={-1} {...(touch ? push('grab') : {})}>{!touch && <kbd>F</kbd>}{t(l(`变成${KITS[w.pad.kit].name.zh}`, `Become ${KITS[w.pad.kit].name.en}`))}</button>}
          {!w.near && !w.pad && match.got && w.t - match.got.t < 1.6 && <p className="war-got">+ {t(nameOf(match.got.what))}</p>}
          {w.cheat && powers && <Anybody match={match} touch={touch} />}
          {armed && !me.sky && <div className="war-places">{me.bag.map((a, k) => a && a !== 'fist' && <button key={k} tabIndex={-1} className={k === me.slot ? 'on' : ''} style={{ '--c': ARMS[a].color } as React.CSSProperties} {...(touch ? { onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); me.will.slot = k } } : {})}>{!touch && <kbd>{k + 1}</kbd>}{t(ARMS[a].name)}</button>)}</div>}
          {w.pal && <div className={`war-pal ${w.pal.since < 0.6 ? 'hit' : ''}`} style={{ '--c': w.pal.hue, '--k': Math.max(0, w.pal.cool / w.pal.rest) } as React.CSSProperties}><Pic of={picOf(w.pal.mon)} /><span>{t(w.pal.say)}</span></div>}
          <div className="war-gun">
            {skill(powers ? 'Q' : 'G', t(kit.q.name), me.qs > 0 ? 0 : me.q, kit.q.cool, kit.q.stock ? me.qs : undefined, 'q')}
            {skill(powers ? 'E' : 'H', t(kit.e.name), me.e, kit.e.cool, undefined, 'e')}
            {me.kit === 'ball' && !touch && skill(t(l('空格', 'Space')), t(l('坠击', 'Slam')), me.slam, 6)}
            {me.kit === 'ball' && !touch && skill(t(l('右键', 'RMB')), t(l('抓钩', 'Claw')), me.dash ? 1 : 0, 1)}
            {kit.ult && skill('X', t(mine && match.who!.ult ? match.who!.ult : kit.ult), me.on ? 0 : 1 - me.ult, 1, undefined, 'ult')}
            <p><b>{gun.mag ? me.load > 0 ? '···' : me.ammo : '∞'}</b><small>{gun.mag ? `/ ${magOf(me)}` : ''}</small><span>{t(gun.name)}</span></p>
          </div>
          {touch && (
            <div className="war-pads">
              <button className="fire" aria-label={t(l('开火', 'Fire'))} {...pull}><Icon d={SIGNS.fire} /></button>
              <button className={`aim ${aiming ? 'on' : ''}`} aria-label={t(l('瞄准', 'Aim'))} {...(me.kit === 'ball' ? push('aim') : { onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); me.will.aim = !me.will.aim; setAiming(me.will.aim) } })}><Icon d={me.kit === 'ball' ? 'M4 20 13 11M11 5c5-1 9 3 8 8M13 11l-3-4M13 11l4 3' : SIGNS.aim} /></button>
              <button className="jump" aria-label={t(l('跳', 'Jump'))} {...push('jump')}><Icon d={SIGNS.jump} /></button>
              <button className="load" aria-label={t(l('换弹', 'Reload'))} {...push('load')}><Icon d={SIGNS.load} /></button>
              <button className={`low ${me.will.low ? 'on' : ''}`} aria-label={t(l('蹲下', 'Crouch'))} onPointerDown={(e) => { e.stopPropagation(); me.will.low = !me.will.low }}><Icon d={SIGNS.low} /></button>
              {!powers && ([-1, 1] as const).map((k) => <button key={k} className={`${k < 0 ? 'left' : 'right'} ${me.will.tilt === k ? 'on' : ''}`} aria-label={t(k < 0 ? l('向左探头', 'Lean left') : l('向右探头', 'Lean right'))} onPointerDown={(e) => { e.stopPropagation(); me.will.tilt = me.will.tilt === k ? 0 : k }}><Icon d={k < 0 ? SIGNS.left : SIGNS.right} /></button>)}
              <button className="stop" aria-label={t(l('暂停', 'Pause'))} onClick={pause}><Icon d="M9 6v12M15 6v12" /></button>
            </div>
          )}
          {stick && <div className="war-stick" style={{ left: stick.x, top: stick.y }}><i style={{ transform: `translate(${stick.dx}px, ${stick.dy}px)` }} /></div>}
        </>
      )}
      {coding && <div onPointerDown={(e) => e.stopPropagation()}><Cheat ding={(s) => sfx.ding(s)} onClose={() => setCoding(false)} onRight={() => { w.cheat = true; onCheat(); setCoding(false); sfx.ding('win') }} /></div>}
      {!on && !over && !coding && !phone && (
        <div className="war-card">
          <h2 style={{ color: mode.color }}>{t(mode.name)}</h2>
          <p>{t(mode.rule)}</p>
          {powers && match.who && <div className="war-self"><b>{t(match.who.name)}</b><span>Q {t(KITS[match.who.kit].q.name)}</span><span>E {t(KITS[match.who.kit].e.name)}</span><span>X {t(match.who.ult ?? KITS[match.who.kit].ult ?? l('大招', 'The big one'))}</span></div>}
          {mode.id === 'team' && <div className="war-pick" role="radiogroup" aria-label={t(l('带哪把枪', 'Which gun'))}>{LONG.map((a) => <button key={a} role="radio" aria-checked={(w.then?.arm ?? w.start.arm) === a} onClick={() => { w.recast({ arm: a }); tick((n) => n + 1) }}>{t(ARMS[a].name)}</button>)}</div>}
          <button className="go" autoFocus onClick={start}>{t(w.t > 0 ? l('继续', 'Carry on') : l('开始', 'Start'))}</button>
          {!touch && <dl>{([['WASD', '走', 'Move'], ['Shift', '跑', 'Run'], ['Space', '跳', 'Jump'], ['L', '开火', 'Fire', 1], ['R', '机瞄', 'Sights', 1], ['R', '换弹', 'Reload'], ['C', '蹲', 'Crouch'], ...(powers ? [['Q E', '技能', 'Powers'], ['X', '大招', 'The big one'], ['F', '用胶囊', 'Capsule']] : [['Q E', '左右探头', 'Lean'], ['G H', '手雷 / 打针', 'Grenade / jab'], ['F', '换枪', 'Take'], ['1-4', '换武器', 'Weapons'], ['Z', '下一把', 'Next']]), ['Esc', '暂停', 'Pause']] as [string, string, string, 1?][]).map(([k, zh, en, m], i) => <div key={i}><dt>{m ? <svg viewBox="0 0 24 24" aria-hidden><path d="M7 9a5 5 0 0 1 10 0v6a5 5 0 0 1-10 0ZM12 4v6M7 10h10" /><path className="f" d={k === 'L' ? 'M12 4a5 5 0 0 0-5 5v1h5Z' : 'M12 4a5 5 0 0 1 5 5v1h-5Z'} /></svg> : k}</dt><dd>{t({ zh, en })}</dd></div>)}</dl>}
          {w.cheat && powers ? <Anybody match={match} touch full /> : <button onClick={() => setCoding(true)}>{t(l('特殊指令', 'Special command'))}{!touch && <kbd>⌘K</kbd>}</button>}
          <div className="war-who"><button onClick={() => onPhone('swap')}>{t(l('选人', 'Be somebody else'))}{!touch && <kbd>[</kbd>}</button><button onClick={() => onPhone('dial')}>{t(l('输口令', 'Say the word'))}{!touch && <kbd>]</kbd>}</button></div>
          <button onClick={onLeave}>{t(l('退出这一场', 'Leave this match'))}</button>
        </div>
      )}
      {over && (
        <div className="war-card">
          <h2 className={won ? 'won' : ''}>{mode.alone ? t(won ? l('大吉大利，今晚吃鸡！', 'Winner. Chicken for dinner!') : l(`第 ${w.place} 名`, `Number ${w.place}`)) : <>{t(won ? l('赢了！', 'You won!') : w.score[0] < w.score[1] ? l('输了', 'You lost') : l('打平了', 'A draw'))} <span>{Math.floor(w.score[0])} : {Math.floor(w.score[1])}</span></>}</h2>
          <div className="war-table">{rows.map((r, s) => <ol key={s} className={mode.alone ? '' : `s${s}`}>{r.map((m) => <li key={m.n} className={m.n ? '' : 'me'}><b>{t(m.name)}</b><span>{m.down}</span><span>{m.downs}</span></li>)}</ol>)}</div>
          {mode.dare && won ? <button className="go" autoFocus onClick={onLeave}>{t(l('回去拿火种', 'Back for the spark'))}</button> : <><button className="go" autoFocus onClick={onAgain}>{t(l('再来一局', 'Again'))}</button><button onClick={onLeave}>{t(l('退出', 'Leave'))}</button></>}
        </div>
      )}
    </div>
  )
}
/** which way the cart is, wherever you look, and how far */
function CartSign({ match }: { match: Match }) {
  const { me, cart: c } = match.war
  const d = Math.hypot(c!.x - me.x, c!.z - me.z)
  if (d < 6.5) return null
  const a = Math.atan2(c!.x - me.x, c!.z - me.z) - me.yaw
  const off = Math.atan2(Math.sin(a), Math.cos(a))
  return <div className={`war-sign ${Math.abs(off) > 0.6 ? 'side' : ''}`} style={{ left: `${50 - Math.max(-1, Math.min(1, off / 0.95)) * 42}%` }} aria-hidden><Icon d="M4 8h13l-1.500 7h-10ZM8 18.500h.1M14 18.500h.1M17 8l3-3" /><span>{Math.round(d)} m</span></div>
}
/** where the walls are: drawn once, and only turned and moved after that */
const Walls = memo(({ at }: { at: Ground }) => <>{at.boxes.map((b, i) => b.k === 'cart' ? null : <rect key={i} x={-b.x - b.w / 2} y={-b.z - b.d / 2} width={b.w} height={b.d} fill={b.k === 'tree' ? '#3f7a3a' : b.k === 'wall' || b.k === 'house' ? '#f0dcb8' : b.k === 'steel' ? '#7ab0d8' : '#b8a88a'} />)}</>)
/** top left, you in the middle and looking up: walls, your own side, the ring. The other side only when a plane is up */
function Chart({ match }: { match: Match }) {
  const w = match.war
  const { me, at, zone: z } = w
  const far = w.ship ? 64 : me.sky ? 44 : w.mode.alone ? 30 : 20
  const [hx, hz] = at.half
  return (
    <svg className="war-chart" viewBox={`${-far} ${-far} ${far * 2} ${far * 2}`} aria-hidden>
      <g transform={`rotate(${(me.yaw * 180) / Math.PI}) translate(${me.x} ${me.z})`}>
        <rect x={-hx} y={-hz} width={hx * 2} height={hz * 2} fill="rgba(40, 60, 44, 0.75)" />
        <Walls at={at} />
        {w.cart && <><polyline points={at.way.map(([x, z]) => `${-x},${-z}`).join(' ')} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="0.8" strokeDasharray="1.6 1.2" /><rect x={-w.cart.x - 1.7} y={-w.cart.z - 1.2} width="3.4" height="2.4" fill="#ffd23a" /></>}
        {z && <><circle cx={-z.x} cy={-z.z} r={z.r} fill="none" stroke="#5ab4ff" strokeWidth="1" /><circle cx={-z.next[0]} cy={-z.next[1]} r={z.next[2]} fill="none" stroke="#fff" strokeWidth="0.7" strokeDasharray="2 1.4" /></>}
        {w.ship && <><path d={`M${-w.ship.from[0]} ${-w.ship.from[1]}L${-w.ship.to[0]} ${-w.ship.to[1]}`} stroke="#c79bff" strokeWidth="0.8" strokeDasharray="2 2" /><circle cx={-w.ship.x} cy={-w.ship.z} r="2.4" fill="#c79bff" /></>}
        {w.crate && <circle cx={-w.crate.x} cy={-w.crate.z} r="1.4" fill="#ffb02a" />}
        {w.men.map((m) => !m.bot || m.dead || (m.team && w.scout[0] < w.t && m.shot > 0.5) ? null : <circle key={m.n} cx={-m.x} cy={-m.z} r="1" fill={m.team ? '#ff5a3a' : '#6ab8ff'} />)}
      </g>
      <path d={`M0 ${-far * 0.09}L${far * 0.055} ${far * 0.06}L0 ${far * 0.025}L${-far * 0.055} ${far * 0.06}Z`} fill="#fff" />
    </svg>
  )
}
/** how much slower to look through this one */
const closer = (m: Man) => (gunOf(m).melee || m.kit === 'ball' ? 1 : zoomOf(m) / 62)
const nextGun = (w: Match['war']) => { const now = w.me.bag[w.me.slot] ?? 'fist'; w.become(w.me.kit === 'trooper' ? ARMS_IDS[(ARMS_IDS.indexOf(now) + 1) % ARMS_IDS.length] : now) }
/** for those who know the keys: be any of them, have any of these */
function Anybody({ match, touch, full = false }: { match: Match; touch: boolean; full?: boolean }) {
  const { t } = useLocale()
  const w = match.war
  const [open, setOpen] = useState(full)
  const pick = (k: KitId | ArmId) => (e: React.PointerEvent) => { e.stopPropagation(); w.become(k); if (!full) setOpen(false) }
  if (touch && !open) return <button className="war-any" aria-label={t(l('换英雄', 'Be somebody else'))} onPointerDown={(e) => { e.stopPropagation(); setOpen(true) }}><Icon d="M12 2.500 14.300 9 21 9.300 15.700 13.400 17.600 20 12 16.200 6.400 20 8.300 13.400 3 9.300 9.700 9Z" /></button>
  return (
    <div className={`war-all ${full ? 'full' : ''} ${touch ? 'tap' : ''}`} onPointerDown={(e) => e.stopPropagation()}>
      {ANYBODY.map((k, i) => <button key={k} className={w.me.kit === k ? 'on' : ''} style={{ '--c': KITS[k].color } as React.CSSProperties} tabIndex={full ? 0 : -1} onPointerDown={pick(k)}>{!touch && <kbd>{i + 1}</kbd>}{t(KITS[k].name)}</button>)}
      {touch ? ARMS_IDS.map((k) => <button key={k} className={w.me.kit === 'trooper' && w.me.bag[w.me.slot] === k ? 'on' : ''} style={{ '--c': ARMS[k].color } as React.CSSProperties} onPointerDown={pick(k)}>{t(ARMS[k].name)}</button>) : <button className={w.me.kit === 'trooper' ? 'on' : ''} style={{ '--c': '#c8d08a' } as React.CSSProperties} tabIndex={-1}><kbd>G</kbd>{t(l('换枪', 'Next gun'))}</button>}
    </div>
  )
}
