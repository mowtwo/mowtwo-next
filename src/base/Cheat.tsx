import { useCallback, useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { Sound } from './life'
import './cheat.css'

/** The box that only opens in the world that goes sideways. Anybody who had a pad in their hands in 1986 knows what goes in it. */
const CODE = 'UDLRBABA'
type Key = 'U' | 'D' | 'L' | 'R' | 'A' | 'B'
const SIGN: Record<Key, string> = { U: '↑', D: '↓', L: '←', R: '→', A: 'A', B: 'B' }
const KEYS: Record<string, Key> = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', KeyA: 'A', KeyB: 'B' }
const NAME: Record<Key, { zh: string; en: string }> = { U: { zh: '上', en: 'Up' }, D: { zh: '下', en: 'Down' }, L: { zh: '左', en: 'Left' }, R: { zh: '右', en: 'Right' }, A: { zh: 'A', en: 'A' }, B: { zh: 'B', en: 'B' } }

export default function Cheat({ ding, onClose, onRight }: { ding: (s: Sound) => void; onClose: () => void; onRight: () => void }) {
  const { t } = useLocale()
  const [put, setPut] = useState('')
  const [wrong, setWrong] = useState(false)
  const press = useCallback((k: Key) => {
    if (wrong || put.length >= CODE.length) return
    const now = put + k
    setPut(now)
    if (now.length < CODE.length) return ding('pick')
    if (now === CODE) { ding('morph'); return onRight() }
    ding('miss')
    setWrong(true)
  }, [put, wrong, ding, onRight])
  useEffect(() => {
    if (!wrong) return
    const id = window.setTimeout(() => { setWrong(false); setPut('') }, 650)
    return () => window.clearTimeout(id)
  }, [wrong])
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Escape') return onClose()
      if (e.metaKey || e.ctrlKey) { if (e.key.toLowerCase() === 'k' || e.code === 'KeyK') { e.preventDefault(); if (!e.repeat) onClose() } return }
      if (e.altKey || e.repeat) return
      if (e.code === 'Backspace') { e.preventDefault(); return setPut((s) => (wrong ? s : s.slice(0, -1))) }
      // by what is printed on it first, by where it is if something else is typing
      const k = KEYS[e.code.startsWith('Arrow') ? e.code : /^[ab]$/i.test(e.key) ? `Key${e.key.toUpperCase()}` : e.key === 'Process' ? e.code : '']
      if (k) { e.preventDefault(); press(k) }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [press, onClose, wrong])
  return (
    <div className="cheat" role="dialog" aria-label={t({ zh: '特殊指令', en: 'Special command' })} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={wrong ? 'no' : ''}>
        <button className="base-x" aria-label={t({ zh: '关上', en: 'Close' })} onClick={onClose}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <p>{t({ zh: '特殊指令', en: 'Special command' })}</p>
        <ol aria-live="polite">{Array.from({ length: CODE.length }, (_, i) => <li key={i} className={i === put.length ? 'now' : ''}>{SIGN[put[i] as Key] ?? ''}</li>)}</ol>
        <div className="ch-pad">
          <div>{(['U', 'L', 'R', 'D'] as const).map((k) => <button key={k} className={`ch-${k}`} aria-label={t(NAME[k])} onClick={() => press(k)}>{SIGN[k]}</button>)}</div>
          <div>{(['B', 'A'] as const).map((k) => <button key={k} className={`ch-${k}`} aria-label={k} onClick={() => press(k)}>{k}</button>)}</div>
        </div>
      </div>
    </div>
  )
}
