/**
 * The one game that runs on the big screen: a small robot, one level, one rocket to catch.
 * Rules only, in fixed steps of 1/60 s, so it can be played by a test as well as by a person.
 */
export const TILE = 16
export const [W, H] = [320, 180]
const ROWS = 11
/** twenty columns each, rows 2 … 10. # ground, = brick, ? crate, - thin platform, o gear, b beetle, ^ spikes, s spring, c lamp, F rocket */
const PARTS: string[][] = [
  ['', '', '', '            ?', '', '      ooo', ' P               b', '####################', '####################'],
  ['', '', '', '         ooo', '', '    =           o o', '   ==', '########   #########', '########   #########'],
  ['', '', '', '    =?=?=', '', '', '   b    b      c', '####################', '####################'],
  ['', '', '           o', '          ---', '      o         o', '     ---       ---', '', '###               ##', '###               ##'],
  ['              oo', '', '             ====', '', '', '', '    ^^    s     b', '####################', '####################'],
  ['      oooooo', '      ------', '', '     --', '', '  --', ' c      b  b  ^^', '####################', '####################'],
  ['', '', '', '        =   =', '       ==   ==   o', '      ===   ===  o', ' c   ====   ====   b', '#########   ########', '#########   ########'],
  ['', '', '', '       o  o', '      ==  ==', '   ==         ==', '', '##                ##', '##                ##'],
  ['', '', '', '   ???       oo', '', '            ---', ' cb   b   ^^^^^^', '####################', '####################'],
  ['', '', '         o', '        ooo', '', '    --', '      b        F', '####################', '####################'],
]
export const MAP: string[] = Array.from({ length: ROWS }, (_, r) => PARTS.map((p) => (r < 2 ? '' : p[r - 2]).padEnd(20, ' ')).join(''))
export const COLS = MAP[0].length
type Beetle = { x: number; y: number; d: number; dead: number }
export type Input = { left: boolean; right: boolean; jump: boolean }
export type Phase = 'title' | 'run' | 'down' | 'won'
export type Noise = 'jump' | 'gear' | 'crate' | 'stomp' | 'spring' | 'lamp' | 'down' | 'won'
export type State = {
  phase: Phase
  /** left, top; the body is BW × BH */
  x: number
  y: number
  vx: number
  vy: number
  face: 1 | -1
  ground: boolean
  late: number
  early: number
  held: boolean
  frames: number
  wait: number
  falls: number
  /** frames left in which beetles do nothing to you, after coming back at a lamp */
  safe: number
  gears: number
  taken: string[]
  lamp: [number, number]
  beetles: Beetle[]
}
/** frames the rocket gets before a jump starts the next round */
export const WON = 110
export const [BW, BH] = [10, 14]
const cells = (c: string) => MAP.flatMap((row, r) => [...row].flatMap((x, i) => (x === c ? [[i, r] as [number, number]] : [])))
/** every gear there is, the ones inside crates too */
export const GEARS = cells('o').length + cells('?').length
const [START] = cells('P')
const [GOAL] = cells('F')
const beetles = (): Beetle[] => cells('b').map(([c, r]) => ({ x: c * TILE, y: r * TILE + 6, d: -1, dead: 0 }))
export const fresh = (phase: Phase = 'title'): State => ({ phase, x: START[0] * TILE, y: START[1] * TILE + 2, vx: 0, vy: 0, face: 1, ground: true, late: 0, early: 0, held: false, frames: 0, wait: 0, falls: 0, safe: 0, gears: 0, taken: [], lamp: START, beetles: beetles() })
export const tile = (c: number, r: number) => (r < 0 || c < 0 || c >= COLS ? ' ' : r >= ROWS ? ' ' : MAP[r][c])
const hard = (c: number, r: number) => c < 0 || c >= COLS || '#=?'.includes(tile(c, r))

export function step(s: State, i: Input, noise: (n: Noise) => void = () => {}) {
  const press = i.jump && !s.held
  s.held = i.jump
  if (s.phase === 'title' || s.phase === 'won') {
    if (s.wait > 0) s.wait--
    else if (press) Object.assign(s, fresh('run'), { held: true })
    return
  }
  s.frames++
  if (s.phase === 'down') {
    s.vy += 0.4
    s.y += s.vy
    if (--s.wait <= 0) Object.assign(s, { phase: 'run', x: s.lamp[0] * TILE + 3, y: s.lamp[1] * TILE + 2, vx: 0, vy: 0, face: 1, ground: true, safe: 90, beetles: beetles() })
    return
  }
  if (s.safe > 0) s.safe--
  const go = +i.right - +i.left
  if (go) s.face = go > 0 ? 1 : -1
  s.vx += (go * 2.2 - s.vx) * (s.ground ? 0.2 : 0.13)
  if (!go && Math.abs(s.vx) < 0.08) s.vx = 0
  // a jump pressed a moment early or late still counts
  s.early = press ? 7 : Math.max(0, s.early - 1)
  s.late = s.ground ? 7 : Math.max(0, s.late - 1)
  if (s.early && s.late) {
    s.vy = -7
    s.early = s.late = 0
    s.ground = false
    noise('jump')
  } else if (!i.jump && s.vy < -2.6 && s.vy > -7.1) s.vy = -2.6
  s.vy = Math.min(6, s.vy + 0.45)

  // sideways
  s.x += s.vx
  const [r0, r1] = [Math.floor(s.y / TILE), Math.floor((s.y + BH - 0.01) / TILE)]
  for (let r = r0; r <= r1; r++) {
    if (s.vx > 0 && hard(Math.floor((s.x + BW) / TILE), r)) [s.x, s.vx] = [Math.floor((s.x + BW) / TILE) * TILE - BW - 0.01, 0]
    else if (s.vx < 0 && hard(Math.floor(s.x / TILE), r)) [s.x, s.vx] = [(Math.floor(s.x / TILE) + 1) * TILE, 0]
  }
  // up and down
  const foot = s.y + BH
  s.y += s.vy
  s.ground = false
  const [c0, c1] = [Math.floor(s.x / TILE), Math.floor((s.x + BW - 0.01) / TILE)]
  if (s.vy >= 0) {
    const r = Math.floor((s.y + BH) / TILE)
    for (let c = c0; c <= c1; c++) {
      if (hard(c, r) || (tile(c, r) === '-' && foot <= r * TILE + 0.02)) {
        s.y = r * TILE - BH
        s.vy = 0
        s.ground = true
        break
      }
    }
  } else {
    const r = Math.floor(s.y / TILE)
    // the crate nearest the middle of the head is the one that is hit
    const mid = Math.floor((s.x + BW / 2) / TILE)
    for (const c of [mid, c0, c1]) {
      if (!hard(c, r)) continue
      const id = `${c},${r}`
      if (tile(c, r) === '?' && !s.taken.includes(id)) {
        s.taken.push(id)
        s.gears++
        noise('crate')
      }
      s.y = (r + 1) * TILE
      s.vy = 0
      break
    }
  }
  const down = () => {
    s.phase = 'down'
    s.wait = 45
    s.vy = -5
    s.falls++
    noise('down')
  }
  // what is being touched
  for (let r = Math.floor(s.y / TILE); r <= Math.floor((s.y + BH - 1) / TILE); r++) {
    for (let c = c0; c <= c1; c++) {
      const id = `${c},${r}`
      const x = tile(c, r)
      if (x === 'o' && !s.taken.includes(id)) {
        s.taken.push(id)
        s.gears++
        noise('gear')
      } else if (x === 's' && s.vy >= 0 && s.y + BH > r * TILE + 8) {
        s.vy = -10
        s.ground = false
        s.late = 0
        noise('spring')
      } else if (x === 'c' && c > s.lamp[0]) {
        s.lamp = [c, r]
        noise('lamp')
      } else if (x === '^' && s.y + BH > r * TILE + 9 && s.x + BW > c * TILE + 3 && s.x < c * TILE + 13) return down()
    }
  }
  if (s.y > H + 20) return down()
  for (const b of s.beetles) {
    if (b.dead) {
      b.dead++
      continue
    }
    if (Math.abs(b.x - s.x) > W) continue
    b.x += b.d * 0.5
    const front = Math.floor((b.x + (b.d > 0 ? 14 : 0)) / TILE)
    const row = Math.floor(b.y / TILE)
    // lamps are where people come back to: beetles keep off them
    if (hard(front, row) || '^cP'.includes(tile(front, row)) || !hard(front, row + 1)) b.d *= -1
    if (s.x + BW > b.x + 1 && s.x < b.x + 13 && s.y + BH > b.y && s.y < b.y + 10) {
      if (s.vy > 0.5 && s.y + BH < b.y + 9) {
        b.dead = 1
        s.vy = i.jump ? -6.4 : -4.5
        noise('stomp')
      } else if (!s.safe) return down()
    }
  }
  if (s.x + BW > GOAL[0] * TILE + 4) {
    s.phase = 'won'
    s.wait = WON
    noise('won')
  }
}
