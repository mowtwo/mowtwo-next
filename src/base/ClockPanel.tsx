import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { ask, clock, hourOf, now, offBy, set, zone } from './clock'
import './bank.css'

/** put the watch right: once when the island started keeping real time, and again whenever you like */
export function ClockPanel({ ding, onClose }: { ding: (s: 'pick' | 'win') => void; onClose: () => void }) {
  const { t, locale } = useLocale()
  const [, tick] = useState(0)
  const [state, setState] = useState<'first' | 'asking' | 'done' | 'alone'>(() => (clock() && clock()!.zone === zone() ? 'done' : 'first'))
  useEffect(() => { const id = window.setInterval(() => tick((n) => n + 1), 500); return () => window.clearInterval(id) }, [])
  const put = async () => {
    setState('asking'); ding('pick')
    const skew = await ask()
    set(skew ?? 0)
    setState(skew === null ? 'alone' : 'done'); ding('win')
  }
  const at = now()
  const h = hourOf(at)
  const s = new Date(at).getSeconds()
  const hand = (turn: number, long: number, w: number) => <path d={`M0 0V${-long}`} strokeWidth={w} transform={`rotate(${turn * 360})`} />
  return (
    <div className="base-map clockset" onClick={(e) => e.target === e.currentTarget && state !== 'asking' && onClose()}>
      <article className="base-about" role="dialog" aria-label={t({ zh: '对表', en: 'Set the clock' })}>
        <svg viewBox="-50 -50 100 100" aria-hidden className={state === 'asking' ? 'asking' : ''}><circle r="46" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-42V-38" transform={`rotate(${i * 30})`} />)}{hand(h / 12, 24, 3)}{hand(h % 1, 35, 2)}{hand(s / 60, 38, 0.8)}</svg>
        <b>{new Date(at).toLocaleTimeString(locale === 'zh' ? 'zh-CN' : 'en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</b>
        <small>{new Date(at).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })} · {zone()}</small>
        <p>{state === 'first' ? t({ zh: '从现在起，这里的时间跟你那边一样走：你天黑，岛上也天黑。先对一次表。', en: 'From now on it is as late here as it is where you are: dark outside, dark on the island. Set your watch once.' }) : state === 'asking' ? t({ zh: '正在对表……', en: 'Asking the time…' }) : state === 'alone' ? t({ zh: '没联上网，先按你设备的时间走。', en: 'Nobody to ask. Your device will do for now.' }) : t(offBy(clock()?.skew ?? 0))}</p>
        <span>{state === 'first' || state === 'asking' ? <button disabled={state === 'asking'} onClick={() => void put()}>{t({ zh: '校准时钟', en: 'Set it' })}</button> : <><button onClick={() => void put()}>{t({ zh: '重新校准', en: 'Again' })}</button><button onClick={onClose}>{t({ zh: '好了', en: 'Done' })}</button></>}</span>
      </article>
    </div>
  )
}
