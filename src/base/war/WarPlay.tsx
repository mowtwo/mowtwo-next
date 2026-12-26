import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { Sfx } from '../sfx'
import { l } from '../cast'
import Cheat from '../Cheat'
import { type ArmId, ARMS, ARMS_IDS, armOf, HELM, nameOf, TINT, VEST } from './arms'
import { HEROES, type KitId, KITS } from './kits'
import type { Match } from './match'
import { glassy, gunOf, magOf, type Man, type News, zoomOf } from './war'
import './war.css'

/** The glass in front of your eyes, and everything your hands do. */
const MOVES: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }
const HOLD: Record<string, 'jump' | 'run' | 'load' | 'q' | 'e' | 'ult' | 'grab' | 'swap'> = { Space: 'jump', ShiftLeft: 'run', ShiftRight: 'run', KeyR: 'load', KeyQ: 'q', KeyE: 'e', KeyX: 'ult', KeyF: 'grab', KeyZ: 'swap' }
/** how deep each one sounds */
const DEEP: Record<KitId, number> = { trooper: 1.15, flash: 0.65, vet: 0.85, hammer: 1.6, blade: 0.7, comet: 1.7, scope: 1.9, ball: 0.7 }
/** who you can be, once you know the keys: by number */
const ANYBODY: KitId[] = [...HEROES, 'ball']
const HELMET = 'M4 14a8 8 0 0 1 16 0v2h-4l-1-3H9l-1 3H4Z'
const JACKET = 'M8 4 5 6v13h14V6l-3-2c-1 3-7 3-8 0ZM12 8v11'
const SIGNS = {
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

  // what you hear, from where it is
  useEffect(() => {
    const side = (x: number, z: number) => { const [dx, dz] = [x - me.x, z - me.z]; const d = Math.hypot(dx, dz); return { d, pan: d < 0.5 ? 0 : -(dx * Math.cos(me.yaw) - dz * Math.sin(me.yaw)) / d } }
    match.hear = (n: News) => {
      if (n.k === 'shot' || n.k === 'throw' || n.k === 'swing') { if ('more' in n) return; const m = w.men[n.by]; const { d, pan } = side(m.x, m.z); if (n.k === 'swing') { if (d < 8) sfx.hit(0) } else sfx.bang(gunOf(m).deep ?? DEEP[m.kit], n.by ? 0.34 / (1 + d * 0.22) : 0.55, n.by ? pan : 0) }
      else if (n.k === 'boom') { const { d, pan } = side(n.at.x, n.at.z); sfx.bang(n.soft ? 1.6 : 3, 1 / (1 + d * 0.12), pan) }
      else if (n.k === 'mark') sfx.tone(n.head ? 1760 : 1175, 0.06, 0.5)
      else if (n.k === 'ouch') sfx.hit(1)
      else if (n.k === 'down') { if (n.by === 0 && n.who !== 0) sfx.ding('mark'); if (n.who === 0) sfx.ding('back') }
      else if (n.k === 'hero' && n.who === 0) sfx.ding('morph')
      else if (n.k === 'took' && n.by === 0) sfx.ding(armOf(n.what) ? 'clang' : 'pop')
      else if (n.k === 'crate') sfx.ding('launch')
      else if (n.k === 'landed') { const { d, pan } = side(n.at.x, n.at.z); sfx.bang(2.4, 0.7 / (1 + d * 0.1), pan) }
      else if (n.k === 'ult') sfx.ding('launch')
      else if (n.k === 'tick') { if (n.n) sfx.ding('pick'); else sfx.ding('horn') }
      else if (n.k === 'over') sfx.ding(w.score[0] >= w.score[1] ? 'win' : 'miss')
      else if ('by' in n && n.by === 0) { const s = ({ load: 'pop', blink: 'rift', rewind: 'whirr', dash: 'launch', shield: 'clang', back: 'clang', jet: 'launch', hook: 'swing', heal: 'plant', jump: 'boing', swap: 'pop', slam: 'clang' } as const)[n.k as 'load']; if (s) sfx.ding(s) }
      else if (n.k === 'clink') { if (side(n.at.x, n.at.z).d < 9) sfx.tone(2600, 0.09, 0.35) }
    }
    return () => { match.hear = () => {} }
  }, [match, me, sfx, w])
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
  const pause = useCallback(() => { match.live = false; Object.assign(me.will, { x: 0, z: 0, fire: false, aim: false, run: false, jump: false, load: false, q: false, e: false, ult: false, grab: false, swap: false }); setOn(false); setAiming(false) }, [match, me])
  useEffect(() => {
    const down = new Set<string>()
    const since = new Map<string, number>()
    const late = new Map<string, number>()
    const go = () => { let [x, z] = [0, 0]; for (const k of down) if (k in MOVES) { x += MOVES[k][0]; z += MOVES[k][1] } me.will.x = x; me.will.z = z }
    const key = (e: KeyboardEvent) => {
      if (typing.current) return
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyK' || e.key.toLowerCase() === 'k')) { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'keydown' && !e.repeat && w.phase !== 'over') { pause(); if (document.pointerLockElement) document.exitPointerLock(); setCoding(true) } return }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const was = e.type === 'keydown'
      // everything else on the board belongs to the base, and the base is not here
      const mine = e.code in MOVES || e.code in HOLD || e.code === 'Tab'
      if (e.code === 'BracketLeft' || e.code === 'BracketRight') { e.preventDefault(); e.stopImmediatePropagation(); if (was && !e.repeat && w.phase !== 'over') { pause(); if (document.pointerLockElement) document.exitPointerLock(); onPhone(e.code === 'BracketLeft' ? 'swap' : 'dial') } return }
      if (!match.live && e.code !== 'Escape' && !(e.code in MOVES)) { if (e.code !== 'Enter' && e.code !== 'Space' && e.code !== 'Tab') e.stopImmediatePropagation(); return }
      if (mine || e.code === 'Escape') e.preventDefault()
      e.stopImmediatePropagation()
      if (e.code === 'Escape') { if (was && match.live) pause(); return }
      if (!match.live) return
      if (/^Digit[1-9]$/.test(e.code)) { if (was && !e.repeat) { const n = Number(e.code[5]) - 1; if (w.cheat) { if (ANYBODY[n]) w.become(ANYBODY[n]) } else if (n < 2 && n !== me.slot) tap('swap') } return }
      if (e.code === 'KeyG') { if (was && w.cheat) nextGun(w); return }
      if (e.code in MOVES) { if (was) down.add(e.code); else down.delete(e.code); go() } else if (e.code in HOLD) {
        // a quick tap stays down until somebody has had time to see it
        const k = HOLD[e.code]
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
  }, [match, me, touch, w, pause, onPhone])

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
  const other = me.kit === 'trooper' ? me.bag[me.slot ? 0 : 1] : null
  const shout = match.shout && w.t - match.shout.t < 2.4 ? match.shout : null
  const low = me.dead ? 0 : Math.max(0, 1 - me.hp / (kit.hp * 0.45))
  const time = `${Math.floor(Math.ceil(w.left) / 60)}:${String(Math.ceil(w.left) % 60).padStart(2, '0')}`
  const skill = (key: string, name: string, wait: number, of: number, stock?: number, use?: 'q' | 'e' | 'ult') => (
    <button key={key} className={`war-skill ${wait > 0 ? 'wait' : ''} ${use === 'ult' && wait <= 0 ? 'full' : ''}`} style={{ '--k': of ? Math.min(1, wait / of) : 0 } as React.CSSProperties} aria-label={name} tabIndex={-1} {...(touch && use ? push(use) : {})}>
      <b>{use === 'ult' && wait > 0 ? `${Math.floor((1 - wait) * 100)}%` : wait > 0 ? Math.ceil(wait) : touch ? key : ''}{wait <= 0 && !touch ? key : ''}</b><small>{name}</small>{stock !== undefined && <i>{stock}</i>}
    </button>
  )
  const rows = [0, 1].map((s) => w.men.filter((m) => m.team === s).sort((a, b) => b.down - a.down))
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
      <div className="war-top" role="status"><b>{w.score[0]}</b><span>{w.phase === 'count' ? t(l('准备', 'Ready')) : time}<small>{t(l(`先到 ${w.to}`, `First to ${w.to}`))}</small></span><b>{w.score[1]}</b></div>
      <ul className="war-feed">{match.feed.filter((f) => w.t - f.t < 6).map((f) => <li key={f.id} className={f.by === 0 || f.who === 0 ? 'me' : ''}><b className={`s${w.men[f.by].team}`}>{t(w.men[f.by].name)}</b><span>{f.head ? '◎' : '›'} {t(f.how)}</span><b className={`s${w.men[f.who].team}`}>{t(w.men[f.who].name)}</b></li>)}</ul>
      {w.phase === 'count' && on && <p className="war-count" key={Math.ceil(3 - w.t)}>{Math.max(1, Math.ceil(3 - w.t))}</p>}
      {shout && !over && (shout.text === 'crate' ? <p className="war-shout" style={{ '--c': '#ffb02a' } as React.CSSProperties}><small>{t(l('往光柱那边跑', 'Run for the light'))}</small>{t(l('空投来了', 'A crate is coming down'))}</p> : shout.text === 'hero' ? <p className="war-shout" style={{ '--c': KITS[shout.kit].color } as React.CSSProperties}><small>{t(l('变成了', 'You are now'))}</small>{t(KITS[shout.kit].name)}</p> : <p className={`war-shout cry s${w.men[shout.by].team}`} style={{ '--c': KITS[shout.kit].color } as React.CSSProperties}><small>{t(w.men[shout.by].name)}</small>{t(KITS[shout.kit].cry)}</p>)}
      {on && !over && me.dead > 0 && <p className="war-dead"><b>{Math.ceil(me.dead)}</b>{me.by >= 0 ? t(l(`被「${w.men[me.by].name.zh}」放倒了`, `${w.men[me.by].name.en} got you`)) : t(l('自己把自己放倒了', 'You got yourself'))}</p>}
      {on && !over && (
        <>
          <div className="war-hp"><span>{t(kit.name)}</span><b>{Math.ceil(me.hp)}<small>/ {kit.hp}</small></b><i style={{ '--k': me.hp / kit.hp } as React.CSSProperties} />{me.up && <i className="shield" style={{ '--k': Math.max(0, me.shield / 450) } as React.CSSProperties} />}{me.extra > 0 && <i className="shield" style={{ '--k': Math.min(1, me.extra / 325) } as React.CSSProperties} />}
            {(me.helm > 0 || me.vest > 0) && <p className="war-worn">{me.helm > 0 && <span style={{ color: TINT[me.helm], '--k': me.helmHp / HELM[me.helm] } as React.CSSProperties}><Icon d={HELMET} /></span>}{me.vest > 0 && <span style={{ color: TINT[me.vest], '--k': me.vestHp / VEST[me.vest] } as React.CSSProperties}><Icon d={JACKET} /></span>}</p>}
          </div>
          {w.near && <button className="war-take" style={{ '--c': ARMS[armOf(w.near.what)!].color } as React.CSSProperties} tabIndex={-1} {...(touch ? push('grab') : {})}>{!touch && <kbd>F</kbd>}{t(l(`换成 ${nameOf(w.near.what).zh}`, `Swap for ${nameOf(w.near.what).en}`))}</button>}
          {!w.near && match.got && w.t - match.got.t < 1.6 && <p className="war-got">+ {t(nameOf(match.got.what))}</p>}
          {w.cheat && <Anybody match={match} touch={touch} />}
          <div className="war-gun">
            {skill('Q', t(kit.q.name), me.qs > 0 ? 0 : me.q, kit.q.cool, kit.q.stock ? me.qs : undefined, 'q')}
            {skill('E', t(kit.e.name), me.e, kit.e.cool, undefined, 'e')}
            {me.kit === 'ball' && !touch && skill(t(l('空格', 'Space')), t(l('坠击', 'Slam')), me.slam, 6)}
            {me.kit === 'ball' && !touch && skill(t(l('右键', 'RMB')), t(l('抓钩', 'Claw')), me.dash ? 1 : 0, 1)}
            {kit.ult && skill('X', t(kit.ult), me.on ? 0 : 1 - me.ult, 1, undefined, 'ult')}
            <p><b>{gun.mag ? me.load > 0 ? '···' : me.ammo : '∞'}</b><small>{gun.mag ? `/ ${magOf(me)}` : ''}</small><span>{t(gun.name)}</span>{other && <em>{!touch && <kbd>Z</kbd>}{t(ARMS[other].name)}</em>}</p>
          </div>
          {touch && (
            <div className="war-pads">
              <button className="fire" aria-label={t(l('开火', 'Fire'))} {...pull}><Icon d={SIGNS.fire} /></button>
              <button className={`aim ${aiming ? 'on' : ''}`} aria-label={t(l('瞄准', 'Aim'))} {...(me.kit === 'ball' ? push('aim') : { onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); me.will.aim = !me.will.aim; setAiming(me.will.aim) } })}><Icon d={me.kit === 'ball' ? 'M4 20 13 11M11 5c5-1 9 3 8 8M13 11l-3-4M13 11l4 3' : SIGNS.aim} /></button>
              <button className="jump" aria-label={t(l('跳', 'Jump'))} {...push('jump')}><Icon d={SIGNS.jump} /></button>
              <button className="load" aria-label={t(l('换弹', 'Reload'))} {...push('load')}><Icon d={SIGNS.load} /></button>
              {other && <button className="swap" aria-label={t(l('换另一把枪', 'The other gun'))} {...push('swap')}><Icon d="M4 9h13l-3-3M20 15H7l3 3" /></button>}
              <button className="stop" aria-label={t(l('暂停', 'Pause'))} onClick={pause}><Icon d="M9 6v12M15 6v12" /></button>
            </div>
          )}
          {stick && <div className="war-stick" style={{ left: stick.x, top: stick.y }}><i style={{ transform: `translate(${stick.dx}px, ${stick.dy}px)` }} /></div>}
        </>
      )}
      {coding && <div onPointerDown={(e) => e.stopPropagation()}><Cheat ding={(s) => sfx.ding(s)} onClose={() => setCoding(false)} onRight={() => { w.cheat = true; onCheat(); setCoding(false); sfx.ding('win') }} /></div>}
      {!on && !over && !coding && !phone && (
        <div className="war-card">
          <h2>{t(l('彩弹战场', 'The paint yard'))}</h2>
          <p>{t(l('四对四，先放倒 25 个的一边赢。地上的枪、头盔、护甲走过去就捡，胶囊能变英雄，光柱下面是空投。', 'Four a side, first to 25. Walk over guns and armour to take them, a capsule makes you a hero, the light marks a crate.'))}</p>
          <button className="go" autoFocus onClick={start}>{t(w.t > 0 ? l('继续', 'Carry on') : l('开始', 'Start'))}</button>
          {!touch && <dl>{([['WASD', '走', 'Move'], ['Shift', '跑', 'Run'], ['Space', '跳', 'Jump'], ['L', '开火', 'Fire', 1], ['R', '机瞄', 'Sights', 1], ['R', '换弹', 'Reload'], ['Q E', '技能', 'Skills'], ['X', '大招', 'The big one'], ['F', '换枪', 'Take'], ['Z', '另一把', 'Other gun'], ['Esc', '暂停', 'Pause']] as [string, string, string, 1?][]).map(([k, zh, en, m], i) => <div key={i}><dt>{m ? <svg viewBox="0 0 24 24" aria-hidden><path d="M7 9a5 5 0 0 1 10 0v6a5 5 0 0 1-10 0ZM12 4v6M7 10h10" /><path className="f" d={k === 'L' ? 'M12 4a5 5 0 0 0-5 5v1h5Z' : 'M12 4a5 5 0 0 1 5 5v1h-5Z'} /></svg> : k}</dt><dd>{t({ zh, en })}</dd></div>)}</dl>}
          {w.cheat ? <Anybody match={match} touch full /> : <button onClick={() => setCoding(true)}>{t(l('特殊指令', 'Special command'))}{!touch && <kbd>⌘K</kbd>}</button>}
          <div className="war-who"><button onClick={() => onPhone('swap')}>{t(l('选人', 'Be somebody else'))}{!touch && <kbd>[</kbd>}</button><button onClick={() => onPhone('dial')}>{t(l('输口令', 'Say the word'))}{!touch && <kbd>]</kbd>}</button></div>
          <button onClick={onLeave}>{t(l('不打了，回去', 'Leave'))}</button>
        </div>
      )}
      {over && (
        <div className="war-card">
          <h2 className={w.score[0] >= w.score[1] ? 'won' : ''}>{t(w.score[0] > w.score[1] ? l('赢了！', 'You won!') : w.score[0] < w.score[1] ? l('输了', 'You lost') : l('打平了', 'A draw'))} <span>{w.score[0]} : {w.score[1]}</span></h2>
          <div className="war-table">{rows.map((r, s) => <ol key={s} className={`s${s}`}>{r.map((m) => <li key={m.n} className={m.n ? '' : 'me'}><b>{t(m.name)}</b><span>{m.down}</span><span>{m.downs}</span></li>)}</ol>)}</div>
          <button className="go" autoFocus onClick={onAgain}>{t(l('再来一局', 'Again'))}</button>
          <button onClick={onLeave}>{t(l('回去', 'Leave'))}</button>
        </div>
      )}
    </div>
  )
}
/** how much slower to look through this one */
const closer = (m: Man) => (gunOf(m).melee || m.kit === 'ball' ? 1 : zoomOf(m) / 62)
const nextGun = (w: Match['war']) => { const now = w.me.bag[w.me.slot] ?? 'rifle'; w.become(w.me.kit === 'trooper' ? ARMS_IDS[(ARMS_IDS.indexOf(now) + 1) % ARMS_IDS.length] : now) }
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
