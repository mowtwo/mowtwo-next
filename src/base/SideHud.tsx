import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import type { Game } from './game'
import { colorOf, type Mon, nameOf } from './mon'
import { helpOf } from './pals'
import { picOf } from './PalsPanel'
import { Pic } from './pics'
import { type Hue, type Key, type KitId, listOf } from './kits'
import { type Button, FULL, HEARTS, RIVAL_HP } from './sideways'
import './side.css'

const TINT: Record<Hue, string> = { gold: '#ffd83a', blue: '#6ac8ff', fire: '#ff8a3a', violet: '#b88aff', green: '#6af09a', white: '#ffffff', red: '#ff7a6a' }
/** which rows are under way: as far as you have got in each */
const along = (keys: Key[], seq: string) => { let n = 0; while (n < seq.length && keys[n] === seq[n]) n++; return n === seq.length ? n : 0 }

/** hearts, coins, two bars while somebody is hitting back, a list of what to press, and buttons for thumbs */
export function SideHud({ game, touch, near, onHit, onLeave, onSwap }: { /** the next of your partners, please */ onSwap?: () => void; /** had enough of this fight */ onLeave: () => void; game: Game; touch: boolean; near: string | null; onHit: (b: Button) => void }) {
  const { t } = useLocale()
  const [s, set] = useState({ hearts: HEARTS, coins: 0, hp: -1, most: 1, ko: false, power: 0, combo: 0, seq: '', kit: 'plain' as KitId, did: '', pal: null as Mon | null, rest: 0, said: null as { name: L; hue: Hue } | null, cut: null as { name: L; hue: Hue } | null, flip: false })
  const key = useRef('')
  useEffect(() => {
    const id = window.setInterval(() => {
      const { hearts, coins, rival: r, fighting, power, combo, seq, kit, said, cut } = game.side
      const now = { pal: game.side.pal, rest: game.side.pal && game.side.ally.mode === 'rest' ? Math.ceil(Math.max(0, game.side.ally.cool / helpOf(game.side.pal).rest) * 10) / 10 : 0, hearts, coins: coins.size, hp: fighting ? Math.max(0, r.hp) : -1, most: game.side.dare?.hp ?? RIVAL_HP[r.who], power: Math.round(power), combo: combo.since < 1.3 && combo.n > 1 ? combo.n : 0, ko: r.mode === 'down' && r.t < 2.2, seq, kit, did: said && said.t < 0.7 ? said.id : '', said: said && said.t < 1.1 ? { name: said.name, hue: said.hue } : null, cut: cut && { name: cut.name, hue: cut.hue }, flip: fighting && r.x < game.x }
      const k = JSON.stringify(now)
      if (k !== key.current) { key.current = k; set(now) }
    }, 50)
    return () => { window.clearInterval(id); game.leap = false }
  }, [game])
  const leap = (on: boolean) => (e: React.PointerEvent) => { e.preventDefault(); if (on) (e.currentTarget as Element).setPointerCapture(e.pointerId); game.leap = on }
  const cap = (k: Key) => (k === '→' && s.flip ? '←' : k === '←' && s.flip ? '→' : k === '跳' ? t({ en: 'jump', zh: '跳' }) : !touch ? k : k === 'J' ? t({ en: 'light', zh: '轻' }) : k === 'K' ? t({ en: 'heavy', zh: '重' }) : k === 'L' ? '⚡' : k)
  return (
    <>
      <p className="side-top" aria-label={t({ en: `${s.hearts} hearts, ${s.coins} coins`, zh: `${s.hearts} 颗心，${s.coins} 枚金币` })}>
        {Array.from({ length: HEARTS }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < s.hearts ? 'full' : ''} aria-hidden><path d="M5 5h5v2h4V5h5v2h2v6h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2H3V7h2Z" /></svg>)}
        <b><i aria-hidden />{s.coins}</b>
      </p>
      {s.power > 0 && <i className={`side-power ${s.power >= FULL ? 'full' : ''}`} aria-hidden><i style={{ transform: `scaleX(${s.power / FULL})` }} /></i>}
      {s.pal && <button className="side-pal" disabled={!onSwap} style={{ '--c': colorOf(s.pal.line), '--k': s.rest } as React.CSSProperties} aria-label={t({ en: `${nameOf(s.pal).en} helps by itself. Swap for the next one`, zh: `${nameOf(s.pal).zh}会自己助战，点一下换下一只` })} onClick={(e) => { e.currentTarget.blur(); onSwap?.() }}><Pic of={picOf(s.pal)} />{onSwap && !touch && <kbd>U</kbd>}</button>}
      {s.combo > 0 && <p key={`combo-${s.combo}`} className="side-combo"><b>{s.combo}</b>{t({ en: 'hits', zh: '连击' })}</p>}
      {s.said && !s.cut && <p key={`said-${s.said.name.zh}`} className="side-said" style={{ color: TINT[s.said.hue] }}>{t(s.said.name)}</p>}
      {s.hp >= 0 && <div className="side-vs" aria-hidden><i><i style={{ transform: `scaleX(${s.hearts / HEARTS})` }} /></i><b>VS</b><i><i style={{ transform: `scaleX(${s.hp / s.most})` }} /></i></div>}
      {s.hp >= 0 && !s.ko && <button className="side-quit" onClick={(e) => { e.currentTarget.blur(); onLeave() }}>{t({ en: 'Leave the fight', zh: '退出对战' })}</button>}
      {s.cut && <div className="side-cut" style={{ color: TINT[s.cut.hue] }}><i /><b>{t(s.cut.name)}</b></div>}
      {s.ko && <p className="side-ko" role="status">K.O.</p>}
      {s.hp >= 0 && (
        <ol className="side-list" aria-label={t({ en: 'What to press', zh: '连招表' })}>
          {listOf(s.kit).map((q) => {
            const ult = q.keys[0] === 'L'
            const n = along(q.keys, s.seq)
            return (
              <li key={q.id} className={`${s.did === q.id ? 'did' : ''} ${ult && s.power < FULL ? 'not' : ''}`}>
                <span>{q.keys.map((k, i) => <kbd key={i} className={i < n || (ult && s.power >= FULL) ? 'on' : ''}>{cap(k)}</kbd>)}</span>
                <small>{t(q.name)}</small>
              </li>
            )
          })}
        </ol>
      )}
      {touch && (
        <div className="side-pad">
          {s.power >= FULL && <button className="blast" aria-label={t({ en: 'Everything at once', zh: '大招' })} onPointerDown={(e) => { e.preventDefault(); onHit('L') }}><svg viewBox="0 0 24 24" aria-hidden><path d="M13 2 5 13h6l-1 9 9-12h-6Z" /></svg></button>}
          <button className="hard" aria-label={t({ en: 'Heavy', zh: '重拳' })} onPointerDown={(e) => { e.preventDefault(); onHit('K') }}><b>{t({ en: 'H', zh: '重' })}</b></button>
          <button className={near ? 'talk' : ''} aria-label={near ?? t({ en: 'Light', zh: '轻拳' })} onPointerDown={(e) => { if (!near) { e.preventDefault(); onHit('J') } }} onClick={() => { if (near) onHit('J') }}>
            {near ? <svg viewBox="0 0 24 24" aria-hidden><path d="M4 5.500h16v10h-9l-4 4v-4H4Z" /></svg> : <b>{t({ en: 'L', zh: '轻' })}</b>}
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
