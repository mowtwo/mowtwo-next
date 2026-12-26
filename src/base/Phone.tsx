import type { Guest } from './guests'
import { Words } from './Words'
import './words.css'
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { type AreaId, type HeroId, HEROES, type PetId } from './game'
import { PEOPLE } from './people'
import { errands, type Life, MOONS } from './life'
import { Album } from './Kitchen'
import { HOUSE, KITS } from './planet'
import { FORMS } from './forms'
import { ALL, armName, ARMS, CALLS, CLUES, found, known, TRICKS } from './numbers'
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
type App = 'album' | 'jobs' | 'camera' | 'radio' | 'swap' | 'dial' | 'word'
type Props = {
  guest: Guest | null
  onGuest: (g: Guest | null) => void
  time: string
  life: Life
  grown: PetId[]
  hero: HeroId
  station: Station | null
  onStation: (s: Station | null) => void
  onMap: () => void
  /** three seats, wherever you are */
  onCards: () => void
  /** it raining requests */
  onTyping: () => void
  onMenu: () => void
  /** fold it down into the watch */
  onWatch: () => void
  onSwap: (h: HeroId) => void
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
const APPS: { id: App | 'map' | 'menu' | 'watch' | 'cards' | 'typing'; name: L; d: string }[] = [
  { id: 'map', name: { en: 'Map', zh: '星图' }, d: 'm4 7 5-2 6 2 5-2v12l-5 2-6-2-5 2ZM9 5v12M15 7v12' },
  { id: 'cards', name: { en: 'Kingdoms', zh: '三国牌' }, d: 'M9 5h9v14H9ZM9 7 5 8.500 8.500 19M13.500 9l2 3-2 3-2-3Z' },
  { id: 'typing', name: { en: 'Typing', zh: '打字' }, d: 'M3 7h18v11H3ZM6.500 10.500h.1M10 10.500h.1M13.500 10.500h.1M17 10.500h.1M8 14.500h8' },
  { id: 'jobs', name: { en: 'To do', zh: '要做的事' }, d: 'm5 7 1.500 1.500L9 6M5 13l1.500 1.500L9 12M12.500 7.500H19M12.500 13.500H19M6 19h13' },
  { id: 'camera', name: { en: 'Camera', zh: '拍照' }, d: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4ZM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400Z' },
  { id: 'radio', name: { en: 'Radio', zh: '电台' }, d: 'M4 10h16v9H4ZM7 10l9-5M15.500 14.500h.010M7 13.500h4M7 16h4' },
  { id: 'swap', name: { en: 'Swap', zh: '换人' }, d: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.500 19c.500-3.500 2.500-5 5.500-5s5 1.500 5.500 5M16 5l3 3-3 3M19 8h-4' },
  { id: 'album', name: { en: 'Album', zh: '图鉴' }, d: 'M3.5 12C7 7 13 7 17 12c-4 5-10 5-13.5 0ZM17 12l4-3.5v7ZM7.500 11.500v.1' },
  { id: 'watch', name: { en: 'Watch', zh: '手表' }, d: 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM9 6l.500-3h5l.500 3M9 18l.500 3h5l.500-3M9.500 14v-4l2.500 2 2.500-2v4' },
  { id: 'dial', name: { en: 'Numbers', zh: '号码簿' }, d: 'M6 4h4l1.500 5-2.500 1.500a11 11 0 0 0 4.500 4.500L15 12.500l5 1.500v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z' },
  { id: 'word', name: { en: 'The word', zh: '口令' }, d: 'M12 12a4 4 0 1 0-4-4c0 1.500.7 2.700 1.700 3.500L8 20h8l-1.700-8.500' },
]
export function Phone(p: Props) {
  const { t } = useLocale()
  const [app, setApp] = useState<App | null>(null)
  const [shot, setShot] = useState<string | null>(null)
  const [n, setN] = useState('')
  const [say, setSay] = useState<L | null>(null)
  const [book, setBook] = useState(known)
  /** standing by, then shut */
  const [shut, setShut] = useState<'ready' | 'shut' | null>(null)
  const { onSnap, onClose, onDial, onKey } = p
  const snap = useCallback(() => setShot(onSnap()), [onSnap])
  const press = useCallback((k: string) => {
    if (shut) return
    onKey(k)
    setApp('dial')
    if (k === 'del') return setN((v) => v.slice(0, -1))
    if (k !== 'call') {
      setSay(null)
      return setN((v) => (v + k).slice(0, 11))
    }
    if (!n) return
    const { say, go } = onDial(n)
    if (n in ALL) setBook(found(n))
    setSay(say)
    if (!go) return setN('')
    setShut('ready')
    window.setTimeout(() => setShut('shut'), 900)
    window.setTimeout(go, 1250)
  }, [n, onDial, onKey, shut])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const digit = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (digit) press(digit)
      else if (e.code === 'KeyP') onClose()
      else if (e.code === 'Backspace') { if (app === 'dial' && n) press('del'); else setApp(null) }
      else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && app === 'dial' && n) { e.preventDefault(); press('call') }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [app, n, onClose, press])
  const open = (id: (typeof APPS)[number]['id']) => {
    if (id === 'map') p.onMap()
    else if (id === 'menu') p.onMenu()
    else if (id === 'cards') p.onCards()
    else if (id === 'typing') p.onTyping()
    else if (id === 'watch') p.onWatch()
    else {
      setApp(id)
      if (id === 'camera') snap()
    }
  }
  const title = APPS.find((a) => a.id === app)?.name
  return (
    <div className="phone-room" onClick={(e) => e.target === e.currentTarget && p.onClose()}>
      <div className={`phone ${shut ?? ''}`} style={p.glow ? ({ '--lit': p.glow } as CSSProperties) : undefined} role="dialog" aria-label={t({ en: 'Pocket phone', zh: '口袋手机' })}>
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
                    {t(a.name)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={`phone-app ${app}`} key={app}>
              <h2>{t(title!)}</h2>
              {app === 'jobs' && <Jobs life={p.life} grown={p.grown} />}
              {app === 'radio' && (
                <Rows>
                  {[{ id: null, name: { en: 'Off', zh: '关掉' }, note: { en: 'Whatever is playing here', zh: '听这里本来的音乐' } }, ...STATIONS].map((s) => (
                    <button key={s.id ?? 'off'} className={p.station === s.id ? 'on' : ''} aria-pressed={p.station === s.id} onClick={() => p.onStation(s.id)}><b>{t(s.name)}</b><small>{t(s.note)}</small></button>
                  ))}
                </Rows>
              )}
              {app === 'swap' && (
                <Rows>
                  {HEROES.map((h) => (
                    <button key={h} className={p.hero === h ? 'on' : ''} disabled={p.hero === h} onClick={() => p.onSwap(h)}><b>{t(PEOPLE[h].name)}</b><small>{p.hero === h ? t({ en: 'This is you', zh: '就是你' }) : t({ en: 'Somewhere else, busy', zh: '在别的地方忙着' })}</small></button>
                  ))}
                </Rows>
              )}
              {app === 'word' && <><Words guest={p.guest} onGuest={p.onGuest} />{p.guest && <button className="words-back" onClick={() => p.onGuest(null)}>{t({ en: 'Be yourself again', zh: '变回自己' })}</button>}</>}
              {app === 'album' && <Album life={p.life} />}
              {app === 'dial' && <Numbers n={n} say={say} book={book} ready={!!shut} />}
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
            <button aria-label={t({ en: 'Back', zh: '返回' })} onClick={() => (app ? setApp(null) : p.onClose())}><Glyph d="M15 6 9 12l6 6" /></button>
            <button className="pad" aria-label={t({ en: 'Phone home', zh: '手机桌面' })} onClick={() => setApp(null)}><i /></button>
            <button aria-label={t({ en: 'Put it away', zh: '收起手机' })} onClick={p.onClose}><Glyph d="M7 7l10 10M17 7 7 17" /></button>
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
function Numbers({ n, say, book, ready }: { n: string; say: L | null; book: string[]; ready: boolean }) {
  const { t } = useLocale()
  const [hint] = useState(() => (CLUES.find(([k]) => !book.includes(k)) ?? CLUES[0])[1])
  return (
    <div className={`phone-dial ${ready ? 'ready' : ''}`}>
      <output>{n || '—'}</output>
      <p aria-live="polite">{t(say ?? hint)}</p>
      {!ready && (
        <ul>
          {book.map((k) => <li key={k}><b>{k}</b><span>{t(k in CALLS ? FORMS[CALLS[k]].name : k in ARMS ? armName(k) : TRICKS[k].name)}</span></li>)}
          <li className="rest">{t({ en: `${Object.keys(ALL).length - book.length} numbers still unknown`, zh: `还有 ${Object.keys(ALL).length - book.length} 个号码没找到` })}</li>
        </ul>
      )}
    </div>
  )
}
