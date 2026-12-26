import { useEffect, useMemo, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { l } from './cast'
import type { Sound } from './life'
import { face } from './same'
import './pack.css'

/** A pack of five, turned over one at a time. The light says gold every time; so does the card. */
const KEY = 'm2.base.same'
const read = () => { try { return Math.max(0, Math.floor(Number(localStorage.getItem(KEY)) || 0)) } catch { return 0 } }
const SAY: L[] = [
  l('橙光！这包有了！', 'Orange light! This is the one!'),
  l('……怎么又是这张', '…This one again'),
  l('没关系，还有三张', 'Never mind. Three to go'),
  l('这一张手感不一样', 'This one feels different'),
  l('它确实不一样：它是闪的', 'It was different: it is shiny'),
]
const END: L[] = [l('恭喜，全图鉴已集齐：1/1', 'Collection complete: 1 of 1'), l('分解能得一张新卡：又是我', 'Dust it for a new card: Me Again'), l('下一包一定不一样', 'The next pack will be different'), l('概率公示：又是我 100%', 'Published odds: Me Again, 100%')]
export function Pack({ onClose, ding }: { onClose: () => void; ding: (s: Sound) => void }) {
  const { t } = useLocale()
  const [torn, setTorn] = useState(false)
  const [open, setOpen] = useState(0)
  const [had, setHad] = useState(read)
  const art = useMemo(() => face().toDataURL(), [])
  const step = () => {
    if (!torn) { setTorn(true); ding('loot'); return }
    if (open < 5) {
      setOpen(open + 1)
      setHad((n) => { try { localStorage.setItem(KEY, String(n + 1)) } catch { /* private window */ } return n + 1 })
      ding(open === 0 || open === 4 ? 'gold' : 'pop')
    } else { setTorn(false); setOpen(0); ding('pick') }
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); step() }
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  })
  return (
    <div className="pack" role="dialog" aria-label={t(l('开卡包', 'Open a pack'))} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <p className="pack-say" role="status">{!torn ? t(l('撕开它', 'Tear it open')) : open === 0 ? t(l('一张一张翻', 'One at a time')) : open < 5 ? t(SAY[open - 1]) : t(END[Math.floor(had / 5) % END.length])}</p>
      {!torn ? <button className="pack-foil" onClick={step} aria-label={t(l('撕开卡包', 'Tear the pack open'))}><i /></button> : (
        <div className="pack-row">
          {[0, 1, 2, 3, 4].map((i) => (
            <button key={i} className={`pack-card ${i < open ? 'up' : ''} ${i === open ? 'next' : ''} ${i === 4 ? 'foil' : ''}`} style={{ animationDelay: `${i * 70}ms` }} onClick={step} aria-label={i < open ? t(l('又是我', 'Me Again')) : t(l('翻开', 'Turn over'))}>
              <span><i /><img src={art} alt="" /></span>
            </button>
          ))}
        </div>
      )}
      <p className="pack-foot">
        {had > 0 && <small>{t(l(`「又是我」× ${had}`, `“Me Again” × ${had}`))}</small>}
        {(open === 5 || !torn) && torn && <button onClick={step}>{t(l('再来一包', 'Another pack'))}</button>}
        <button onClick={onClose}>{t(l('不抽了', 'Enough'))}</button>
      </p>
    </div>
  )
}
