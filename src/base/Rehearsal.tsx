import { Suspense, useCallback, useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { EGGS, type Egg, nextOf } from '../eggs'
import type { L } from '../i18n/types'
import type { Sound } from './life'
import './rehearsal.css'

/** 「春节彩蛋」 is a festival here, not an egg */
const plain = (e: Egg): L => ({ en: e.name.en, zh: e.name.zh.replace('彩蛋', '').replace(/（.*/, '') })
const when = (e: Egg): L => {
  const { on, at } = nextOf(e)
  if (on) return { en: 'On now', zh: '正在过' }
  if (at === null) return { en: 'Any day', zh: '随时' }
  const d = Math.ceil((at - Date.now()) / 86_400_000)
  if (d > 999) return { en: `In ${Math.round(d / 365)} years`, zh: `还有 ${Math.round(d / 365)} 年` }
  return { en: `In ${d} days`, zh: `还有 ${d} 天` }
}

/** Every festival on the site, any day you like: one of them, or all of them in a row. */
export default function Rehearsal({ first, onRoll, ding, onClose }: { first: string | null; /** something has started, or it is all quiet again */ onRoll: (on: boolean) => void; ding: (s: Sound) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [now, setNow] = useState<{ i: number; n: number } | null>(() => { const i = EGGS.findIndex((e) => e.id === first); return i < 0 ? null : { i, n: 0 } })
  /** when this one ends the next one begins */
  const [chain, setChain] = useState(false)
  const [ended, setEnded] = useState(false)
  useEffect(() => { onRoll(!!now) }, [now, onRoll])
  useEffect(() => () => onRoll(false), [onRoll])
  const play = (i: number) => { setEnded(false); setNow((was) => ({ i: (i + EGGS.length) % EGGS.length, n: (was?.n ?? 0) + 1 })) }
  const left = useCallback((all?: boolean) => setEnded(!!all), [])
  const gone = () => {
    if (now && ended && chain && now.i < EGGS.length - 1) return play(now.i + 1)
    // opened by touching one thing: back to where you stood
    if (first && !chain) return onClose()
    setChain(false); setNow(null)
  }
  const step = (d: number) => now && play(now.i + d)
  useEffect(() => {
    if (!now) return
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return
      e.preventDefault(); play(now.i + (e.code === 'ArrowLeft' ? -1 : 1))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [now])
  if (now) {
    const egg = EGGS[now.i]
    return (
      <div className="rehearse on">
        <Suspense fallback={<p className="rehearse-wait">{t({ en: 'Setting the stage', zh: '正在布景' })}</p>}><egg.Player key={now.n} onLeave={left} onGone={gone} /></Suspense>
        <div className="rehearse-bar">
          <button onClick={() => step(-1)} aria-label={t({ en: 'The one before', zh: '上一个' })}>‹</button>
          <span>{t(plain(egg))}<small>{now.i + 1} / {EGGS.length}</small></span>
          <button onClick={() => step(1)} aria-label={t({ en: 'The next one', zh: '下一个' })}>›</button>
          <button className={`all ${chain ? 'on' : ''}`} aria-pressed={chain} onClick={() => setChain((c) => !c)}>{t({ en: 'All in a row', zh: '连着放' })}</button>
        </div>
      </div>
    )
  }
  return (
    <div className="rehearse" role="dialog" aria-label={t({ en: 'Rehearsals', zh: '节日彩排' })} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rehearse-desk">
        <header><h2>{t({ en: 'Rehearsals', zh: '节日彩排' })}</h2><button className="all" onClick={() => { ding('pick'); setChain(true); play(0) }}>{t({ en: 'Play them all', zh: '全部连着放' })}</button><button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6 18 18M18 6 6 18" stroke="currentColor" strokeWidth="1.5" /></svg></button></header>
        <ul>{EGGS.map((e, i) => { const w = when(e); return <li key={e.id}><button autoFocus={!i} className={nextOf(e).on ? 'now' : ''} onPointerEnter={e.preload} onClick={() => { ding('pick'); play(i) }}>{e.icon}<b>{t(plain(e))}</b><small>{t(w)}</small></button></li> })}</ul>
      </div>
    </div>
  )
}
