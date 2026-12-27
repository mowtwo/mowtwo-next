import { type CSSProperties, useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import { type Bank, costOf, type Deal, deal, drawAt, dueAt, HEADS, LEAST, MOST, type Order, pricesOf, PRIZES, rateOf, roundOf, SLOTS, soft, TERMS, TICKET, TICKETS, worth } from './bank'
import { now as trueNow } from './clock'
import { MATS } from './craft'
import { Pic } from './pics'
import './bank.css'

const TABS = [{ id: 'put', name: { zh: '定期存款', en: 'Savings' } }, { id: 'radish', name: { zh: '大头菜', en: 'Big radishes' } }, { id: 'ticket', name: { zh: '彩票', en: 'Lottery' } }] as const
const DAYS = { zh: ['日', '一', '二', '三', '四', '五', '六'], en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] }
const Coin = () => <svg className="coin" viewBox="0 0 24 24" aria-hidden><path d={MATS.shell.d} /></svg>

/** the counter on the quay */
export function BankPanel({ bank, coins, onDeal, onClose }: { bank: Bank; coins: number; onDeal: (d: Deal) => void; onClose: () => void }) {
  const { t, locale } = useLocale()
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('put')
  const [now, setNow] = useState(trueNow)
  useEffect(() => { const id = window.setInterval(() => setNow(trueNow()), 1000); return () => window.clearInterval(id) }, [])
  const [sum, setSum] = useState(50)
  const [heads, setHeads] = useState(5)
  const [no, setNo] = useState('')
  const [said, setSaid] = useState<Deal | null>(null)
  const go = (o: Order) => { const d = deal(bank, coins, o, trueNow()); if (!d) return; setSaid(d); onDeal(d) }
  const left = (ms: number) => { const m = Math.max(0, Math.ceil(ms / 60_000)); const [d, h] = [Math.floor(m / 1440), Math.floor((m % 1440) / 60)]; return d ? t({ zh: `${d} 天 ${h} 小时`, en: `${d} d ${h} h` }) : h ? t({ zh: `${h} 小时 ${m % 60} 分`, en: `${h} h ${m % 60} min` }) : t({ zh: `${m} 分钟`, en: `${m} min` }) }
  const step = (v: number, set: (n: number) => void, by: number[], least: number, most: number) => (
    <span className="bank-step">
      <button aria-label={t({ zh: '少一点', en: 'Less' })} disabled={v <= least} onClick={() => set(Math.max(least, v - by[0]))}>−</button><b>{v}</b><button aria-label={t({ zh: '多一点', en: 'More' })} disabled={v >= most} onClick={() => set(Math.min(most, v + by[0]))}>+</button>
      <button disabled={v >= most} onClick={() => set(Math.min(most, v + by[1]))}>+{by[1]}</button><button disabled={most < least} onClick={() => set(Math.max(least, most))}>{t({ zh: '全部', en: 'All' })}</button>
    </span>
  )
  const r = roundOf(now)
  const cost = costOf(r.id)
  const prices = pricesOf(r.id, r.halves)
  const price = prices[r.half]
  const old = soft(bank.radish, now)
  const first = r.halves === 6 ? 0 : 3
  const top = Math.max(cost * 1.3, ...prices.slice(0, r.half + 1))
  const most = r.cart ? Math.min(HEADS - bank.radish.n, Math.floor(coins / cost)) : bank.radish.n
  const [n, m] = [Math.min(heads, Math.max(1, most)), Math.min(sum, Math.max(LEAST, Math.min(MOST, coins)))]
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about bank">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t({ zh: 'M2 银行', en: 'The M2 Bank' })}<small><Coin />{coins.toLocaleString('en')}</small></h2>
        <nav role="tablist">{TABS.map((q) => <button key={q.id} role="tab" aria-selected={tab === q.id} onClick={() => { setTab(q.id); setSaid(null) }}>{t(q.name)}</button>)}</nav>
        <p className={`bank-said ${said?.good ? 'good' : ''}`} role="status">{said ? t(said.say) : t(tab === 'put' ? { zh: '现实时间到期才有利息，提前取只退本金。', en: 'Interest only when the time is up, by the real clock. Take it out early and you get back what you put in.' } : tab === 'radish' ? { zh: '周日和周三进货，其余日子收购，中午和半夜各变一次价。下次进货前没卖掉就坏了。', en: 'The cart comes on Sundays and Wednesdays; the bank buys on the days between, at a price that changes at noon and midnight. What is left when the cart is back has gone soft.' } : { zh: `每张 ${TICKET}，挑三个数字，买下后第 7 天开奖。`, en: `${TICKET} each. Pick three digits; the draw is seven days later.` })}</p>

        {tab === 'put' && <>
          <ul className="bank-list">{bank.put.map((d, i) => {
            const k = Math.min(1, (now - d.from) / (dueAt(d) - d.from))
            return <li key={d.from} className={k >= 1 ? 'due' : ''} style={{ '--k': k } as CSSProperties}><b>{d.sum}</b><span>{t({ zh: `${d.days} 天`, en: `${d.days} d` })} · {k >= 1 ? t({ zh: `到期，连本带利 ${worth(d, now)}`, en: `Ready: ${worth(d, now)}` }) : t({ zh: `还要 ${left(dueAt(d) - now)}`, en: `${left(dueAt(d) - now)} to go` })}</span><button onClick={() => go({ do: 'take', i })}>{k >= 1 ? t({ zh: '取出', en: 'Take it' }) : t({ zh: '提前取', en: 'Early' })}</button><i /></li>
          })}{Array.from({ length: SLOTS - bank.put.length }, (_, i) => <li key={'e' + i} className="none"><span>{t({ zh: '空的存单', en: 'Free' })}</span></li>)}</ul>
          {bank.put.length < SLOTS && <>
            <div className="bank-row"><span>{t({ zh: '存多少', en: 'How much' })}</span>{step(m, setSum, [10, 100], LEAST, Math.min(MOST, coins))}</div>
            <div className="bank-terms">{TERMS.map((q) => <button key={q.days} disabled={coins < m} onClick={() => go({ do: 'put', sum: m, days: q.days })}><b>{t({ zh: `${q.days} 天`, en: `${q.days} ${q.days > 1 ? 'days' : 'day'}` })}</b><em>+{Math.round(rateOf(q.days) * 100)}%</em><small>{t({ zh: `到期拿 ${Math.floor(m * (1 + q.rate))}`, en: `${Math.floor(m * (1 + q.rate))} back` })}</small></button>)}</div>
          </>}
        </>}

        {tab === 'radish' && <>
          <div className="bank-radish">
            <Pic of="food:radish" />
            <p>{old ? t({ zh: `手上 ${bank.radish.n} 个，已经放软了`, en: `${bank.radish.n} in hand, gone soft` }) : t({ zh: `手上 ${bank.radish.n} 个${bank.radish.n ? `，每个 ${bank.radish.paid} 买的` : ''}`, en: `${bank.radish.n} in hand${bank.radish.n ? `, at ${bank.radish.paid} each` : ''}` })}<b>{r.cart ? t({ zh: `今天进货价 ${cost}`, en: `Today from the cart: ${cost}` }) : t({ zh: `现在收购价 ${price}`, en: `The bank gives: ${price}` })}</b><small>{t({ zh: `离下次进货还有 ${left(r.left)}`, en: `The cart is back in ${left(r.left)}` })}</small></p>
          </div>
          <div className="bank-chart" aria-label={t({ zh: '这一轮的收购价', en: 'This round so far' })}>
            {prices.map((p, i) => i > 1 && <span key={i} className={i === r.half ? 'on' : i > r.half ? 'later' : ''}><i style={{ '--h': i > r.half ? 0.05 : p / top } as CSSProperties} className={p > cost ? 'up' : ''} /><b>{i > r.half ? '?' : p}</b><small>{DAYS[locale === 'zh' ? 'zh' : 'en'][first + (i >> 1)]}{t(i % 2 ? { zh: '下午', en: ' pm' } : { zh: '上午', en: ' am' })}</small></span>)}
            <em style={{ '--h': cost / top } as CSSProperties}>{cost}</em>
          </div>
          {old ? <button className="bank-go" onClick={() => go({ do: 'bin' })}>{t({ zh: '清掉放软的', en: 'Clear them out' })}</button>
            : r.cart || bank.radish.n > 0 ? <div className="bank-row"><span>{r.cart ? t({ zh: '买几个', en: 'Buy' }) : t({ zh: '卖几个', en: 'Sell' })}</span>{step(n, setHeads, [1, 10], 1, Math.max(1, most))}<button className="bank-go" disabled={most < 1} onClick={() => go(r.cart ? { do: 'buy', n } : { do: 'sell', n })}>{r.cart ? t({ zh: `买，付 ${n * cost}`, en: `Buy for ${n * cost}` }) : t({ zh: `卖，得 ${n * price}`, en: `Sell for ${n * price}` })}</button></div>
              : <p className="bank-none">{t({ zh: '手上没有大头菜，等下次进货吧。', en: 'Nothing to sell. Wait for the cart.' })}</p>}
        </>}

        {tab === 'ticket' && <>
          <div className="bank-pick">
            <output>{[0, 1, 2].map((i) => <b key={i}>{no[i] ?? '·'}</b>)}</output>
            <div>{Array.from({ length: 10 }, (_, i) => <button key={i} disabled={no.length > 2} onClick={() => setNo(no + i)}>{i}</button>)}</div>
            <span><button disabled={!no} onClick={() => setNo('')}>{t({ zh: '重选', en: 'Clear' })}</button><button onClick={() => setNo(String(Math.floor(Math.random() * 1000)).padStart(3, '0'))}>{t({ zh: '随便来', en: 'Any three' })}</button><button className="bank-go" disabled={no.length < 3 || coins < TICKET || bank.tickets.length >= TICKETS} onClick={() => { go({ do: 'ticket', no }); setNo('') }}>{t({ zh: `买一张，付 ${TICKET}`, en: `Buy one, ${TICKET}` })}</button></span>
          </div>
          <ul className="bank-tickets">{bank.tickets.map((q, i) => { const due = now >= drawAt(q); return <li key={i + '-' + q.at} className={due ? 'due' : ''}><b>{q.no}</b>{due ? <button onClick={() => go({ do: 'scratch', i })}>{t({ zh: '开奖', en: 'Open it' })}</button> : <small>{left(drawAt(q) - now)}</small>}</li> })}</ul>
          <ul className="bank-prizes">{PRIZES.map((p) => <li key={p.id}><span>{t(p.name)}</span><b>{p.pays}</b></li>)}</ul>
        </>}
      </article>
    </div>
  )
}
