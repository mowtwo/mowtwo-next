import { type State, BH, COLS, GEARS, H, MAP, tile, TILE, W, WON } from './run.ts'

/** Pixels for the big screen. Everything is drawn from strings, one letter to a pixel. */
const INK: Record<string, string> = { t: '#3fb4b0', d: '#1f6f78', k: '#141b2c', c: '#8ff6ff', o: '#f0894a', y: '#ffd25e', w: '#fff3dc', r: '#d8485a', p: '#6d4a8f', q: '#3f2a5c', g: '#8d95a8', n: '#7a4a34', m: '#a86a45' }
const HEAD = ['....t..t....', '...tttttt...', '..tttttttt..', '..tkkkkkkt..', '..tkckkckt..', '..tkckkckt..', '..tkkkkkkt..', '...tttttt...', '.odttttttdo.', '.odttttttdo.', '..dttttttd..']
const LEGS = [['...dd..dd...', '...dd..dd...', '..ooo..ooo..'], ['..ddd..dd...', '.dd.....dd..', '.oo.....ooo.'], ['....dddd....', '....dddd....', '....oooo....'], ['..dd...ddd..', '.oo......dd.', '.........oo.']]
const BEETLE = [['....pppppp....', '..pppyppyppp..', '.pppppppppppp.', '.ppyppppppypp.', 'kkpppppppppppp', 'kwkppppppppppp', 'kkkqqqqqqqqqq.', '.q..q..q..q...', 'q..q..q..q....', '..............'], ['..............', '....pppppp....', '..pppyppyppp..', '.pppppppppppp.', 'kkpyppppppyppp', 'kwkppppppppppp', 'kkkqqqqqqqqqq.', '..q..q..q..q..', '..q..q..q..q..', '..............']]
const GEAR = ['..y.y.y...', '.yyyyyyy..', 'yyyoooyyy.', '.yo...oy..', 'yyo...oyy.', '.yo...oy..', 'yyyoooyyy.', '.yyyyyyy..', '..y.y.y...']
const CRATE = ['nnnnnnnnnnnnnnnn', 'nmmmmmmmmmmmmmmn', 'nmyyyyyyyyyyyymn', 'nmynnnnyynnnnymn', 'nmynmmnyynmmnymn', 'nmynmyyyyyymnymn', 'nmynnyywwyynnymn', 'nmyyyywwwwyyyymn', 'nmyyyywwwwyyyymn', 'nmynnyywwyynnymn', 'nmynmyyyyyymnymn', 'nmynmmnyynmmnymn', 'nmynnnnyynnnnymn', 'nmyyyyyyyyyyyymn', 'nmmmmmmmmmmmmmmn', 'nnnnnnnnnnnnnnnn']

const cache = new Map<string[], HTMLCanvasElement>()
function sprite(rows: string[]) {
  const had = cache.get(rows)
  if (had) return had
  const c = document.createElement('canvas')
  ;[c.width, c.height] = [Math.max(...rows.map((r) => r.length)), rows.length]
  const x = c.getContext('2d')!
  rows.forEach((row, j) => [...row].forEach((k, i) => { if (INK[k]) { x.fillStyle = INK[k]; x.fillRect(i, j, 1, 1) } }))
  cache.set(rows, c)
  return c
}
const BODY = LEGS.map((l) => [...HEAD, ...l])
const mod = (a: number, b: number) => ((a % b) + b) % b

/** `beat` counts frames even while nothing is being played */
export function draw(x: CanvasRenderingContext2D, s: State, beat: number) {
  const box = (c: string, a: number, b: number, w: number, h: number) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h) }
  const end = COLS * TILE - W
  // while it waits for a player the level drifts past
  const cam = Math.round(s.phase === 'title' ? (1 - Math.cos(beat * 0.0012)) * 0.5 * end : Math.max(0, Math.min(end, s.x - W * 0.4)))
  ;['#2b2350', '#3d2a62', '#5c3570', '#8a4474', '#bd5b6c', '#e8805f'].forEach((c, i) => box(c, 0, i * 28, W, 40))
  box('#ffd9a0', 232 - cam * 0.02, 92, 30, 30); box('#ffd9a0', 228 - cam * 0.02, 96, 38, 22); box('#ffd9a0', 236 - cam * 0.02, 88, 22, 38)
  for (let i = 0; i < 24; i++) if ((i + (beat >> 5)) % 7) box('#f7e6d0', mod(i * 83 - cam * 0.04, W), (i * 37) % 70, 1, 1)
  // two rows of rooftops
  for (let i = -1; i < 14; i++) { const a = Math.floor((cam * 0.2) / 28) + i; const h = 34 + mod(a * 47, 5) * 9; const px = i * 28 - mod(cam * 0.2, 28); box('#6b3a68', px, H - h - 30, 26, h + 30); box('#6b3a68', px + 8, H - h - 38, 5, 8) }
  for (let i = -1; i < 11; i++) { const a = Math.floor((cam * 0.45) / 38) + i; const h = 14 + mod(a * 31, 4) * 10; const px = i * 38 - mod(cam * 0.45, 38); box('#43294f', px, H - h - 28, 34, h + 28); for (let k = 0; k < 3; k++) if (mod(a * 7 + k * 5, 3)) box('#f0a45e', px + 6 + k * 9, H - h - 20, 3, 4) }

  const taken = new Set(s.taken)
  const c0 = Math.floor(cam / TILE)
  for (let c = c0; c <= c0 + W / TILE; c++) {
    for (let r = 0; r < MAP.length; r++) {
      const [px, py] = [c * TILE - cam, r * TILE]
      const k = tile(c, r)
      const id = `${c},${r}`
      // a hole is dark all the way down
      if (r === 9 && k === ' ') { box('#170f26', px, py + 4, 16, 40); box('#2a1b3c', px, py, 16, 4) }
      if (k === '#') {
        box('#4a2f45', px, py, 16, 20)
        if (tile(c, r - 1) !== '#') { box('#7fd08a', px, py, 16, 4); box('#3f8f6a', px, py + 4, 16, 2); box('#3f8f6a', px + ((c * 5) % 11), py + 6, 3, 2) }
        else box('#5d3d52', px + ((c * 7) % 10), py + 5, 4, 2)
      } else if (k === '=') { box('#5d6580', px, py, 16, 16); box('#8d95a8', px, py, 15, 2); box('#8d95a8', px, py, 2, 15); box('#3b4260', px + 4, py + 7, 8, 2) }
      else if (k === '-') { box('#f0894a', px, py, 16, 4); box('#a34f3a', px, py + 4, 16, 2); box('#a34f3a', px + 7, py + 6, 2, 4) }
      else if (k === '?') { if (taken.has(id)) { box('#7a4a34', px, py, 16, 16); box('#54321f', px + 2, py + 2, 12, 12) } else x.drawImage(sprite(CRATE), px, py) }
      else if (k === 'o' && !taken.has(id)) x.drawImage(sprite(GEAR), px + 3, py + 3 + Math.round(Math.sin(beat * 0.08 + c) * 1.5))
      else if (k === '^') for (let i = 0; i < 2; i++) { box('#c9d0de', px + i * 8 + 3, py + 6, 2, 3); box('#c9d0de', px + i * 8 + 2, py + 9, 4, 3); box('#8d95a8', px + i * 8 + 1, py + 12, 6, 4) }
      else if (k === 's') { box('#d8485a', px + 1, py + 7, 14, 3); box('#c9d0de', px + 4, py + 10, 8, 1); box('#c9d0de', px + 3, py + 12, 10, 1); box('#5d6580', px + 1, py + 14, 14, 2) }
      else if (k === 'c') { const on = s.phase !== 'title' && s.lamp[0] >= c; box('#5d6580', px + 7, py - 8, 2, 24); box(on ? '#8ff6ff' : '#3b4260', px + 4, py - 16, 8, 8); if (on) box('#ffffff', px + 6, py - 14, 3, 3) }
      else if (k === 'F') {
        const up = s.phase === 'won' ? Math.max(0, WON - s.wait) ** 2 * 0.08 : 0
        const y = py - 24 - up
        box('#fff3dc', px + 4, y + 8, 14, 26); box('#d8485a', px + 6, y + 2, 10, 6); box('#d8485a', px + 9, y - 3, 4, 5); box('#3fb4b0', px + 8, y + 13, 6, 6); box('#d8485a', px, y + 26, 4, 12); box('#d8485a', px + 18, y + 26, 4, 12)
        if (up) box(beat & 2 ? '#ffd25e' : '#f0894a', px + 6, y + 34, 10, 10 + (beat & 3) * 3)
      }
    }
  }
  if (s.phase === 'title') return
  for (const b of s.beetles) {
    if (b.dead > 20 || b.x < cam - 16 || b.x > cam + W) continue
    const px = Math.round(b.x - cam)
    if (b.dead) { box('#6d4a8f', px, b.y + 7, 14, 3); continue }
    const im = sprite(BEETLE[(beat >> 3) & 1])
    x.save(); x.translate(px + (b.d > 0 ? 14 : 0), Math.round(b.y)); x.scale(b.d > 0 ? -1 : 1, 1); x.drawImage(im, 0, 0); x.restore()
  }
  if (s.phase !== 'won' && !(s.phase === 'run' && s.safe & 4)) {
    const im = sprite(BODY[s.phase === 'down' || !s.ground ? 1 : Math.abs(s.vx) > 0.4 ? 1 + (Math.floor(s.x / 7) % 3) : 0])
    x.save(); x.translate(Math.round(s.x - 1 - cam) + (s.face < 0 ? 12 : 0), Math.round(s.y)); x.scale(s.face, 1)
    if (s.phase === 'down') { x.translate(0, BH); x.scale(1, -1) }
    x.drawImage(im, 0, 0); x.restore()
  }
  // gears, as a bar that fills up
  box('#141b2c', 8, 8, 64, 5); box('#ffd25e', 9, 9, Math.round((62 * s.gears) / GEARS), 3)
}
