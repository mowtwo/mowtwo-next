import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import { guess, have, LEAST, MAT_IDS, type MatId, MATS } from './craft'
import { ITEMS, roomOf } from './items'
import type { Life } from './life'
import { Pic as Real } from './pics'
import './bench.css'

/** Nine squares. Drag things in, or tap them; drag them out again, or tap. */
type Drag = { m: MatId; from: number | null; x: number; y: number; moved: boolean }
const Pic = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
const Mat = ({ m }: { m: MatId }) => <Real of={`mat:${m}`} d={MATS[m].d} />
export function Bench({ life, onBuild }: { life: Life; onBuild: (laid: MatId[]) => void }) {
  const { t } = useLocale()
  const [laid, setLaid] = useState<(MatId | null)[]>(() => Array<MatId | null>(9).fill(null))
  const [drag, setDrag] = useState<Drag | null>(null)
  const [over, setOver] = useState<number | null>(null)
  const live = useRef<Drag | null>(null)
  const all = laid.filter((m): m is MatId => !!m)
  const left = (m: MatId) => have(life, m) - all.filter((x) => x === m).length
  const g = guess(life, all)
  const full = life.bag.length >= roomOf(life)
  const cellAt = (x: number, y: number) => { const c = document.elementFromPoint(x, y)?.closest('[data-cell]'); return c ? Number(c.getAttribute('data-cell')) : null }
  const start = (m: MatId, from: number | null) => (e: React.PointerEvent) => {
    if (e.button || live.current || (from === null && left(m) < 1)) return
    e.preventDefault()
    live.current = { m, from, x: e.clientX, y: e.clientY, moved: false }
    setDrag(live.current)
  }
  useEffect(() => {
    if (!drag) return
    const [x0, y0] = [drag.x, drag.y]
    const put = (cell: number | null) => {
      const d = live.current
      live.current = null
      setDrag(null)
      setOver(null)
      if (!d) return
      setLaid((was) => {
        const next = [...was]
        // a tap: the first free square, or back where it came from
        const to = d.moved ? cell : d.from === null ? next.indexOf(null) : null
        if (d.from !== null) next[d.from] = null
        if (to === null || to < 0) return next
        if (d.from !== null) next[d.from] = next[to]
        next[to] = d.m
        return next
      })
    }
    const move = (e: PointerEvent) => {
      const d = live.current
      if (!d) return
      live.current = { ...d, x: e.clientX, y: e.clientY, moved: d.moved || Math.hypot(e.clientX - x0, e.clientY - y0) > 7 }
      setDrag(live.current)
      setOver(cellAt(e.clientX, e.clientY))
    }
    const up = (e: PointerEvent) => put(cellAt(e.clientX, e.clientY))
    const lost = () => { live.current = null; setDrag(null); setOver(null) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', lost)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', lost) }
    // the start of a drag, not every step of it
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [!drag])
  const color = (c: string) => ({ '--c': c }) as React.CSSProperties
  const key = (f: () => void) => (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); f() } }
  const it = g && ITEMS[g.id]
  const line = full ? { en: 'The backpack is full', zh: '背包满了，先腾个位置' }
    : all.length < LEAST ? { en: 'Drag a few things in. Which square does not matter, and nobody counts', zh: '拖几样东西进来，放哪格都行，比例差不多就行' }
      : it ? (g.sure > 0.93 ? { en: `That is a ${it.name.en.toLowerCase()}`, zh: `这就是${it.name.zh}` } : g.sure > 0.7 ? { en: `Looks like a ${it.name.en.toLowerCase()}`, zh: `看着像${it.name.zh}` } : { en: `Could be a ${it.name.en.toLowerCase()}, if you squint`, zh: `眯着眼看，有点像${it.name.zh}` })
        : { en: 'You have all of these already. Worth a few M2 Coin', zh: '能做的你都有了，可以换点 M2 Coin' }
  return (
    <div className="bench">
      <div className="bench-top">
        <div className="bench-grid">
          {laid.map((m, i) => (
            <button key={i} data-cell={i} className={`${over === i && drag?.moved ? 'over' : ''} ${drag?.from === i && drag.moved ? 'gone' : ''}`} style={m ? color(MATS[m].color) : undefined} aria-label={m ? t({ en: `${MATS[m].name.en}: take it back`, zh: `${MATS[m].name.zh}：拿回来` }) : t({ en: `Empty square ${i + 1}`, zh: `空格 ${i + 1}` })} onPointerDown={m ? start(m, i) : undefined} onKeyDown={key(() => m && setLaid((w) => w.map((x, k) => (k === i ? null : x))))}>
              {m && <Mat m={m} />}
            </button>
          ))}
        </div>
        <svg className="bench-arrow" viewBox="0 0 24 24" aria-hidden><path d="M4 12h15M13 6l6 6-6 6" /></svg>
        <button className={`bench-out ${it ? 'ready' : ''}`} disabled={full || all.length < LEAST} style={it ? color(it.color) : undefined} aria-label={t(it ? { en: `Make: ${it.name.en}`, zh: `合成：${it.name.zh}` } : { en: 'Make', zh: '合成' })} onClick={() => { onBuild(all); setLaid(Array<MatId | null>(9).fill(null)) }}>
          {it && g ? <Real of={`item:${g.id}`} d={it.d} /> : <Pic d={all.length < LEAST ? 'M9 9a3 3 0 1 1 4 2.800c-1 .5-1 1.200-1 2.200M12 17v.5' : MATS.shell.d} />}
          <span>{t({ en: 'Make', zh: '合成' })}</span>
        </button>
      </div>
      <p aria-live="polite">{t(line)}</p>
      <div className="bench-mats">
        {MAT_IDS.map((m) => {
          const n = left(m)
          return (
            <button key={m} disabled={n < 1} style={color(MATS[m].color)} aria-label={t({ en: `${MATS[m].name.en}, ${n} left`, zh: `${MATS[m].name.zh}，还有 ${n}` })} onPointerDown={start(m, null)} onKeyDown={key(() => setLaid((w) => { const k = w.indexOf(null); return k < 0 || n < 1 ? w : w.map((x, i) => (i === k ? m : x)) }))}>
              <Mat m={m} />
              <span>{t(MATS[m].name)}</span>
              <b>{n}</b>
            </button>
          )
        })}
      </div>
      {MAT_IDS.every((m) => have(life, m) < 1) && <p className="bench-none">{t({ en: 'Nothing to work with. M2 Coin is on the island; the rest is under the soft ground of the little planet.', zh: '还没有材料。M2 Coin 在小岛上攒，其他的去小小拓荒星，过桥到松土地里吸。' })}</p>}
      {drag?.moved && <i className="bench-drag" style={{ ...color(MATS[drag.m].color), transform: `translate(${drag.x}px, ${drag.y}px)` }} aria-hidden><Mat m={drag.m} /></i>}
    </div>
  )
}
