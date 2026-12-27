import type { CSSProperties } from 'react'
import { useLocale } from '../i18n/context'
import type { Life } from './life'
import { FIGHTS, GROUPS, MOST, sumOf } from './stats'
import './stats.css'

/** the book everything with a winner is written in */
export function StatsPage({ life }: { life: Life }) {
  const { t } = useLocale()
  const all = life.log
  const sum = sumOf(all, GROUPS.flatMap((g) => g.ids).filter((id) => id !== 'catch'))
  const best = Math.max(0, ...Object.values(all).map((q) => q.top))
  if (!sum.n && !all.catch) return <p className="stats-none">{t({ en: 'Nothing decided yet. Anything with a winner is written down here by itself.', zh: '还没有战绩。凡是能分出输赢的玩法，打完都会自动记在这里。' })}</p>
  return (
    <div className="logbook">
      <p className="stats-sum"><span><b>{sum.n}</b>{t({ en: 'played', zh: '场' })}</span><span><b>{sum.n ? Math.round((sum.won / sum.n) * 100) : 0}%</b>{t({ en: 'won', zh: '胜率' })}</span><span><b>{best}</b>{t({ en: 'best run', zh: '最长连胜' })}</span></p>
      {GROUPS.map((g) => {
        const ids = g.ids.filter((id) => all[id])
        return !!ids.length && (
          <section key={g.name.en}>
            <h3>{t(g.name)}</h3>
            <ul>{ids.map((id) => {
              const q = all[id]!
              return (
                <li key={id}>
                  <b>{t(FIGHTS[id])}</b>
                  {id === 'catch' ? <span>{t({ en: `${q.won} of them`, zh: `${q.won} 只` })}</span> : <span>{t({ en: `${q.won} won, ${q.n - q.won} lost`, zh: `${q.won} 胜 ${q.n - q.won} 负` })}</span>}
                  <i className="bar" style={{ '--k': q.won / q.n } as CSSProperties} />
                  <small aria-label={t({ en: 'Last ten', zh: '最近十场' })}>{[...q.last].map((c, i) => <i key={i} className={c === '+' ? 'w' : ''} />)}</small>
                  {id !== 'catch' && q.top > 1 && <em>{t({ en: `best run ${q.top}`, zh: `最长 ${q.top} 连胜` })}</em>}
                  {MOST[id] && !!q.most && <em>{t(MOST[id])} {q.most}</em>}
                </li>
              )
            })}</ul>
          </section>
        )
      })}
    </div>
  )
}
