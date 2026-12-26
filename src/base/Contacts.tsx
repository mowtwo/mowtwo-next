import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { FORMS } from './forms'
import type { FormId, HeroId } from './game'
import type { Guest, GuestId } from './guests'
import { known as met } from './known'
import { ALL, armName, ARMS, CALLS, CLUES, TRICKS } from './numbers'

/**
 * One line for everything you can say to the phone: numbers and words alike. Whoever or whatever
 * has answered once is in the list below it, one touch away; the list never says what the word was.
 */
const Mark = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const SIGNS = { form: 'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200Z', arm: 'M5 19 17 5l2 2L7 19ZM6 14l5 5', trick: 'M6 4h4l1.500 5-2.500 1.500a11 11 0 0 0 4.500 4.500L15 12.500l5 1.500v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z' }
type Props = {
  text: string
  onText: (s: string) => void
  onCall: (n?: string) => void
  say: L | null
  busy: boolean
  /** somebody is on their way */
  ready: boolean
  book: string[]
  guest: Guest | null
  /** ready to type at once */
  now: boolean
  pic: (id: HeroId | GuestId) => string
  onMet: (g: Guest | null) => void
  ways: FormId[]
  form: FormId | null
  onForm: (f: FormId) => void
}
export function Contacts({ text, onText, onCall, say, busy, ready, book, guest, now, pic, onMet, ways, form, onForm }: Props) {
  const { t } = useLocale()
  const [hint] = useState(() => (CLUES.find(([k]) => !book.includes(k)) ?? CLUES[0])[1])
  const [people] = useState(() => met().map((k) => k.guest))
  const [faces, setFaces] = useState<Record<string, string>>({})
  useEffect(() => {
    // one portrait at a time: the page is there first
    const todo = [...people]
    let id = 0
    const more = () => { const g = todo.shift(); if (!g) return; setFaces((f) => ({ ...f, [g.id]: pic(g.id) })); id = window.setTimeout(more, 16) }
    id = window.setTimeout(more, 0)
    return () => window.clearTimeout(id)
  }, [people, pic])
  const line = useRef<HTMLInputElement>(null)
  useEffect(() => { if (now) line.current?.focus() }, [now])
  /** the number of a change, if you have found it */
  const dialled = (f: FormId) => book.find((k) => CALLS[k] === f)
  const kind = (k: string) => (k in CALLS ? 'form' : k in ARMS ? 'arm' : 'trick')
  return (
    <div className={`phone-dial ${ready ? 'ready' : ''}`}>
      <form onSubmit={(e) => { e.preventDefault(); onCall() }}>
        <input ref={line} value={text} aria-label={t({ en: 'A number, or a word', zh: '号码或口令' })} placeholder={t({ en: 'Number or word', zh: '号码或口令' })} maxLength={40} autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" onChange={(e) => onText(e.target.value)} />
        <button disabled={busy || ready || !text.trim()}>{busy ? '…' : t({ en: 'Call', zh: '接通' })}</button>
      </form>
      <p role="status">{t(say ?? hint)}</p>
      {!ready && (
        <ul>
          {guest && <li><button onClick={() => onMet(null)}><i><Mark d="M9 14 4 9l5-5M4 9h9a6 6 0 0 1 0 12h-2" /></i><span>{t({ en: 'Yourself again', zh: '变回自己' })}</span></button></li>}
          {people.map((g) => <li key={g.id} className={guest?.id === g.id ? 'on' : ''}><button disabled={guest?.id === g.id} onClick={() => onMet(g)}><i>{faces[g.id] && <img src={faces[g.id]} alt="" draggable={false} />}</i><span>{t(g.name)}</span></button></li>)}
          {ways.map((f) => <li key={f} className={form === f ? 'on' : ''}><button onClick={() => onForm(f)}><i style={{ color: FORMS[f].hex }}><Mark d={SIGNS.form} /></i><span>{t(FORMS[f].name)}</span><b>{form === f ? t({ en: 'Change back', zh: '解除' }) : dialled(f)}</b></button></li>)}
          {book.filter((k) => !ways.includes(CALLS[k])).map((k) => <li key={k}><button onClick={() => onCall(k)}><i style={{ color: k in CALLS ? FORMS[CALLS[k]].hex : undefined }}><Mark d={SIGNS[kind(k)]} /></i><span>{t(k in CALLS ? FORMS[CALLS[k]].name : k in ARMS ? armName(k) : TRICKS[k].name)}</span><b>{k}</b></button></li>)}
          <li className="rest">{t({ en: `${Object.keys(ALL).length - book.length} numbers still unknown`, zh: `还有 ${Object.keys(ALL).length - book.length} 个号码没找到` })}</li>
        </ul>
      )}
    </div>
  )
}
