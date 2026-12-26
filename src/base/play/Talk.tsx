import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import type { Line } from '../chess/emblem'
import type { Sound } from '../life'

const l = (zh: string, en: string): L => ({ zh, en })
/** one line at a time, letter by letter; a tap finishes the line, another goes on */
export default function Talk({ lines, look, nameOf, ding, then, here, onLine }: { /** on the board, not before a black curtain */ here?: boolean; onLine?: (line: Line) => void; lines: Line[]; look: (by: Line['by']) => string | null; nameOf: (by: NonNullable<Line['by']>) => L; ding: (s: Sound) => void; then: () => void }) {
  const { t } = useLocale()
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const line = lines[i]; const text = t(line.say)
  useEffect(() => { if (n >= text.length) return; const id = window.setTimeout(() => setN(n + 1), 26); return () => clearTimeout(id) }, [n, text])
  const go = useCallback(() => { if (n < text.length) return setN(text.length); ding('pick'); if (i + 1 < lines.length) { setI(i + 1); setN(0) } else then() }, [n, text, i, lines, then, ding])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (['Space', 'Enter', 'KeyJ', 'KeyE'].includes(e.code) && !e.repeat) { e.preventDefault(); e.stopPropagation(); go() } }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [go])
  useEffect(() => { onLine?.(line) }, [line, onLine])
  // the two who last spoke stay in the picture
  const [left, right] = useMemo(() => { let [a, b]: [Line['by'], Line['by']] = [null, null]; for (const q of lines.slice(0, i + 1)) { if (!q.by) continue; if (q.by === 'you') a = q.by; else b = q.by } return [a, b] }, [lines, i])
  return (
    <div className={`em-talk ${here ? 'here' : ''}`} onClick={go}>
      {([left, right] as const).map((by, k) => by && <img key={k} className={`${k ? 'right' : 'left'} ${line.by === by ? 'on' : ''}`} src={look(by) ?? ''} alt="" />)}
      <div className={line.by ? '' : 'quiet'}>{line.by && <b>{t(nameOf(line.by))}</b>}<p>{text.slice(0, n)}<span aria-hidden>{text.slice(n)}</span></p></div>
      <button onClick={(e) => { e.stopPropagation(); then() }}>{t(l('跳过', 'Skip'))}</button>
    </div>
  )
}
