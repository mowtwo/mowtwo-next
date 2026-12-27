import { tally } from '../stats'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { L } from '../../i18n/types'
import { useLocale } from '../../i18n/context'
import type { Sound } from '../life'
import * as Go from './go'
import * as Five from './gomoku'
import type { Answer, Ask } from './mind'
import { type Shape, shapeOf } from './shapes'
import * as Xq from './xiangqi'

/** The boards: Chinese chess, Go and five in a row. Choose how hard and which side, and play. */
const l = (zh: string, en: string): L => ({ zh, en })
type Without<T> = T extends unknown ? Omit<T, 'n'> : never
/** somebody to ask, in the background; only the latest question gets an answer */
function useMind(on: (a: Answer) => void) {
  const box = useRef<{ w: Worker | null; n: number; on: typeof on }>({ w: null, n: 0, on })
  useEffect(() => { box.current.on = on })
  useEffect(() => {
    const b = box.current
    const w = new Worker(new URL('./mind.ts', import.meta.url), { type: 'module' })
    b.w = w
    w.onmessage = ({ data }: MessageEvent<Answer>) => { if (data.n === b.n) b.on(data) }
    return () => { w.terminate(); b.w = null }
  }, [])
  const ask = useCallback((q: Without<Ask>) => box.current.w?.postMessage({ ...q, n: ++box.current.n }), [])
  const forget = useCallback(() => void box.current.n++, [])
  return { ask, forget }
}
type Props = { ding: (s: Sound) => void; onClose: () => void; onWin: () => void }
const LEVELS: { id: 'easy' | 'mid'; name: L }[] = [{ id: 'easy', name: l('初级', 'Beginner') }, { id: 'mid', name: l('中级', 'Middling') }]
const X = ({ onClose, label }: { onClose: () => void; label: string }) => <button className="base-x" aria-label={label} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
function useEscape(f: () => void) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.code === 'Escape') { e.stopPropagation(); f() } }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [f])
}
const Choice = <T,>({ name, of, is, on }: { name: string; of: { id: T; name: string }[]; is: T; on: (v: T) => void }) => (
  <div className="choice" role="radiogroup" aria-label={name}><span>{name}</span>{of.map((o) => <button key={String(o.id)} role="radio" aria-checked={o.id === is} onClick={() => on(o.id)}>{o.name}</button>)}</div>
)
const Frame = ({ side, board, children }: { side: ReactNode; board: ReactNode; children?: ReactNode }) => <div className="play board"><div className="board-wrap">{board}</div><div className="board-side">{side}</div>{children}</div>

export function Xiangqi({ ding, onClose, onWin }: Props) {
  const { t } = useLocale()
  const [level, setLevel] = useState<'easy' | 'mid'>('easy')
  const [side, setSide] = useState<1 | -1>(1)
  const [g, setG] = useState<Xq.Play | null>(null)
  const [sel, setSel] = useState(-1)
  const [quit, setQuit] = useState(false)
  const end = g ? (quit ? { winner: -side, why: 'quit' as const } : Xq.result(g)) : null
  const go = useCallback((q: Xq.Play, m: Xq.Step) => {
    const next = Xq.move(q, m)
    const r = Xq.result(next)
    setSel(-1)
    setG(next)
    ding(r ? (r.winner === side ? 'win' : r.winner ? 'doh' : 'mark') : next.past.at(-1)!.check ? 'horn' : next.past.at(-1)!.took ? 'clang' : 'plant')
    if (r?.winner) tally('xiangqi', r.winner === side)
    if (r?.winner === side) onWin()
  }, [ding, onWin, side])
  const { ask, forget } = useMind((a) => { if (a.step && g) go(g, a.step) })
  const theirs = !!g && !end && g.side !== side
  useEffect(() => { if (theirs && g) { const id = window.setTimeout(() => ask({ game: 'xiangqi', g, level }), 260); return () => window.clearTimeout(id) } }, [theirs, g, ask, level])
  useEscape(onClose)
  const flip = side < 0
  const at = (i: number): [number, number] => { const [x, y] = [i % 9, Math.floor(i / 9)]; return flip ? [8 - x, 9 - y] : [x, y] }
  const goes = g && sel >= 0 ? Xq.legal(g.board, side, sel).map((m) => m[1]) : []
  const tap = (i: number) => {
    if (!g || end || theirs) return
    if (goes.includes(i)) return go(g, [sel, i])
    const mine = g.board[i] * side > 0
    if (mine) ding('pick')
    setSel(mine && i !== sel ? i : -1)
  }
  const last = g?.past.at(-1)
  const king = g && last?.check ? g.board.indexOf(Xq.K * g.side) : -1
  const undo = () => { if (!g) return; forget(); setQuit(false); setSel(-1); let q: Xq.Play = Xq.start(); const keep = g.past.length - (g.side === side ? 2 : 1); for (const p of g.past.slice(0, Math.max(0, keep))) q = Xq.move(q, p.step); setG(q) }
  const WHY: Record<string, L> = { mate: l('将死', 'Checkmate'), stuck: l('困毙，无棋可走', 'No move left'), chase: l('长将判负', 'Checking for ever loses'), long: l('六十回合没吃子，和棋', 'Sixty moves without a capture'), same: l('局面重复三次，和棋', 'The same position three times'), quit: l('认输', 'Resigned') }
  const list = g ? g.past.reduce<{ b: Xq.Board; out: string[] }>((s, p) => ({ b: Xq.after(s.b, p.step), out: [...s.out, Xq.write(s.b, p.step)] }), { b: Xq.setup(), out: [] }).out : []
  const board = (
    <svg className="xq" viewBox="-0.62 -0.62 9.24 10.24" role="img" aria-label={t(l('象棋棋盘', 'Chinese chess board'))}>
      <rect x="-0.6" y="-0.6" width="9.2" height="10.2" fill="#d9a865" /><rect x="-0.6" y="-0.6" width="9.2" height="10.2" fill="url(#grain)" />
      <defs><pattern id="grain" width="9.2" height="0.9" patternUnits="userSpaceOnUse"><path d="M0 .2Q3 .1 5 .25T9.2 .2M0 .6Q2 .75 5 .6T9.2 .65" stroke="#b8803c" strokeWidth=".03" fill="none" opacity=".6" /></pattern></defs>
      <g stroke="#4a2a12" strokeWidth=".028" fill="none"><rect x="-.09" y="-.09" width="8.18" height="9.18" strokeWidth=".05" />
        {Array.from({ length: 10 }, (_, y) => <path key={y} d={`M0 ${y}H8`} />)}{Array.from({ length: 9 }, (_, x) => <path key={x} d={x % 8 ? `M${x} 0V4M${x} 5V9` : `M${x} 0V9`} />)}<path d="M3 0 5 2M5 0 3 2M3 7 5 9M5 7 3 9" />
        {[[1, 2], [7, 2], [1, 7], [7, 7], ...[0, 2, 4, 6, 8].flatMap((x) => [[x, 3], [x, 6]])].map(([x, y]) => <path key={`${x}${y}`} d={[[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([a]) => x + a >= 0 && x + a < 9).map(([a, b]) => `M${x + a * 0.26} ${y + b * 0.08}H${x + a * 0.08}V${y + b * 0.26}`).join('')} />)}</g>
      <text x="2" y="4.68" className="river">楚河</text><text x="6" y="4.68" className="river">漢界</text>
      {last && last.step.map((i) => <rect key={i} x={at(i)[0] - 0.47} y={at(i)[1] - 0.47} width=".94" height=".94" className="was" />)}
      {(g?.board ?? Xq.setup()).map((p, i) => { if (!p) return null; const [x, y] = at(i); const red = p > 0; return (
        <g key={i} transform={`translate(${x} ${y})`} className={`${i === sel ? 'up' : ''} ${i === king ? 'king' : ''}`}><ellipse cy=".07" rx=".43" ry=".43" fill="#6a3c18" /><circle r=".43" fill="#f4dcae" /><circle r=".35" fill="none" stroke={red ? '#b8281c' : '#1c2430'} strokeWidth=".025" /><text y=".19" fill={red ? '#b8281c' : '#1c2430'}>{Xq.FACE[Math.abs(p)][red ? 0 : 1]}</text></g>
      ) })}
      {goes.map((i) => <circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={g!.board[i] ? 0.46 : 0.13} className={g!.board[i] ? 'take' : 'can'} />)}
      {Array.from({ length: 90 }, (_, i) => <rect key={i} x={at(i)[0] - 0.5} y={at(i)[1] - 0.5} width="1" height="1" fill="transparent" onClick={() => tap(i)} />)}
    </svg>
  )
  return (
    <Frame board={board} side={!g ? (
      <>
        <h2>{t(l('象棋', 'Chinese chess'))}</h2>
        <Choice name={t(l('对手', 'Against'))} of={LEVELS.map((v) => ({ id: v.id, name: t(v.name) }))} is={level} on={setLevel} />
        <Choice name={t(l('执子', 'You are'))} of={[{ id: 1 as const, name: t(l('红先', 'Red, first')) }, { id: -1 as const, name: t(l('黑后', 'Black')) }]} is={side} on={setSide} />
        <button className="big" onClick={() => { setQuit(false); setG(Xq.start()); ding('standby') }}>{t(l('开始', 'Begin'))}</button>
      </>
    ) : (
      <>
        <h2>{end ? t(end.winner === side ? l('你赢了', 'You win') : end.winner ? l('你输了', 'You lose') : l('和棋', 'A draw')) : theirs ? t(l('对手在想…', 'Thinking…')) : last?.check ? t(l('将军！', 'Check!')) : t(l('轮到你', 'Your move'))}</h2>
        <p>{end ? t(WHY[end.why]) : list.slice(-4).join('　')}</p>
        <div className="board-do">{end ? <button className="big" onClick={() => { setG(null); setQuit(false) }}>{t(l('再来一局', 'Again'))}</button> : <button onClick={() => { forget(); setQuit(true); ding('doh') }}>{t(l('认输', 'Resign'))}</button>}<button disabled={g.past.length < (side > 0 ? 1 : 2)} onClick={undo}>{t(l('悔棋', 'Take back'))}</button></div>
      </>
    )}><X onClose={onClose} label={t(l('不下了', 'Leave the board'))} /></Frame>
  )
}

/** the name of a stroke, across the half of the board that is not being looked at */
const Stroke = ({ shape, n }: { shape: Shape; n: number }) => {
  const { t, locale } = useLocale()
  const m = n - 1
  const at = (i: number) => [i % n, Math.floor(i / n)]
  const [ax, ay] = at(shape.marks[0])
  const low = ay < m / 2
  const y = m * (low ? 0.76 : 0.22)
  const word = t(shape.call)
  const size = Math.min(m * [0.1, 0.15, 0.2][shape.loud - 1], (m * (locale === 'zh' ? 0.94 : 1.7)) / word.length)
  return (
    <g className={`stroke l${shape.loud}`} pointerEvents="none">
      {shape.loud > 1 && <rect className="band" x="-0.75" y={y - size * 0.85} width={m + 1.5} height={size * 2} />}
      {shape.marks.map((i, k) => { const [x, z] = at(i); return <g key={i}>{k > 0 && <path className="tie" pathLength="1" d={`M${ax} ${ay}L${x} ${z}`} />}<circle className="halo" cx={x} cy={z} r=".52" style={{ animationDelay: `${k * 45}ms` }} /></g> })}
      <circle className="wave" cx={ax} cy={ay} r=".5" />
      {shape.loud > 1 && Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * 6.283 + 0.2; return <path key={k} className="ray" pathLength="1" d={`M${ax + Math.cos(a) * 0.7} ${ay + Math.sin(a) * 0.7}L${ax + Math.cos(a) * shape.loud * 0.95} ${ay + Math.sin(a) * shape.loud * 0.95}`} /> })}
      <text className="cry" x={m / 2} y={y + size * 0.3} fontSize={size}>{word}</text>
      <text className="kind" x={m / 2} y={y + size * 0.42 + Math.max(0.42, size * 0.4)} fontSize={Math.max(0.42, size * 0.34)}>{t(shape.name)}</text>
    </g>
  )
}
export function Weiqi({ ding, flair, onClose, onWin }: Props & { flair?: boolean }) {
  const [stroke, setStroke] = useState<{ id: number; shape: Shape } | null>(null)
  const chased = useRef(0)
  const { t } = useLocale()
  const [level, setLevel] = useState<'easy' | 'mid'>('easy')
  const [side, setSide] = useState<1 | -1>(1)
  const [n, setN] = useState<Go.Size>(9)
  const [g, setG] = useState<Go.Play | null>(null)
  const [note, setNote] = useState<L | null>(null)
  const [quit, setQuit] = useState(0)
  const [sum, setSum] = useState<ReturnType<typeof Go.score> | null>(null)
  /** on a small screen the first tap only shows where */
  const [aim, setAim] = useState(-1)
  const over = !!quit || (g?.passes ?? 0) >= 2
  const go = useCallback((q: Go.Play, at: number, mine: boolean) => {
    const next = Go.move(q, at)
    if (!next) { ding('miss'); setNote(q.board[at] ? null : l('这里不能下（没气，或者是打劫）', 'Not there: no breath, or the ko')); return }
    setAim(-1)
    const shape = flair && mine ? shapeOf(q, next, chased.current) : null
    if (mine) chased.current = shape && ['atari', 'ladder', 'twin'].includes(shape.id) ? chased.current + 1 : 0
    if (shape) setStroke({ id: next.past.length, shape })
    setNote(at === Go.PASS ? (mine ? null : l('对手停了一手', 'The other side passes')) : null)
    setG(next)
    ding(at === Go.PASS ? 'back' : shape && shape.loud > 2 ? 'boom' : shape && shape.loud > 1 ? 'clang' : next.past.at(-1)!.took ? 'shake' : 'plant')
  }, [ding, flair])
  useEffect(() => { if (stroke) { const id = window.setTimeout(() => setStroke(null), 1100 + stroke.shape.loud * 350); return () => window.clearTimeout(id) } }, [stroke])
  const { ask, forget } = useMind((a) => {
    if (a.score) { setSum(a.score); const won = Math.sign(a.score.lead) === side; ding(won ? 'win' : 'doh'); tally('go', won); if (won) onWin() }
    if (a.stone && g) { if (a.stone.quit) { setQuit(-side); ding('win'); tally('go', true); onWin() } else go(g, a.stone.at, false) }
  })
  const theirs = !!g && !over && g.side !== side
  useEffect(() => { if (theirs && g) { const id = window.setTimeout(() => ask({ game: 'go', g, level }), 240); return () => window.clearTimeout(id) } }, [theirs, g, ask, level])
  const counting = !!g && g.passes >= 2 && !quit
  useEffect(() => { if (counting && g) ask({ game: 'count', g }) }, [counting, g, ask])
  useEscape(onClose)
  const size = g?.n ?? n
  const last = g?.past.at(-1)?.at ?? -1
  const undo = () => { if (!g) return; forget(); setSum(null); setQuit(0); setNote(null); let q: Go.Play = Go.start(g.n); const back = g.side === side ? 2 : 1; for (const p of g.past.slice(0, Math.max(0, g.past.length - back))) q = Go.move(q, p.at)!; setStroke(null); chased.current = 0; setG(q) }
  const fine = window.matchMedia('(pointer: fine)').matches
  const tap = (i: number) => { if (!g || over || theirs) return; if (fine || aim === i) go(g, i, true); else setAim(i) }
  const stars = size === 9 ? [2, 6].flatMap((a) => [2, 6].map((b) => [a, b])).concat([[4, 4]]) : [3, 9].flatMap((a) => [3, 9].map((b) => [a, b])).concat([[6, 6]])
  const m = size - 1
  const board = (
    <svg className={`go ${theirs || over || !g ? '' : 'mine'} ${stroke && stroke.shape.loud > 2 ? 'hit' : ''}`} viewBox={`-0.75 -0.75 ${m + 1.5} ${m + 1.5}`} role="img" aria-label={t(l('围棋棋盘', 'Go board'))}>
      <defs><radialGradient id="black" cx=".35" cy=".3"><stop stopColor="#6a7084" /><stop offset=".7" stopColor="#14161e" /></radialGradient><radialGradient id="white" cx=".35" cy=".3"><stop stopColor="#fff" /><stop offset="1" stopColor="#c4c8d4" /></radialGradient></defs>
      <rect x="-0.75" y="-0.75" width={m + 1.5} height={m + 1.5} fill="#e0b46c" />
      <path d={Array.from({ length: size }, (_, i) => `M0 ${i}H${m}M${i} 0V${m}`).join('')} stroke="#4a2a12" strokeWidth=".03" />
      {stars.map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r=".09" fill="#4a2a12" />)}
      {g?.board.map((c, i) => (c ? <g key={i} opacity={sum?.dead.includes(i) ? 0.4 : 1}><circle cx={i % size + 0.04} cy={Math.floor(i / size) + 0.07} r=".47" fill="#3a2008" opacity=".4" /><circle cx={i % size} cy={Math.floor(i / size)} r=".47" fill={c > 0 ? 'url(#black)' : 'url(#white)'} />{i === last && <circle cx={i % size} cy={Math.floor(i / size)} r=".15" fill="#ff5a4a" />}</g> : null))}
      {sum?.owner.map((o, i) => (o && (!g!.board[i] || sum.dead.includes(i)) ? <rect key={i} x={i % size - 0.14} y={Math.floor(i / size) - 0.14} width=".28" height=".28" fill={o > 0 ? '#14161e' : '#fff'} /> : null))}
      {aim >= 0 && g && !over && <circle cx={aim % size} cy={Math.floor(aim / size)} r=".45" className="aim" fill={side > 0 ? '#14161e' : '#fff'} />}
      {g?.board.map((c, i) => (c ? null : <rect key={i} x={i % size - 0.5} y={Math.floor(i / size) - 0.5} width="1" height="1" className={`at ${side > 0 ? 'b' : 'w'}`} onClick={() => tap(i)} />))}
      {stroke && g && <Stroke key={stroke.id} shape={stroke.shape} n={size} />}
    </svg>
  )
  const half = (x: number) => Number(x.toFixed(1))
  return (
    <Frame board={board} side={!g ? (
      <>
        <h2>{t(l('围棋', 'Go'))}</h2>
        <Choice name={t(l('对手', 'Against'))} of={LEVELS.map((v) => ({ id: v.id, name: t(v.name) }))} is={level} on={setLevel} />
        <Choice name={t(l('棋盘', 'Board'))} of={([9, 13] as const).map((k) => ({ id: k, name: t(l(`${k} 路`, `${k} × ${k}`)) }))} is={n} on={setN} />
        <Choice name={t(l('执子', 'You are'))} of={[{ id: 1 as const, name: t(l('黑先', 'Black, first')) }, { id: -1 as const, name: t(l('白后', 'White')) }]} is={side} on={setSide} />
        <button className="big" onClick={() => { setQuit(0); setSum(null); setNote(null); setG(Go.start(n)); ding('standby') }}>{t(l('开始', 'Begin'))}</button>
      </>
    ) : (
      <>
        <h2>{over ? (quit ? t(quit === side ? l('你认输了', 'You resigned') : l('对手认输，你赢了', 'They resign. You win')) : sum ? t(Math.sign(sum.lead) === side ? l('你赢了', 'You win') : l('你输了', 'You lose')) : t(l('在数子…', 'Counting…'))) : theirs ? t(l('对手在想…', 'Thinking…')) : t(l('轮到你', 'Your move'))}</h2>
        <p>{sum ? t(l(`黑 ${sum.black}，白 ${half(sum.white)}（含贴目 ${Go.KOMI}）`, `Black ${sum.black}, white ${half(sum.white)} (with ${Go.KOMI} for going second)`)) : note ? t(note) : aim >= 0 ? t(l('再点一下，落子', 'Tap again to place it')) : t(l(`提子：黑 ${g.took[0]}，白 ${g.took[1]}`, `Taken by black ${g.took[0]}, by white ${g.took[1]}`))}</p>
        <div className="board-do">{over ? <button className="big" onClick={() => { setG(null); setSum(null); setQuit(0) }}>{t(l('再来一局', 'Again'))}</button> : <><button disabled={theirs} onClick={() => go(g, Go.PASS, true)}>{t(l('停一手', 'Pass'))}</button><button onClick={() => { forget(); setQuit(side); ding('doh') }}>{t(l('认输', 'Resign'))}</button></>}<button disabled={g.past.length < (side > 0 ? 1 : 2)} onClick={undo}>{t(l('悔棋', 'Take back'))}</button></div>
        {!over && <small>{t(l('下完了就停一手，双方都停就数子', 'When nothing is left to play for, pass. Two passes and it is counted'))}</small>}
      </>
    )}><X onClose={onClose} label={t(l('不下了', 'Leave the board'))} /></Frame>
  )
}

export function Gomoku({ ding, onClose, onWin }: Props) {
  const { t } = useLocale()
  const [level, setLevel] = useState<'easy' | 'mid'>('easy')
  const [side, setSide] = useState<1 | -1>(1)
  const [g, setG] = useState<Five.Play | null>(null)
  const [quit, setQuit] = useState(false)
  /** on a small screen the first tap only shows where */
  const [aim, setAim] = useState(-1)
  const row = g ? Five.line(g) : null
  const over = !!g && (quit || !!row || Five.full(g))
  const won = !quit && !!row && g!.board[row[0]] === side
  const go = useCallback((q: Five.Play, at: number) => {
    const next = Five.move(q, at)
    if (!next) return
    setAim(-1)
    setG(next)
    const mine = q.side === side
    ding(Five.line(next) ? (mine ? 'win' : 'doh') : 'plant')
    if (Five.line(next)) tally('gomoku', mine)
    if (mine && Five.line(next)) onWin()
  }, [ding, onWin, side])
  const { ask, forget } = useMind((a) => { if (a.five !== undefined && g) go(g, a.five) })
  const theirs = !!g && !over && g.side !== side
  useEffect(() => { if (theirs && g) { const id = window.setTimeout(() => ask({ game: 'gomoku', g, level }), 320); return () => window.clearTimeout(id) } }, [theirs, g, ask, level])
  useEscape(onClose)
  const undo = () => { if (!g) return; forget(); setQuit(false); setAim(-1); let q = Five.start(); for (const at of g.past.slice(0, Math.max(0, g.past.length - (g.side === side ? 2 : 1)))) q = Five.move(q, at)!; setG(q) }
  const fine = window.matchMedia('(pointer: fine)').matches
  const tap = (i: number) => { if (!g || over || theirs) return; if (fine || aim === i) go(g, i); else { setAim(i); ding('pick') } }
  const [n, m] = [Five.N, Five.N - 1]
  const last = g?.past.at(-1) ?? -1
  const board = (
    <svg className={`go ${theirs || over || !g ? '' : 'mine'}`} viewBox={`-0.75 -0.75 ${m + 1.5} ${m + 1.5}`} role="img" aria-label={t(l('五子棋棋盘', 'Five in a row board'))}>
      <defs><radialGradient id="black5" cx=".35" cy=".3"><stop stopColor="#6a7084" /><stop offset=".7" stopColor="#14161e" /></radialGradient><radialGradient id="white5" cx=".35" cy=".3"><stop stopColor="#fff" /><stop offset="1" stopColor="#c4c8d4" /></radialGradient></defs>
      <rect x="-0.75" y="-0.75" width={m + 1.5} height={m + 1.5} fill="#e0b46c" />
      <path d={Array.from({ length: n }, (_, i) => `M0 ${i}H${m}M${i} 0V${m}`).join('')} stroke="#4a2a12" strokeWidth=".03" />
      {[[3, 3], [11, 3], [7, 7], [3, 11], [11, 11]].map(([a, b]) => <circle key={`${a}-${b}`} cx={a} cy={b} r=".1" fill="#4a2a12" />)}
      {g?.board.map((c, i) => (c ? <g key={i}><circle cx={i % n + 0.04} cy={Math.floor(i / n) + 0.07} r=".45" fill="#3a2008" opacity=".4" /><circle cx={i % n} cy={Math.floor(i / n)} r=".45" fill={c > 0 ? 'url(#black5)' : 'url(#white5)'} />{(row ? row.includes(i) : i === last) && <circle cx={i % n} cy={Math.floor(i / n)} r={row ? 0.3 : 0.14} fill={row ? 'none' : '#e8402c'} stroke="#e8402c" strokeWidth=".1" />}</g> : null))}
      {aim >= 0 && g && !over && <circle cx={aim % n} cy={Math.floor(aim / n)} r=".43" className="aim" fill={side > 0 ? '#14161e' : '#fff'} />}
      {g?.board.map((c, i) => (c ? null : <rect key={i} x={i % n - 0.5} y={Math.floor(i / n) - 0.5} width="1" height="1" className={`at ${side > 0 ? 'b' : 'w'}`} onClick={() => tap(i)} />))}
    </svg>
  )
  return (
    <Frame board={board} side={!g ? (
      <>
        <h2>{t(l('五子棋', 'Five in a row'))}</h2>
        <p>{t(l('先连成五个就赢，没有禁手', 'First to five in a row wins. Nothing is forbidden'))}</p>
        <Choice name={t(l('对手', 'Against'))} of={LEVELS.map((v) => ({ id: v.id, name: t(v.name) }))} is={level} on={setLevel} />
        <Choice name={t(l('执子', 'You are'))} of={[{ id: 1 as const, name: t(l('黑先', 'Black, first')) }, { id: -1 as const, name: t(l('白后', 'White')) }]} is={side} on={setSide} />
        <button className="big" onClick={() => { setQuit(false); setG(Five.start()); ding('standby') }}>{t(l('开始', 'Begin'))}</button>
      </>
    ) : (
      <>
        <h2>{over ? t(won ? l('你赢了', 'You win') : quit || row ? l('你输了', 'You lose') : l('和棋', 'A draw')) : theirs ? t(l('对手在想…', 'Thinking…')) : t(l('轮到你', 'Your move'))}</h2>
        <p>{over ? t(l(`一共下了 ${g.past.length} 手`, `${g.past.length} stones played`)) : aim >= 0 ? t(l('再点一下，落子', 'Tap again to place it')) : t(l(`第 ${g.past.length + 1} 手`, `Stone ${g.past.length + 1}`))}</p>
        <div className="board-do">{over ? <button className="big" onClick={() => { setG(null); setQuit(false) }}>{t(l('再来一局', 'Again'))}</button> : <button onClick={() => { forget(); setQuit(true); ding('doh') }}>{t(l('认输', 'Resign'))}</button>}<button disabled={g.past.length < (side > 0 ? 1 : 2)} onClick={undo}>{t(l('悔棋', 'Take back'))}</button></div>
      </>
    )}><X onClose={onClose} label={t(l('不下了', 'Leave the board'))} /></Frame>
  )
}
