import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentProps, type ComponentType } from 'react'
import BaseStart from './components/BaseStart'
import Preloader from './components/Preloader'
import Standby from './components/Standby'
import GearDial from './components/GearDial'
import ProjectDetail from './components/ProjectDetail'
import CursorTrail from './components/CursorTrail'
import Dock from './components/Dock'
import { ActCircuit, ActClockwork, ActForge, ActNeural, ActOrbit, ActSignal } from './sections/Acts'
import { useAudio } from './audio/useAudio'
import Knock from './components/Knock'
import { useStory } from './story/useStory'
import { type Project } from './data/content'
import { openingEgg, rememberSeen, type Egg } from './eggs'
import { BASE, BASE_SEO, HOME, isBase, SEO } from './data/seo'
import { useLocale } from './i18n/context'

// three.js and the scene are most of the code: fetched behind the preloader. No WebGL chunk → the text still works.
type WorldType = ComponentType<ComponentProps<typeof import('./three/World').default>>
let worldChunk: Promise<{ default: WorldType }> | undefined
const loadWorld = () => (worldChunk ??= import('./three/World').catch(() => ({ default: () => null })))
const World = lazy(loadWorld)
// whoever comes straight to the base does not need it (nor a second WebGL context behind the game)
if (!isBase(window.location.pathname)) void loadWorld()
const Base = lazy(() => import('./base/Base'))

export type Stage = 'loading' | 'egg' | 'standby' | 'film'

export default function App() {
  const { locale } = useLocale()
  // the secret base has its own address; everything else is the front page
  const [base, setBase] = useState(() => isBase(window.location.pathname))
  // came straight to the base: the film behind it is only built once you leave
  const [direct, setDirect] = useState(base)
  const [stage, setStage] = useState<Stage>(base ? 'egg' : 'loading')
  const [selected, setSelected] = useState<Project | null>(null)
  const { on, toggle, setUnderwater, setIntensity, levelRef } = useAudio()
  const { storyRef, act } = useStory()
  const pointerRef = useRef({ x: 0, y: 0 })

  // festival eggs: the dock offers them; one may also open by itself after loading (see eggs/index.tsx)
  const [opening] = useState(() => (base ? null : openingEgg()))
  const [egg, setEgg] = useState<Egg | null>(null)
  /** the secret base starts up in its own way */
  const [start, setStart] = useState<'up' | 'ready' | 'over'>('up')
  const baseUp = useCallback(() => setStart((s) => (s === 'up' ? 'ready' : s)), [])
  const baseIn = useCallback(() => setStart('over'), [])
  const [worldReady, setWorldReady] = useState(false)
  useEffect(() => {
    if (!direct) void loadWorld().then(() => setWorldReady(true))
  }, [direct])
  useEffect(() => opening?.preload(), [opening]) // fetch it behind the preloader
  const loaded = useCallback(() => {
    if (!opening) return setStage('standby')
    rememberSeen()
    setEgg(opening)
    setStage('egg')
  }, [opening])

  // Sound is on by default. Browsers only let audio start from a click / key,
  // so a scroll-to-enter "arms" it and the first gesture anywhere starts it.
  const [soundWanted, setSoundWanted] = useState(true)
  const onRef = useRef(on)
  useEffect(() => {
    onRef.current = on
  }, [on])
  useEffect(() => {
    if (!soundWanted || on || stage === 'loading' || stage === 'egg') return
    const start = () => {
      if (!onRef.current) toggle()
    }
    const opts = { once: true, capture: true } as const
    window.addEventListener('pointerdown', start, opts)
    window.addEventListener('keydown', start, opts)
    window.addEventListener('touchend', start, opts)
    return () => {
      window.removeEventListener('pointerdown', start, opts)
      window.removeEventListener('keydown', start, opts)
      window.removeEventListener('touchend', start, opts)
    }
  }, [soundWanted, on, stage, toggle])

  const toggleSound = useCallback(() => {
    if (on) {
      toggle()
      setSoundWanted(false)
    } else {
      setSoundWanted(true)
      toggle()
    }
  }, [on, toggle])

  const enter = useCallback(
    ({ sound, gesture }: { sound: boolean; gesture: boolean }) => {
      setSoundWanted(sound)
      if (sound && gesture && !onRef.current) toggle()
      if (!sound && onRef.current) toggle()
      setStage('film')
    },
    [toggle],
  )

  // asked for from the dock: pause the film and its music, then come back to the same spot
  const back = useRef({ stage: 'standby' as Stage, y: 0, music: false })
  const playEgg = useCallback((e: Egg) => {
    back.current = { stage, y: window.scrollY, music: onRef.current }
    if (onRef.current) toggle()
    setEgg(e)
    setStage('egg')
  }, [stage, toggle])
  const leaveEgg = useCallback(() => {
    const b = back.current
    back.current = { stage: 'standby', y: 0, music: false }
    if (b.music) toggle()
    setStage(b.stage)
    if (b.stage === 'film') requestAnimationFrame(() => window.scrollTo(0, b.y))
  }, [toggle])
  const eggGone = useCallback(() => setEgg(null), [])
  // the base has a face of its own, in the tab as well
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel=icon]')
    if (icon) Object.assign(icon, base ? { type: 'image/png', href: '/app/base-r2-64.png' } : { type: 'image/svg+xml', href: '/favicon.svg' })
  }, [base])

  // the secret base: knocks on the robot's forehead (see World > Rig), or its address.
  // The address follows it, so back and forward work and the page can be shared.
  const openBase = useCallback(() => {
    back.current = { stage, y: window.scrollY, music: onRef.current }
    if (onRef.current) toggle()
    setStart('up')
    setBase(true)
    setStage('egg')
    document.title = BASE_SEO[locale].title
  }, [stage, toggle, locale])
  const closeBase = useCallback(() => {
    setBase(false)
    setDirect(false)
    leaveEgg()
    document.title = SEO[locale].title
  }, [leaveEgg, locale])
  const enterBase = useCallback(() => {
    window.history.pushState({ knocked: true }, '', BASE[locale])
    openBase()
  }, [locale, openBase])
  useEffect(() => {
    const knock = () => {
      if (stage === 'film') enterBase()
    }
    const moved = () => {
      const want = isBase(window.location.pathname)
      if (want && !base && stage !== 'loading') openBase()
      if (!want && base) closeBase()
    }
    window.addEventListener('m2:knock', knock)
    window.addEventListener('popstate', moved)
    return () => {
      window.removeEventListener('m2:knock', knock)
      window.removeEventListener('popstate', moved)
    }
  }, [stage, base, openBase, closeBase, enterBase])
  const leaveBase = useCallback(() => {
    if ((window.history.state as { knocked?: boolean } | null)?.knocked) return window.history.back() // → popstate
    window.history.replaceState(null, '', HOME[locale])
    closeBase()
  }, [closeBase, locale])

  // at the very top, keep pulling up → back to standby
  useEffect(() => {
    if (stage !== 'film') return
    const since = performance.now()
    let pull = 0
    let decay = 0
    const back = () => {
      if (performance.now() - since < 1200 || selected) return
      setStage('standby')
    }
    const onWheel = (e: WheelEvent) => {
      if (window.scrollY > 2 || e.deltaY >= 0) {
        pull = 0
        return
      }
      pull += -e.deltaY
      clearTimeout(decay)
      decay = window.setTimeout(() => (pull = 0), 400)
      if (pull > 260) back()
    }
    let touchY = 0
    let atTop = false
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY
      atTop = window.scrollY <= 2
    }
    const onTouchMove = (e: TouchEvent) => {
      if (atTop && e.touches[0].clientY - touchY > 110) back()
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      clearTimeout(decay)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [stage, selected])

  // story depth → music intensity (busier, brighter as the machine evolves)
  useEffect(() => {
    let raf = 0
    let last = -1
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const p = Math.round(storyRef.current.progress * 50) / 50
      if (p !== last) setIntensity((last = p))
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [storyRef, setIntensity])

  // pointer → head tracking + parallax
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // nothing scrolls until the film starts (standby locks itself)
  useEffect(() => {
    if (stage !== 'loading' && stage !== 'egg') return
    document.body.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      document.body.style.overflow = ''
    }
  }, [stage])

  // open a project → muffle the music, lock the page
  useEffect(() => {
    setUnderwater(!!selected)
    if (stage === 'film') document.body.style.overflow = selected ? 'hidden' : ''
  }, [selected, setUnderwater, stage])

  return (
    <>
      <Suspense fallback={null}>
        {!direct && <World storyRef={storyRef} pointerRef={pointerRef} levelRef={levelRef} stage={stage} />}
      </Suspense>

      {/* vignette for text legibility over the world */}
      <div className="vignette" />
      <CursorTrail />

      {stage === 'film' && <GearDial storyRef={storyRef} act={act} audioOn={on || soundWanted} onToggleAudio={toggleSound} />}

      <main className={`film ${stage === 'film' ? 'in' : ''}`} aria-hidden={stage !== 'film'}>
        {!direct && (
          <>
            <ActForge />
            <ActClockwork />
            <ActCircuit />
            <ActNeural />
            <ActOrbit onOpen={setSelected} />
            <ActSignal />
          </>
        )}
      </main>

      <ProjectDetail project={selected} onClose={() => setSelected(null)} />

      {stage === 'standby' && <Standby onEnter={enter} />}
      {stage === 'loading' && <Preloader ready={worldReady} onDone={loaded} />}
      {stage === 'film' && !selected && <Knock sound={on} />}
      {(stage === 'standby' || stage === 'film') && !selected && <Dock onBase={enterBase} onEgg={playEgg} />}
      {base && start !== 'over' && <BaseStart ready={start === 'ready'} onDone={baseIn} />}
      {base && (
        <Suspense fallback={<div style={{ position: 'fixed', inset: 0, zIndex: 95, background: '#070b1c' }} />}>
          <Base onLeave={leaveBase} onReady={baseUp} />
        </Suspense>
      )}
      {egg && (
        <Suspense fallback={null}>
          <egg.Player onLeave={leaveEgg} onGone={eggGone} />
        </Suspense>
      )}
    </>
  )
}
