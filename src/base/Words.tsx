import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { askWord, dropWord, type Entry, type Guest, GUEST_IDS, type GuestId, keepWord, LOOKS, readWords } from './guests'

const NEW: Entry = { word: '', who: 'g1', name: '', say: '' }
/** say the word. Whoever keeps the list also sees the list. */
export function Words({ guest, owner, onGuest }: { guest: Guest | null; owner: boolean; onGuest: (g: Guest | null) => void }) {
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
      {owner && <Book />}
    </div>
  )
}
function Book() {
  const { t } = useLocale()
  const [list, setList] = useState<Entry[] | null>(null)
  const [draft, setDraft] = useState(NEW)
  const [note, setNote] = useState('')
  const load = () => void readWords().then((w) => { setList(w ?? []); if (!w) setNote(t({ en: 'Could not read the list', zh: '名单没读出来' })) })
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [])
  const keep = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await keepWord(draft)
    setNote(ok ? t({ en: 'Kept', zh: '记下了' }) : t({ en: 'Not kept. Try again', zh: '没存上，再试一次' }))
    if (ok) { setDraft(NEW); load() }
  }
  return (
    <section>
      <h3>{t({ en: 'The list, for your eyes only', zh: '口令本（只有你看得到）' })}</h3>
      {list?.map((w) => (
        <div key={w.word}>
          <button onClick={() => setDraft(w)}><b>{w.word}</b><small>{w.name} · {t(LOOKS[w.who])}</small></button>
          <button aria-label={t({ en: `Remove ${w.word}`, zh: `删掉 ${w.word}` })} onClick={() => void dropWord(w.word).then(load)}>×</button>
        </div>
      ))}
      <form onSubmit={(e) => void keep(e)}>
        <label>{t({ en: 'Word', zh: '口令' })}<input required maxLength={40} value={draft.word} onChange={(e) => setDraft({ ...draft, word: e.target.value })} /></label>
        <label>{t({ en: 'Looks', zh: '样子' })}<select value={draft.who} onChange={(e) => setDraft({ ...draft, who: e.target.value as GuestId })}>{GUEST_IDS.map((g) => <option key={g} value={g}>{t(LOOKS[g])}</option>)}</select></label>
        <label>{t({ en: 'Name shown', zh: '显示的名字' })}<input required maxLength={20} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
        <label>{t({ en: 'First words', zh: '出场第一句话' })}<input maxLength={60} value={draft.say} onChange={(e) => setDraft({ ...draft, say: e.target.value })} /></label>
        <button>{t({ en: 'Keep it', zh: '记下' })}</button>
        <p role="status">{note}</p>
      </form>
    </section>
  )
}
