import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import type { Sound } from '../life'
import { answer, BAN, caught, type Mind, type Reply, WHY } from './nonsense'
import '../play/play.css'
import './agent.css'

type Line = { id: number; mine: string } | { id: number; reply: Reply; from: number } | { id: number; note: L }
/** shutting the window is no way out of it; nor does it last beyond this visit */
let shut = 0
const TRY: L[] = [{ zh: '帮我把宿舍重构一下', en: 'Refactor my dorm room' }, { zh: '晚饭吃什么？', en: 'What is for dinner?' }, { zh: '这个 bug 是谁写的', en: 'Who wrote this bug?' }, { zh: '你是谁？', en: 'Who are you?' }]

export default function Agent({ ding, onClose }: { ding: (s: Sound) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [lines, setLines] = useState<Line[]>([])
  const [text, setText] = useState('')
  const [mind, setMind] = useState<Mind>('fast')
  const [now, setNow] = useState(() => performance.now())
  const [ban, setBan] = useState<{ until: number; why: L } | null>(() => (shut > performance.now() ? { until: shut, why: WHY[0] } : null))
  const [n, sent, list, room, box] = [useRef(0), useRef(0), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLTextAreaElement>(null)]
  const last = lines[lines.length - 1]
  const [stop, setStop] = useState(0)
  /** a step every so often, and then the letters */
  const shown = (q: { reply: Reply; from: number; id: number }) => {
    const [pace, all] = [650, [...t(q.reply.text)]]
    const steps = Math.min(q.reply.steps.length, Math.floor((now - q.from) / pace) + 1)
    const chars = q.id <= stop ? all.length : Math.max(0, Math.floor((now - q.from - q.reply.steps.length * pace) / 24))
    return { steps, text: all.slice(0, chars).join(''), done: chars >= all.length }
  }
  const busy = !!last && 'reply' in last && !shown(last).done
  const banned = !!ban && now < ban.until
  const ticking = busy || !!ban
  useEffect(() => {
    if (!ticking) return
    const id = window.setInterval(() => setNow(performance.now()), 40)
    return () => window.clearInterval(id)
  }, [ticking])
  useEffect(() => {
    if (!ban) return
    const id = window.setTimeout(() => {
      setBan(null); ding('morph'); sent.current = 0
      setLines((q) => [...q, { id: ++n.current, note: { zh: '申诉成功：封错人了。请继续胡聊', en: 'Appeal granted: wrong person. Carry on' } }])
    }, Math.max(0, ban.until - performance.now()))
    return () => window.clearTimeout(id)
  }, [ban, ding])
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight }, [lines, now])
  useEffect(() => { if (matchMedia('(hover: hover)').matches && !banned) box.current?.focus() }, [banned])
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.code === 'Escape' && !e.isComposing) onClose() }
    // the keyboard of a phone lies over the page: stay above it
    const view = window.visualViewport
    const fit = () => { if (view && room.current) room.current.style.height = view.height < window.innerHeight - 60 ? `${view.height}px` : '' }
    window.addEventListener('keydown', down)
    view?.addEventListener('resize', fit)
    return () => { window.removeEventListener('keydown', down); view?.removeEventListener('resize', fit) }
  }, [onClose])
  const send = useCallback((s: string) => {
    const said = s.trim()
    if (!said || busy || banned) return
    const at = performance.now()
    setText(''); setNow(at)
    sent.current++
    const [a, b] = [++n.current, ++n.current]
    if (caught(sent.current)) {
      setLines((q) => [...q, { id: a, mine: said }])
      shut = at + BAN
      setBan({ until: shut, why: WHY[Math.floor(Math.random() * WHY.length)] })
      return ding('clang')
    }
    setLines((q) => [...q, { id: a, mine: said }, { id: b, reply: answer(said, mind), from: at }])
    ding('pop')
  }, [busy, banned, mind, ding])
  const left = ban ? Math.max(0, Math.ceil((ban.until - now) / 1000)) : 0
  return (
    <div ref={room} className="play agent" role="dialog" aria-label={t({ zh: '和助手 M2 对话', en: 'Talk to M2' })}>
      <button className="base-x" aria-label={t({ zh: '关上', en: 'Close' })} onClick={onClose}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      <header>
        <b>M2 Agent</b>
        <span role="group" aria-label={t({ zh: '模型', en: 'Model' })}>{(['fast', 'deep'] as const).map((m) => <button key={m} className={m === mind ? 'on' : ''} aria-pressed={m === mind} onClick={() => setMind(m)}>{m === 'fast' ? t({ zh: '快速胡扯', en: 'Quick nonsense' }) : t({ zh: '深度胡扯', en: 'Deep nonsense' })}</button>)}</span>
      </header>
      <div ref={list} className="ag-list" aria-live="polite">
        {!lines.length && !ban && <div className="ag-hello"><h2>{t({ zh: '今天想胡扯点什么？', en: 'What shall we make up today?' })}</h2><div>{TRY.map((q) => <button key={q.en} onClick={() => send(t(q))}>{t(q)}</button>)}</div></div>}
        {lines.map((q) => {
          if ('mine' in q) return <p key={q.id} className="ag-mine">{q.mine}</p>
          if ('note' in q) return <p key={q.id} className="ag-note">{t(q.note)}</p>
          const s = shown(q)
          return (
            <div key={q.id} className="ag-its">
              <ul>{q.reply.steps.slice(0, s.steps).map((x, i) => <li key={i} className={!s.text && i === s.steps - 1 ? 'now' : ''}>{t(x)}</li>)}</ul>
              {s.text && <><small>{t({ zh: `思考了 ${q.reply.secs} 秒`, en: `Thought for ${q.reply.secs} s` })}</small><p>{s.text}{!s.done && <i className="ag-caret" />}</p></>}
              {s.done && q.reply.code && <pre>{q.reply.code}</pre>}
            </div>
          )
        })}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text) }}>
        <textarea ref={box} rows={1} value={text} maxLength={300} disabled={banned} aria-label={t({ zh: '说点什么', en: 'Say something' })} placeholder={banned ? t({ zh: `禁言中，还剩 ${left} 秒`, en: `Silenced for ${left} s` }) : t({ zh: '问 M2 任何事，它都敢答', en: 'Ask M2 anything. It will answer' })} onChange={(e) => setText(e.target.value)}
          // Enter picks a word while an input method is open; only after that does it send
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); send(text) } }} />
        {busy ? <button type="button" aria-label={t({ zh: '让它闭嘴', en: 'Stop' })} onClick={() => setStop(last.id)}><svg viewBox="0 0 24 24"><path d="M8 8h8v8H8Z" /></svg></button> : <button aria-label={t({ zh: '发送', en: 'Send' })} disabled={banned || !text.trim()}><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>}
      </form>
      <footer>{t({ zh: 'M2 会犯错，基本上全是错的。内容随机生成，没有接入任何 AI', en: 'M2 makes mistakes. Mostly. Every word is random; there is no AI behind it' })}</footer>
      {banned && <div className="ag-ban" role="alert"><div><b>{t({ zh: '账号已被封禁', en: 'Account suspended' })}</b><p>{t(ban.why)}</p><strong>{left}</strong><p>{t({ zh: '秒后自动解封。申诉已提交给一只鸭子', en: 'seconds to go. A duck is reviewing your appeal' })}</p><i style={{ animationDuration: `${BAN}ms`, animationDelay: `${ban.until - BAN - now}ms` }} key={ban.until} /></div></div>}
    </div>
  )
}
