/**
 * Where the ground stops, as lines instead of squares: walked round once, the steps taken out, and
 * the points nobody would miss dropped. What is left can be drawn at any size and stays sharp.
 */
export type Loop = [number, number][]
/** loops in squares of the grid; ground is on the left all the way round, so holes come out the other way */
export function loopsOf(on: (i: number, j: number) => boolean, w: number, h: number): Loop[] {
  // every edge between ground and no ground, keyed by where it starts
  const from = new Map<number, number[]>()
  const W = w + 1
  const put = (a: number, b: number) => { const l = from.get(a); if (l) l.push(b); else from.set(a, [b]) }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!on(i, j)) continue
    const p = j * W + i
    if (!on(i, j - 1)) put(p, p + 1)
    if (!on(i + 1, j)) put(p + 1, p + 1 + W)
    if (!on(i, j + 1)) put(p + 1 + W, p + W)
    if (!on(i - 1, j)) put(p + W, p)
  }
  const loops: Loop[] = []
  for (const [start, list] of from) while (list.length) {
    const loop: Loop = []
    let [at, was] = [start, 0]
    for (;;) {
      const next = from.get(at)
      if (!next?.length) break
      // two corners touching: keep to the same piece of ground
      const k = next.length > 1 ? Math.max(0, next.findIndex((n) => turns(was, n - at, W))) : 0
      const to = next.splice(k, 1)[0]
      loop.push([at % W, Math.floor(at / W)])
      was = to - at; at = to
      if (at === start) break
    }
    if (loop.length > 3) loops.push(loop)
  }
  return loops
}
/** is `b` the turn to the right after `a`, on a grid `W` wide */
const turns = (a: number, b: number, W: number) => (a === 1 && b === W) || (a === W && b === -1) || (a === -1 && b === -W) || (a === -W && b === 1)
/** steps become slopes; a long straight side stays where it is */
export function smooth(loop: Loop, passes = 2): Loop {
  let at: Loop = loop.map(([x, y], i) => { const [a, b] = loop[(i + 1) % loop.length]; return [(x + a) / 2, (y + b) / 2] })
  for (let n = 0; n < passes; n++) at = at.map(([x, y], i) => { const [a, b] = [at[(i + at.length - 1) % at.length], at[(i + 1) % at.length]]; return [(a[0] + x * 2 + b[0]) / 4, (a[1] + y * 2 + b[1]) / 4] })
  return at
}
/** without the points that are as good as on the line between their neighbours */
export function thin(loop: Loop, off = 0.12): Loop {
  if (loop.length < 5) return loop
  const keep = new Uint8Array(loop.length + 1)
  const all = [...loop, loop[0]]
  // from two far ends, or a closed one has no length to measure against
  let far = 0
  for (let i = 1, d = 0; i < loop.length; i++) { const q = Math.hypot(loop[i][0] - loop[0][0], loop[i][1] - loop[0][1]); if (q > d) [d, far] = [q, i] }
  keep[0] = keep[far] = 1
  const todo: [number, number][] = [[0, far], [far, loop.length]]
  while (todo.length) {
    const [a, b] = todo.pop()!
    const [[ax, ay], [bx, by]] = [all[a], all[b]]
    const long = Math.hypot(bx - ax, by - ay) || 1
    let [top, at] = [off, 0]
    for (let i = a + 1; i < b; i++) { const d = Math.abs((bx - ax) * (all[i][1] - ay) - (by - ay) * (all[i][0] - ax)) / long; if (d > top) [top, at] = [d, i] }
    if (at) { keep[at] = 1; todo.push([a, at], [at, b]) }
  }
  return loop.filter((_, i) => keep[i])
}
