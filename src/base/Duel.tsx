import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { Clash, FOES, type Grade, type Piece, palPiece, PIECES } from './clash'
import type { Game, PetId } from './game'
import { palName } from './pals'
import type { Sound } from './life'
import './duel.css'

const TOLD: Record<Grade, L> = { perfect: { en: 'Perfect!', zh: '正中！' }, good: { en: 'Good', zh: '不错' }, poor: { en: 'Off', zh: '没撞上劲' } }
const ART: Record<Piece['kind'], string> = {
  top: 'M12 3v3M5 9c0-2 3-3 7-3s7 1 7 3-3 4-7 4-7-2-7-4ZM8 12.500l4 8.500 4-8.500', ball: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M4.500 10h15M4.500 14h15M9 10l1.500 4M15 10l-1.500 4',
  yoyo: 'M9 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12M9 12.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M15 14C18 10 16 6 19 3', pal: 'M7 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4M12 12c-3 0-5 3-5 5s2 2.500 5 2.500 5-.5 5-2.500-2-5-5-5',
}
/** seconds the result stays up */
const STAYS = 6
const paint = (c: string) => ({ '--c': c }) as React.CSSProperties
type Props = { game: Game; id: string; pals: PetId[]; grown: PetId[]; fox: number; touch: boolean; ding: (s: Sound) => void; onFight: (c: Clash | null) => void; onEnd: (won: boolean, piece: Piece) => void; onClose: () => void }
export function Duel({ game, id, pals, grown, fox, touch, ding, onFight, onEnd, onClose }: Props) {
  const { t } = useLocale()
  const foe = FOES[id]
  const choice = useMemo(() => (foe.kind === 'pal' ? (pals.length ? pals : (['leaf'] as PetId[])).map((p) => palPiece(p, palName(p, grown, fox))) : PIECES.filter((p) => p.kind === foe.kind)), [foe, pals, grown, fox])
  const [mine, setMine] = useState<Piece | null>(null)
  const [round, setRound] = useState(0)
  const [end, setEnd] = useState<'won' | 'lost' | null>(null)
  const [word, setWord] = useState<{ g: Grade; n: number } | null>(null)
  const [ring, box, meBar, foeBar, mark] = [useRef<SVGCircleElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLElement>(null), useRef<HTMLElement>(null), useRef<HTMLElement>(null)]
  const fn = useRef({ ding, onFight, onEnd, onClose })
  useEffect(() => void (fn.current = { ding, onFight, onEnd, onClose }))
  // look at the dish from the moment you choose. Each fight cleans up after itself and nobody else's
  useEffect(() => {
    if (!mine) return
    const theirs = foe.kind === 'pal' ? palPiece(foe.piece as PetId, palName(foe.piece as PetId, [], 0)) : { ...PIECES.find((p) => p.id === foe.piece)! }
    // the same one on both sides: theirs has been painted
    if (theirs.kind !== 'pal' && theirs.id === mine.id) theirs.color = '#59647e'
    const c = new Clash(mine, theirs, foe.skill)
    game.duel = c
    fn.current.onFight(c)
    let [last, raf, over, bell] = [0, 0, false, 0]
    fn.current.ding('whirr')
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame)
      if (last && ms - last < 14) return
      const news = c.step(last ? Math.min(0.05, (ms - last) / 1000) : 0)
      last = ms
      if (news === 'bang') { fn.current.ding('clang'); box.current?.classList.add('bang') }
      else if (news) {
        box.current?.classList.remove('bang')
        setWord({ g: c.grade, n: c.n })
        if (news === 'won' || news === 'lost') { over = true; fn.current.ding('boom'); bell = window.setTimeout(() => { setEnd(news); fn.current.onEnd(news === 'won', mine) }, 1100) }
        else if (news === 'perfect') fn.current.ding('mark')
      }
      const k = c.closing
      if (ring.current) { ring.current.setAttribute('r', String(26 + Math.max(-0.1, k) * 62)); ring.current.style.opacity = c.phase === 'rush' && c.pressed === null ? String(Math.min(1, (1 - k) * 3)) : '0' }
      if (meBar.current) meBar.current.style.transform = `scaleX(${c.me.spin})`
      if (foeBar.current) foeBar.current.style.transform = `scaleX(${c.foe.spin})`
      if (mark.current) mark.current.style.left = `${50 + Math.max(-1, Math.min(1, c.at)) * 50}%`
    }
    raf = requestAnimationFrame(frame)
    const press = () => { if (!over && c.press()) box.current?.classList.add('hit') ; window.setTimeout(() => box.current?.classList.remove('hit'), 160) }
    const key = (e: KeyboardEvent) => { if (['Space', 'KeyE', 'Enter'].includes(e.code) && !over) { e.preventDefault(); if (!e.repeat) press() } }
    const tap = (e: PointerEvent) => { if (!(e.target as Element).closest?.('.duel button')) press() }
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', tap)
    return () => { cancelAnimationFrame(raf); window.clearTimeout(bell); if (game.duel === c) game.duel = null; fn.current.onFight(null); window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', tap) }
  }, [mine, round, foe, game, ring, box, meBar, foeBar, mark])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.code === 'Escape') { e.preventDefault(); fn.current.onClose() } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  // when it is over it clears itself away: after a few seconds, or as soon as you walk off
  const [left, setLeft] = useState(STAYS)
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (!end || held) return
    const id = window.setInterval(() => setLeft((n) => n - 1), 1000)
    return () => window.clearInterval(id)
  }, [end, held])
  useEffect(() => { if (end && left <= 0) fn.current.onClose() }, [end, left])
  useEffect(() => {
    if (mine && !end) return
    const since = performance.now()
    const walk = (e: KeyboardEvent) => { if (!e.repeat && /^(Key[WASD]|Arrow(Up|Down))$/.test(e.code)) fn.current.onClose() }
    // a tap beside the panel; not the last one of the fight
    const away = (e: PointerEvent) => { if (performance.now() - since > 700 && !(e.target as Element).closest?.('.duel.pick, .duel-end')) fn.current.onClose() }
    window.addEventListener('keydown', walk)
    window.addEventListener('pointerdown', away)
    return () => { window.removeEventListener('keydown', walk); window.removeEventListener('pointerdown', away) }
  }, [mine, end])
  const again = (p: Piece | null) => { setEnd(null); setLeft(STAYS); setHeld(false); setWord(null); setMine(p); setRound((n) => n + 1); }
  if (!mine)
    return (
      <div className="duel pick" role="dialog" aria-label={t({ en: 'Choose one', zh: '选一个上场' })}>
        <p>{t(foe.before)}</p>
        <div className="duel-row">
          {choice.map((p, i) => (
            // oxlint-disable-next-line jsx-a11y/no-autofocus
            <button key={p.id} autoFocus={i === 0 && !touch} style={paint(p.color)} onClick={() => setMine(p)}>
              <svg viewBox="0 0 24 24" aria-hidden><path d={ART[p.kind]} /></svg>
              <b>{t(p.name)}</b>
              {([[{ en: 'Weight', zh: '重量' }, p.mass], [{ en: 'Rush', zh: '冲劲' }, p.dash], [{ en: 'Stamina', zh: '耐力' }, p.stay]] as const).map(([n, v]) => <span key={n.en}>{t(n)}<i aria-label={String(v)}><i style={{ width: `${v * 10}%` }} /></i></span>)}
            </button>
          ))}
        </div>
        {foe.kind === 'pal' && !pals.length && <p className="duel-note">{t({ en: 'You have no partner yet, so somebody lends you theirs.', zh: '你还没有伙伴，先借你一只。' })}</p>}
        <button className="duel-off" onClick={onClose}>{t({ en: 'Not today', zh: '下次吧' })}</button>
      </div>
    )
  return (
    <div className="duel" ref={box}>
      {!end && <button className="duel-quit" onClick={onClose}>{t(touch ? { en: 'Leave', zh: '不玩了' } : { en: 'Leave · Esc', zh: '不玩了 · Esc' })}</button>}
      <div className="duel-bars" hidden={!!end}>
        <span style={paint(mine.color)}><b>{t(mine.name)}</b><i><i ref={meBar} /></i></span>
        <span style={paint(game.duel?.foe.piece.color ?? '#fff')}><b>{t(foe.kind === 'pal' ? palName(foe.piece as PetId, [], 0) : PIECES.find((p) => p.id === foe.piece)!.name)}</b><i><i ref={foeBar} /></i></span>
        <em aria-hidden><i ref={mark} /></em>
      </div>
      {!end && <svg className="duel-ring" viewBox="0 0 200 200" aria-hidden><circle className="spot" cx="100" cy="100" r="26" /><circle className="near" ref={ring} cx="100" cy="100" r="88" /></svg>}
      {word && !end && <p key={word.n} className={`duel-word ${word.g}`} aria-live="polite">{t(TOLD[word.g])}</p>}
      {!end && <p className="duel-hint">{t(touch ? { en: 'Tap when the rings meet', zh: '两个圈重合的时候点一下' } : { en: 'Space or a click when the rings meet', zh: '两个圈重合时按空格或点一下' })}</p>}
      {end && (
        <div className="duel-end" role="status" onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)}>
          <h2>{t(end === 'won' ? { en: 'Yours!', zh: '撞赢了！' } : { en: 'Not this time', zh: '被撞飞了' })}</h2>
          <p>{t(end === 'won' ? foe.lost : foe.won)}</p>
          <div>
            {/* not focused by itself: whoever is still hammering the space bar would start over and over */}
            <button onClick={() => again(mine)}>{t({ en: 'Again', zh: '再来' })}</button>
            <button onClick={() => again(null)}>{t({ en: 'Another one', zh: '换一个' })}</button>
            <button onClick={onClose}>{t({ en: `Done · ${left}`, zh: `不玩了 · ${left}` })}</button>
          </div>
        </div>
      )}
    </div>
  )
}
