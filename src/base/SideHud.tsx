import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { Game } from './game'
import { FULL, HEARTS, RIVAL_HP } from './sideways'
import './side.css'

/** hearts, coins, two bars while somebody is hitting back, and two buttons for thumbs */
export function SideHud({ game, touch, near, onHit, onBlast }: { game: Game; touch: boolean; near: string | null; onHit: () => void; onBlast: () => void }) {
  const { t } = useLocale()
  const [s, set] = useState({ hearts: HEARTS, coins: 0, hp: -1, most: 1, ko: false, power: 0, combo: 0 })
  const key = useRef('')
  useEffect(() => {
    const id = window.setInterval(() => {
      const { hearts, coins, rival: r, fighting, power, combo } = game.side
      const now = { hearts, coins: coins.size, hp: fighting ? Math.max(0, r.hp) : -1, most: RIVAL_HP[r.who], power, combo: combo.since < 1.3 && combo.n > 1 ? combo.n : 0, ko: r.mode === 'down' && r.t < 2.2 }
      const k = JSON.stringify(now)
      if (k !== key.current) { key.current = k; set(now) }
    }, 80)
    return () => { window.clearInterval(id); game.leap = false }
  }, [game])
  const leap = (on: boolean) => (e: React.PointerEvent) => { e.preventDefault(); if (on) (e.currentTarget as Element).setPointerCapture(e.pointerId); game.leap = on }
  return (
    <>
      <p className="side-top" aria-label={t({ en: `${s.hearts} hearts, ${s.coins} coins`, zh: `${s.hearts} 颗心，${s.coins} 枚金币` })}>
        {Array.from({ length: HEARTS }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < s.hearts ? 'full' : ''} aria-hidden><path d="M5 5h5v2h4V5h5v2h2v6h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2H3V7h2Z" /></svg>)}
        <b><i aria-hidden />{s.coins}</b>
      </p>
      {s.power > 0 && <i className={`side-power ${s.power >= FULL ? 'full' : ''}`} aria-hidden><i style={{ transform: `scaleX(${s.power / FULL})` }} /></i>}
      {s.combo > 0 && <p key={s.combo} className="side-combo"><b>{s.combo}</b>{t({ en: 'hits', zh: '连击' })}</p>}
      {s.hp >= 0 && <div className="side-vs" aria-hidden><i><i style={{ transform: `scaleX(${s.hearts / HEARTS})` }} /></i><b>VS</b><i><i style={{ transform: `scaleX(${s.hp / s.most})` }} /></i></div>}
      {s.ko && <p className="side-ko" role="status">K.O.</p>}
      {touch && (
        <div className="side-pad">
          {s.power >= FULL && <button className="blast" aria-label={t({ en: 'Everything at once', zh: '大招' })} onPointerDown={(e) => { e.preventDefault(); onBlast() }}><svg viewBox="0 0 24 24" aria-hidden><path d="M13 2 5 13h6l-1 9 9-12h-6Z" /></svg></button>}
          <button className={near ? 'talk' : ''} aria-label={near ?? t({ en: 'Hit', zh: '出拳' })} onPointerDown={(e) => { if (!near) { e.preventDefault(); onHit() } }} onClick={() => { if (near) onHit() }}>
            <svg viewBox="0 0 24 24" aria-hidden><path d={near ? 'M4 5.500h16v10h-9l-4 4v-4H4Z' : 'M5 9.500V8a1.700 1.700 0 0 1 3.400 0 1.700 1.700 0 0 1 3.400 0 1.700 1.700 0 0 1 3.400 0 1.700 1.700 0 0 1 3.400 0v6.500a4.500 4.500 0 0 1-4.500 4.500h-3A5.500 5.500 0 0 1 5 14Zm0 0h7a1.800 1.800 0 0 1 0 3.600H9'} /></svg>
            {near && <span>{near}</span>}
          </button>
          <button aria-label={t({ en: 'Jump', zh: '跳' })} onPointerDown={leap(true)} onPointerUp={leap(false)} onPointerCancel={leap(false)} onContextMenu={(e) => e.preventDefault()}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M12 18V5M6 11l6-6 6 6M6 21h12" /></svg>
          </button>
        </div>
      )}
    </>
  )
}
