import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { Game } from './game'
import { GEAR } from './gear'
import { type Mon } from './mon'
import { picOf } from './PalsPanel'
import { Pic } from './pics'
import { type Call, CAR, COURSES, FORFEIT, PLACES, RACERS } from './race'
import { STRETCHES } from './town'
import { COURSE_OF, nextTurn, type Track, TRACKS } from './tracks'
import './race.css'

const line = (c: [number, number][]) => `M${c.filter((_, i) => i % 3 === 0).map(([x, z]) => `${x.toFixed(1)} ${z.toFixed(1)}`).join('L')}Z`
const ROADS = [...COURSES.map(line), ...STRETCHES.map(({ a, b }) => `M${a.join(' ')}L${b.join(' ')}`)]
/** a whole course, fitted into the round window */
const CHART = Object.fromEntries(TRACKS.map((k) => {
  const [xs, zs] = [k.at.map((p) => p[0]), k.at.map((p) => p[1])]
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
  const s = 80 / Math.hypot(x1 - x0, z1 - z0)
  return [k.id, { d: line(k.at).slice(0, k.loop ? undefined : -1), s, move: `scale(${s}) translate(${-(x0 + x1) / 2} ${-(z0 + z1) / 2})` }]
})) as Record<Track['id'], { d: string; s: number; move: string }>
/** a bend as a co-driver would draw it: the tighter it is, the further round the arrow goes */
const BEND = { 1: 'M9 21V11a4 4 0 0 1 8 0v7M13.500 15l3.500 3.500L20.500 15', 2: 'M8 21v-8a5 5 0 0 1 5-5h5M15 4.500L18.500 8 15 11.500', 3: 'M8 21v-7l8-8M10.500 5.500H16.500V11.500', 4: 'M10 21v-9l4.500-6M10 6.500l5-1.500 1 5', 5: 'M11 21v-9l2-7M9 8.500l4-4 3 4.500' }
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
/** the map in the corner, the needle, the phone, and how you are doing */
export function RaceHud({ game, touch, near, owned, cash, pal, onTrick, onQuit, onUse, onAnswer }: { game: Game; touch: boolean; near: string | null; owned: number; /** what there is to lose */ cash: number; pal: Mon | null; onTrick: () => void; onQuit: () => void; onUse: () => void; onAnswer: (yes: boolean) => void }) {
  const { t } = useLocale()
  const g = game.race
  const [map, dots, goal, kmh, tank] = [useRef<SVGGElement>(null), useRef<SVGGElement>(null), useRef<SVGCircleElement>(null), useRef<HTMLElement>(null), useRef<HTMLElement>(null)]
  const [s, set] = useState({ mode: 'free' as string, count: 0, lap: 1, first: true, track: null as Track['id'] | null, turn: null as { way: number; grade: 1 | 2 | 3 | 4 | 5; left: number; name?: string } | null, slow: true, bar: 0, rest: 0, gave: false, won: false, rival: '', left: 0, ask: '', call: null as Call | null, job: null as Call | null, car: g.car as string })
  const key = useRef('')
  useEffect(() => {
    const id = window.setInterval(() => {
      const r = game.race
      const k0 = r.track
      const up = k0 && (r.mode === 'race' || r.mode === 'count') ? nextTurn(k0, r.mine) : null
      const close = r.mode === 'free' ? r.racers.find((q) => Math.hypot(q.x - r.x, q.z - r.z) < 8 && !q.cool) : undefined
      const now = { mode: r.mode, count: r.mode === 'count' ? 3 - Math.floor(r.t) : 0, lap: k0?.loop ? Math.min(k0.laps, 1 + Math.max(0, Math.floor(r.mine / k0.at.length))) : 1, first: r.mine >= r.theirs, track: k0?.id ?? null, turn: up && { way: up.turn.way, grade: up.turn.grade, left: Math.round(up.left / 5) * 5, name: up.turn.name && t(up.turn.name) }, slow: Math.abs(r.speed) < 2.5, bar: Math.max(0, Math.ceil((r.barred - Date.now()) / 1000)), rest: Math.ceil(r.rest), gave: r.mode === 'end' && !r.won && r.theirs < (k0?.total ?? 0), won: r.won, rival: r.rival?.id ?? '', left: r.job ? Math.ceil(r.job.left) : 0, ask: close?.id ?? '', call: r.call, job: r.job?.call ?? null, car: r.car }
      const k = JSON.stringify({ ...now, call: now.call?.to, job: now.job?.to })
      if (k !== key.current) { key.current = k; set(now) }
      if (!k0) map.current?.setAttribute('transform', `rotate(${(r.yaw * 180) / Math.PI + 180}) translate(${-r.x} ${-r.z})`)
      r.racers.forEach((q, i) => { const e = dots.current?.children[i]; e?.setAttribute('cx', String(q.x)); e?.setAttribute('cy', String(q.z)) })
      if (goal.current) {
        const p = r.job && !k0 ? PLACES[r.job.call.to] : null
        goal.current.style.display = p ? '' : 'none'
        if (p) {
          // off the edge of the map it stays on the rim
          const [dx, dz] = [p.x - r.x, p.z - r.z]
          const k = Math.min(1, 42 / Math.max(1, Math.hypot(dx, dz)))
          goal.current.setAttribute('cx', String(r.x + dx * k))
          goal.current.setAttribute('cy', String(r.z + dz * k))
        }
      }
      if (k0) { me.current?.setAttribute('cx', String(r.x)); me.current?.setAttribute('cy', String(r.z)); if (r.rival) { foe.current?.setAttribute('cx', String(r.rival.x)); foe.current?.setAttribute('cy', String(r.rival.z)) } }
      if (kmh.current) kmh.current.textContent = String(Math.round(Math.abs(r.speed) * 5.2))
      if (tank.current) tank.current.style.transform = `scaleX(${r.nitro})`
    }, 50)
    return () => { window.clearInterval(id); game.leap = false; game.run = false }
  }, [game, map, dots, goal, kmh, tank])
  const me = useRef<SVGCircleElement>(null)
  const foe = useRef<SVGCircleElement>(null)
  const [asking, setAsking] = useState(false)
  const racing = s.mode === 'race' || s.mode === 'count'
  const chart = s.track && CHART[s.track]
  const track = TRACKS.find((k) => k.id === s.track)
  // X asks, X again does it; anything else carries on
  useEffect(() => {
    if (!racing) return setAsking(false)
    const down = (e: KeyboardEvent) => { if (e.code !== 'KeyX' || e.repeat || e.ctrlKey || e.metaKey) return; if (asking) { setAsking(false); onQuit() } else setAsking(true) }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [racing, asking, onQuit])
  useEffect(() => { if (!asking) return; const id = window.setTimeout(() => setAsking(false), 5000); return () => window.clearTimeout(id) }, [asking])
  const who = RACERS.find((r) => r.id === s.rival)
  const ask = RACERS.find((r) => r.id === s.ask)
  const hold = (what: 'leap' | 'run', on: boolean) => (e: React.PointerEvent) => { e.preventDefault(); if (on) (e.currentTarget as Element).setPointerCapture(e.pointerId); game[what] = on }
  const pad = (what: 'leap' | 'run') => ({ onPointerDown: hold(what, true), onPointerUp: hold(what, false), onPointerCancel: hold(what, false), onContextMenu: (e: React.MouseEvent) => e.preventDefault() })
  return (
    <>
      <svg className="race-map" viewBox="-50 -50 100 100" aria-hidden>
        <circle className="land" r="48" />
        <clipPath id="race-clip"><circle r="47" /></clipPath>
        {chart ? (
          <g transform={chart.move} className="chart">
            <path d={chart.d} style={{ strokeWidth: 6.5 / chart.s }} />
            <path className="thin" d={chart.d} style={{ strokeWidth: 1 / chart.s }} />
            <circle className="foe" ref={foe} r={3.4 / chart.s} style={{ strokeWidth: 0.7 / chart.s }} />
            <circle className="me" ref={me} r={4 / chart.s} style={{ strokeWidth: 0.9 / chart.s }} />
          </g>
        ) : <><g clipPath="url(#race-clip)">
          <g ref={map}>
            {ROADS.map((d) => <path key={d.slice(0, 20)} d={d} />)}
            <rect className="here" x="-45" y="14" width="5" height="5" />
            <g ref={dots}>{RACERS.map((r) => <circle key={r.id} r="3" className={r.id === s.rival ? 'foe' : g.beaten.has(r.id) ? 'done' : ''} />)}</g>
            <circle className="goal" ref={goal} r="4.500" />
          </g>
        </g>
        <path className="you" d="M0-6L4.500 5 0 2.500-4.500 5Z" /></>}
      </svg>
      <p className="race-dash"><b ref={kmh}>0</b><small>km/h</small><i aria-hidden><i ref={tank} /></i><span>{t(game.own ? GEAR[game.own].name : CAR[s.car as keyof typeof CAR].name)}{owned > 1 && s.mode === 'free' ? ` · ${owned}/${RACERS.length + 1}` : ''}</span></p>
      {s.mode === 'race' && s.turn && (
        <p className={`race-turn ${s.turn.left === 0 ? 'now' : ''}`}>
          <svg viewBox="0 0 28 26" aria-hidden style={{ transform: s.turn.way < 0 ? 'scaleX(-1)' : undefined }}><path d={BEND[s.turn.grade]} /></svg>
          <span><b>{s.turn.left === 0 ? t(s.turn.way < 0 ? { en: 'Left', zh: '左弯' } : { en: 'Right', zh: '右弯' }) : `${s.turn.left} m`}</b>{s.turn.name ?? t(s.turn.grade === 1 ? { en: 'Hairpin', zh: '发卡弯' } : s.turn.grade < 4 ? { en: 'Tight', zh: '急弯' } : { en: 'Gentle', zh: '缓弯' })}</span>
        </p>
      )}
      {racing && !asking && <button className="race-quit" onClick={(e) => { e.currentTarget.blur(); setAsking(true) }}>{t({ en: 'Give up', zh: '认输' })}{!touch && <kbd>X</kbd>}</button>}
      {racing && asking && (
        <div className="race-sure" role="alert">
          <p>{t(cash >= FORFEIT[TRACKS.indexOf(track!)] ? { en: `Give up? It costs ${FORFEIT[TRACKS.indexOf(track!)]} M2 Coin`, zh: `认输要赔 ${FORFEIT[TRACKS.indexOf(track!)]} M2 Coin` } : { en: `Give up? You have ${cash}: they take it all, and you sit out three minutes`, zh: `你只剩 ${cash} M2 Coin，会全部赔掉，还要禁赛 3 分钟` })}</p>
          <button onClick={onQuit}>{t({ en: 'Give up', zh: '认输' })}{!touch && <kbd>X</kbd>}</button>
          <button onClick={() => setAsking(false)}>{t({ en: 'Race on', zh: '接着跑' })}</button>
        </div>
      )}
      {pal && s.mode !== 'end' && s.mode !== 'meet' && g.pal && (
        <button className="race-pal" disabled={s.rest > 0} title={`${t(g.pal.name)}: ${t(g.pal.does)} · ${t(g.pal.always)}`} aria-label={t(g.pal.name)} onClick={(e) => { e.currentTarget.blur(); onTrick() }}><Pic of={picOf(pal)} />{s.rest > 0 ? <b>{s.rest}</b> : !touch && <kbd>U</kbd>}<span>{t(g.pal.name)}</span></button>
      )}
      {s.mode === 'free' && s.bar > 0 && <p className="race-bar">{t({ en: 'Barred from racing', zh: '禁赛中' })}<b>{clock(s.bar * 1000)}</b></p>}
      {racing && <p className="race-lap"><b>{s.first ? 1 : 2}</b><small>/2</small><span>{track && (track.loop && track.laps > 1 ? t({ en: `Lap ${s.lap} of ${track.laps}`, zh: `第 ${s.lap} 圈，共 ${track.laps} 圈` }) : t(track.name))}</span></p>}
      {s.mode === 'meet' && who && <div className="race-meet" role="status"><b aria-hidden>!</b><p>{t(who.name)}</p><h2>{t(who.meet)}</h2><small>{t(TRACKS[COURSE_OF[who.id]].name)}{t({ en: ' · ', zh: ' · ' })}{t(TRACKS[COURSE_OF[who.id]].note)}</small></div>}
      {s.count > 0 && <p key={s.count} className="race-count" role="status">{s.count}</p>}
      {s.mode === 'end' && who && (
        <div className="race-end" role="status">
          <h2>{t(s.won ? { en: 'You won!', zh: '你赢了！' } : s.gave ? { en: 'You gave up', zh: '你认输了' } : { en: 'Second. Out of two', zh: '第二名。一共两个人' })}</h2>
          <p>{t(who.name)}{t({ en: ': ', zh: '：' })}{t(s.won ? who.lost : who.won)}</p>
          {s.won && <p className="race-prize">{t({ en: `${CAR[who.id].name.en} is in the garage now`, zh: `车库里多了一辆：${CAR[who.id].name.zh}` })}</p>}
          <div>
            {/* oxlint-disable-next-line jsx-a11y/no-autofocus */}
            <button autoFocus={!touch} onClick={() => game.race.leave()}>{t({ en: 'Drive on', zh: '继续兜风' })}</button>
            <button disabled={s.bar > 0} onClick={() => game.race.again()}>{t({ en: 'Again', zh: '再比一次' })}</button>
          </div>
        </div>
      )}
      {s.call && s.mode === 'free' && (
        <div className="race-call" role="alert">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6.500 3.500l3 4-2 2.500c1 2.500 3 4.500 5.500 5.500l2.500-2 4 3-1 3.500C11 21 3 13 3 5.500Z" /></svg>
          <p><b>{t(s.call.from)}</b>{t(s.call.say)}</p>
          <button onClick={() => onAnswer(true)}>{t({ en: 'Go', zh: '行，去' })}{!touch && <kbd>E</kbd>}</button>
          <button onClick={() => onAnswer(false)}>{t({ en: 'Hang up', zh: '挂掉' })}{!touch && <kbd>X</kbd>}</button>
        </div>
      )}
      {s.job && s.mode === 'free' && <p className="race-job"><i aria-hidden />{t(PLACES[s.job.to].name)}<b>{s.left}</b></p>}
      {s.mode === 'free' && !s.call && (near || ask || s.slow) && (
        <button className="race-ask" onClick={onUse}>{!touch && <kbd>E</kbd>}{near ?? t(ask ? { en: `Race: ${ask.name.en}`, zh: `比一场：${ask.name.zh}` } : { en: 'Get out and walk', zh: '下车走走' })}</button>
      )}
      {touch && s.mode !== 'end' && s.mode !== 'meet' && (
        <div className="side-pad race-pad">
          <button aria-label={t({ en: 'Slide', zh: '漂移' })} {...pad('leap')}><svg viewBox="0 0 24 24" aria-hidden><path d="M4 19c1-7 5-11 13-11M13 4l4.500 4L13 12M8 20c.6-3 2-5 4-6.500" /></svg></button>
          <button aria-label={t({ en: 'Boost', zh: '加速' })} {...pad('run')}><svg viewBox="0 0 24 24" aria-hidden><path d="M13 3L6 13h5l-1 8 8-11h-5Z" /></svg></button>
          <button className="race-reset" aria-label={t({ en: 'Back on the road', zh: '回到路上' })} onClick={() => game.race.rescue()}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12a7 7 0 1 0 2.500-5.400M5 4v4h4" /></svg></button>
        </div>
      )}
    </>
  )
}
