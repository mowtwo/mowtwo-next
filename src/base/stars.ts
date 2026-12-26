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
/** the map for a window of this size: how big it is, how much room a name gets, and its two halves: where you live, and where the games are */
export function frame(ww: number, wh: number) {
  const [w, h] = [Math.min(1120, Math.round(ww * 0.96)), Math.min(700, Math.round(wh * (ww < 700 ? 0.92 : 0.88)))]
  const low = wh < 520
  const slim = ww < 700 && !low
  const dot = low ? 28 : slim ? (wh < 620 ? 26 : wh < 700 ? 32 : 42) : 54
  const [top, head] = low ? [22, 18] : slim ? [34, 18] : [44, 34]
  const halves = slim
    ? [0, 1].map((k) => ({ x: 0, y: top + k * ((h - top) / 2) + head, w, h: (h - top) / 2 - head }))
    : [0, 1].map((k) => ({ x: k * (w / 2 + 8), y: top + head, w: w / 2 - 8, h: h - top - head }))
  return { w, h, dot, slim, brief: low || slim, head, halves, box: { w: Math.min(slim ? 122 : 176, halves[0].w / 3), h: Math.min(slim ? 100 : 118, halves[0].h / 3) } }
}
/** both halves filled in, in pixels, in the order they came */
export function chart(want: (At & { play?: true })[], f: ReturnType<typeof frame>): At[] {
  const out: At[] = []
  f.halves.forEach((r, k) => {
    const mine = want.map((p, i) => ({ ...p, i })).filter((p) => !!p.play === !!k)
    // the games stand in rows, two and three by turns, so that a name is easy to find
    if (k) {
      const across = Math.max(1, Math.floor((r.w + 1) / f.box.w))
      const down = Math.max(Math.ceil(mine.length / across), Math.min(Math.floor((r.h + 1) / f.box.h), Math.ceil(mine.length / 2.5)))
      const few = Math.floor(mine.length / down)
      let left = mine.length - few * down
      const wide = Array.from({ length: down }, () => few)
      for (let i = 1; left > 0; i = (i + 2) % (down * 2 + 1)) { wide[i % down]++; left-- }
      let n = 0
      const rows = [...mine].sort((p, q) => p.y - q.y)
      wide.forEach((c, y) => { rows.slice(n, (n += c)).sort((p, q) => p.x - q.x).forEach((p, x) => { out[p.i] = { x: r.x + (r.w * (x + 0.5)) / c, y: r.y + (r.h * (y + 0.5)) / down } }) })
      return
    }
    const [xs, ys] = [mine.map((p) => p.x), mine.map((p) => p.y)]
    const part = (v: number, all: number[]) => ((v - Math.min(...all)) / Math.max(1, Math.max(...all) - Math.min(...all))) * 100
    spread(mine.map((p) => ({ x: part(p.x, xs), y: part(p.y, ys) })), r.w, r.h, f.box).forEach((p, n) => { out[mine[n].i] = { x: r.x + (p.x / 100) * r.w, y: r.y + (p.y / 100) * r.h } })
  })
  return out
}
