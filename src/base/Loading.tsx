import { useMemo } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { nextTip, SCENES, TIPS } from './tips'
import './loading.css'

/** Between two places: a prophecy from a cave wall, or a page from a book nobody should open. */
const LEVELS = ['M4 14l8-10 8 10M8 14v6h8v-6', 'M12 3v18M12 8q-6-5-8 1M12 8q6-5 8 1M5 21h14', 'M6 5h8v14H6zM11 8l7 1-2 12-6-1', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M4 12h5M15 12h5M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', 'M11 3v11H4zM4 17h16l-3 4H7z', 'M5 4l14 15M19 4L5 19', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M3 15q9 3 18-6', 'M4 21V11h4v10M10 21V4h5v17M17 21v-8h4v8']
/** cracks in the plaster: the same every time, there is only one cave */
const CRACKS = Array.from({ length: 13 }, (_, i) => {
  let [x, y] = [(i * 217) % 1200, (i * 331) % 700]
  let d = `M${x} ${y}`
  for (let k = 0; k < 7; k++) { x += Math.sin(i * 3.1 + k * 1.7) * 46; y += 16 + Math.abs(Math.cos(i + k * 2.3)) * 30; d += `L${x.toFixed(0)} ${y.toFixed(0)}` }
  return d
}).join('')
/** a hand nobody can read */
const SCRIPT = Array.from({ length: 8 }, (_, r) => `M156 ${34 + r * 11}` + Array.from({ length: r % 4 === 3 ? 7 : 11 }, (_, i) => { const a = ((r * 7 + i * 5) % 9) - 4; return `q2 ${a} 4 0t3.500 ${a > 0 ? -2 : 2}m1.400 ${a > 0 ? 2 : -2}` }).join('')).join('')

export default function Loading({ to }: { to: L }) {
  const { t } = useLocale()
  const i = useMemo(nextTip, [])
  const { pic, say } = TIPS[i]
  const book = i % 2 === 1
  const art = { __html: SCENES[pic] }
  return (
    <div className={`base-load ${book ? 'book' : 'cave'}`} role="status">
      {!book && <svg className="base-load-wall" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden><path d={CRACKS} /></svg>}
      {book ? (
        <svg className="base-load-art" viewBox="0 0 300 160" aria-hidden>
          <path className="cover" d="M4 12H296V156H4Z" />
          <path className="page" d="M150 16Q120 4 12 10V148Q120 142 150 154Z" />
          <path className="page" d="M150 16Q180 4 288 10V148Q180 142 150 154Z" />
          <path className="fold" d="M150 16V154" />
          <g transform="translate(20 30) scale(.5)"><circle className="seal" cx="120" cy="96" r="112" /><circle className="seal" cx="120" cy="96" r="104" strokeDasharray="3 7" /><g dangerouslySetInnerHTML={art} transform="translate(12 18) scale(.9)" /></g>
          <path className="script" d={SCRIPT} />
          <g className="spell" transform="translate(262 122)"><circle r="17" /><circle r="13" /><path d="M0-13L9.200 9.200L-13 0L9.200-9.200L0 13L-9.200-9.200L13 0L-9.200 9.200Z" /></g>
        </svg>
      ) : (
        <svg className="base-load-art" viewBox="-10 -6 260 172" aria-hidden>
          <path className="patch" d="M6 8Q60-4 128 3T238 8Q250 60 243 104T232 160Q160 168 104 163T8 158Q-6 104 0 66T6 8Z" />
          <g dangerouslySetInnerHTML={art} />
        </svg>
      )}
      <div className="base-load-say">
        <small>{book ? t({ en: `Forbidden book, page ${i * 7 + 13}`, zh: `禁书 · 第 ${i * 7 + 13} 页` }) : t({ en: `Prophecy no. ${i + 1}`, zh: `古代预言 · 其${i + 1}` })}</small>
        <p>{t(say)}</p>
      </div>
      <div className="base-load-to">
        <b>{t(to)}</b>
        <span aria-hidden>{LEVELS.map((d, k) => <svg key={k} viewBox="0 0 24 24" style={{ animationDelay: `${0.25 + k * 0.24}s` }}><path d={d} /></svg>)}</span>
      </div>
    </div>
  )
}
