import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { clean, meet, writeSave, type Save } from './save'

export type User = { id: number; login: string; avatar: string }
export type Cloud = {
  /** off: this site has no sign-in set up; out: signed out; in: signed in */
  state: 'off' | 'out' | 'in'
  user: User | null
  /** keeps the list of secret words */
  owner: boolean
  sync: 'busy' | 'ok' | 'failed'
  /** both sides changed: the cloud's copy, waiting for the player to choose */
  other: Save | null
  touch: () => void
  choose: (cloud: boolean) => void
  leave: (forget: boolean) => Promise<boolean>
}
const API = '/api/base'
const send = (method: string, path: string, body?: unknown, keepalive = false) =>
  fetch(`${API}/${path}`, { method, keepalive, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) })

/** `kept` is the save in this browser; `apply` puts another one into the running game */
export function useCloud(kept: RefObject<Save>, apply: (s: Save) => void): Cloud {
  const [user, setUser] = useState<User | null>(null)
  const [state, setState] = useState<Cloud['state']>('off')
  const [owner, setOwner] = useState(false)
  const [sync, setSync] = useState<Cloud['sync']>('busy')
  const [other, setOther] = useState<Save | null>(null)
  const timer = useRef(0)
  // settled: the two copies have met, uploads may start
  const live = useRef({ settled: false, dirty: false })

  const push = useCallback(async (keepalive = false) => {
    window.clearTimeout(timer.current)
    live.current.dirty = false
    const s = kept.current
    setSync('busy')
    try {
      const r = await send('PUT', 'save', { save: { ...s, synced: undefined }, seen: s.synced }, keepalive)
      if (r.status === 409) {
        live.current.settled = false
        setOther(clean(((await r.json()) as { save: unknown }).save))
        return setSync('ok')
      }
      if (r.status === 401) {
        live.current.settled = false
        setUser(null)
        return setState('out')
      }
      if (!r.ok) throw new Error(String(r.status))
      kept.current = { ...kept.current, synced: s.at }
      writeSave(kept.current)
      setSync('ok')
    } catch {
      setSync('failed')
    }
  }, [kept])

  const pull = useCallback((cloud: Save) => {
    apply({ ...cloud, synced: cloud.at })
    live.current.settled = true
    setSync('ok')
  }, [apply])

  // find out who is here and let the two copies meet; also how it recovers after a failure
  const connect = useCallback(async () => {
    try {
      const r = await send('GET', 'me')
      const me = (await r.json()) as { ready: boolean; user: User | null; owner?: boolean }
      if (!me.ready) return
      setState(me.user ? 'in' : 'out')
      setUser(me.user)
      setOwner(me.owner === true)
      if (!me.user) return
      setSync('busy')
      const g = await send('GET', 'save')
      if (!g.ok) throw new Error(String(g.status))
      const cloud = clean(((await g.json()) as { save: unknown }).save)
      const what = meet(kept.current, cloud)
      if (what === 'pull') return pull(cloud!)
      if (what === 'ask') setOther(cloud)
      else live.current.settled = true
      if (what === 'push') return void push()
      setSync('ok')
    } catch {
      setSync('failed') // a copy of the site without the API lands here too: state stays off
    }
  }, [kept, pull, push])
  useEffect(() => void connect(), [connect])

  const touch = useCallback(() => {
    if (state !== 'in' || other) return
    live.current.dirty = true
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void (live.current.settled ? push() : connect()), 1500)
  }, [state, other, push, connect])
  useEffect(() => {
    const flush = () => live.current.settled && live.current.dirty && void push(true)
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [push])

  const choose = useCallback((cloud: boolean) => {
    if (!other) return
    setOther(null)
    if (cloud) return pull(other)
    // ours goes on top of theirs
    kept.current = { ...kept.current, at: Date.now(), synced: other.at }
    writeSave(kept.current)
    live.current.settled = true
    void push()
  }, [other, kept, pull, push])

  const leave = useCallback(async (forget: boolean) => {
    window.clearTimeout(timer.current)
    try {
      if (forget && !(await send('DELETE', 'save')).ok) return false
      if (!(await send('POST', 'logout')).ok) return false
    } catch {
      return false
    }
    Object.assign(live.current, { settled: false, dirty: false })
    if (forget) {
      kept.current = { ...kept.current, synced: 0 }
      writeSave(kept.current)
    }
    setOther(null)
    setUser(null)
    setState('out')
    return true
  }, [kept])

  return { state, user, owner, sync, other, touch, choose, leave }
}
