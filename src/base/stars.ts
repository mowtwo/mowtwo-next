/**
 * Where the names on the star map go. Everybody has a place they would like to be; those who would
 * stand on each other are pushed apart, on this very screen, until nobody does.
 */
export type At = { x: number; y: number }
/** `w`, `h`: the map in pixels. `box`: how much room one star and its name take, middle first. */
export function spread(want: At[], w: number, h: number, box: { w: number; h: number }, edge = { top: 0, bottom: 0 }): At[] {
  const at = want.map((p) => ({ x: (p.x / 100) * w, y: (p.y / 100) * h }))
  const keep = (p: At) => { p.x = Math.max(box.w / 2, Math.min(w - box.w / 2, p.x)); p.y = Math.max(edge.top + box.h / 2, Math.min(h - edge.bottom - box.h / 2, p.y)) }
  at.forEach(keep)
  for (let round = 0; round < 600; round++) {
    let worst = 0
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const [a, b] = [at[i], at[j]]
      const [ox, oy] = [box.w - Math.abs(a.x - b.x), box.h - Math.abs(a.y - b.y)]
      if (ox <= 0 || oy <= 0) continue
      worst = Math.max(worst, Math.min(ox, oy))
      // out by the shorter way; exactly on top of each other, the later one goes down
      const [dx, dy] = [a.x <= b.x ? 1 : -1, a.y <= b.y ? 1 : -1]
      if (ox / box.w < oy / box.h) { a.x -= dx * ox * 0.3; b.x += dx * ox * 0.3 } else { a.y -= dy * oy * 0.3; b.y += dy * oy * 0.3 }
      keep(a); keep(b)
    }
    if (worst < 0.5) break
  }
  // no peace to be had by pushing (a small screen): rows and columns, in the order of where they wanted to be
  if (touching(at, box)) {
    const across = Math.max(1, Math.floor(w / box.w))
    const down = Math.ceil(want.length / across)
    const step = Math.min(box.h * 1.25, (h - edge.top - edge.bottom) / down)
    const rows = want.map((p, i) => ({ ...p, i })).sort((a, b) => a.y - b.y)
    for (let r = 0; r < down; r++) rows.slice(r * across, (r + 1) * across).sort((a, b) => a.x - b.x).forEach((p, k, row) => { at[p.i] = { x: (w * (k + 0.5)) / row.length, y: edge.top + (h - edge.top - edge.bottom - step * down) / 2 + step * (r + 0.5) } })
  }
  return at.map((p) => ({ x: (p.x / w) * 100, y: (p.y / h) * 100 }))
}
export const touching = (at: At[], box: { w: number; h: number }) => at.some((a, i) => at.some((b, j) => j > i && Math.abs(a.x - b.x) < box.w - 1 && Math.abs(a.y - b.y) < box.h - 1))
/** the map for a window of this size: how big it is, and how much room a name gets */
export function frame(ww: number, wh: number) {
  const [w, h] = [Math.min(1080, Math.round(ww * 0.96)), Math.min(700, Math.round(wh * 0.88))]
  const low = wh < 520
  const slim = ww < 700
  const dot = low ? 30 : slim ? (wh < 700 ? 34 : 42) : 54
  return { w, h, dot, brief: low || slim, box: low ? { w: Math.min(150, w / 5), h: Math.min(66, (h - 26) / 4) } : slim ? { w: Math.min(122, w / 3), h: Math.min(100, (h - 44) / 6) } : { w: 176, h: 118 }, edge: { top: low ? 26 : 44, bottom: 0 } }
}
