import { type CSSProperties, useCallback, useEffect, useMemo, useState } from 'react'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import { FOOD, type FoodId, FOODS, grow, type Level, type Mate, mate, SAUCE_IDS, type SauceId, SAUCES, SOUPS, soupOf, statsOf } from '../chess/emblem'
import { FOOD3D } from '../chess/foods3d'
import { board, type Chapter, FLOORS, type Gift, type Line, type Odd, ODDS, type Prize, prizes, type Stop, STOPS, TALE, ways } from '../chess/tale'
import { cast, dice, pick, ROLES, troopOf, type Who } from '../chess/troop'
import type { FormId, HeroId } from '../game'
import type { Guest, GuestId } from '../guests'
import type { Sound } from '../life'
import type { G } from '../shape'
import EmblemFight, { type Pic, STAT } from './EmblemFight'
import './emblem.css'

/** 《火锅纹章》: a story in six pots, and a pot without a bottom. */
const l = (zh: string, en: string): L => ({ zh, en })
type Road = { seed: number; floor: number; team: Mate[]; sauces: SauceId[]; coin: number; /** a fight won, and nothing chosen yet */ owed: Stop | null }
type Save = { story: number; team: Mate[]; best: number; road: Road | null }
const KEY = 'm2.emblem'
const FRESH: Save = { story: 0, team: [], best: 0, road: null }
function load(): Save {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Save | null
    if (!s || typeof s.story !== 'number' || !Array.isArray(s.team)) return FRESH
    const ok = (m: Mate) => m && typeof m.id === 'string' && typeof m.lv === 'number' && m.up && typeof m.up.hp === 'number'
    return { story: Math.max(0, Math.min(TALE.length, s.story)), team: s.team.filter(ok), best: Number(s.best) || 0, road: s.road && Array.isArray(s.road.team) && s.road.team.every(ok) && Array.isArray(s.road.sauces) ? { ...s.road, sauces: s.road.sauces.filter((x) => SAUCE_IDS.includes(x)) } : null }
  } catch { return FRESH }
}
type Screen =
  | { on: 'home' }
  | { on: 'talk'; lines: Line[]; then: () => void }
  | { on: 'fight'; level: Level; team: Mate[]; sauces: SauceId[]; seed: number; over: (won: boolean, turn: number) => void }
  | { on: 'road' } | { on: 'prize'; stop: Stop } | { on: 'shop' } | { on: 'odd'; odd: Odd; said: L | null } | { on: 'rest' }
  | { on: 'end'; won: boolean; say: L; sub: L; then: () => void; go: L }
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
const POT = 'M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6ZM2 11h20M9 8c-1-1.500 1-2.500 0-4M14 8c-1-1.500 1-2.500 0-4'
const STOP_D: Record<Stop, string> = {
  fight: 'M5 19 17 5l2 2L7 19ZM5 5l5 5M14 14l5 5', hard: 'M12 3c4 4 6 7 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 1 2 2 3 3 3 0-3 0-6 1-9Z', rest: 'M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 10h2a2 2 0 0 1 0 5h-2M8 6V4M12 6V4',
  shop: 'M4 9h16l-1-4H5ZM5 9v10h14V9M9 19v-5h6v5', odd: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17.500v.1', boss: 'M4 9l4 3 4-7 4 7 4-3-2 10H6Z',
}

export default function Emblem({ self, friends, touch, face, photo, ding, onRoll, onClose, onWin }: { self: HeroId | GuestId; friends: Guest[]; touch: boolean; face: (id: HeroId | GuestId | FormId) => string; photo: (id: string, make: () => G) => string; ding: (s: Sound) => void; onRoll: (on: boolean) => void; onClose: () => void; /** the first time through a chapter, or the bottom of the pot */ onWin: () => void }) {
  const { t } = useLocale()
  const [save, setSave] = useState(load)
  const [screen, setScreen] = useState<Screen>({ on: 'home' })
  const [tries, setTries] = useState(1)
  useEffect(() => { onRoll(true); return () => onRoll(false) }, [onRoll])
  const keep = useCallback((s: Save) => { setSave(s); try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* only for today */ } }, [])
  const pic: Pic = useCallback((u) => { const id = u.big && u.form ? u.form : u.id; return u.food ? photo(`food-${u.food}`, () => mergeGeometries(FOOD3D[u.food!]())) : id ? face(id as HeroId) : '' }, [face, photo])
  const look = useCallback((by: Line['by']) => (by === null ? null : (FOODS as readonly string[]).includes(by) ? pic({ id: null, food: by as FoodId, form: null, big: 0 }) : face(by === 'you' ? self : (by as HeroId))), [pic, face, self])
  const guestOf = useCallback((id: Who) => friends.find((g) => g.id === id), [friends])
  const nameOf = useCallback((by: NonNullable<Line['by']>): L => (by === 'you' ? l('你', 'You') : (FOODS as readonly string[]).includes(by) ? FOOD[by as FoodId].name : troopOf(by as Who, guestOf(by as Who)).name), [guestOf])
  const home = useCallback(() => setScreen({ on: 'home' }), [])
  useEffect(() => {
    if (screen.on === 'fight') return
    const key = (e: KeyboardEvent) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); if (screen.on === 'home') onClose(); else home() } }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [screen.on, home, onClose])

  /* --- the story */
  const chapter = useCallback((i: number) => {
    const c: Chapter = TALE[i]
    const r = dice(Date.now() & 0xffffff)
    // you are always the first of them, whoever you are today
    let team = structuredClone(save.team).filter((m) => m.id !== self || m === save.team[0])
    if (team[0]) team[0].id = self; else team = [mate(self, 1, r, troopOf(self, guestOf(self)))]
    team = team.filter((m, k) => !k || m.id !== self)
    for (const m of team) { delete m.out; while (m.lv < c.level - 1) grow(m, troopOf(m.id, guestOf(m.id)).role, r) }
    const spare = cast().map((x) => x.id)
    for (const j of c.join ?? []) { const id = !team.some((m) => m.id === j) ? j : i < save.story ? null : spare.find((x) => !team.some((m) => m.id === x)); if (id) team.push(mate(id, c.level, r)) }
    // the board takes as many as it has places: you, the newest, then the strongest
    const fresh = new Set(c.join ?? [])
    const line = [team[0], ...team.slice(1).sort((a, b) => Number(fresh.has(b.id)) - Number(fresh.has(a.id)) || b.lv - a.lv)]
    const go = () => setScreen({
      on: 'fight', level: c, team: line, sauces: [], seed: Date.now() & 0xffffff,
      over: (won) => {
        const first = won && i >= save.story
        // what was learnt is kept, win or lose
        keep({ ...save, team: line.map((m) => ({ ...m, out: undefined })), story: won ? Math.max(save.story, i + 1) : save.story })
        if (first) onWin()
        if (!won) return setScreen({ on: 'end', won, say: l('糊锅了', 'Burnt it'), sub: l('学到的经验都留着，再来一次会更强', 'What they learnt is kept. Next time they are stronger'), then: () => { setTries((n) => n + 1); go() }, go: l('重新开锅', 'Again') })
        setScreen({ on: 'talk', lines: c.after, then: home })
      },
    })
    setScreen({ on: 'talk', lines: c.before, then: go })
  }, [save, self, guestOf, keep, onWin, home])

  /* --- the endless pot */
  const road = save.road
  const setRoad = useCallback((r: Road | null, best = save.best) => keep({ ...save, road: r, best: Math.max(save.best, best) }), [save, keep])
  const begin = () => {
    const seed = Date.now() & 0xffffff; const r = dice(seed)
    const two = ['tin', 'nova', 'elf', 'mole', 'cube', 'frog'].filter((x) => x !== self) as Who[]
    const a = pick(two, r); const b = pick(two.filter((x) => x !== a), r)
    keep({ ...save, road: { seed, floor: 0, team: [mate(self, 2, r, troopOf(self, guestOf(self))), mate(a, 1, r), mate(b, 1, r)], sauces: [], coin: 5, owed: null } })
    setScreen({ on: 'road' })
  }
  const onward = (r: Road, coin = 0) => { setRoad({ ...r, coin: r.coin + coin, floor: r.floor + 1, owed: null }, r.floor + 1); setScreen({ on: 'road' }) }
  const enter = (stop: Stop) => {
    if (!road) return
    if (stop === 'rest' || stop === 'shop') return setScreen({ on: stop })
    if (stop === 'odd') return setScreen({ on: 'odd', odd: pick(ODDS, dice(road.seed + road.floor * 17)), said: null })
    const team = structuredClone(road.team).sort((a, b) => Number(!!a.out) - Number(!!b.out))
    setScreen({
      on: 'fight', level: board(road.seed, road.floor, stop), team, sauces: road.sauces, seed: road.seed * 3 + road.floor,
      over: (won) => {
        const last = road.floor === FLOORS - 1
        if (!won || last) {
          const best = Math.max(save.best, road.floor + (won ? 1 : 0)); keep({ ...save, road: null, best })
          if (won) onWin()
          return setScreen({ on: 'end', won, say: won ? l('锅底朝天！', 'You reached the bottom!') : l(`倒在了第 ${road.floor + 1} 锅`, `It ended at pot ${road.floor + 1}`), sub: won ? l('十锅全清。老板想把你们加入黑名单', 'All ten. The owner would like you never to come back') : l(`最好成绩：${best} 锅`, `Your best: ${best}`), then: home, go: l('买单', 'The bill, please') })
        }
        setRoad({ ...road, team, coin: road.coin + 3 + (stop === 'fight' ? 0 : 3), owed: stop }); setScreen({ on: 'prize', stop })
      },
    })
  }
  const level = (team: Mate[]) => { const r = dice(Date.now() & 0xffffff); for (const m of team) grow(m, troopOf(m.id, guestOf(m.id)).role, r) }
  const give = (g: Gift): Road => {
    const r = structuredClone(road!)
    if (g.coin) r.coin += g.coin
    if (g.level) level(r.team)
    if (g.back) for (const m of r.team) delete m.out
    if (g.sauce) { const s = SAUCE_IDS.filter((x) => !r.sauces.includes(x)); if (s.length) r.sauces.push(pick(s, dice(r.seed + r.floor))); else r.coin += 6 }
    if (g.hurt && r.team[0].up.hp > 0) r.team[0].up.hp--
    return r
  }
  const crew = useMemo(() => cast(friends).map((x) => x.id).filter((x) => x !== self), [friends, self])
  const take = (p: Prize) => { if (!road) return; ding('gold'); const r = structuredClone(road); if ('join' in p) r.team.push(mate(p.join, Math.max(1, road.floor + 1), dice(road.seed + road.floor * 3), troopOf(p.join, guestOf(p.join)))); else if ('sauce' in p) r.sauces.push(p.sauce); onward(r, 'coin' in p ? p.coin : 0) }

  const person = (id: Who, lv?: number, more?: { out?: boolean; stats?: Mate }) => {
    const x = troopOf(id, guestOf(id)); const soup = SOUPS[soupOf(x)]
    return <><img src={face(id as HeroId)} alt="" className={more?.out ? 'out' : ''} /><b>{t(x.name)}</b><small style={{ color: soup.color }}>{t(soup.name)} · {t(ROLES[x.role].name)}{lv ? ` · Lv ${lv}` : ''}</small>{more?.out && <em>{t(l('洗碗中', 'Washing up'))}</em>}</>
  }
  const sauce = (id: SauceId) => <><i className="em-dish" style={{ '--c': SAUCES[id].color } as CSSProperties} /><b>{t(SAUCES[id].name)}</b><small>{t(SAUCES[id].does)}</small></>
  if (screen.on === 'fight') return <div className="emblem"><EmblemFight key={`${screen.seed}-${tries}`} level={screen.level} team={screen.team} sauces={screen.sauces} seed={screen.seed} friends={friends} touch={touch} pic={pic} ding={ding} onOver={screen.over} onLeave={() => setScreen(screen.sauces.length || (road && screen.level.name.zh.startsWith('无尽')) ? { on: 'road' } : { on: 'home' })} /></div>
  return (
    <div className="emblem">
      <button className="base-x" aria-label={t(l('关闭', 'Close'))} onClick={() => (screen.on === 'home' ? onClose() : home())}><Icon d="M5 5l14 14M19 5L5 19" /></button>
      {screen.on === 'home' && (
        <div className="em-home">
          <h1><Icon d={POT} />{t(l('火锅纹章', 'The Hotpot Crest'))}</h1>
          <p>{t(l('一场关于吃饭的史诗', 'An epic, about dinner'))}</p>
          <ol>{TALE.map((c, i) => <li key={i}><button disabled={i > save.story} className={i === save.story ? 'now' : ''} onClick={() => { ding('standby'); chapter(i) }}><b>{t(c.name)}</b><small>{i > save.story ? t(l('还没上菜', 'Not served yet')) : i < save.story ? t(l('已通关 · 再打一次', 'Done · play again')) : t(l('开始', 'Begin'))}</small></button></li>)}</ol>
          <div className="em-pot">
            <h2>{t(l('无尽火锅', 'The endless pot'))}<small>{t(l(`每次都不一样 · 共 ${FLOORS} 锅 · 最好 ${save.best}`, `Different every time · ${FLOORS} pots · best ${save.best}`))}</small></h2>
            {road && <button className="main" onClick={() => { ding('standby'); setScreen(road.owed ? { on: 'prize', stop: road.owed } : { on: 'road' }) }}>{t(l(`继续第 ${road.floor + 1} 锅`, `On with pot ${road.floor + 1}`))}</button>}
            <button className={road ? '' : 'main'} onClick={() => { ding('standby'); begin() }}>{t(road ? l('倒掉重来', 'Pour it away, start again') : l('开一锅', 'Start one'))}</button>
          </div>
        </div>
      )}
      {screen.on === 'talk' && <Talk key={screen.lines[0].say.zh} lines={screen.lines} look={look} nameOf={nameOf} ding={ding} then={screen.then} />}
      {screen.on === 'road' && road && (
        <div className="em-road">
          <h2>{t(l(`第 ${road.floor + 1} 锅，往哪儿走？`, `Pot ${road.floor + 1}. Which way?`))}<small>{t(l(`火锅币 ${road.coin}`, `${road.coin} coins`))}</small></h2>
          <p className="em-floors">{Array.from({ length: FLOORS }, (_, i) => <i key={i} className={i < road.floor ? 'done' : i === road.floor ? 'now' : i === 4 || i === FLOORS - 1 ? 'boss' : ''} />)}</p>
          <div className="em-pick">{ways(road.seed, road.floor).map((s) => <button key={s} className={s} onClick={() => { ding('pick'); enter(s) }}><Icon d={STOP_D[s]} /><b>{t(STOPS[s].name)}</b><small>{t(STOPS[s].does)}</small></button>)}</div>
          <Crew team={road.team} person={person} stats={(m) => statsOf(m, troopOf(m.id, guestOf(m.id)), road.sauces)} />
          {!!road.sauces.length && <div className="em-sauces">{road.sauces.map((s) => <span key={s}>{sauce(s)}</span>)}</div>}
        </div>
      )}
      {screen.on === 'prize' && road && (
        <div className="em-road"><h2>{t(l('打赢了，挑一样带走', 'Won. Take one with you'))}</h2>
          <div className="em-pick">{prizes(road.seed, road.floor, screen.stop, crew, road.team.map((m) => m.id), road.sauces).map((p, i) => <button key={i} onClick={() => take(p)}>{'join' in p ? person(p.join, road.floor + 1) : 'sauce' in p ? sauce(p.sauce) : <><Icon d="M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16ZM9 9h6v6H9Z" /><b>{t(l(`${p.coin} 个火锅币`, `${p.coin} coins`))}</b></>}</button>)}</div>
        </div>
      )}
      {screen.on === 'shop' && road && (
        <div className="em-road"><h2>{t(l('小料台', 'The sauce counter'))}<small>{t(l(`火锅币 ${road.coin}`, `${road.coin} coins`))}</small></h2>
          <div className="em-pick">{[...prizes(road.seed + 5, road.floor, 'hard', crew, [], road.sauces).slice(0, 2), ...prizes(road.seed + 5, road.floor, 'fight', crew, road.team.map((m) => m.id), road.sauces).slice(0, 1)].map((p, i) => { const cost = 'sauce' in p ? 8 : 6; if ('coin' in p) return null; return <button key={i} disabled={road.coin < cost} onClick={() => { ding('coin'); const r = structuredClone(road); r.coin -= cost; if ('join' in p) r.team.push(mate(p.join, road.floor + 1, dice(road.seed + 9), troopOf(p.join, guestOf(p.join)))); else r.sauces.push(p.sauce); setRoad(r) }}>{'join' in p ? person(p.join, road.floor + 1) : sauce(p.sauce)}<em>{t(l(`${cost} 币`, `${cost}`))}</em></button> })}</div>
          <button className="main" onClick={() => onward(road)}>{t(l('不买了，走', 'That will do'))}</button>
        </div>
      )}
      {screen.on === 'rest' && road && (
        <div className="em-road"><h2>{t(l('中场休息，做点什么？', 'A break. What shall it be?'))}</h2>
          <div className="em-pick">
            <button disabled={!road.team.some((m) => m.out)} onClick={() => { ding('win'); onward(give({ back: true })) }}><Icon d={STOP_D.rest} /><b>{t(l('把洗碗的捞回来', 'Fetch them from the kitchen'))}</b><small>{t(road.team.some((m) => m.out) ? l(`${road.team.filter((m) => m.out).length} 个人在洗碗`, `${road.team.filter((m) => m.out).length} washing up`) : l('没人在洗碗', 'Nobody is washing up'))}</small></button>
            <button onClick={() => { ding('gold'); onward(give({ level: true })) }}><Icon d="M12 20V6M6 12l6-6 6 6M5 21h14" /><b>{t(l('加个餐', 'Another round'))}</b><small>{t(l('全队升一级', 'A level for everybody'))}</small></button>
          </div>
        </div>
      )}
      {screen.on === 'odd' && road && (
        <div className="em-road odd"><h2>{t(screen.said ?? screen.odd.say)}</h2>
          {screen.said ? <button className="main" onClick={() => onward(road)}>{t(l('继续走', 'On we go'))}</button> : <div className="em-pick">{[screen.odd.a, screen.odd.b].map((o, i) => <button key={i} onClick={() => { ding('pop'); setRoad(give(o.gives)); setScreen({ ...screen, said: o.then }) }}><b>{t(o.name)}</b></button>)}</div>}
        </div>
      )}
      {screen.on === 'end' && <div className="em-road end"><h1 className={screen.won ? 'won' : ''}>{t(screen.say)}</h1><p>{t(screen.sub)}</p><div className="em-go"><button className="main" onClick={screen.then}>{t(screen.go)}</button><button onClick={home}>{t(l('回菜单', 'Back'))}</button></div></div>}
    </div>
  )
}
function Crew({ team, person, stats }: { team: Mate[]; person: (id: Who, lv?: number, more?: { out?: boolean }) => React.ReactNode; stats: (m: Mate) => ReturnType<typeof statsOf> }) {
  const { t } = useLocale()
  return <div className="em-crew">{team.map((m) => { const s = stats(m); return <div key={m.id} title={(['hp', 'atk', 'def', 'res', 'spd'] as const).map((k) => `${t(STAT[k])} ${s[k]}`).join(' · ')}>{person(m.id, m.lv, { out: m.out })}</div> })}</div>
}
/** one line at a time, letter by letter; a tap finishes the line, another goes on */
function Talk({ lines, look, nameOf, ding, then }: { lines: Line[]; look: (by: Line['by']) => string | null; nameOf: (by: NonNullable<Line['by']>) => L; ding: (s: Sound) => void; then: () => void }) {
  const { t } = useLocale()
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const line = lines[i]; const text = t(line.say)
  useEffect(() => { if (n >= text.length) return; const id = window.setTimeout(() => setN(n + 1), 26); return () => clearTimeout(id) }, [n, text])
  const go = useCallback(() => { if (n < text.length) return setN(text.length); ding('pick'); if (i + 1 < lines.length) { setI(i + 1); setN(0) } else then() }, [n, text, i, lines, then, ding])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (['Space', 'Enter', 'KeyJ', 'KeyE'].includes(e.code) && !e.repeat) { e.preventDefault(); e.stopPropagation(); go() } }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [go])
  // the two who last spoke stay in the picture
  const [left, right] = useMemo(() => { let [a, b]: [Line['by'], Line['by']] = [null, null]; for (const q of lines.slice(0, i + 1)) { if (!q.by) continue; if (q.by === 'you') a = q.by; else b = q.by } return [a, b] }, [lines, i])
  return (
    <div className="em-talk" onClick={go}>
      {([left, right] as const).map((by, k) => by && <img key={k} className={`${k ? 'right' : 'left'} ${line.by === by ? 'on' : ''}`} src={look(by) ?? ''} alt="" />)}
      <div className={line.by ? '' : 'quiet'}>{line.by && <b>{t(nameOf(line.by))}</b>}<p>{text.slice(0, n)}<span aria-hidden>{text.slice(n)}</span></p></div>
      <button onClick={(e) => { e.stopPropagation(); then() }}>{t(l('跳过', 'Skip'))}</button>
    </div>
  )
}
