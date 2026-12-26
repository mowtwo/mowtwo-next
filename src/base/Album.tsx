import { useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { AREAS } from './areas/rules'
import { type Find, FIND_IDS, type FindId, FINDS, KINDS, measure } from './finds'
import { DISH_IDS, DISHES, FISH, FISH_IDS, type FishId, kilos } from './fishing'
import type { Life } from './life'
import { Pic, type PicKey } from './pics'
import './album.css'

const SKY: Record<string, L> = { rain: { en: 'in the rain', zh: '下雨天' }, snow: { en: 'in snow', zh: '下雪天' }, fog: { en: 'in fog', zh: '起雾时' }, windy: { en: 'in a wind', zh: '大风天' }, clear: { en: 'in the sun', zh: '晴天' }, cloudy: { en: 'under cloud', zh: '阴天' } }
const when = (f: { when?: 'day' | 'night'; sky?: string[] }): L => {
  const parts: L[] = [...(f.when ? [f.when === 'night' ? { en: 'at night', zh: '夜里' } : { en: 'by day', zh: '白天' }] : []), ...(f.sky ? [{ en: f.sky.map((s) => SKY[s].en).join(' or '), zh: f.sky.map((s) => SKY[s].zh).join('或') }] : [])]
  return parts.length ? { en: parts.map((p) => p.en).join(', '), zh: parts.map((p) => p.zh).join('，') } : { en: 'any time', zh: '什么时候都行' }
}
type Tab = 'fish' | 'bug' | 'ore' | 'relic' | 'dish'
type Card = { id: string; pic?: PicKey; name: L; say: L; got?: { n: number; best: L }; clue: L }
/** everything met so far, with its picture and its record; what is missing leaves a shadow and a hint */
export function Album({ life }: { life: Life }) {
  const { t } = useLocale()
  const [tab, setTab] = useState<Tab>('fish')
  const [at, setAt] = useState<string | null>(null)
  const fish = (id: FishId): Card => { const [f, g] = [FISH[id], life.fish[id]]; const w = when(f); return { id, pic: `fish:${id}`, name: f.name, say: f.say, got: g && { n: g.n, best: { en: `${kilos(id, g.best)} · ${g.best} cm`, zh: `${kilos(id, g.best)} · ${g.best} 厘米` } }, clue: { en: `${f.at === 'pier' ? 'Pier' : f.at ? 'Sandbank' : 'Pier or sandbank'}, ${w.en}`, zh: `${f.at === 'pier' ? '码头' : f.at ? '沙洲' : '码头或沙洲'}，${w.zh}` } } }
  const find = (id: FindId): Card => { const [f, g]: [Find, { n: number; best: number } | undefined] = [FINDS[id], life.finds[id]]; const w = when(f); const where = f.at?.map((a) => AREAS[a].name); return { id, pic: `find:${id}`, name: f.name, say: f.say, got: g && { n: g.n, best: { en: measure(id, g.best), zh: measure(id, g.best) } }, clue: { en: `${where ? where.map((l) => l.en).join(', ') : 'Quiet worlds'}, ${w.en}`, zh: `${where ? where.map((l) => l.zh).join('、') : '和平世界'}，${w.zh}` } } }
  const all: Record<Tab, Card[]> = {
    fish: FISH_IDS.map(fish),
    bug: [], ore: [], relic: [],
    dish: DISH_IDS.map((id) => ({ id, name: DISHES[id].name, say: DISHES[id].say, got: life.dishes.includes(id) ? { n: 1, best: { en: 'cooked', zh: '煮过' } } : undefined, clue: { en: 'Four things into the pot', zh: '往锅里放四样东西试试' } })),
  }
  for (const id of FIND_IDS) all[FINDS[id].kind].push(find(id))
  const tabs: [Tab, L][] = [['fish', { en: 'Fish', zh: '鱼' }], ...KINDS.map((k): [Tab, L] => [k.kind, k.name]), ['dish', { en: 'Dishes', zh: '菜' }]]
  const list = all[tab]
  const one = list.find((c) => c.id === at) ?? list.find((c) => c.got) ?? list[0]
  return (
    <div className="album">
      <div className="album-tabs" role="tablist">{tabs.map(([k, n]) => <button key={k} role="tab" aria-selected={k === tab} onClick={() => { setTab(k); setAt(null) }}>{t(n)}<small>{all[k].filter((c) => c.got).length}/{all[k].length}</small></button>)}</div>
      <section className="album-one" aria-live="polite">
        {one.pic && <Pic of={one.pic} dim={!one.got} />}
        <div>
          <b>{one.got ? t(one.name) : '？？？'}</b>
          <p>{t(one.got ? one.say : one.clue)}</p>
          {one.got && tab !== 'dish' && <p className="best"><em>{t({ en: 'Best', zh: '最高纪录' })}</em>{t(one.got.best)}<em>{t({ en: 'Caught', zh: '数量' })}</em>{one.got.n}</p>}
        </div>
      </section>
      <div className="album-grid">{list.map((c) => <button key={c.id} className={`${c === one ? 'on' : ''} ${c.got ? '' : 'no'}`} aria-label={c.got ? t(c.name) : t({ en: 'Not found yet', zh: '还没找到' })} onClick={() => setAt(c.id)}>{c.pic ? <Pic of={c.pic} dim={!c.got} /> : <b>{c.got ? t(c.name) : '？'}</b>}</button>)}</div>
    </div>
  )
}
