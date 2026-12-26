import { useRef } from 'react'
import { useState } from 'react'
import { useLocale } from '../i18n/context'
import { Bench } from './Bench'
import type { MatId } from './craft'
import { BAG, type ItemId, ITEMS } from './items'
import type { Life } from './life'
import type { L } from '../i18n/types'

/** What is in the hands, always in sight; and the backpack, when it is open. */
export type Tool = { id: string; name: L; d: string; color: string; on: boolean; use: () => void; /** goes on for as long as it is held */ hold?: (on: boolean) => void; /** its own key, if not its number */ key?: string; /** held down it takes aim, let go it goes off; given how far the pointer has been pulled, and whether by a mouse */ aim?: { start: () => void; pull: (dx: number, dy: number, mouse: boolean) => void; stop: () => void } }
export function Pocket({ onJump, cash, tools, onMoves, life, touch, flies, up, mount, shape, onShape, onUse, onFly, onOpen, onPals, onRide }: { /** always there, in the corner; null where nobody jumps */ onJump: (() => void) | null; /** money in the bag, while it lasts */ cash: number; /** what a guest has brought */ tools: Tool[]; onMoves: () => void; /** the partner here can carry you: are you up? */ mount: boolean | null; /** the next shape of this change, if it has one */ shape: string | null; onShape: () => void; onPals: () => void; onRide: () => void; life: Life; touch: boolean; flies: boolean; up: boolean; onUse: (id: ItemId) => void; onFly: () => void; onOpen: () => void }) {
  const { t } = useLocale()
  const tap = (f: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.blur(); f() }
  const from = useRef<[number, number] | null>(null)
  const aimed = (g: Tool): React.ButtonHTMLAttributes<HTMLButtonElement> => ({
    onPointerDown: (e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientX, e.clientY]; g.aim!.start() },
    onPointerMove: (e) => { if (from.current) g.aim!.pull(e.clientX - from.current[0], e.clientY - from.current[1], e.pointerType === 'mouse') },
    onPointerUp: (e) => { if (!from.current) return; from.current = null; e.currentTarget.blur(); g.use(); g.aim!.stop() },
    onPointerCancel: () => { from.current = null; g.aim!.stop() },
    onContextMenu: (e) => e.preventDefault(),
    // from the keyboard: there was no pointer to aim with
    onClick: (e) => { if (!e.detail) g.use() },
  })
  const key = (k: string) => !touch && <kbd>{k}</kbd>
  return (
    <div className="base-pocket">
      {flies && (
        <button className={up ? 'on' : ''} aria-label={t(up ? { en: 'Come down', zh: '落地' } : { en: 'Fly', zh: '飞起来' })} data-name={t(up ? { en: 'Come down', zh: '落地' } : { en: 'Fly', zh: '飞起来' })} style={{ '--c': '#8fe0ff' } as React.CSSProperties} onClick={tap(onFly)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d={up ? 'M12 4v14M6 12l6 6 6-6M5 21h14' : 'M12 20V6M6 12l6-6 6 6M5 3h14'} /></svg>
          {key('G')}
        </button>
      )}
      {tools.map((g, k) => (
        <button key={g.id} className={g.on ? 'tool on' : 'tool'} aria-label={t(g.name)} data-name={t(g.name)} style={{ '--c': g.color } as React.CSSProperties} {...(g.aim ? aimed(g) : g.hold ? { onPointerDown: () => g.hold!(true), onPointerUp: () => g.hold!(false), onPointerCancel: () => g.hold!(false), onPointerLeave: () => g.hold!(false), onContextMenu: (e: React.MouseEvent) => e.preventDefault(), onClick: tap(() => {}) } : { onClick: tap(g.use) })}>
          <svg viewBox="0 0 24 24" aria-hidden><path d={g.d} /></svg>
          {key(g.key ?? String(k + 1))}
        </button>
      ))}
      {life.hands.filter((i) => i !== 'copter').map((i, k) => (
        <button key={i} aria-label={t(ITEMS[i].use)} data-name={`${t(ITEMS[i].name)} · ${t(ITEMS[i].use)}`} style={{ '--c': ITEMS[i].color } as React.CSSProperties} onClick={tap(() => onUse(i))}>
          <svg viewBox="0 0 24 24" aria-hidden><path d={ITEMS[i].d} /></svg>
          {key(k ? 'T' : 'R')}
        </button>
      ))}
      {shape && (
        <button aria-label={t({ en: `Shift: ${shape}`, zh: `切换成${shape}` })} data-name={t({ en: `Shift: ${shape}`, zh: `切换成${shape}` })} style={{ '--c': '#ffd76a' } as React.CSSProperties} onClick={tap(onShape)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M5 9h12l-3.5-3.5M19 15H7l3.5 3.5" /></svg>
          {key('X')}
        </button>
      )}
      {mount !== null && (
        <button className={mount ? 'on' : ''} aria-label={t(mount ? { en: 'Get off', zh: '下来' } : { en: 'Ride', zh: '骑上去' })} data-name={t(mount ? { en: 'Get off', zh: '下来' } : { en: 'Ride', zh: '骑上去' })} style={{ '--c': '#9dffb8' } as React.CSSProperties} onClick={tap(onRide)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 19v-5l3-3h8l3-5 3 2-1 3-2 1v7M8 19v-4M14 19v-4M9 11c0-3 4-3 4 0" /></svg>
          {key('C')}
        </button>
      )}
      <button aria-label={t({ en: 'Moves', zh: '动作' })} data-name={t({ en: 'Moves', zh: '动作' })} onClick={tap(onMoves)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 6.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4M4 6l5 3.500h6L20 6M9 9.500V15l-3 6M15 9.500V15l3 6M9 14h6" /></svg>
        {key('Z')}
      </button>
      <button aria-label={t({ en: 'Partners', zh: '伙伴' })} data-name={t({ en: 'Partners', zh: '伙伴' })} onClick={tap(onPals)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 12.5c-3 0-5 2.2-5 4.5 0 3 3 2 5 2s5 1 5-2c0-2.3-2-4.5-5-4.5M5 10.5v1.5M9.3 6v2M14.7 6v2M19 10.5v1.5" /></svg>
        {key('N')}
      </button>
      <button aria-label={t({ en: 'Backpack', zh: '背包' })} data-name={t({ en: 'Backpack', zh: '背包' })} onClick={tap(onOpen)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M7 9a5 5 0 0 1 10 0v11H7zM9.5 5V4a2.5 2.5 0 0 1 5 0v1M7 14h10M10.5 14v2.5h3V14" /></svg>
        {key('B')}
        {cash > 0 && <span className="cash">${cash.toLocaleString('en')}</span>}
      </button>
      {onJump && (
        <button className="jump" aria-label={t({ en: 'Jump', zh: '跳' })} data-name={t({ en: 'Jump', zh: '跳' })} onPointerDown={(e) => { if (e.button === 0) onJump() }} onClick={(e) => { e.currentTarget.blur(); if (!e.detail) onJump() }}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M12 17V5M7 10l5-5 5 5M5 20.500h14" /></svg>
          {key(t({ en: 'Space', zh: '空格' }))}
        </button>
      )}
    </div>
  )
}
export function BagPanel({ onBasket, cash = 0, life, open = false, onMake, onHold, onUse, onClose }: { /** what came off the farm */ onBasket: () => void; /** money, for as long as it lasts */ cash?: number; life: Life; /** straight to the workbench */ open?: boolean; onMake: (laid: MatId[]) => void; onHold: (id: ItemId) => void; onUse: (id: ItemId) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [at, setAt] = useState<ItemId | null>(life.hands[0] ?? life.bag[0] ?? null)
  const it = at && ITEMS[at]
  const [bench, setBench] = useState(open)
  const held = !!at && life.hands.includes(at)
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-bag">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <h2>{t({ en: 'Backpack', zh: '背包' })} <small>{life.bag.length} / {life.sack ? '∞' : BAG}</small></h2>
        <div className="bag-tabs" role="tablist">
          {[{ en: 'Things', zh: '东西' }, { en: 'Workbench', zh: '合成台' }].map((n, k) => <button key={k} role="tab" aria-selected={bench === !!k} onClick={() => setBench(!!k)}>{t(n)}</button>)}
          <button role="tab" aria-selected={false} onClick={onBasket}>{t({ en: 'Basket', zh: '果篮' })}</button>
        </div>
        {cash > 0 && <p className="bag-cash"><i aria-hidden>$</i>{t({ en: `Dollars: ${cash.toLocaleString('en')}`, zh: `美元 ${cash.toLocaleString('en')}` })}</p>}
        {bench ? <Bench life={life} onBuild={onMake} /> : <>
        <div className="bag-grid">
          {Array.from({ length: life.sack ? Math.max(BAG, life.bag.length + 5) : BAG }, (_, k) => {
            const id = life.bag[k]
            return id ? (
              <button key={k} className={`${id === at ? 'on' : ''} ${life.hands.includes(id) ? 'held' : ''}`} aria-label={t(ITEMS[id].name)} aria-pressed={id === at} style={{ '--c': ITEMS[id].color } as React.CSSProperties} onClick={() => setAt(id)}>
                <svg viewBox="0 0 24 24" aria-hidden><path d={ITEMS[id].d} /></svg>
              </button>
            ) : <i key={k} aria-hidden />
          })}
        </div>
        {it ? (
          <div className="bag-one">
            <b>{t(it.name)}</b>
            <p>{t(it.say)}</p>
            <div>
              <button onClick={() => onHold(at)}>{t(held ? { en: 'Put it away', zh: '放回背包' } : it.big ? { en: 'Lift it up', zh: '举起来' } : { en: 'Hold it', zh: '拿在手上' })}</button>
              {held && <button onClick={() => onUse(at)}>{t(it.use)}</button>}
            </div>
          </div>
        ) : <p className="bag-none">{t({ en: 'Empty. Some people come with something in their pockets: change clothes and see. And the pedlar on the island has plenty of pockets.', zh: '空的。有些人身上本来就带着东西，去更衣室换身衣服试试。小岛上还有个货郎，浑身都是口袋。' })}</p>}
        </>}
        <p className="bag-hands" hidden={bench}>{t({ en: `Hands: ${life.hands.length} of 2. Big things go over the head and take both.`, zh: `双手 ${life.hands.length} / 2。大件要举过头顶，会占住两只手。` })}</p>
      </article>
    </div>
  )
}
