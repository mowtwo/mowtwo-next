import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { PODS } from './areas/rules'
import type { AreaId, HeroId, PetId } from './game'
import { errands, type Life, MOONS } from './life'
import { HOUSE, KITS } from './planet'
import './phone.css'

/**
 * The phone in your pocket: Giggle Lab's pocket phone in its island dress, with what is of use
 * out here. Half of it is a tribute: radio stations to drive to, somebody else to become from
 * high above, and numbers that do things if you know them.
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
  { id: 'quay', name: { en: 'Harbour Nights', zh: '码头夜班车' }, note: { en: 'For the way home', zh: '适合回家路上' } },
  { id: 'arcade', name: { en: '8-bit 88.8', zh: '八位机 88.8' }, note: { en: 'Beep', zh: '哔哔哔' } },
]
const HINTS: L[] = [
  { en: 'They say 3-2-1 is a good number', zh: '听说 321 这个号码很灵' },
  { en: 'Four eights, if you are short of shells', zh: '缺贝壳的话，试试四个八' },
  { en: '1024 turns day into night', zh: '打 1024，白天黑夜会对调' },
  { en: 'There is one everybody knows by heart: 520…', zh: '有个号码大家都会背：520 开头' },
]
type App = 'jobs' | 'camera' | 'radio' | 'swap' | 'dial'
type Props = {
  time: string
  life: Life
  grown: PetId[]
  hero: HeroId
  station: Station | null
  onStation: (s: Station | null) => void
  onMap: () => void
  onMenu: () => void
  onSwap: (h: HeroId) => void
  onDial: (n: string) => L
  onSnap: () => string | null
  onClose: () => void
}
const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)
const APPS: { id: App | 'map' | 'menu'; name: L; color: string; d: string }[] = [
  { id: 'map', name: { en: 'Map', zh: '星图' }, color: '#4aa8b8', d: 'm4 7 5-2 6 2 5-2v12l-5 2-6-2-5 2ZM9 5v12M15 7v12' },
  { id: 'jobs', name: { en: 'To do', zh: '要做的事' }, color: '#5fae62', d: 'm5 7 1.500 1.500L9 6M5 13l1.500 1.500L9 12M12.500 7.500H19M12.500 13.500H19M6 19h13' },
  { id: 'camera', name: { en: 'Camera', zh: '拍照' }, color: '#e8864a', d: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4ZM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400Z' },
  { id: 'radio', name: { en: 'Radio', zh: '电台' }, color: '#b46ac0', d: 'M4 10h16v9H4ZM7 10l9-5M15.500 14.500h.010M7 13.500h4M7 16h4' },
  { id: 'swap', name: { en: 'Swap', zh: '换人' }, color: '#e0564c', d: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.500 19c.500-3.500 2.500-5 5.500-5s5 1.500 5.500 5M16 5l3 3-3 3M19 8h-4' },
  { id: 'dial', name: { en: 'Dial', zh: '拨号' }, color: '#5a86d8', d: 'M6 4h4l1.500 5-2.500 1.500a11 11 0 0 0 4.500 4.500L15 12.500l5 1.500v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z' },
]
export function Phone(p: Props) {
  const { t } = useLocale()
  const [app, setApp] = useState<App | null>(null)
  const [shot, setShot] = useState<string | null>(null)
  const { onSnap, onClose } = p
  const snap = useCallback(() => setShot(onSnap()), [onSnap])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'KeyP' && e.code !== 'Backspace') return
      if (e.code === 'KeyP') onClose()
      else if (app !== 'dial') setApp(null)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [app, onClose])
  const open = (id: (typeof APPS)[number]['id']) => {
    if (id === 'map') p.onMap()
    else if (id === 'menu') p.onMenu()
    else {
      setApp(id)
      if (id === 'camera') snap()
    }
  }
  const title = APPS.find((a) => a.id === app)?.name
  return (
    <div className="phone-room" onClick={(e) => e.target === e.currentTarget && p.onClose()}>
      <div className="phone" role="dialog" aria-label={t({ en: 'Pocket phone', zh: '口袋手机' })}>
        <div className="phone-screen">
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
                    <i style={{ background: a.color }}><Glyph d={a.d} /></i>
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
                  {PODS.map((h) => (
                    <button key={h.hero} className={p.hero === h.hero ? 'on' : ''} disabled={p.hero === h.hero} onClick={() => p.onSwap(h.hero)}><b>{t(h.name)}</b><small>{p.hero === h.hero ? t({ en: 'This is you', zh: '就是你' }) : t({ en: 'Somewhere else, busy', zh: '在别的地方忙着' })}</small></button>
                  ))}
                </Rows>
              )}
              {app === 'dial' && <Dial onDial={p.onDial} />}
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
          <nav>
            <button aria-label={t({ en: 'Back', zh: '返回' })} onClick={() => (app ? setApp(null) : p.onClose())}><Glyph d="M15 6 9 12l6 6" /></button>
            <button aria-label={t({ en: 'Phone home', zh: '手机桌面' })} onClick={() => setApp(null)}><Glyph d="M12 17.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11Z" /></button>
            <button aria-label={t({ en: 'Put it away', zh: '收起手机' })} onClick={p.onClose}><Glyph d="M7 7l10 10M17 7 7 17" /></button>
          </nav>
        </div>
      </div>
    </div>
  )
}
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
function Dial({ onDial }: { onDial: (n: string) => L }) {
  const { t } = useLocale()
  const [n, setN] = useState('')
  const [say, setSay] = useState<L>(() => HINTS[Math.floor(Math.random() * HINTS.length)])
  const press = (k: string) => {
    if (k === '⌫') return setN((v) => v.slice(0, -1))
    if (k !== '☎') return setN((v) => (v + k).slice(0, 11))
    if (!n) return
    setSay(onDial(n))
    setN('')
  }
  return (
    <div className="phone-dial">
      <output>{n || ' '}</output>
      <p>{t(say)}</p>
      <div>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '☎'].map((k) => (
          <button key={k} className={k === '☎' ? 'call' : ''} aria-label={k === '☎' ? t({ en: 'Call', zh: '拨打' }) : k === '⌫' ? t({ en: 'Delete', zh: '删除' }) : k} onClick={() => press(k)}>
            {k === '☎' ? <Glyph d="M6 4h4l1.500 5-2.500 1.500a11 11 0 0 0 4.500 4.500L15 12.500l5 1.500v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z" /> : k === '⌫' ? <Glyph d="M9 6h11v12H9l-6-6ZM12 9.500l5 5M17 9.500l-5 5" /> : k}
          </button>
        ))}
      </div>
    </div>
  )
}
