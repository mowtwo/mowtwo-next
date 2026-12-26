import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import type { Game } from './game'
import { type Fields, fieldsOf, heard, TRIPS, wants } from './news'
import './notices.css'

/** word from the fields when they are busy enough to have any: on the page, on its tab, and, if asked for, from the machine itself */
const KEY = 'm2.base.word'
const read = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
const able = () => typeof Notification !== 'undefined'
export function useNotices(game: Game, ready: boolean) {
  const { t } = useLocale()
  const [count, setCount] = useState(0)
  const [note, setNote] = useState<{ id: number; say: L } | null>(null)
  const [loud, setLoud] = useState(() => read() && able() && Notification.permission === 'granted')
  const was = useRef<Fields | null>(null)
  const [st, title] = [useRef({ t, loud }), useRef<string | null>(null)]
  useEffect(() => { st.current = { t, loud } })
  useEffect(() => {
    if (!ready) return
    const look = () => {
      const s = fieldsOf(game.life.farm, Date.now())
      setCount(wants(s))
      const at = game.area.id === 'farm'
      // in the middle of a match nobody wants to hear about cabbages: it is told afterwards
      if (!document.hidden && !at && (game.busy || game.area.id === 'front' || game.area.drive)) return
      const say = heard(was.current, s)
      was.current = s
      if (document.hidden) {
        if (title.current === null) title.current = document.title
        document.title = wants(s) ? `(${wants(s)}) ${title.current}` : title.current
        if (say && st.current.loud) try { const n = new Notification(st.current.t({ zh: '秘密基地 · 农场', en: 'Secret base · the farm' }), { body: st.current.t(say), tag: 'm2-farm' }); n.onclick = () => { window.focus(); n.close() } } catch { /* some phones only allow it from a worker */ }
      }
      if (say && !at) setNote({ id: Date.now(), say })
    }
    const back = () => { if (!document.hidden && title.current !== null) { document.title = title.current; title.current = null } }
    const first = window.setTimeout(look, 2500)
    const id = window.setInterval(look, 4000)
    document.addEventListener('visibilitychange', back)
    return () => { window.clearTimeout(first); window.clearInterval(id); document.removeEventListener('visibilitychange', back); if (title.current !== null) document.title = title.current }
  }, [game, ready])
  useEffect(() => { if (!note) return; const id = window.setTimeout(() => setNote(null), 9000); return () => window.clearTimeout(id) }, [note])
  /** asked by hand only; a browser that has been told no stays told */
  const ask = useCallback(async () => {
    if (!able()) return
    const on = !loud && (Notification.permission === 'granted' || (await Notification.requestPermission()) === 'granted')
    setLoud(on)
    try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* private window */ }
  }, [loud])
  return { count, note, hush: () => setNote(null), loud, ask: able() ? ask : null, refused: able() && Notification.permission === 'denied' }
}
export function Notice({ say, onGo, onClose }: { say: L; onGo: () => void; onClose: () => void }) {
  const { t } = useLocale()
  return (
    <div className="base-note" role="status">
      <button onClick={(e) => { e.currentTarget.blur(); onGo() }}>
        <svg viewBox="0 0 24 24" aria-hidden><path d={TRIPS[0].d} /></svg>
        <span>{t(say)}</span>
        <b>{t({ zh: '去农场', en: 'Go' })}</b>
      </button>
      <button className="x" aria-label={t({ zh: '知道了', en: 'Close' })} onClick={(e) => { e.currentTarget.blur(); onClose() }}><svg viewBox="0 0 24 24" aria-hidden><path d="M7 7l10 10M17 7 7 17" /></svg></button>
    </div>
  )
}
