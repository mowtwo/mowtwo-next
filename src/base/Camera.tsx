import { type PointerEvent, type RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '../i18n/context'
import type { L } from '../i18n/types'
import { ACT_IDS, ACTS } from './acts'
import { develop, type Edge, EDGES, type Look, LOOKS } from './darkroom'
import type { Game } from './game'
import type { Sound } from './life'
import './camera.css'

/**
 * The camera. First you walk it round yourself and strike a pose; then the picture itself, which can be
 * brought close, given a look and a frame, copied and kept. This visit's pictures stay on the roll.
 */
type Frame = { raw: HTMLCanvasElement; thumb: string; where: string; when: string }
const roll: Frame[] = []
const KEEP = 8
const l = (zh: string, en: string): L => ({ zh, en })
const Mark = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const blobOf = (c: HTMLCanvasElement, type = 'image/png') => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('empty'))), type, 0.94))
const span = (m: Map<number, { x: number; y: number }>) => { const [a, b] = [...m.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }

export default function Camera({ game, free, touch, where, take, blocked, ding, onClose }: { game: Game; /** false: somebody else has the camera (a race, a fight), so it is only the button */ free: boolean; touch: boolean; where: string; take: RefObject<() => HTMLCanvasElement | null>; blocked: (x: number, y: number, z: number) => boolean; ding: (s: Sound) => void; onClose: () => void }) {
  const { t } = useLocale()
  const [at, setAt] = useState(-1)
  const [flash, setFlash] = useState(0)
  const [say, setSay] = useState<L | null>(null)
  const [act, setAct] = useState(-1)
  const frame = at >= 0 ? roll[at] : null

  /* ---------------------------------------------------------------- aiming */
  const eye = useRef({ yaw: 0, up: 0.16, far: 3.4 })
  const aim = useCallback(() => {
    if (!free) return
    const e = eye.current
    const { area } = game
    const top = game.height + 0.95
    let far = e.far
    const spot = (k: number): [number, number, number] => [game.x + Math.sin(e.yaw) * Math.cos(e.up) * k, Math.max(game.height + 0.25, top + Math.sin(e.up) * k), game.z + Math.cos(e.yaw) * Math.cos(e.up) * k]
    // a wall is a wall for the camera too
    for (let k = 0.8; k < e.far; k += 0.15) { const [x, y, z] = spot(k); if ((area.roof && (Math.abs(x) > area.half[0] || Math.abs(z) > area.half[1] || y > area.roof)) || blocked(x, y, z)) { far = Math.max(0.9, k - 0.25); break } }
    game.close = { look: [game.x, top, game.z], eye: spot(far), you: true, self: true }
  }, [game, free, blocked])
  useEffect(() => {
    if (!free) return
    // begins in front of you: that is what most pictures are of
    eye.current.yaw = game.yaw + 0.3
    aim()
    return () => { game.close = null; game.act = null }
  }, [game, free, aim])
  const pose = () => {
    const n = act + 1 >= ACT_IDS.length ? -1 : act + 1
    setAct(n)
    game.path = []
    game.act = n < 0 ? null : { id: ACT_IDS[n], t: 0 }
    ding('pick')
  }
  const shoot = () => {
    const raw = take.current()
    if (!raw) return setSay(l('这张没拍出来，再按一次', 'That one did not come out. Once more'))
    const small = document.createElement('canvas')
    small.width = 128; small.height = Math.round((128 * raw.height) / raw.width)
    small.getContext('2d')!.drawImage(raw, 0, 0, small.width, small.height)
    roll.unshift({ raw, thumb: small.toDataURL('image/jpeg', 0.8), where, when: new Date().toLocaleDateString('sv').replaceAll('-', '.') })
    roll.length = Math.min(KEEP, roll.length)
    ding('mark')
    setSay(null)
    setFlash((n) => n + 1)
    setAt(0)
  }

  /* ---------------------------------------------------------------- looking at it */
  const [look, setLook] = useState<Look>('plain')
  const [edge, setEdge] = useState<Edge>('none')
  const print = useMemo(() => (frame ? develop(frame.raw, look, edge, frame.where, frame.when) : null), [frame, look, edge])
  const sheet = useRef<HTMLDivElement>(null)
  const room = useRef<HTMLDivElement>(null)
  const near = useRef({ k: 1, x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  useEffect(() => {
    const el = sheet.current
    if (!el || !print) return
    print.className = 'shot-pic'
    print.setAttribute('role', 'img')
    el.replaceChildren(print)
  }, [print])
  const place = () => {
    const [el, box, n] = [sheet.current, room.current, near.current]
    if (!el || !box) return
    const p = el.firstElementChild as HTMLElement | null
    const [mx, my] = p ? [Math.max(0, (p.offsetWidth * n.k - box.clientWidth) / 2), Math.max(0, (p.offsetHeight * n.k - box.clientHeight) / 2)] : [0, 0]
    n.x = clamp(n.x, -mx, mx); n.y = clamp(n.y, -my, my)
    el.style.transform = `translate(${n.x}px, ${n.y}px) scale(${n.k})`
    setZoom(n.k)
  }
  /** closer, and the spot under the finger stays under it */
  const scale = (k: number, cx?: number, cy?: number) => {
    const [n, box] = [near.current, room.current?.getBoundingClientRect()]
    if (!box) return
    const to = clamp(k, 1, 8)
    const [x, y] = [(cx ?? box.left + box.width / 2) - box.left - box.width / 2, (cy ?? box.top + box.height / 2) - box.top - box.height / 2]
    n.x = x - ((x - n.x) * to) / n.k; n.y = y - ((y - n.y) * to) / n.k; n.k = to
    place()
  }
  useEffect(() => { near.current = { k: 1, x: 0, y: 0 }; if (sheet.current) sheet.current.style.transform = ''; setZoom(1) }, [at, edge])

  /* ---------------------------------------------------------------- hands */
  const downs = useRef(new Map<number, { x: number; y: number }>())
  const press = (e: PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); downs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }) }
  const move = (e: PointerEvent) => {
    const p = downs.current.get(e.pointerId)
    if (!p) return
    const two = downs.current.size === 2
    const was = two ? span(downs.current) : 0
    const [dx, dy] = [e.clientX - p.x, e.clientY - p.y]
    downs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const k = two && was > 0 ? span(downs.current) / was : 1
    if (frame) {
      if (two) { const [a, b] = [...downs.current.values()]; return scale(near.current.k * k, (a.x + b.x) / 2, (a.y + b.y) / 2) }
      near.current.x += dx; near.current.y += dy
      return place()
    }
    const v = eye.current
    if (two) v.far = clamp(v.far / k, 1.1, 9)
    else { v.yaw -= dx * 0.007; v.up = clamp(v.up + dy * 0.005, -0.2, 1.25) }
    aim()
  }
  const lift = (e: PointerEvent) => void downs.current.delete(e.pointerId)
  const wheel = useRef<(e: WheelEvent) => void>(() => {})
  useEffect(() => { wheel.current = (e) => { e.preventDefault(); const k = Math.exp(-e.deltaY * 0.0016); if (frame) scale(near.current.k * k, e.clientX, e.clientY); else { eye.current.far = clamp(eye.current.far / k, 1.1, 9); aim() } } })
  useEffect(() => {
    const el = room.current
    if (!el) return
    const f = (e: WheelEvent) => wheel.current(e)
    el.addEventListener('wheel', f, { passive: false })
    return () => el.removeEventListener('wheel', f)
  }, [])

  /* ---------------------------------------------------------------- taking it along */
  const copy = async () => {
    if (!print) return
    try {
      // handed over as a promise: Safari wants the asking to happen in the click itself
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobOf(print) })])
      ding('loot')
      setSay(l('已复制，去聊天框直接粘贴', 'Copied. Paste it anywhere'))
    } catch { ding('miss'); setSay(l('这个浏览器不让复制图片，用保存吧', 'This browser will not copy pictures. Save it instead')) }
  }
  const keep = async () => {
    if (!print) return
    const file = new File([await blobOf(print, 'image/jpeg')], `secret-base-${Date.now()}.jpg`, { type: 'image/jpeg' })
    // on a phone the way into the photo album is the share sheet
    if (touch && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }).catch(() => {}); return }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file); a.download = file.name; a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
    setSay(l('已保存', 'Saved'))
  }
  const again = () => { setAt(-1); setSay(null) }
  const back = () => (frame ? again() : onClose())
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keys.current = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyC' && frame) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) void copy(); return }
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return
      e.stopPropagation()
      if (e.code === 'Escape') { e.preventDefault(); return back() }
      if (e.repeat) return
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); return frame ? again() : shoot() }
      if (e.code === 'KeyZ' && !frame && free) pose()
    }
  })
  useEffect(() => {
    const f = (e: KeyboardEvent) => keys.current(e)
    window.addEventListener('keydown', f, true)
    return () => window.removeEventListener('keydown', f, true)
  }, [])

  const key = (k: string) => !touch && <kbd>{k}</kbd>
  return (
    <div className={`shoot ${frame ? 'seen' : 'aim'}`} role="dialog" aria-label={t(l('拍照', 'Camera'))}>
      <div ref={room} className="shoot-room" onPointerDown={press} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift} onDoubleClick={(e) => frame && scale(near.current.k > 1.05 ? 1 : 3, e.clientX, e.clientY)}>
        {frame ? <div ref={sheet} className="shot-sheet" /> : <i className="shoot-lines" aria-hidden />}
      </div>
      {flash > 0 && <i key={flash} className="shoot-flash" aria-hidden />}
      <button className="shoot-x" aria-label={t(frame ? l('再拍一张', 'Another') : l('收起相机', 'Put the camera away'))} onClick={back}><Mark d="M15 5l-7 7 7 7" />{key('Esc')}</button>
      <p className="shoot-say" role="status">{t(say ?? (frame ? l('', '') : free ? (touch ? l('拖动转镜头 · 双指拉近', 'Drag to go round · pinch to come closer') : l('拖动转镜头 · 滚轮拉近', 'Drag to go round · scroll to come closer')) : l('现在只能拍眼前的画面', 'Only what is in front of you, just now')))}</p>
      {frame ? (
        <div className="shoot-foot">
          <div className="shoot-row" role="group" aria-label={t(l('滤镜', 'Look'))}>
            {LOOKS.map((x) => <button key={x.id} className={x.id === look ? 'on' : ''} aria-pressed={x.id === look} onClick={() => setLook(x.id)}>{t(x.name)}</button>)}
            <i />
            {EDGES.map((x) => <button key={x.id} className={x.id === edge ? 'on' : ''} aria-pressed={x.id === edge} onClick={() => setEdge(x.id)}>{t(x.name)}</button>)}
          </div>
          <div className="shoot-row main">
            <button aria-label={t(l('缩小', 'Smaller'))} disabled={zoom <= 1} onClick={() => scale(near.current.k / 1.6)}><Mark d="M5 12h14" /></button>
            <output>{Math.round(zoom * 100)}%</output>
            <button aria-label={t(l('放大', 'Larger'))} disabled={zoom >= 8} onClick={() => scale(near.current.k * 1.6)}><Mark d="M5 12h14M12 5v14" /></button>
            <i />
            <button className="big" onClick={() => void copy()}><Mark d="M8 8V4h12v12h-4M4 8h12v12H4Z" />{t(l('复制', 'Copy'))}</button>
            <button className="big" onClick={() => void keep()}><Mark d="M12 4v11m-5-5 5 5 5-5M5 20h14" />{t(l('保存', 'Save'))}</button>
            <button className="big" onClick={again}><Mark d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4ZM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400Z" />{t(l('再拍', 'Again'))}</button>
          </div>
          {roll.length > 1 && <div className="shoot-row roll">{roll.map((f, i) => <button key={f.thumb.length + '-' + i} className={i === at ? 'on' : ''} aria-label={t(l(`第 ${i + 1} 张`, `Picture ${i + 1}`))} onClick={() => setAt(i)}><img src={f.thumb} alt="" draggable={false} /></button>)}</div>}
        </div>
      ) : (
        <div className="shoot-foot deck">
          {free ? <button onClick={pose}><Mark d="M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 6l7 4 7-4M12 10v5m0 0-4 6m4-6 4 6" /><span>{act < 0 ? t(l('姿势', 'Pose')) : t(ACTS[ACT_IDS[act]].name)}</span>{key('Z')}</button> : <span />}
          <button className="shutter" aria-label={t(l('拍', 'Take it'))} onClick={shoot}><i />{key(t(l('空格', 'Space')))}</button>
          {roll.length ? <button aria-label={t(l('刚拍的', 'The last one'))} onClick={() => setAt(0)}><img src={roll[0].thumb} alt="" draggable={false} /></button> : <span />}
        </div>
      )}
    </div>
  )
}
