import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { FLOAT, MEADOW, NEED, SCALES } from './deep'
import type { Game } from './game'
import './sea.css'

/** five scales, a jar, and a thumb for going up */
export function SeaHud({ game, touch }: { game: Game; touch: boolean }) {
  const { t } = useLocale()
  const [s, set] = useState({ have: '', jar: 0, meadow: false, depth: 0, out: false })
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = { have: [...game.sea.have].join(), jar: game.sea.caught, meadow: Math.hypot(game.x - MEADOW.x, game.z - MEADOW.z) < MEADOW.r + 3, depth: Math.max(0, Math.round(FLOAT - game.sea.y)), out: game.sea.out }
      set((was) => (was.have === now.have && was.jar === now.jar && was.meadow === now.meadow && was.depth === now.depth && was.out === now.out ? was : now))
    }, 120)
    return () => { window.clearInterval(id); game.leap = false }
  }, [game])
  const swim = (on: boolean) => (e: React.PointerEvent) => { e.preventDefault(); if (on) e.currentTarget.setPointerCapture(e.pointerId); game.leap = on }
  return (
    <>
      <p className="sea-top" aria-label={t({ en: 'Dragon scales', zh: '龙鳞' })}>
        {SCALES.map((q) => <i key={q.id} className={s.have.split(',').includes(q.id) ? 'got' : ''} style={{ '--c': q.color } as React.CSSProperties} />)}
        {(s.meadow || s.jar > 0) && <span>{t({ en: `Jar ${s.jar}/${NEED}`, zh: `水母 ${s.jar}/${NEED}` })}</span>}
        <em>{s.out ? t({ en: 'Surface', zh: '海面' }) : t({ en: `${s.depth} m down`, zh: `水深 ${s.depth} 米` })}</em>
      </p>
      {touch && (
        <button className="sea-up" aria-label={t(s.out ? { en: 'Dive', zh: '潜下去' } : { en: 'Swim up', zh: '往上游' })} data-out={s.out || undefined} onPointerDown={swim(true)} onPointerUp={swim(false)} onPointerCancel={swim(false)} onContextMenu={(e) => e.preventDefault()}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M12 15V4M7.500 8.500L12 4l4.500 4.500M4 19c2.700-2 5.300-2 8 0s5.300 2 8 0" /></svg>
        </button>
      )}
    </>
  )
}
