import { useEffect, useRef } from 'react'
import { useLocale } from '../i18n/context'
import { FISH, type FishId, Reel } from './fishing'

/** Something is on the line: hold to wind in, let go to give line. */
const H = 268
export function Reeling({ id, met, onDone }: { id: FishId; /** seen before, so you know the pull */ met: boolean; onDone: (won: boolean, clean: boolean) => void }) {
  const { t } = useLocale()
  const [band, fish, fill, box] = [useRef<SVGPathElement>(null), useRef<SVGGElement>(null), useRef<SVGPathElement>(null), useRef<HTMLDivElement>(null)]
  const done = useRef(onDone)
  useEffect(() => void (done.current = onDone), [onDone])
  useEffect(() => {
    const reel = new Reel(FISH[id].tug)
    let [hold, last, raf] = [false, 0, 0]
    const set = (on: boolean) => { hold = on; box.current?.classList.toggle('hold', on) }
    const frame = (ms: number) => {
      // some screens tick 320 times a second; sixty is plenty
      if (last && ms - last < 14) return void (raf = requestAnimationFrame(frame))
      const end = reel.step(last ? Math.min(0.05, (ms - last) / 1000) : 0, hold)
      last = ms
      const y = (v: number) => 14 + (1 - v) * H
      band.current?.setAttribute('d', `M40 ${y(reel.band)}V${y(reel.band + reel.size)}`)
      fish.current?.setAttribute('transform', `translate(40 ${y(reel.fish)}) rotate(${Math.sin(ms / (reel.on ? 160 : 60)) * 9})`)
      fill.current?.setAttribute('d', `M66 ${14 + H}V${y(Math.max(0, reel.fill))}`)
      box.current?.classList.toggle('on', reel.on)
      if (end) return done.current(end === 'won', reel.clean)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const holds = (e: KeyboardEvent) => ['Space', 'KeyE', 'Enter', 'KeyW', 'ArrowUp'].includes(e.code)
    const down = (e: KeyboardEvent) => { if (holds(e)) { e.preventDefault(); set(true) } else if (e.code === 'Escape') done.current(false, false) }
    const up = (e: KeyboardEvent) => void (holds(e) && set(false))
    const [press, free] = [() => set(true), () => set(false)]
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', free)
    window.addEventListener('pointercancel', free)
    window.addEventListener('blur', free)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', free)
      window.removeEventListener('pointercancel', free)
      window.removeEventListener('blur', free)
    }
  }, [id, band, fish, fill, box])
  return (
    <div className="reel" ref={box}>
      <p><b>{met ? t(FISH[id].name) : t({ en: 'Something new!', zh: '没见过的！' })}</b>{t({ en: 'Hold to wind in, let go to give line', zh: '按住收线，松手放线，把它套住' })}</p>
      <svg viewBox={`0 0 80 ${H + 28}`} aria-hidden>
        <path className="track" d={`M40 14V${14 + H}M34 14h12M34 ${14 + H}h12M66 14V${14 + H}`} />
        <path className="band" ref={band} />
        <path className="fill" ref={fill} />
        <g ref={fish}><path className="fish" d="M-13 0C-8-7 3-8 9-1L15-6V6L9 1C3 8-8 7-13 0ZM-7-1.5v.1" /></g>
      </svg>
    </div>
  )
}
