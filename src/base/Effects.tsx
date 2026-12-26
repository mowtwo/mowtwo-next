import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { air, mine, WEATHER_NAME } from './air'
import { DUST, DUSTED, VILLAINS } from './dark'
import type { Game } from './game'
import { FULL } from './sideways'
import './effects.css'

/**
 * Whatever is at work on you or on the place just now: what it is, who and what it touches, and how
 * long it still has. Anything that hides, changes or hinders something has to be in here, so that
 * nobody takes it for a fault.
 */
type Effect = { id: string; name: L; on: L; /** seconds */ left?: number; whole?: number; bad?: true }
const l = (zh: string, en: string): L => ({ zh, en })
const all = (ids: string[], k: 'zh' | 'en') => ids.map((id) => VILLAINS.find((v) => v.id === id)!.name[k]).join(k === 'zh' ? '、' : ', ')
export function effectsOf(g: Game): Effect[] {
  const out: Effect[] = []
  const [from, to] = DUST
  const p = g.area.id === 'dark' && g.poked.id === 'snap' ? air.t - g.poked.t : 99
  if (p < to) out.push({ id: 'snap', name: l('一声响指', 'One snap'), on: l(`${DUSTED.length} 个人化成了灰，马上回来：${all(DUSTED, 'zh')}`, `${DUSTED.length} of them are dust, back in a moment: ${all(DUSTED, 'en')}`), left: to - p, whole: to - from, bad: true })
  if (g.area.deep && g.sea.numb > 0) out.push({ id: 'sting', name: l('被水母蜇麻了', 'Stung'), on: l('只有你：暂时划不动水', 'Only you: no swimming up for a moment'), left: g.sea.numb, whole: 1.3, bad: true })
  if (g.rush > 0) out.push({ id: 'rush', name: l('跑得飞快', 'Quick feet'), on: l(`只有你：速度 ×${g.boost}`, `Only you: ×${g.boost} as fast`), left: g.rush, whole: Math.max(g.rush, 30) })
  if (g.spring > 0) out.push({ id: 'spring', name: l('跳得高', 'A spring in it'), on: l('只有你：跳得比平时高一倍，横版里也是', 'Only you: twice as high, in the sideways world too'), left: g.spring, whole: Math.max(g.spring, 40) })
  if (g.bulk.left > 0) out.push({ id: 'bulk', name: g.bulk.to > 1 ? l('变大个了', 'Large') : l('变小个了', 'Small'), on: g.bulk.to > 1 ? l('只有你：时间到就变回来', 'Only you, and only for now') : l('只有你：步子更快', 'Only you, and quicker with it'), left: g.bulk.left, whole: Math.max(g.bulk.left, 40) })
  if (g.luck > 0) out.push({ id: 'luck', name: l('好运气', 'Luck'), on: l('卖菜多三成，偷菜不会被狗追', 'A third more at the till; dogs look away'), left: g.luck, whole: Math.max(g.luck, 90) })
  if (g.shroom) out.push({ id: 'cap', name: l('蘑菇身体', 'A mushroom'), on: l('只有你：不能变身、骑东西、做动作，再点一次帽子恢复', 'Only you: no changing, riding or moves. Touch the hat again to stop') })
  if (mine.weather && g.area.sea) out.push({ id: 'vane', name: l(`风向标：${WEATHER_NAME[mine.weather].zh}`, `Weather vane: ${WEATHER_NAME[mine.weather].en}`), on: l('整座小岛的天气，一直到你离开网页', 'The whole island, until you close the page') })
  if (mine.skip) out.push({ id: 'clock', name: l('时间被拨快了', 'The clock is ahead'), on: l(`所有户外地图，快 ${mine.skip} 小时`, `Every place outdoors, ${mine.skip} hours ahead`) })
  const door = g.props.find((q) => q.kind === 'door')
  if (door) out.push({ id: 'door', name: l('折叠门开着', 'A door stands open'), on: l('走进去就到别处', 'Walk in and be somewhere else'), left: 9 - door.t, whole: 9 })
  if (g.jet > 0) out.push({ id: 'jet', name: l('喷气中', 'Jets burning'), on: l('只有你：烧完自己落地', 'Only you: down again when it is out'), left: g.jet, whole: 2.6 })
  if (g.area.side && g.side.cheat) out.push({ id: 'cheat', name: l('作弊码生效中', 'Cheating'), on: l('只有你：不掉血、大招随便放。再输一次关掉', 'Only you: hearts and energy never run out. Same again to stop') })
  else if (g.area.side && g.side.power >= FULL) out.push({ id: 'full', name: l('气满了', 'Full of energy'), on: l('下一招是大招', 'Your next one can be the big one') })
  return out
}
export function Effects({ game }: { game: Game }) {
  const { t } = useLocale()
  const [list, set] = useState<Effect[]>([])
  const key = useRef('')
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = effectsOf(game)
      const k = now.map((e) => `${e.id}${e.name.zh}${e.on.zh}${e.left === undefined ? '' : Math.ceil(e.left * 4)}`).join()
      if (k !== key.current) { key.current = k; set(now) }
    }, 120)
    return () => window.clearInterval(id)
  }, [game])
  if (!list.length) return null
  return (
    <ul className="effects" aria-label={t(l('正在生效', 'At work now'))}>
      {list.map((e) => (
        <li key={e.id} className={e.bad ? 'bad' : ''}>
          <b>{t(e.name)}{e.left !== undefined && <em>{t(l(`${Math.ceil(e.left)} 秒`, `${Math.ceil(e.left)} s`))}</em>}</b>
          <small>{t(e.on)}</small>
          {e.left !== undefined && <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, e.left / e.whole!))})` }} />}
        </li>
      ))}
    </ul>
  )
}
