import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { AreaId, Game } from './game'
import type { Roster } from './mon'
import { goldOf, golds, LEGS, second, sparks, type Step, stepOf } from './tale'
import './quest.css'

const KEY = 'm2.base.quest'
const flame = <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3.200 2-4 .2 1.500.8 2.200 1.500 2.500C10.500 8.500 10.500 5.500 12 3Z" /></svg>
/** one line: what comes next. Tap it to be on your way, fold it away to be left alone */
export function Quest({ game, mons, area, onGo }: { game: Game; mons: Roster; area: AreaId; onGo: (to: AreaId) => void }) {
  const { t } = useLocale()
  const [step, setStep] = useState<Step | null>(null)
  const [shut, setShut] = useState(() => { try { return localStorage.getItem(KEY) === 'shut' } catch { return false } })
  useEffect(() => {
    const look = () => {
      const s = stepOf(mons, game.life.wins, game.gone, game)
      setStep((was) => (was?.id === s?.id && was?.say.zh === s?.say.zh && was?.to?.spot === s?.to?.spot ? was : s))
      const out = area === 'ship' ? 'gate' : 'home'
      const door = game.area.spots.find((q) => q.id === out)
      game.aim = !s || shut ? null : s.go === area ? s.to : area === 'ship' && door ? { x: door.x, z: door.z } : null
    }
    look()
    const id = window.setInterval(look, 500)
    return () => { window.clearInterval(id); game.aim = null }
  }, [game, mons, area, shut])
  if (!step) return null
  const again = second(game.life.wins)
  const n = again ? golds(game.life.wins) : sparks(game.life.wins)
  const fold = (v: boolean) => { setShut(v); try { localStorage.setItem(KEY, v ? 'shut' : 'open') } catch { /* only for today */ } }
  const off = () => {
    if (step.go !== area) return onGo(step.go)
    const spot = game.area.spots.find((q) => q.id === step.to?.spot) ?? null
    if (step.to) game.walkTo(spot?.x ?? step.to.x, spot?.z ?? step.to.z, spot)
  }
  if (shut) return <button className="quest shut" aria-label={t({ en: 'What comes next', zh: '看看下一步' })} data-name={t({ en: 'What comes next', zh: '看看下一步' })} onClick={(e) => { e.currentTarget.blur(); fold(false) }}>{flame}</button>
  return (
    <div className="quest">
      <button className="quest-go" onClick={(e) => { e.currentTarget.blur(); off() }} aria-label={t({ en: `Next: ${step.say.en}. Go there`, zh: `下一步：${step.say.zh}，点一下就去` })}>
        {flame}<span><b key={step.id}>{t(step.say)}</b><small>{t(step.more)}</small><i className={again ? 'gold' : ''} aria-label={t({ en: `${n} of ${LEGS.length} ${again ? 'golden ' : ''}sparks`, zh: `${again ? '金' : ''}火种 ${n}/${LEGS.length}` })}>{LEGS.map((q) => <u key={q.rival} className={game.life.wins[again ? goldOf(q.rival) : q.rival] ? 'on' : ''} />)}</i></span>
      </button>
      <button className="quest-x" aria-label={t({ en: 'Fold away', zh: '先收起来' })} onClick={(e) => { e.currentTarget.blur(); fold(true) }}><svg viewBox="0 0 24 24" aria-hidden><path d="M7 7l10 10M17 7 7 17" /></svg></button>
    </div>
  )
}
