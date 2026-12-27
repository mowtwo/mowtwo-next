import { tally } from '../stats'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../../i18n/context'
import type { L } from '../../i18n/types'
import type { Sound } from '../life'
import { type Foe, LIVES, type Mode, MODES, Rain, WAVES } from './rain'
import { DEEP, readSwitch, saveSwitch, type Switch, SWITCHES, TRAVEL } from './switches'
import './typing.css'

const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const NAMES: Record<Mode, { name: L; note: L }> = {
  pinyin: { name: { zh: '拼音', en: 'Pinyin' }, note: { zh: '上线、改版、加班', en: 'Chinese, spelled out' } },
  words: { name: { zh: '英文单词', en: 'Words' }, note: { zh: 'coffee、pillow', en: 'coffee, pillow' } },
  code: { name: { zh: '程序员', en: 'Code' }, note: { zh: 'const、await', en: 'const, await' } },
}
const RANKS: [number, L][] = [[320, { zh: '键盘已经冒烟了', en: 'The keyboard is smoking' }], [240, { zh: '职业键盘手', en: 'Plays the keyboard for a living' }], [160, { zh: '手速在线', en: 'Quick hands' }], [90, { zh: '正常人类', en: 'An ordinary human' }], [0, { zh: '二指禅传人', en: 'Master of the two-finger school' }]]
const KEY = 'm2.base.typing'
const readBest = (m: Mode) => { try { return Number(localStorage.getItem(`${KEY}.${m}`)) || 0 } catch { return 0 } }

export default function Typing({ owner, touch, ding, clack, onClose, onWin }: { /** the one whose keyboard it is may change what is under the keys */ owner: boolean; touch: boolean; ding: (s: Sound) => void; clack: (s: Switch, down: boolean, big?: boolean, travel?: number) => void; onClose: () => void; onWin: () => void }) {
  const { locale, t } = useLocale()
  const [mode, setMode] = useState<Mode>(locale === 'zh' ? 'pinyin' : 'words')
  const rain = useRef<Rain | null>(null)
  const [foes, setFoes] = useState<Foe[]>([])
  const [, redraw] = useState(0)
  const [stage, setStage] = useState<'pick' | 'play' | 'done'>('pick')
  const [[sw, travel], setSw] = useState<[number, number]>(() => (owner ? readSwitch() : [0, 0]))
  const [best, setBest] = useState(0)
  const [flash, setFlash] = useState<{ n: number; text: string; bad?: boolean } | null>(null)
  const drops = useRef(new Map<number, HTMLElement>())
  const board = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const kind = SWITCHES[sw]
  const cap = (c: string) => board.current?.querySelector<HTMLElement>(`[data-c="${c}"]`)
  const down = useCallback((c: string, big = false) => { cap(c)?.classList.add('down'); clack(kind, true, big, TRAVEL[travel]) }, [clack, kind, travel])
  const up = useCallback((c: string, big = false) => { const k = cap(c); if (!k?.classList.contains('down')) return; k.classList.remove('down'); clack(kind, false, big) }, [clack, kind])
  const say = useCallback((text: string, bad = false) => setFlash((f) => ({ n: (f?.n ?? 0) + 1, text, bad })), [])
  const finish = useCallback((r: Rain) => {
    setStage('done')
    const was = readBest(r.mode)
    setBest(Math.max(was, r.score))
    try { if (r.score > was) localStorage.setItem(`${KEY}.${r.mode}`, String(r.score)) } catch { /* private window */ }
    ding(r.state === 'won' ? 'win' : 'doh')
    tally('typing', r.state === 'won')
    if (r.state === 'won') onWin()
  }, [ding, onWin])
  const start = useCallback((m: Mode) => { rain.current = new Rain(m, touch ? 1.55 : 1); setMode(m); setFoes([]); setFlash(null); setStage('play') }, [touch])
  const strike = useCallback((c: string) => {
    const r = rain.current
    if (!r || stage !== 'play') return
    const n = r.key(c)
    if (!n) return
    if (n.kind === 'miss') { root.current?.classList.remove('shake'); void root.current?.offsetWidth; root.current?.classList.add('shake') }
    if (n.kind === 'kill') { ding(n.foe!.boss ? 'gold' : 'pick'); if (n.foe!.boss) say(t({ zh: '需求已解决', en: 'Request dealt with' })); else if (r.combo && r.combo % 10 === 0) say(t({ zh: `${r.combo} 连击`, en: `${r.combo} in a row` })) }
    setFoes([...r.foes]); redraw((x) => x + 1)
  }, [stage, ding, say, t])
  useEffect(() => {
    if (stage !== 'play') return
    let was = performance.now()
    let id = 0
    const turn = (now: number) => {
      const r = rain.current!
      const news = r.tick(Math.min(0.05, (now - was) / 1000))
      was = now
      for (const f of r.foes) { const e = drops.current.get(f.id); if (e) e.style.transform = `translate(-50%, ${f.y * (e.parentElement!.clientHeight - e.offsetHeight)}px)` }
      for (const n of news) {
        if (n.kind === 'lost') { ding('miss'); say(t({ zh: '漏了一个，工期减一', en: 'One got through' }), true) }
        if (n.kind === 'wave') { ding('standby'); say(t({ zh: `第 ${r.wave} 波需求`, en: `Wave ${r.wave}` })) }
        if (n.kind === 'won' || n.kind === 'over') return finish(r)
      }
      setFoes((q) => (q.length === r.foes.length && q.every((f, i) => f === r.foes[i]) ? q : [...r.foes]))
      id = requestAnimationFrame(turn)
    }
    id = requestAnimationFrame(turn)
    return () => cancelAnimationFrame(id)
  }, [stage, finish, ding, say, t])
  useEffect(() => {
    const code = (e: KeyboardEvent) => (/^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : e.code === 'Space' ? ' ' : e.code === 'Backspace' ? '<' : null)
    const press = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'Escape') { e.preventDefault(); return onClose() }
      // the physical key, so an input method in the way makes no difference
      const c = code(e)
      if (!c || (c === ' ' && e.target instanceof HTMLButtonElement && stage !== 'play')) return
      e.preventDefault()
      if (e.repeat) return
      down(c, c === ' ' || c === '<')
      if (c === '<') { rain.current?.release(); redraw((x) => x + 1) } else if (c !== ' ') strike(c)
    }
    const lift = (e: KeyboardEvent) => { const c = code(e); if (c) up(c, c === ' ' || c === '<') }
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', lift)
    return () => { window.removeEventListener('keydown', press); window.removeEventListener('keyup', lift) }
  }, [down, up, strike, stage, onClose])
  const pick = (a: number, b: number) => { setSw([a, b]); saveSwitch([a, b]); const s = SWITCHES[a]; clack(s, true, false, TRAVEL[b]); window.setTimeout(() => clack(s, false), 90) }
  const key = (c: string, name = c, cls = '') => <button key={c} type="button" tabIndex={-1} data-c={c} className={`${cls} ${rain.current?.aim?.keys[rain.current.aim.done] === c ? 'next' : ''}`} aria-label={name} onPointerDown={(e) => { e.preventDefault(); down(c, !!cls); if (c === '<') { rain.current?.release(); redraw((x) => x + 1) } else if (c !== ' ') strike(c) }} onPointerUp={() => up(c, !!cls)} onPointerLeave={() => up(c, !!cls)} onPointerCancel={() => up(c, !!cls)}><i>{name}</i></button>
  const r = rain.current
  const spelled = (f: Foe) => <span className="ty-keys"><u>{f.keys.slice(0, f.done)}</u>{f.keys.slice(f.done)}</span>
  return (
    <div ref={root} className="play typing" style={{ '--k': kind.color } as React.CSSProperties} role="dialog" aria-label={t({ zh: '打字练习', en: 'Typing practice' })}>
      <button className="base-x" aria-label={t({ zh: '收起键盘', en: 'Put it away' })} onClick={onClose}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      <div className="ty-field">
        {stage === 'play' && r && <div className="ty-top"><span className="ty-lives" aria-label={`${r.lives}`}>{Array.from({ length: LIVES }, (_, i) => <i key={i} className={i < r.lives ? 'on' : ''} />)}</span><b>{r.score}</b><span>{t({ zh: `第 ${r.wave} / ${WAVES} 波`, en: `Wave ${r.wave} / ${WAVES}` })}</span>{r.combo > 2 && <em>{t({ zh: `${r.combo} 连击`, en: `${r.combo} in a row` })}</em>}</div>}
        {stage === 'play' && <div className="ty-sky">{foes.map((f) => <div key={f.id} ref={(e) => { if (e) drops.current.set(f.id, e); else drops.current.delete(f.id) }} className={`ty-foe ${f.boss ? 'boss' : ''} ${r?.aim === f ? 'aim' : ''}`} style={{ left: `${f.x * 100}%`, transform: 'translate(-50%, 0)' }}>{f.show && <b>{f.show}</b>}{spelled(f)}</div>)}</div>}
        {flash && stage === 'play' && <p key={flash.n} className={`ty-flash ${flash.bad ? 'bad' : ''}`} role="status">{flash.text}</p>}
        {stage === 'pick' && <div className="ty-card">
          <h2>{t({ zh: '需求雨', en: 'It is raining requests' })}</h2>
          <p>{t({ zh: '需求从天上掉下来，打对拼写就解决一个。漏掉五个就延期。', en: 'Requests fall from the sky. Type one and it is dealt with. Miss five and the launch slips.' })}</p>
          <div className="ty-modes">{MODES.map((m) => <button key={m} onClick={() => start(m)}><b>{t(NAMES[m].name)}</b><small>{t(NAMES[m].note)}</small></button>)}</div>
        </div>}
        {stage === 'done' && r && <div className="ty-card" role="status">
          <h2>{r.state === 'won' ? t({ zh: '准时上线！', en: 'Launched on time!' }) : t({ zh: '延期了', en: 'The launch has slipped' })}</h2>
          <p className="ty-rank">{t(RANKS.find(([n]) => r.perMinute >= n)![1])}</p>
          <dl><div><dt>{t({ zh: '每分钟', en: 'Per minute' })}</dt><dd>{r.perMinute}<small>{t({ zh: '键', en: 'keys' })}</small></dd></div><div><dt>{t({ zh: '准确率', en: 'Accuracy' })}</dt><dd>{r.right}<small>%</small></dd></div><div><dt>{t({ zh: '最长连击', en: 'Longest run' })}</dt><dd>{r.longest}</dd></div><div><dt>{t({ zh: '得分 / 最高', en: 'Score / best' })}</dt><dd>{r.score}<small>/ {best}</small></dd></div></dl>
          <div className="ty-modes"><button onClick={() => start(mode)}><b>{t({ zh: '再来一局', en: 'Again' })}</b></button><button onClick={() => setStage('pick')}><b>{t({ zh: '换词库', en: 'Other words' })}</b></button></div>
        </div>}
      </div>
      {owner ? <div className="ty-switches">
        <div>{SWITCHES.map((s, i) => <button key={s.id} className={i === sw ? 'on' : ''} style={{ '--c': s.color } as React.CSSProperties} aria-pressed={i === sw} onClick={() => pick(i, travel)}><i />{t(s.name)}</button>)}</div>
        <p>{kind.magnet ? <>{t({ zh: '触发键程', en: 'Counts at' })}{TRAVEL.map((mm, i) => <button key={mm} className={i === travel ? 'on' : ''} aria-pressed={i === travel} onClick={() => pick(sw, i)}><s style={{ height: `${(mm / DEEP) * 100}%` }} />{mm} mm</button>)}</> : t(kind.note)}</p>
      </div> : <p className="ty-note">{t({ zh: '茶轴 · 想换轴体要找键盘的主人', en: 'Brown switches. Only its owner may change them' })}</p>}
      <div ref={board} className="ty-board">
        {ROWS.map((row, i) => <div key={row}>{i === 2 && <span className="ty-dead">⇧</span>}{[...row].map((c) => key(c))}{i === 0 && <span className="ty-dead">\</span>}{i === 1 && <span className="ty-dead wide">↵</span>}{i === 2 && key('<', '⌫', 'back')}</div>)}
        <div><span className="ty-dead">fn</span>{key(' ', ' ', 'space')}<span className="ty-dead">M2</span></div>
      </div>
    </div>
  )
}
