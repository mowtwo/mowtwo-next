import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { Game } from './game'
import { GEAR } from './gear'
import { type Call, CAR, COURSES, LAPS, PLACES, RACERS } from './race'
import './race.css'

const line = (c: [number, number][]) => `M${c.filter((_, i) => i % 3 === 0).map(([x, z]) => `${x.toFixed(1)} ${z.toFixed(1)}`).join('L')}Z`
const ROADS = COURSES.map(line)
/** the map in the corner, the needle, the phone, and how you are doing */
export function RaceHud({ game, touch, near, owned, onUse, onAnswer }: { game: Game; touch: boolean; near: string | null; owned: number; onUse: () => void; onAnswer: (yes: boolean) => void }) {
  const { t } = useLocale()
  const g = game.race
  const [map, dots, goal, kmh, tank] = [useRef<SVGGElement>(null), useRef<SVGGElement>(null), useRef<SVGCircleElement>(null), useRef<HTMLElement>(null), useRef<HTMLElement>(null)]
  const [s, set] = useState({ mode: 'free' as string, count: 0, lap: 1, first: true, won: false, rival: '', left: 0, ask: '', call: null as Call | null, job: null as Call | null, car: g.car as string })
  const key = useRef('')
  useEffect(() => {
    const id = window.setInterval(() => {
      const r = game.race
      const n = r.course.length
      const close = r.mode === 'free' ? r.racers.find((q) => Math.hypot(q.x - r.x, q.z - r.z) < 8 && !q.cool) : undefined
      const now = { mode: r.mode, count: r.mode === 'count' ? 3 - Math.floor(r.t) : 0, lap: Math.min(LAPS, 1 + Math.max(0, Math.floor(r.mine / n))), first: r.mine >= r.theirs, won: r.won, rival: r.rival?.id ?? '', left: r.job ? Math.ceil(r.job.left) : 0, ask: close?.id ?? '', call: r.call, job: r.job?.call ?? null, car: r.car }
      const k = JSON.stringify({ ...now, call: now.call?.to, job: now.job?.to })
      if (k !== key.current) { key.current = k; set(now) }
      map.current?.setAttribute('transform', `rotate(${(r.yaw * 180) / Math.PI + 180}) translate(${-r.x} ${-r.z})`)
      r.racers.forEach((q, i) => { const e = dots.current?.children[i]; e?.setAttribute('cx', String(q.x)); e?.setAttribute('cy', String(q.z)) })
      if (goal.current) {
        const p = r.job ? PLACES[r.job.call.to] : r.mode === 'race' ? (([x, z]) => ({ x, z }))(r.course[(Math.floor(r.mine) + 14) % n]) : null
        goal.current.style.display = p ? '' : 'none'
        if (p) {
          // off the edge of the map it stays on the rim
          const [dx, dz] = [p.x - r.x, p.z - r.z]
          const k = Math.min(1, 42 / Math.max(1, Math.hypot(dx, dz)))
          goal.current.setAttribute('cx', String(r.x + dx * k))
          goal.current.setAttribute('cy', String(r.z + dz * k))
        }
      }
      if (kmh.current) kmh.current.textContent = String(Math.round(Math.abs(r.speed) * 5.2))
      if (tank.current) tank.current.style.transform = `scaleX(${r.nitro})`
    }, 50)
    return () => { window.clearInterval(id); game.leap = false; game.run = false }
  }, [game, map, dots, goal, kmh, tank])
  const who = RACERS.find((r) => r.id === s.rival)
  const ask = RACERS.find((r) => r.id === s.ask)
  const hold = (what: 'leap' | 'run', on: boolean) => (e: React.PointerEvent) => { e.preventDefault(); if (on) (e.currentTarget as Element).setPointerCapture(e.pointerId); game[what] = on }
  const pad = (what: 'leap' | 'run') => ({ onPointerDown: hold(what, true), onPointerUp: hold(what, false), onPointerCancel: hold(what, false), onContextMenu: (e: React.MouseEvent) => e.preventDefault() })
  return (
    <>
      <svg className="race-map" viewBox="-50 -50 100 100" aria-hidden>
        <circle className="land" r="48" />
        <clipPath id="race-clip"><circle r="47" /></clipPath>
        <g clipPath="url(#race-clip)">
          <g ref={map}>
            {ROADS.map((d) => <path key={d.slice(0, 20)} d={d} />)}
            <rect className="here" x="-45" y="14" width="5" height="5" />
            <g ref={dots}>{RACERS.map((r) => <circle key={r.id} r="3" className={r.id === s.rival ? 'foe' : g.beaten.has(r.id) ? 'done' : ''} />)}</g>
            <circle className="goal" ref={goal} r="4.500" />
          </g>
        </g>
        <path className="you" d="M0-6L4.500 5 0 2.500-4.500 5Z" />
      </svg>
      <p className="race-dash"><b ref={kmh}>0</b><small>km/h</small><i aria-hidden><i ref={tank} /></i><span>{t(game.own ? GEAR[game.own].name : CAR[s.car as keyof typeof CAR].name)}{owned > 1 && s.mode === 'free' ? ` · ${owned}/${RACERS.length + 1}` : ''}</span></p>
      {(s.mode === 'race' || s.mode === 'count') && <p className="race-lap"><b>{s.first ? 1 : 2}</b><small>/2</small><span>{t({ en: `Lap ${s.lap} of ${LAPS}`, zh: `第 ${s.lap} 圈，共 ${LAPS} 圈` })}</span></p>}
      {s.mode === 'meet' && who && <div className="race-meet" role="status"><b aria-hidden>!</b><p>{t(who.name)}</p><h2>{t(who.meet)}</h2></div>}
      {s.count > 0 && <p key={s.count} className="race-count" role="status">{s.count}</p>}
      {s.mode === 'end' && who && (
        <div className="race-end" role="status">
          <h2>{t(s.won ? { en: 'You won!', zh: '你赢了！' } : { en: 'Second. Out of two', zh: '第二名。一共两个人' })}</h2>
          <p>{t(who.name)}{t({ en: ': ', zh: '：' })}{t(s.won ? who.lost : who.won)}</p>
          {s.won && <p className="race-prize">{t({ en: `${CAR[who.id].name.en} is in the garage now`, zh: `车库里多了一辆：${CAR[who.id].name.zh}` })}</p>}
          <div>
            {/* oxlint-disable-next-line jsx-a11y/no-autofocus */}
            <button autoFocus={!touch} onClick={() => game.race.leave()}>{t({ en: 'Drive on', zh: '继续兜风' })}</button>
            <button onClick={() => { const r = game.race.rival!; game.race.leave(); game.race.challenge(r) }}>{t({ en: 'Again', zh: '再比一次' })}</button>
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
      {s.mode === 'free' && !s.call && (near || ask) && (
        <button className="race-ask" onClick={onUse}>{!touch && <kbd>E</kbd>}{near ?? t({ en: `Race: ${ask!.name.en}`, zh: `比一场：${ask!.name.zh}` })}</button>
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
