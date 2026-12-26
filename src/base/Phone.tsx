import { askWord, type Guest } from './guests'
import { Contacts } from './Contacts'
import { remember } from './known'
import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import type { AreaId, FormId, HeroId, PetId } from './game'
import type { GuestId } from './guests'
import { Everybody } from './Roster'
import { MatePage } from './MatePage'
import { type Trip, TRIPS } from './news'
import { errands, type Life, MOONS } from './life'
import { Album } from './Kitchen'
import { HOUSE, KITS } from './planet'
import { ALL, found, known } from './numbers'
import './phone.css'

/**
 * The phone in your pocket: a flip phone out of dark metal, a screen in the lid and real keys
 * below the hinge. Radio stations to drive to, somebody else to become from high above, and
 * numbers that change you: key them in, press the call key, and it snaps shut.
 */
export type Station = AreaId | 'arcade'
const STATIONS: { id: Station; name: L; note: L }[] = [
  { id: 'ship', name: { en: 'Orbit FM', zh: '轨道之声' }, note: { en: 'Space brass', zh: '太空铜管' } },
  { id: 'isle', name: { en: 'Island Breeze', zh: '小岛慢悠悠' }, note: { en: 'Bossa nova', zh: '波萨诺瓦' } },
  { id: 'cards', name: { en: 'Tavern Radio', zh: '酒馆点歌台' }, note: { en: 'War drums and a jig', zh: '战鼓和小提琴' } },
  { id: 'pets', name: { en: 'Summer Holiday', zh: '暑假频道' }, note: { en: 'March for two', zh: '和伙伴一起走' } },
  { id: 'arena', name: { en: 'Storm Rock', zh: '风暴摇滚' }, note: { en: 'Loud', zh: '有点吵' } },
  { id: 'planet', name: { en: 'Nobody About', zh: '四下无人' }, note: { en: 'Slow synths', zh: '很慢的合成器' } },
  { id: 'city', name: { en: 'Half Past Seven', zh: '晚上七点半' }, note: { en: 'Opening theme', zh: '片头曲' } },
  { id: 'gold', name: { en: 'Yellow FM', zh: '黄澄澄电台' }, note: { en: 'Bouncy', zh: '一蹦一蹦的' } },
  { id: 'quay', name: { en: 'Harbour Nights', zh: '码头夜班车' }, note: { en: 'For the way home', zh: '适合回家路上' } },
  { id: 'toys', name: { en: 'Sunday Afternoon', zh: '星期天下午' }, note: { en: 'Guitar, no hurry', zh: '吉他，不着急' } },
  { id: 'fairy', name: { en: 'Balala FM', zh: '巴啦啦电台' }, note: { en: 'On company time', zh: '上班时间收听' } },
  { id: 'arcade', name: { en: '8-bit 88.8', zh: '八位机 88.8' }, note: { en: 'Beep', zh: '哔哔哔' } },
]
/** what the other end says; `go` is what happens once the phone has snapped shut */
export type Answer = { say: L; go?: () => void }
export type App = 'play' | 'album' | 'jobs' | 'camera' | 'radio' | 'swap' | 'mate' | 'dial'
type Props = {
  /** which page it opens at; the same phone, however you got there */
  start: App | null
  touch: boolean
  guest: Guest | null
  /** a word was right */
  onGuest: (g: Guest | null) => void
  onHero: (h: HeroId) => void
  /** somebody hidden you have met before */
  onMet: (g: Guest | null) => void
  pic: (id: HeroId | GuestId | FormId) => string
  mate: ComponentProps<typeof MatePage>
  /** what you can turn into, and what you are now; the same one again changes you back */
  ways: FormId[]
  form: FormId | null
  onForm: (f: FormId) => void
  time: string
  life: Life
  grown: PetId[]
  hero: HeroId
  station: Station | null
  onStation: (s: Station | null) => void
  onMap: () => void
  /** straight to something to play; null where you cannot leave */
  onTrip: ((t: Trip) => void) | null
  /** things waiting in the fields */
  count: number
  /** told by the machine itself, even from behind another tab; null: this browser cannot */
  bell: { on: boolean; refused: boolean; ask: () => void } | null
  onMenu: () => void
  /** fold it down into the watch */
  onWatch: () => void
  onDial: (n: string) => Answer
  onKey: (k: string) => void
  /** the colour of who you have changed into */
  glow?: string
  onSnap: () => string | null
  onClose: () => void
}
const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)
const APPS: { id: App | 'map' | 'menu' | 'watch'; name: L; d: string }[] = [
  { id: 'play', name: { en: 'Play', zh: '去玩' }, d: 'M7 8h10a4 4 0 0 1 4 4.500c-.3 3-1.500 5-3 5-1.300 0-2-2-3.500-2h-5c-1.500 0-2.200 2-3.500 2-1.500 0-2.700-2-3-5A4 4 0 0 1 7 8ZM8 10.500v3M6.500 12h3M15.500 11h.1M17.500 13h.1' },
  { id: 'map', name: { en: 'Map', zh: '星图' }, d: 'm4 7 5-2 6 2 5-2v12l-5 2-6-2-5 2ZM9 5v12M15 7v12' },
  { id: 'jobs', name: { en: 'To do', zh: '要做的事' }, d: 'm5 7 1.500 1.500L9 6M5 13l1.500 1.500L9 12M12.500 7.500H19M12.500 13.500H19M6 19h13' },
  { id: 'camera', name: { en: 'Camera', zh: '拍照' }, d: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4ZM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400Z' },
  { id: 'radio', name: { en: 'Radio', zh: '电台' }, d: 'M4 10h16v9H4ZM7 10l9-5M15.500 14.500h.010M7 13.500h4M7 16h4' },
  { id: 'swap', name: { en: 'Swap', zh: '换人' }, d: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.500 19c.500-3.500 2.500-5 5.500-5s5 1.500 5.500 5M16 5l3 3-3 3M19 8h-4' },
  { id: 'mate', name: { en: 'Helper', zh: '助手' }, d: 'M12 6V3.500M6 9.500A3.500 3.500 0 0 1 9.500 6h5A3.500 3.500 0 0 1 18 9.500v5a3.500 3.500 0 0 1-3.500 3.500h-5A3.500 3.500 0 0 1 6 14.500ZM9.500 11v2M14.500 11v2M9 21h6' },
  { id: 'album', name: { en: 'Album', zh: '图鉴' }, d: 'M3.5 12C7 7 13 7 17 12c-4 5-10 5-13.5 0ZM17 12l4-3.5v7ZM7.500 11.500v.1' },
  { id: 'watch', name: { en: 'Watch', zh: '手表' }, d: 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM9 6l.500-3h5l.500 3M9 18l.500 3h5l.500-3M9.500 14v-4l2.500 2 2.500-2v4' },
  { id: 'dial', name: { en: 'Contacts', zh: '联系人' }, d: 'M7 4h12v16H7ZM4 8h3M4 12h3M4 16h3M13 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9.500 16.500c.4-2 1.600-3 3.500-3s3.100 1 3.500 3' },
]
export function Phone(p: Props) {
  const { t } = useLocale()
  /** the pages you came through; the last one is showing */
  const [trail, setTrail] = useState<(App | null)[]>([p.start])
  const app = trail[trail.length - 1]
  const setApp = useCallback((a: App | null) => setTrail((l) => (a === null ? [null] : l[l.length - 1] === a ? l : [...l, a])), [])
  const [busy, setBusy] = useState(false)
  const [shot, setShot] = useState<string | null>(null)
  const [n, setN] = useState('')
  const [say, setSay] = useState<L | null>(null)
  const [book, setBook] = useState(known)
  /** standing by, then shut */
  const [shut, setShut] = useState<'ready' | 'shut' | null>(null)
  const { onSnap, onClose, onDial, onKey, start, touch } = p
  // another shortcut while it is open: the same phone turns to that page
  useEffect(() => setTrail([start]), [start])
  /** one step: out of the page, or into the pocket */
  const back = useCallback(() => { if (trail.length < 2) onClose(); else setTrail((l) => l.slice(0, -1)) }, [trail, onClose])
  const snap = useCallback(() => setShot(onSnap()), [onSnap])
  const { onGuest } = p
  /** a number does what that number does; anything else is a word, and somebody may answer to it */
  const call = useCallback(async (what = n) => {
    const w = what.trim()
    if (!w || shut || busy) return
    onKey('call')
    if (!Object.hasOwn(ALL, w)) {
      setBusy(true)
      const r = await askWord(w)
      setBusy(false)
      if (typeof r === 'object') { remember(r, w); return onGuest(r) }
      if (r === 'no' && /^\d+$/.test(w)) { setSay(onDial(w).say); return setN('') }
      return setSay({ no: { en: 'Nobody answers to that', zh: '没有人应声' }, wait: { en: 'Too many guesses. Give it a minute', zh: '猜得太快了，过一分钟再来' }, off: { en: 'No signal. Try again in a moment', zh: '没信号，等会儿再试' } }[r])
    }
    setN(w)
    const { say, go } = onDial(w)
    setBook(found(w))
    setSay(say)
    if (!go) return setN('')
    setShut('ready')
    window.setTimeout(() => setShut('shut'), 900)
    window.setTimeout(go, 1250)
  }, [n, shut, busy, onKey, onDial, onGuest])
  const press = useCallback((k: string) => {
    if (shut) return
    if (k === 'call') return void call()
    onKey(k)
    setApp('dial')
    if (k === 'del') return setN((v) => v.slice(0, -1))
    setSay(null)
    setN((v) => (v + k).slice(0, 40))
  }, [call, onKey, setApp, shut])
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keys.current = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      // while it is out it has all the keys: nobody walks off, nobody shoots
      const writing = e.target instanceof HTMLInputElement
      const used = () => { e.preventDefault(); e.stopImmediatePropagation() }
      if (e.isComposing) return e.stopImmediatePropagation()
      if (e.code === 'Escape') { used(); if (!e.repeat) back(); return }
      if (writing) return e.stopImmediatePropagation()
      const digit = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]
      const to: App | null | undefined = e.code === 'BracketLeft' ? 'swap' : e.code === 'BracketRight' ? 'dial' : undefined
      if (!['Tab', 'Enter', 'Space', 'NumpadEnter'].includes(e.code) && !e.code.startsWith('Arrow')) used()
      if (digit) press(digit)
      else if (e.code === 'KeyP') onClose()
      else if (to && !e.repeat) { if (app === to) onClose(); else setApp(to) }
      else if (e.code === 'Backspace') { if (app === 'dial' && n) press('del'); else back() }
      else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && app === 'dial' && n) { used(); press('call') }
      else if (e.code === 'Space' || e.code === 'Enter') e.stopImmediatePropagation()
    }
  })
  useEffect(() => {
    const key = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [])
  const open = (id: (typeof APPS)[number]['id']) => {
    if (id === 'map') p.onMap()
    else if (id === 'menu') p.onMenu()
    else if (id === 'watch') p.onWatch()
    else {
      setApp(id)
      if (id === 'camera') snap()
    }
  }
  const title = APPS.find((a) => a.id === app)?.name
  return (
    <div className="phone-room" onClick={(e) => e.target === e.currentTarget && p.onClose()}>
      <div className={`phone ${shut ?? ''} ${app === 'swap' || app === 'mate' ? 'wide' : ''}`} style={p.glow ? ({ '--lit': p.glow } as CSSProperties) : undefined} role="dialog" aria-label={t({ en: 'Pocket phone', zh: '口袋手机' })}>
        <div className="phone-lid"><div className="phone-screen">
          <header>
            <span>{t({ en: 'Base signal', zh: '基地信号' })}</span>
            <time>{p.time}</time>
          </header>
          {!app ? (
            <div className="phone-home">
              <div className="phone-clock">
                <b>{p.time}</b>
                <span>{t({ en: `${p.life.shells} shells`, zh: `贝壳 ${p.life.shells}` })}</span>
              </div>
              <div className="phone-apps">
                {APPS.map((a, i) => (
                  <button key={a.id} autoFocus={!i} onClick={() => open(a.id)}>
                    <i><Glyph d={a.d} /></i>
                    {a.id === 'play' && p.count > 0 && <em className="has-news">{p.count}</em>}
                    {t(a.name)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={`phone-app ${app}`} key={app}>
              <h2>{t(title!)}</h2>
              {app === 'play' && <Trips life={p.life} onTrip={p.onTrip} bell={p.bell} />}
              {app === 'jobs' && <Jobs life={p.life} grown={p.grown} />}
              {app === 'radio' && (
                <Rows>
                  {[{ id: null, name: { en: 'Off', zh: '关掉' }, note: { en: 'Whatever is playing here', zh: '听这里本来的音乐' } }, ...STATIONS].map((s) => (
                    <button key={s.id ?? 'off'} className={p.station === s.id ? 'on' : ''} aria-pressed={p.station === s.id} onClick={() => p.onStation(s.id)}><b>{t(s.name)}</b><small>{t(s.note)}</small></button>
                  ))}
                </Rows>
              )}
              {app === 'swap' && <Everybody hero={p.hero} guest={p.guest} form={p.form} ways={p.ways} onForm={p.onForm} pic={p.pic} onHero={p.onHero} onGuest={p.onMet} onSay={() => setApp('dial')} onSame={onClose} />}
              {app === 'mate' && <MatePage {...p.mate} />}
              {app === 'album' && <Album life={p.life} />}
              {app === 'dial' && <Contacts text={n} onText={(v) => { setN(v); setSay(null) }} onCall={(k) => void call(k)} say={say} busy={busy} ready={!!shut} book={book} guest={p.guest} now={start === 'dial' || !touch} pic={p.pic} onMet={p.onMet} ways={p.ways} form={p.form} onForm={p.onForm} />}
              {app === 'camera' && (
                <div className="phone-photo">
                  {shot ? <img key={shot.length} src={shot} alt={t({ en: 'What you were looking at', zh: '刚才看到的画面' })} /> : <p>{t({ en: 'The picture did not come out.', zh: '这张没拍出来。' })}</p>}
                  <div>
                    <button onClick={snap}>{t({ en: 'Again', zh: '再拍' })}</button>
                    {shot && <a href={shot} download="secret-base.jpg">{t({ en: 'Keep it', zh: '保存' })}</a>}
                  </div>
                </div>
              )}
            </div>
          )}
        </div></div>
        <div className="phone-hinge" aria-hidden><i /><i /><i /></div>
        <div className="phone-deck">
          <nav>
            <button aria-label={t({ en: 'Back', zh: '返回' })} onClick={back}><Glyph d="M15 6 9 12l6 6" />{!touch && <kbd>Esc</kbd>}</button>
            <button className="pad" aria-label={t({ en: 'Phone home', zh: '手机桌面' })} onClick={() => setApp(null)}><i /></button>
            <button aria-label={t({ en: 'Put it away', zh: '收起手机' })} onClick={p.onClose}><Glyph d="M7 7l10 10M17 7 7 17" />{!touch && <kbd>P</kbd>}</button>
          </nav>
          <div className="phone-keys">
            {KEYS.map(([k, sub]) => (
              <button key={k} className={k} aria-label={k === 'call' ? t({ en: 'Call', zh: '接通' }) : k === 'del' ? t({ en: 'Delete', zh: '删除' }) : k} onClick={() => press(k)}>
                {k === 'call' ? <b>{t({ en: 'CALL', zh: '接通' })}</b> : k === 'del' ? <Glyph d="M9 6h11v12H9l-6-6ZM12 9.500l5 5M17 9.500l-5 5" /> : <><b>{k}</b><small>{sub}</small></>}
              </button>
            ))}
          </div>
        </div>
        <Charm />
      </div>
    </div>
  )
}
const KEYS: [string, string][] = [['1', ''], ['2', 'ABC'], ['3', 'FIRE 火'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'WIND 风'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'BOLT 雷'], ['del', ''], ['0', '+'], ['call', '']]
/** a small armoured figure on a strap: its chest is lit in the colour of whoever you are now */
const Charm = () => (
  <svg className="phone-charm" viewBox="0 0 40 96" aria-hidden>
    <path className="strap" d="M20 0C8 12 30 20 20 38" />
    <path className="steel" d="m12 46 3-7h10l3 7-2 7H14ZM8 55h24l2 7-6 3v10H12V65l-6-3ZM12 77h7v13h-9ZM21 77h7l2 13h-9ZM4 64l5 2-1 12H3ZM36 64l-5 2 1 12h5Z" />
    <path className="lit" d="m14 47 5 2v2l-5-1ZM26 47l-5 2v2l5-1ZM20 58l4 4-4 5-4-5ZM20 36l1.500-6L23 37Z" />
  </svg>
)
const Rows = ({ children }: { children: ReactNode }) => <div className="phone-rows">{children}</div>
function Trips({ life, onTrip, bell }: { life: Life; onTrip: Props['onTrip']; bell: Props['bell'] }) {
  const { t } = useLocale()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id) }, [])
  if (!onTrip) return <p className="phone-none">{t({ en: 'Finish this match first.', zh: '先打完这一场再说。' })}</p>
  return (
    <div className="phone-trips">
      {TRIPS.map((x) => { const n = x.mark?.(life, now) ?? 0; return <button key={x.id} style={{ '--own': x.color } as CSSProperties} onClick={() => onTrip(x)}><Glyph d={x.d} /><span>{t(x.name)}</span><small>{t(x.note(life, now))}</small>{n > 0 && <em>{n}</em>}</button> })}
      {bell && <button className="bell" aria-pressed={bell.on} onClick={bell.ask}><Glyph d="M6 16h12l-1.500-2V10a4.500 4.500 0 0 0-9 0v4ZM10.500 19h3" /><span>{t({ en: 'Tell me on this machine', zh: '系统通知' })}</span><small>{t(bell.refused ? { en: 'Blocked in the browser settings', zh: '被浏览器拦住了，要去设置里打开' } : { en: 'Ripe or thirsty, while this page is behind another', zh: '切到别的页面时，菜熟了也告诉你' })}</small><i aria-hidden /></button>}
    </div>
  )
}
function Jobs({ life, grown }: { life: Life; grown: PetId[] }) {
  const { t } = useLocale()
  const [now] = useState(() => Date.now())
  const kit = KITS[life.kit]
  const list: { where: L; what: L; done: boolean }[] = [
    { where: { en: 'The island', zh: '小岛' }, what: errands(life, now)[0], done: false },
    { where: { en: 'Moons nobody mentions', zh: '没人提起的月亮' }, what: { en: `${life.moons.length} of ${MOONS.length} found`, zh: `找到 ${life.moons.length} / ${MOONS.length}` }, done: life.moons.length === MOONS.length },
    { where: { en: 'Partners', zh: '伙伴' }, what: { en: `${grown.length} have evolved`, zh: `有 ${grown.length} 只进化过` }, done: false },
    { where: { en: 'The little planet', zh: '拓荒星' }, what: kit ? { en: `Next: ${kit.name.en}, ${life.ore}/${kit.price} ore`, zh: `下一样：${kit.name.zh}，矿石 ${life.ore}/${kit.price}` } : { en: 'The camp is complete', zh: '营地都造好了' }, done: !kit },
    { where: { en: 'The square house', zh: '方块屋' }, what: life.cubes >= HOUSE.length ? { en: 'Finished', zh: '盖好了' } : { en: `${Math.round((life.cubes / HOUSE.length) * 100)}% up`, zh: `盖了 ${Math.round((life.cubes / HOUSE.length) * 100)}%` }, done: life.cubes >= HOUSE.length },
  ]
  return <ul className="phone-jobs">{list.map((j) => <li key={j.where.en} className={j.done ? 'done' : ''}><b>{t(j.where)}</b>{t(j.what)}</li>)}</ul>
}
