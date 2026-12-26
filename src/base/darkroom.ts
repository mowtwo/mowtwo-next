import type { L } from '../i18n/types.ts'

/**
 * What can be done to a photograph after it was taken. The first print is kept as it came out, so
 * trying one look after another never makes it worse.
 */
export type Look = 'plain' | 'film' | 'warm' | 'cold' | 'mono' | 'old' | 'game'
export type Edge = 'none' | 'card' | 'wide'
const l = (zh: string, en: string): L => ({ zh, en })
export const LOOKS: { id: Look; name: L }[] = [
  { id: 'plain', name: l('原图', 'As it was') }, { id: 'film', name: l('胶片', 'Film') }, { id: 'warm', name: l('暖阳', 'Warm') }, { id: 'cold', name: l('冷夜', 'Cold') },
  { id: 'mono', name: l('黑白', 'Black and white') }, { id: 'old', name: l('旧照片', 'Old print') }, { id: 'game', name: l('掌机', 'Pocket console') },
]
export const EDGES: { id: Edge; name: L }[] = [{ id: 'none', name: l('无边框', 'No frame') }, { id: 'card', name: l('拍立得', 'Instant') }, { id: 'wide', name: l('电影', 'Cinema') }]
/** the four greens of a console everybody had */
const GREENS = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [190, 214, 60]]
const S = (v: number) => { const x = v / 255; return 255 * (x + 0.16 * Math.sin((x - 0.5) * 2 * Math.PI) * 0.5) }

/** changes the dots where they are; w is how many there are in a row */
export function tint(d: Uint8ClampedArray, look: Look, w: number) {
  if (look === 'plain') return d
  const h = d.length / 4 / w
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]]
    const y = 0.299 * r + 0.587 * g + 0.114 * b
    if (look === 'film') { d[i] = S(r) * 0.95 + 12; d[i + 1] = S(g) * 0.95 + 8; d[i + 2] = S(b) * 0.84 + 24 }
    else if (look === 'warm') { d[i] = r * 1.08 + 8; d[i + 1] = g * 1.01 + 3; d[i + 2] = b * 0.84 }
    else if (look === 'cold') { d[i] = r * 0.82; d[i + 1] = g * 0.95 + 2; d[i + 2] = b * 1.1 + 12 }
    else if (look === 'mono') d[i] = d[i + 1] = d[i + 2] = S(y) * 1.04
    else if (look === 'old') { const v = 28 + y * 0.84; d[i] = v * 1.07; d[i + 1] = v * 0.94; d[i + 2] = v * 0.72 }
    if (look === 'film' || look === 'old') {
      // darker towards the corners
      const n = i / 4
      const [u, v] = [(n % w) / w - 0.5, Math.floor(n / w) / h - 0.5]
      const k = 1 - (u * u + v * v) * 0.55
      d[i] *= k; d[i + 1] *= k; d[i + 2] *= k
    }
  }
  return d
}
/** few, big dots, in four greens, with a fine pattern in between */
export function greens(d: Uint8ClampedArray, w: number) {
  for (let i = 0; i < d.length; i += 4) {
    const n = i / 4
    const y = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255
    const q = [0, 2, 3, 1][((n % w) & 1) + (Math.floor(n / w) & 1) * 2] / 4 - 0.375
    const c = GREENS[Math.max(0, Math.min(3, Math.floor((y * 1.15 + q * 0.22) * 4)))]
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]
  }
  return d
}
const paper = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c }
/** the print: a look, a frame, and on the frame where and when */
export function develop(from: HTMLCanvasElement, look: Look, edge: Edge, where: string, when: string) {
  const [w, h] = [from.width, from.height]
  // cinema is the same picture with the top and bottom taken off
  const cut = edge === 'wide' ? Math.max(0, Math.round((h - w / 2.35) / 2)) : 0
  const pic = paper(w, h - cut * 2)
  const g = pic.getContext('2d', { willReadFrequently: true })!
  if (look === 'game') {
    const k = 240 / Math.max(pic.width, pic.height)
    const few = paper(Math.max(1, pic.width * k), Math.max(1, pic.height * k))
    const f = few.getContext('2d', { willReadFrequently: true })!
    f.drawImage(from, 0, cut, w, pic.height, 0, 0, few.width, few.height)
    const im = f.getImageData(0, 0, few.width, few.height)
    greens(im.data, few.width)
    f.putImageData(im, 0, 0)
    g.imageSmoothingEnabled = false
    g.drawImage(few, 0, 0, pic.width, pic.height)
  } else {
    g.drawImage(from, 0, -cut)
    if (look !== 'plain') { const im = g.getImageData(0, 0, pic.width, pic.height); tint(im.data, look, pic.width); g.putImageData(im, 0, 0) }
  }
  if (edge === 'none') return pic
  const u = Math.min(pic.width, pic.height)
  const [side, foot] = edge === 'card' ? [u * 0.045, u * 0.16] : [0, u * 0.12]
  const top = edge === 'card' ? side : foot
  const all = paper(pic.width + side * 2, pic.height + top + foot)
  const a = all.getContext('2d')!
  a.fillStyle = edge === 'card' ? '#f7f4ec' : '#000'
  a.fillRect(0, 0, all.width, all.height)
  a.drawImage(pic, Math.round(side), Math.round(top))
  const size = u * (edge === 'card' ? 0.04 : 0.032)
  a.font = `300 ${size}px system-ui, sans-serif`
  a.textBaseline = 'middle'
  a.fillStyle = edge === 'card' ? '#3a3630' : '#cfcac0'
  const y = pic.height + top + foot / 2
  const pad = Math.max(side, u * 0.05)
  a.fillText(where, pad, y)
  a.textAlign = 'right'
  a.fillText(when, all.width - pad, y)
  return all
}
