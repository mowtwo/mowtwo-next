import { useEffect, useRef, type ReactNode } from 'react'
import { useLocale } from '../../i18n/context'
import { CASINGS } from './casing'
import type { Machine } from './machine'
import type { Input } from './run'
import './box.css'

/** A console drawn round the picture. Its buttons work, and go down when the keys do. */
export default function Box({ machine, casing, own }: { machine: Machine; casing: number; /** nobody else is keeping the picture going */ own: boolean }) {
  const { t } = useLocale()
  const glass = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    glass.current!.append(machine.canvas)
    let was = performance.now()
    let id = 0
    const turn = (now: number) => {
      if (own) machine.tick(Math.min(0.1, (now - was) / 1000))
      was = now
      const { left, right, jump } = machine.input
      root.current?.querySelectorAll('[data-k]').forEach((b) => { const k = (b as HTMLElement).dataset.k; b.classList.toggle('on', k === 'left' ? left : k === 'right' ? right : jump) })
      id = requestAnimationFrame(turn)
    }
    id = requestAnimationFrame(turn)
    return () => { cancelAnimationFrame(id); machine.canvas.remove() }
  }, [machine, own, casing])
  const press = (k: keyof Input) => {
    const to = (on: boolean) => () => { machine.input[k] = on }
    return { 'data-k': k, onPointerDown: to(true), onPointerUp: to(false), onPointerLeave: to(false), onPointerCancel: to(false) }
  }
  const cross = <div className="x-cross"><i {...press('left')} /><i {...press('right')} /><b /></div>
  const id = CASINGS[casing].id
  const screen = <div className="x-screen"><div ref={glass} className="x-glass" /></div>
  const parts: Record<typeof id, ReactNode> = {
    brick: <>
      <div className="x-bezel"><span>{t({ en: 'STEREO SOUND, ONE SPEAKER', zh: '立体声（只有一个喇叭）' })}</span>{screen}</div>
      <em>M2 POCKET</em>
      <div className="x-deck">{cross}<div className="x-ab"><i {...press('jump')}>B</i><i {...press('jump')}>A</i></div></div>
      <div className="x-pills"><i /><i /></div><div className="x-slits"><i /><i /><i /><i /><i /></div>
    </>,
    grips: <>
      <div className="x-grip l"><u className="x-stick" /><div className="x-four"><i {...press('left')} /><i /><i /><i {...press('right')} /></div></div>
      <div className="x-slab">{screen}</div>
      <div className="x-grip r"><div className="x-four"><i {...press('jump')} /><i {...press('jump')} /><i {...press('jump')} /><i {...press('jump')} /></div><u className="x-stick" /></div>
    </>,
    telly: <>
      <s className="x-ears" /><div className="x-set">{screen}<div className="x-dials"><i /><i /><u /></div></div>
      <div className="x-console"><div className="x-cart">{t({ en: '3 in 1', zh: '3 合 1' })}</div><div className="x-pad">{cross}<div className="x-ab"><i {...press('jump')} /><i {...press('jump')} /></div></div></div>
    </>,
    tower: <>
      <div className="x-set">{screen}</div><s className="x-foot" />
      <div className="x-shelf"><div className="x-tower"><i /></div><div className="x-pad"><u className="x-stick" />{cross}<div className="x-four"><i {...press('jump')} /><i {...press('jump')} /><i {...press('jump')} /><i {...press('jump')} /></div><u className="x-stick" /></div></div>
    </>,
  }
  return <div ref={root} className={`x-room ${id}`}><div key={id} className="x-box">{parts[id]}</div></div>
}
