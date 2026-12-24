import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import XmasScene from '../three/XmasScene'
import { useLocale } from '../i18n/context'
import { XmasScore } from './score'
import { at, CUE, DURATION } from './timeline'
import './xmas.css'

type Props = {
  /** the visitor closed it (as opposed to it playing out) */
  onDismiss: () => void
  /** starts fading out: the page underneath may wake up */
  onLeave: () => void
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

export default function XmasEgg({ onDismiss, onLeave, onGone }: Props) {
  const { t } = useLocale()
  const time = useRef(0)
  const score = useRef<XmasScore | null>(null)
  const [ready, setReady] = useState(false)
  const [title, setTitle] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [audible, setAudible] = useState(false)
  const [muted, setMuted] = useState(false)
  const left = useRef(false)
  const [dpr, setDpr] = useState(maxDpr)

  const leave = useCallback(() => {
    if (left.current) return
    left.current = true
    setLeaving(true)
    score.current?.stop()
    score.current = null
    onLeave()
    window.setTimeout(onGone, FADE_MS)
  }, [onLeave, onGone])

  const close = useCallback(() => {
    if (left.current) return
    onDismiss()
    leave()
  }, [onDismiss, leave])

  // Music: try right away (allowed on sites the visitor often plays sound on),
  // otherwise it joins in, on the beat, at the first click / tap / key.
  useEffect(() => {
    let alive = true
    const wake = () => {
      if (left.current) return
      score.current ??= new XmasScore()
      void score.current.resume().then(() => alive && setAudible(true))
    }
    wake()
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' ? close() : wake())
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
  }, [close])

  const onTick = useCallback(
    (now: number) => {
      score.current?.sync(now)
      setReady(true)
      if (now > at(CUE.star)) setTitle(true)
      if (now > DURATION) leave()
    },
    [leave],
  )

  const toggleMute = () => {
    score.current?.setMuted(!muted)
    setMuted(!muted)
  }

  return (
    <div className={`xmas ${ready ? 'ready' : ''} ${leaving ? 'leaving' : ''}`} role="dialog" aria-label={t({ en: 'Christmas greeting', zh: '圣诞彩蛋' })}>
      <Guard onFail={leave}>
        <Canvas camera={{ position: [2.2, -1.5, 5.2], fov: 40 }} dpr={[Math.min(1, dpr), dpr]} gl={{ antialias: false }}>
          {/* not during warm-up, whose slow frames say nothing about the device */}
          {ready && <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.75, d - 0.35))} />}
          <Suspense fallback={null}>
            <XmasScene time={time} onTick={onTick} />
          </Suspense>
        </Canvas>
      </Guard>

      <div className={`xmas-title ${title ? 'in' : ''}`}>
        <div className="xmas-big">{t({ en: 'Merry Christmas', zh: '圣诞快乐' })}</div>
        <div className="xmas-small">{t({ en: '& a happy 2027 — from M2', zh: '2027 新年快乐 —— M2' })}</div>
      </div>

      <div className="xmas-bar">
        {audible ? (
          <button onClick={toggleMute}>{muted ? t({ en: 'Sound off', zh: '声音：关' }) : t({ en: 'Sound on', zh: '声音：开' })}</button>
        ) : (
          <span className="xmas-tap">♪ {t({ en: 'Tap anywhere for music', zh: '点一下屏幕，打开音乐' })}</span>
        )}
        <button className="xmas-close" onClick={close}>
          {t({ en: 'Close', zh: '关闭' })} <span aria-hidden>✕</span>
        </button>
      </div>
    </div>
  )
}
