import { useState } from 'react'
import { useLocale } from '../i18n/context'
import { askWord, type Guest } from './guests'

/** say the word */
export function Words({ guest, onGuest }: { guest: Guest | null; onGuest: (g: Guest | null) => void }) {
  const { t } = useLocale()
  const [word, setWord] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const ask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!word.trim() || busy) return
    setBusy(true)
    const r = await askWord(word)
    setBusy(false)
    if (typeof r === 'object') return onGuest(r)
    setNote(t({ no: { en: 'Nobody answers to that', zh: '没有人应声' }, wait: { en: 'Too many guesses. Give it a minute', zh: '猜得太快了，过一分钟再来' }, off: { en: 'No signal. Try again in a moment', zh: '没信号，等会儿再试' } }[r]))
  }
  return (
    // typing must not walk you off a cliff
    <div className="phone-words" onKeyDown={(e) => e.stopPropagation()}>
      <form onSubmit={(e) => void ask(e)}>
        <label htmlFor="base-word">{t({ en: 'Say the word', zh: '说出口令' })}</label>
        <input id="base-word" value={word} maxLength={40} autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" onChange={(e) => { setWord(e.target.value); setNote('') }} />
        <button disabled={busy || !word.trim()}>{busy ? t({ en: 'Listening…', zh: '正在听……' }) : t({ en: 'Knock', zh: '敲门' })}</button>
        <p role="status">{note || (guest ? t({ en: `You are ${guest.name.en}`, zh: `你现在是${guest.name.zh}` }) : t({ en: 'If you know one, you know', zh: '知道的人自然知道' }))}</p>
      </form>
      {guest && <button className="words-back" onClick={() => onGuest(null)}>{t({ en: 'Be yourself again', zh: '变回自己' })}</button>}
    </div>
  )
}
