/** The card. There is only the one: every pack in the tavern has five of it. */
export function face(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 400; c.height = 570
  const x = c.getContext('2d')!
  const round = (a: number, b: number, w: number, h: number, r: number, f: string) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill() }
  round(0, 0, 400, 570, 30, '#4a3020'); round(10, 10, 380, 550, 24, '#c98a2e'); round(20, 20, 360, 530, 20, '#6b452c')
  // the portrait: a tin robot, pointing at you
  x.save(); x.beginPath(); x.ellipse(200, 170, 128, 142, 0, 0, 7); x.clip()
  const g = x.createRadialGradient(200, 150, 10, 200, 170, 170); g.addColorStop(0, '#ffd98a'); g.addColorStop(1, '#a8402a'); x.fillStyle = g; x.fillRect(60, 20, 280, 300)
  x.fillStyle = 'rgba(255,240,190,.35)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(200, 170); x.arc(200, 170, 200, i * 0.5236, i * 0.5236 + 0.22); x.fill() }
  round(128, 214, 144, 120, 26, '#2f8a94'); round(138, 104, 124, 104, 26, '#3aa0aa'); round(150, 124, 100, 58, 18, '#12222c'); round(168, 76, 64, 34, 12, '#e8783a')
  x.fillStyle = '#7af0ff'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(200 + s * 24, 152, 10, 14, 0, 0, 7); x.fill() }
  round(182, 236, 36, 36, 18, '#e8783a'); round(262, 196, 60, 30, 15, '#2f8a94'); x.fillStyle = '#e8b890'; x.fillStyle = '#e8783a'; x.beginPath(); x.arc(322, 211, 22, 0, 7); x.fill()
  x.restore(); x.lineWidth = 12; x.strokeStyle = '#ffb52e'; x.beginPath(); x.ellipse(200, 170, 128, 142, 0, 0, 7); x.stroke()
  // name, text, numbers
  x.fillStyle = '#f0dcb0'; x.beginPath(); x.moveTo(30, 318); x.quadraticCurveTo(200, 286, 370, 318); x.lineTo(370, 364); x.quadraticCurveTo(200, 332, 30, 364); x.fill()
  x.fillStyle = '#ff8a1e'; x.beginPath(); x.moveTo(200, 340); x.lineTo(216, 356); x.lineTo(200, 380); x.lineTo(184, 356); x.fill()
  round(46, 384, 308, 124, 14, '#efe0bc')
  x.textAlign = 'center'; x.textBaseline = 'middle'
  const say = (t: string, a: number, b: number, px: number, f: string, w = 700) => { x.fillStyle = f; x.font = `${w} ${px}px system-ui, sans-serif`; x.fillText(t, a, b) }
  const zh = document.documentElement.lang.startsWith('zh')
  say(zh ? '又是我' : 'Me Again', 200, 326, 34, '#3a2418')
  say(zh ? '战吼：把你的下一张卡' : 'Battlecry: turn your next', 200, 424, 24, '#3a2418', 500)
  say(zh ? '变成这张卡。' : 'card into this card.', 200, 458, 24, '#3a2418', 500)
  for (const [a, b, f, t] of [[50, 50, '#3a6ac8', '1'], [50, 516, '#e0a020', '1'], [350, 516, '#c8322c', '1']] as const) { x.fillStyle = '#2a1a12'; x.beginPath(); x.arc(a, b, 42, 0, 7); x.fill(); x.fillStyle = f; x.beginPath(); x.arc(a, b, 35, 0, 7); x.fill(); say(t, a, b + 2, 46, '#fff') }
  return c
}
