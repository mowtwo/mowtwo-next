import { Component, Suspense, useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import type { Time } from './parts'
import type { Score } from './score'
import './egg.css'

/** what one festival brings; everything around it (sound, title, closing, fallback) is shared */
export type Show = {
  Scene: ComponentType<{ time: Time; onTick: (t: number) => void }>
  score: () => Score
  /** seconds: when the greeting appears / when it ends */
  titleAt: number
  duration: number
  camera: { position: [number, number, number]; fov: number }
  title: L
  sub: L
  /** one line at a time: [from second, text]; null clears it */
  captions?: [number, L | null][]
  /** background while loading, greeting glow */
  sky: string
  glow: string
}

type Props = {
  show: Show
  /** starts fading out: the page underneath may wake up */
  onLeave: (ended?: boolean) => void
  /** fully gone */
  onGone: () => void
}

/** an easter egg must never take the site down with it */
class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const FADE_MS = 1000
/** phones start lower; anything that drops frames steps down further */
const maxDpr = () => (window.matchMedia('(pointer: coarse)').matches ? 1.5 : 1.75)

export default function EggPlayer({ show, onLeave, onGone }: Props) {
  const { t } = useLocale()
  const time = useRef(0)
  const score = useRef<Score | null>(null)
  const [ready, setReady] = useState(false)
  const [title, setTitle] = useState(false)
  const [caption, setCaption] = useState<L | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [audible, setAudible] = useState(false)
  const [muted, setMuted] = useState(false)
  const left = useRef(false)
  const [dpr, setDpr] = useState(maxDpr)

  const leave = useCallback((ended = false) => {
    if (left.current) return
    left.current = true
    setLeaving(true)
    score.current?.stop()
    score.current = null
    onLeave(ended)
    window.setTimeout(onGone, FADE_MS)
  }, [onLeave, onGone])

  // Music: try right away (allowed on sites the visitor often plays sound on),
  // otherwise it joins in, on the beat, at the first click / tap / key.
  useEffect(() => {
    let alive = true
    const wake = () => {
      if (left.current) return
      score.current ??= show.score()
      void score.current.resume().then(() => alive && setAudible(true))
    }
    wake()
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' ? leave() : wake())
    window.addEventListener('pointerdown', wake)
    window.addEventListener('touchend', wake)
    window.addEventListener('keydown', onKey)
    // iOS interrupts audio when the page goes to the background
    const onShow = () => document.visibilityState === 'visible' && score.current && wake()
    document.addEventListener('visibilitychange', onShow)
    return () => {
      alive = false
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('touchend', wake)
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onShow)
      score.current?.stop()
      score.current = null
    }
  }, [leave, show])

  const onTick = useCallback(
    (now: number) => {
      score.current?.sync(now)
      setReady(true)
      if (now > show.titleAt) setTitle(true)
      setCaption(show.captions?.findLast(([from]) => now >= from)?.[1] ?? null)
      if (now > show.duration) leave(true)
    },
    [leave, show],
  )

  const toggleMute = () => {
    score.current?.setMuted(!muted)
    setMuted(!muted)
  }

  return (
    <div className={`egg-show ${ready ? 'ready' : ''} ${leaving ? 'leaving' : ''}`} style={{ '--sky': show.sky, '--glow': show.glow } as CSSProperties} role="dialog" aria-label={t(show.title)}>
      <Guard onFail={() => leave()}>
        <Canvas camera={show.camera} dpr={[Math.min(1, dpr), dpr]} gl={{ antialias: false }}>
          {/* not during warm-up, whose slow frames say nothing about the device */}
          {ready && <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.75, d - 0.35))} />}
          <Suspense fallback={null}>
            <show.Scene time={time} onTick={onTick} />
          </Suspense>
        </Canvas>
      </Guard>

      <div className={`egg-show-title ${title ? 'in' : ''}`}>
        <div className="egg-show-big">{t(show.title)}</div>
        <div className="egg-show-small">{t(show.sub)}</div>
      </div>

      {caption && (
        <p key={caption.en} className="egg-show-caption">
          {t(caption)}
        </p>
      )}

      <div className="egg-show-bar">
        {audible ? (
          <button onClick={toggleMute}>{muted ? t({ en: 'Sound off', zh: '声音：关' }) : t({ en: 'Sound on', zh: '声音：开' })}</button>
        ) : (
          <span className="egg-show-tap">♪ {t({ en: 'Tap anywhere for music', zh: '点一下屏幕，打开音乐' })}</span>
        )}
        <button className="egg-show-close" onClick={() => leave()}>
          {t({ en: 'Close', zh: '关闭' })} <span aria-hidden>✕</span>
        </button>
      </div>
    </div>
  )
}
