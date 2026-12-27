import type { AreaId } from './game'
import './door.css'

/** Some places you do not beam to. You go in by the door, and it opens. */
export type DoorKind = 'oak' | 'green' | 'cloth' | 'glass' | 'plain' | 'steel' | 'cloud'
const DOORS: Partial<Record<AreaId, DoorKind>> = { castle: 'oak', hat: 'green', tent: 'cloth', cafe: 'glass', dorm: 'plain', dorm4: 'plain', lesson: 'glass', canteen: 'glass', library: 'oak', studio: 'glass', gym: 'steel', club: 'oak', bench: 'glass', mall: 'glass', desk: 'plain', clinic: 'glass', room: 'steel', lab: 'steel', couch: 'green', den: 'plain' }
/** which door stands between two places, if one does */
export const doorOf = (from: AreaId, to: AreaId): DoorKind | null => (to === 'b117' || from === 'b117' || (from === 'lab' && to === 'couch') ? null : (DOORS[to] ?? DOORS[from] ?? null))
export const Door = ({ kind, open }: { kind: DoorKind; open: boolean }) => (
  <div className={`doors ${kind} ${open ? 'open' : ''}`} aria-hidden>
    <i className="doors-light" />
    <div className="doors-leaf"><b /></div>
    <div className="doors-leaf right"><b /></div>
  </div>
)
