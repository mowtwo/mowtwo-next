import { type CSSProperties, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { l } from './cast'
import { type Food, FOOD_IDS, FOODS, type Larder } from './fishing'
import { fed, FIRST, FIRST_LV } from './meet'
import { type Aim, colorOf, EL_IDS, ELS, FORMS, formOf, LINE_IDS, LINES, type LineId, linked, type Mon, monOf, might, nameOf, need, RACE_IDS, RACES, ROOM, type Roster, saddleOf, SIX, STAGE, stageOf, statsOf, teamOf, TOP, TRAITS, upTo } from './mon'
import { Pic, type PicKey } from './pics'
import { monPics } from './play/monpics'
import './pals.css'

/** Your partners: where they stand, who they are, what beats what, and everybody you have ever met. */
monPics()
export type PalTab = 'team' | 'web' | 'dex' | 'beats'
const TABS: { id: PalTab; name: L }[] = [{ id: 'team', name: l('队伍', 'Team') }, { id: 'web', name: l('进化', 'Growing') }, { id: 'dex', name: l('图鉴', 'Album') }, { id: 'beats', name: l('克制', 'What beats what') }]
const AIMS: Record<Aim, L> = { near: l('最前面一个', 'first in a lane'), far: l('最后排一个', 'one at the back'), lane: l('一整列', 'a lane'), rank: l('一整排', 'a row'), all: l('全体', 'everybody'), us: l('全队', 'your side') }
const WHEN: Record<string, L> = { start: l('开场时', 'At the start'), turn: l('每回合', 'Each turn'), hit: l('普攻命中后', 'After a plain blow'), hurt: l('挨打时', 'When hit'), kill: l('打倒对手后', 'After a knock-out') }
const DOES: Record<string, L> = { shield: l('加护盾', 'a shield'), heal: l('回血', 'some health'), rage: l('涨怒气', 'more rage'), atk: l('加攻击', 'more attack'), def: l('加防御', 'more defence'), spd: l('加速度', 'more pace'), burn: l('让对手灼烧', 'burns them'), stun: l('让对手麻痹', 'stuns them'), slow: l('让对手减速', 'slows them'), weak: l('让对手虚弱', 'weakens them'), thorn: l('反弹伤害', 'gives some back') }
export const picOf = (m: { line: LineId; lv: number }) => `mon:${formOf(m)}` as PicKey
const paint = (c: string) => ({ '--c': c }) as CSSProperties
type Props = { mons: Roster; larder: Larder; tab: PalTab; riding: boolean; onCall: (k: number | null) => void; onRide: (k: number) => void; onLeave: (k: number) => void; onPlace: (k: number, at: number | null) => void; onBest: () => void; onFeed: (k: number, f: Food) => void; onClose: () => void }
export function PalsPanel({ mons, larder, tab: first, riding, onCall, onRide, onLeave, onPlace, onBest, onFeed, onClose }: Props) {
  const { t } = useLocale()
  const [tab, setTab] = useState(first)
  const [at, setAt] = useState<number | null>(mons.pet ?? mons.mons[0]?.k ?? null)
  const [sure, setSure] = useState(false)
  const it = monOf(mons, at) ?? mons.mons[0] ?? null
  const out = !!it && !mons.squad.includes(it.k)
  const pick = (k: number) => { setAt(k); setSure(false) }
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-bag base-pals">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t({ en: 'Partners', zh: '伙伴' })} <small>{mons.mons.length} / {ROOM}</small></h2>
        <nav role="tablist">{TABS.map((q) => <button key={q.id} role="tab" aria-selected={tab === q.id} onClick={() => setTab(q.id)}>{t(q.name)}</button>)}</nav>
        {tab === 'team' && (!it ? <p className="bag-none wide">{t({ en: 'Nobody here yet. In partner land there is a table with three to choose from.', zh: '还没有伙伴。去伙伴大陆的「草、火、水，三选一」那张桌子，带走第一只。' })}</p> : <>
          <div className="pals-left">
            <div>
              <p className="pals-rows"><span>{t(l('↑ 前排，先挨打', '↑ Front: hit first'))}</span><span>{teamOf(mons).length} / {SIX}</span></p>
              <div className="pals-field">
                {mons.squad.map((k, i) => {
                  const m = monOf(mons, k)
                  return <button key={i} className={m && m.k === it.k ? 'on' : ''} style={m ? paint(colorOf(m.line)) : undefined} aria-label={m ? t(nameOf(m)) : t(l(`空位 ${i + 1}`, `Empty square ${i + 1}`))} onClick={() => { if (m && m.k !== it.k && out) return onPlace(it.k, i); if (m && m.k !== it.k) return pick(m.k); if (!m) onPlace(it.k, i) }}>{m && <><Pic of={picOf(m)} /><small>Lv {m.lv}</small></>}</button>
                })}
              </div>
            </div>
            <button onClick={onBest}>{t(l('自动摆阵', 'Arrange for me'))}</button>
          </div>
          <div>
            <div className="pals-box">{[...mons.mons].sort((a, b) => b.lv - a.lv || a.k - b.k).map((m) => (
              <button key={m.k} className={m.k === it.k ? 'on' : ''} style={paint(colorOf(m.line))} title={t(nameOf(m))} aria-label={`${t(nameOf(m))} Lv ${m.lv}`} onClick={() => pick(m.k)}><Pic of={picOf(m)} /><small>{m.lv}</small>{(m.k === mons.pet || mons.squad.includes(m.k)) && <i className={m.k === mons.pet ? 'you' : ''} />}</button>
            ))}</div>
            <One m={it} />
            <div className="pals-one" style={{ display: 'block', borderTop: 0, marginTop: 0 }}>
              {it.lv < TOP && <div className="pals-feed"><span>{t(l(`喂点吃的（+${fed(it)} 经验）`, `Something to eat (+${fed(it)})`))}</span>{FOOD_IDS.filter((f) => larder[f]).map((f) => <button key={f} aria-label={t(FOODS[f].name)} title={t(FOODS[f].name)} onClick={() => onFeed(it.k, f)}><Pic of={`food:${f}`} />{larder[f]}</button>)}{!FOOD_IDS.some((f) => larder[f]) && <span>{t(l('背包里没有吃的，去钓鱼、种菜或摇果树', 'Nothing in the bag. Fish, farm or shake a tree'))}</span>}</div>}
              <div className="go" style={{ marginTop: 10 }}>
                <button onClick={() => onCall(it.k === mons.pet ? null : it.k)}>{t(it.k === mons.pet ? l('收回来', 'Come back') : l('带在身边', 'Walk with me'))}</button>
                {saddleOf(it) && <button onClick={() => onRide(it.k)}>{t(riding && it.k === mons.pet ? l('下来', 'Get off') : l('骑上去', 'Ride'))}</button>}
                {!out && <button onClick={() => onPlace(it.k, null)}>{t(l('下阵', 'Off the field'))}</button>}
                {sure ? <button className="hot" onClick={() => { setSure(false); onLeave(it.k) }}>{t(l(`真的放走${nameOf(it).zh}？`, `Really let ${nameOf(it).en} go?`))}</button> : <button onClick={() => setSure(true)}>{t(l('放回野外', 'Let go'))}</button>}
              </div>
              {out && <p className="bag-hands">{t(l('点左边的格子让它上阵。', 'Tap a square on the left to send it in.'))}</p>}
            </div>
          </div>
        </>)}
        {tab === 'web' && <div className="wide">{it ? <Web m={it} /> : <p className="bag-none">{t(l('先带一只伙伴来。', 'Bring a partner first.'))}</p>}</div>}
        {tab === 'dex' && <div className="wide"><p className="pals-rows"><span>{t(l('见过的样子', 'Shapes you have had'))}</span><span>{mons.dex.length} / {FORMS.length}</span></p><div className="pals-dex">{LINE_IDS.map((id) => <div key={id} style={paint(colorOf(id))}>{([0, 1, 2] as const).map((s) => <Pic key={s} of={`mon:${id}${s}`} dim={!mons.dex.includes(`${id}${s}`)} />)}<p>{[0, 1, 2].some((s) => mons.dex.includes(`${id}${s}`)) ? t(LINES[id].names[0]) : '？？？'} · {t(ELS[LINES[id].el].name)} · {t(RACES[LINES[id].race].name)}</p></div>)}</div></div>}
        {tab === 'beats' && <div className="wide">
          <p>{t(l('属性和种族分开算，再乘到一起：属性克制 ×1.5，种族克制 ×1.25，两样都克制接近两倍。', 'Element and race are worked out apart and multiplied: ×1.5 for the element, ×1.25 for the race, nearly double for both.'))}</p>
          <div className="pals-beats">{EL_IDS.map((e) => <p key={e}><i style={paint(ELS[e].color)}>{t(ELS[e].name)}</i>→{ELS[e].beats.map((q) => <i key={q} style={paint(ELS[q].color)}>{t(ELS[q].name)}</i>)}</p>)}</div>
          <br />
          <div className="pals-beats">{RACE_IDS.map((r) => <p key={r}><b>{t(RACES[r].name)}</b> → <b>{t(RACES[RACES[r].beats].name)}</b><small>{t(RACES[r].why)}</small></p>)}</div>
        </div>}
      </article>
    </div>
  )
}
function One({ m }: { m: Mon }) {
  const { t } = useLocale()
  const q = LINES[m.line]
  const s = statsOf(m)
  const links = [...new Set(m.traits.filter((k) => linked(m.traits, k)).map((k) => TRAITS[k].link))]
  return (
    <div className="pals-one" style={paint(colorOf(m.line))}>
      <Pic of={picOf(m)} />
      <div className="txt">
        <h3>{t(nameOf(m))}<small>Lv {m.lv} · {t(STAGE[stageOf(m.lv)])}</small></h3>
        <p>{t(q.say)}</p>
        <div className="pals-tags"><span>{t(ELS[q.el].name)}</span><span>{t(RACES[q.race].name)}</span>{m.traits.map((k, i) => <span key={i} title={t(TRAITS[k].does)}>{t(TRAITS[k].name)} · {t(TRAITS[k].does)}</span>)}{links.map((n) => { const k = m.traits.find((x) => TRAITS[x].link === n)!; return <span key={n.en} className="link">{t(n)} · {t(TRAITS[k].both)}</span> })}</div>
        <span className="pals-exp" title={`${m.exp} / ${need(m.lv)}`}><i style={{ width: `${m.lv >= TOP ? 100 : (m.exp / need(m.lv)) * 100}%` }} /></span>
        <div className="pals-stats">{([[l('生命', 'Health'), s.hp], [l('攻击', 'Attack'), s.atk], [l('防御', 'Defence'), s.def], [l('速度', 'Pace'), s.spd]] as const).map(([n, v]) => <span key={n.en}>{t(n)}<b>{v}</b></span>)}</div>
      </div>
      <div className="pals-moves">
        <div>{t(l('普通攻击', 'Plain blow'))} · {t(AIMS[q.hit.aim])}<b>{t(q.hit.name)}</b></div>
        <div>{t(l('被动', 'Always'))} · {t(WHEN[q.passive.when])}{t(DOES[q.passive.does])}<b>{t(q.passive.name)}</b></div>
        <div>{t(l('大招（怒气满 100）', 'The big one (100 rage)'))} · {t(AIMS[q.ult.aim])}<b>{t(q.ult.name)}</b></div>
      </div>
    </div>
  )
}
function Web({ m }: { m: Mon }) {
  const { t } = useLocale()
  const st = stageOf(m.lv)
  if (st === 2) return <><p>{t(l(`${nameOf(m).zh}已经是成熟阶段了，战力 ${might(m)}。`, `${nameOf(m).en} is fully grown. Might: ${might(m)}.`))}</p><div className="pals-web"><div><Pic of={picOf(m)} /><p>{t(nameOf(m))}</p></div></div></>
  const lv = st ? 40 : 20
  return (
    <>
      <p>{t(l(`${nameOf(m).zh}到 ${lv} 级会自己进化（现在 ${m.lv} 级），变成下面其中一种，还会多一条随机属性。`, `At level ${lv} ${nameOf(m).en} grows by itself (now ${m.lv}) into one of these, with one more trait.`))}</p>
      <div className="pals-web">{upTo(m.line).map((q) => <div key={q.to} style={paint(colorOf(q.to))}><Pic of={`mon:${q.to}${st + 1}`} /><p>{t(LINES[q.to].names[st + 1])}</p><small>{Math.round(q.p * 100)}% · {t(ELS[LINES[q.to].el].name)} · {t(RACES[LINES[q.to].race].name)}</small></div>)}</div>
    </>
  )
}
/** the most serious decision of the whole summer holiday */
export function First({ onPick, onClose }: { onPick: (line: LineId) => void; onClose: () => void }) {
  const { t } = useLocale()
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-bag base-pals">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t(l('草、火、水，选一个', 'Grass, fire or water'))}</h2>
        <p className="wide">{t(l('整个暑假最严肃的一次决定。剩下两只以后也能在野外遇到。', 'The most serious decision of the whole summer holiday. The other two can be met outdoors later.'))}</p>
        <div className="pals-first">{FIRST.map((id) => <button key={id} style={paint(colorOf(id))} onClick={() => onPick(id)}><Pic of={picOf({ line: id, lv: FIRST_LV })} /><b>{t(LINES[id].names[0])}</b><small>{t(ELS[LINES[id].el].name)} · {t(RACES[LINES[id].race].name)}</small><small>{t(LINES[id].say)}</small></button>)}</div>
      </article>
    </div>
  )
}
