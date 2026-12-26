import { useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { useLocale } from '../i18n/context'
import { l } from './cast'
import { type Find, SKY } from './fall'
import type { Sound } from './life'
import './wish.css'

/**
 * Ten meteors. First the whole picture is sky: one light far up, then close beside it as it burns
 * from blue through purple to gold, then ten of them going down through the clouds. After that they
 * are turned over one at a time, and all ten are pieces of something.
 */
export type Sky = { from: number; over: boolean }
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv; uniform float uT; uniform vec2 uRes;
float h1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
float ss(float a, float b, float x){ return smoothstep(a, b, x); }
// stars, pulled out along the way we are going
float stars(vec2 p, float n, float pull, float move){
  vec2 q = vec2(p.x * n, (p.y * n + move) / pull); vec2 i = floor(q); vec2 f = fract(q) - .5;
  float r = h1(i); if (r < .82) return 0.;
  vec2 o = (vec2(h1(i + 3.1), h1(i + 9.7)) - .5) * .7;
  vec2 d = (f - o) * vec2(1., mix(1., .55, ss(1., 6., pull)));
  return ss(.09 + .05 * h1(i + 5.), 0., length(d * vec2(1., 1.))) * (.45 + .55 * sin(uT * 3. + r * 90.) * .5 + .3);
}
// a burning thing at h, going along d
vec3 meteor(vec2 p, vec2 h, vec2 d, float size, float len, vec3 col, float heat){
  vec2 q = p - h; float along = -dot(q, d); float across = dot(q, vec2(-d.y, d.x));
  float up = max(0., along);
  float flick = noise(vec2(across * 9. / size, up * 3. / size - uT * 14.)) - .5;
  float w = size * (.42 + .34 * sqrt(up / len)) * (1. + flick * .5);
  float tail = exp(-across * across / (w * w)) * exp(-up / len * 2.6) * ss(-size * .5, size * .25, along);
  float core = exp(-across * across / (w * w * .14)) * exp(-up / len * 4.2) * ss(-size * .3, size * .1, along);
  float r = length(q);
  float head = size * size * .16 / (r * r + size * size * .035);
  // the air in front of it
  float bow = exp(-pow((r - size * .75) / (size * .13), 2.)) * ss(.1, 1., dot(normalize(q + 1e-4), d));
  return col * (tail * 1.1 + head * .55 + bow * .5 * heat) + vec3(1., .96, .88) * (core * 1.2 + head * .42);
}
void main(){
  vec2 p = (vUv - .5) * uRes / min(uRes.x, uRes.y) * 2.;
  float t = uT;
  vec3 BLUE = vec3(.25, .6, 1.6), PURP = vec3(.95, .35, 1.7), GOLD = vec3(1.7, .95, .25);
  vec2 dir = normalize(vec2(-.62, -.78));
  float near = ss(1.3, 1.9, t), dive = ss(3.6, 4.05, t);
  vec3 hot = mix(BLUE, PURP, ss(2.35, 2.5, t)); hot = mix(hot, GOLD, ss(3.05, 3.2, t));
  // the sky itself
  float y = vUv.y;
  vec3 c = mix(vec3(.05, .09, .24), vec3(.008, .014, .055), ss(0., .9, y));
  float neb = fbm(p * .9 + vec2(t * .02, 3.)); c += vec3(.10, .07, .26) * pow(neb, 2.2) * 1.5 + vec3(.02, .12, .2) * pow(fbm(p * 1.4 + 11.), 3.) * 1.6;
  vec2 s = vec2(dot(p, vec2(-dir.y, dir.x)), dot(p, dir));
  float run = (near - dive) * 1.;
  float pull = 1. + run * 13.; float move = -max(0., t - 1.3) * 30. * near * (1. - dive);
  c += vec3(.8, .9, 1.) * (stars(s, 9., pull, move) + .6 * stars(s + 4., 17., pull, move * .7)) * (1. - dive * .85);
  // 1: one light, far up, and it winks
  vec2 far = vec2(.52, .58) + dir * ss(.2, 1.7, t) * .55;
  float w0 = ss(.15, .7, t) * (1. - near); vec2 q = p - far;
  float cross_ = exp(-abs(q.x) * 26.) * exp(-abs(q.y) * 3.6) + exp(-abs(q.y) * 26.) * exp(-abs(q.x) * 3.6);
  c += (vec3(.7, .88, 1.) * (.0035 / (dot(q, q) + .0008) + cross_ * (.8 + .4 * sin(t * 22.)))) * w0;
  // 2: beside it
  float b = near * (1. - dive);
  if (b > .001) {
    float shake = .012 + .02 * ss(2.9, 3.6, t);
    vec2 at = -dir * mix(1.5, 0., ss(1.3, 2., t)) + dir * mix(0., .5, ss(3.2, 4., t)) + vec2(sin(t * 61.), cos(t * 53.)) * shake;
    c += meteor(p, at, dir, .3, 2.6, hot, 1.) * b;
    // sparks thrown back
    for (int i = 0; i < 16; i++) { float k = float(i); float u = fract(t * (1.1 + h1(vec2(k, 2.)) * 1.3) + h1(vec2(k, 7.)));
      vec2 sp = at - dir * u * 2.6 + vec2(-dir.y, dir.x) * (h1(vec2(k, 1.)) - .5) * (.3 + u * 1.5); vec2 e = p - sp;
      c += hot * .0009 / (dot(e, e) + .00025) * (1. - u) * b; }
    // each time it changes its mind
    for (int i = 0; i < 2; i++) { float z = t - (i == 0 ? 2.35 : 3.05); if (z > 0. && z < .7) { float r = length(p - at); c += hot * (exp(-pow((r - z * 4.2) / .09, 2.)) * .8 + .9 * exp(-z * 9.)) * (1. - z / .7) * b; } }
  }
  // 3: ten of them, going down through the clouds
  if (dive > .001) {
    float z = t - 3.6; vec3 d3 = mix(vec3(.02, .03, .1), vec3(.14, .16, .36), ss(.75, -.9, p.y)); d3 += c * .35 * ss(-.1, 1., p.y);
    vec3 lit = vec3(0.); vec3 fire = vec3(0.);
    for (int i = 0; i < 10; i++) { float k = float(i);
      float gold = i == 5 ? 1. : 0.; float a = (k - 4.5) / 4.5;
      float del = gold > .5 ? .42 : h1(vec2(k, 4.)) * .5; float u = (z - del + .28) / 1.6;
      vec3 col = gold > .5 ? GOLD : h1(vec2(k, 8.)) > .68 ? PURP : BLUE;
      vec2 from = vec2(a * .5 + .35, 1.5), to = vec2(gold > .5 ? 0. : a * 1.5, gold > .5 ? -.42 : -.36 - h1(vec2(k, 3.)) * .5);
      vec2 way = normalize(to - from); vec2 h = mix(from, to, u * u * .35 + u * .65);
      float on = ss(0., .05, u) * (1. - ss(.97, 1.02, u)); float sz = (gold > .5 ? .15 : .06) * (1.25 - .4 * u);
      if (on > 0.) fire += meteor(p, h, way, sz, sz * 9., col, .5) * on;
      vec2 e = (p - to) * vec2(1., 2.4); float hit = ss(.93, 1., u) * exp(-max(0., u - 1.) * 1.6);
      lit += col * (hit * .16 / (dot(e, e) * 2.4 + .05) + on * ss(.4, 1., u) * .05 / (dot(p - h, p - h) + .1));
      float rr = length(e) - max(0., u - 1.) * 1.8; fire += col * hit * .5 * exp(-rr * rr * 900.) * ss(1., 1.05, u);
    }
    // a floor of cloud, running away under us
    float fy = -.02 - p.y; float cl = 0.;
    if (fy > -.25) { float dz = 1. / max(.09, fy + .28); vec2 g = vec2(p.x * dz * .8, dz * 1.6 + z * .8); float n = fbm(g); float n2 = fbm(g + vec2(.12, .1));
      cl = ss(-.22, .22, fy) * ss(.28, .62, n + ss(0., .8, fy) * .22); vec3 cc = vec3(.12, .15, .33) + vec3(.22, .25, .42) * clamp((n - n2) * 3. + .5, 0., 1.);
      d3 = mix(d3, cc * (.55 + lit * .5) + lit * .35 * n, cl); }
    d3 += fire * mix(1., .75, cl) + lit * .1;
    c = mix(c, d3, dive);
    c += GOLD * .5 * exp(-abs(z) * 7.);
  }
  // 4: the big one lands, and there is only light
  float e = t - 5.35;
  if (e > 0.) { vec2 k = p - vec2(0., -.42); float a = atan(k.y, k.x); float ray = pow(noise(vec2(a * 5., t * .8)) * .6 + noise(vec2(a * 13., 4. - t)) * .5, 2.);
    c += (GOLD * .8 + .5) * (e * 3. / (length(k) * 2. + .15) + ray * e * 5.); c = mix(c, vec3(1., .97, .9), ss(.25, .6, e)); }
  c = 1. - exp(-c * 1.35);
  gl_FragColor = vec4(pow(c, vec3(.88)), 1.);
}`
/** the sky is soft, so it is worked out small; what is put on at full size is the grain, which is what the eye goes by */
const LAY = 'precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform float uT; float h1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } void main(){ vec3 c = texture2D(uMap, vUv).rgb; c *= 1. - .44 * dot(vUv - .5, vUv - .5); c += (h1(gl_FragCoord.xy * .37 + uT) - .5) / 70.; gl_FragColor = vec4(c, 1.); }'
/** how many dots to work out: from here, and down when that is too much */
const [MOST, LEAST] = [720_000, 260_000]
/** inside the big picture: draws over all of it for as long as there is a sky to look at */
export function WishSky({ sky, warm, fps, lens }: { sky: Sky | null; fps: number; /** in the place where it happens: get ready while nothing is going on */ warm: boolean; lens: RefObject<THREE.WebGLRenderer | null> }) {
  const { gl } = useThree()
  useEffect(() => { lens.current = gl }, [gl, lens])
  const { scene, cam, m, lay, layer, to, pace } = useMemo(() => {
    const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uT: { value: 0 }, uRes: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false, toneMapped: false })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)
    quad.frustumCulled = false
    const scene = new THREE.Scene()
    scene.add(quad)
    const to = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false })
    const layer = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: LAY, uniforms: { uMap: { value: to.texture }, uT: { value: 0 } }, depthTest: false, depthWrite: false, toneMapped: false })
    const top = new THREE.Mesh(quad.geometry, layer)
    top.frustumCulled = false
    const lay = new THREE.Scene()
    lay.add(top)
    return { scene, cam: new THREE.Camera(), m, lay, layer, to, pace: { dots: MOST, slow: 0, was: 0, of: null as Sky | null } }
  }, [])
  useEffect(() => () => { to.dispose(); m.dispose(); layer.dispose() }, [to, m, layer])
  useEffect(() => {
    if (!warm) return
    const id = window.setTimeout(() => { void gl.compileAsync(scene, cam).catch(() => {}); void gl.compileAsync(lay, cam).catch(() => {}) }, 1500)
    return () => window.clearTimeout(id)
  }, [warm, gl, scene, lay, cam])
  useFrame(() => {
    if (!sky || sky.over) return
    m.uniforms.uT.value = Math.min(SKY, (performance.now() - sky.from) / 1000)
    // too slow for this machine: fewer dots, at once
    const now = performance.now()
    if (pace.of !== sky) Object.assign(pace, { of: sky, slow: 0, was: 0 })
    if (pace.was && now - pace.was > 1400 / fps && ++pace.slow > 5) { pace.dots = Math.max(LEAST, pace.dots * 0.62); pace.slow = 0 }
    pace.was = now
    const res = gl.getDrawingBufferSize(m.uniforms.uRes.value as THREE.Vector2)
    const k = Math.min(1, Math.sqrt(pace.dots / (res.x * res.y)))
    res.set(Math.round(res.x * k), Math.round(res.y * k))
    if (to.width !== res.x || to.height !== res.y) to.setSize(res.x, res.y)
    layer.uniforms.uT.value = m.uniforms.uT.value
    const [was, auto] = [gl.getRenderTarget(), gl.autoClear]
    gl.autoClear = false
    gl.setRenderTarget(to)
    gl.render(scene, cam)
    gl.setRenderTarget(null)
    gl.render(lay, cam)
    gl.autoClear = auto
    gl.setRenderTarget(was)
  }, 6)
  return null
}
const HUE = { 3: '#5fb4ff', 4: '#c98aff', 5: '#ffc648' }
/** broken off along these lines, never the same way twice running */
const EDGES = ['polygon(8% 0,62% 4%,54% 26%,78% 40%,60% 58%,88% 84%,46% 100%,0 82%)', 'polygon(30% 0,100% 10%,92% 62%,70% 54%,58% 82%,40% 66%,18% 96%,12% 40%)', 'polygon(0 24%,38% 30%,52% 4%,86% 0,100% 58%,76% 72%,82% 100%,20% 92%)', 'polygon(14% 8%,48% 0,60% 20%,96% 28%,84% 90%,52% 78%,36% 100%,4% 60%)']
const DRY = l('有用的：0 件', 'Useful things so far: 0')
export function Wish({ n, all, sky, pic, ding, onSky, onMore, onClose }: { n: number; all: Find[]; sky: Sky; pic: (id: Find['id']) => string; ding: (s: Sound) => void; /** the sky is up, or done with */ onSky: (on: boolean) => void; onMore: () => void; onClose: () => void }) {
  const { t } = useLocale()
  const calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  /** -1 the sky; 0–9 one at a time; 10 all of them */
  const [at, setAt] = useState(calm ? 10 : -1)
  const [opened, setOpened] = useState(false)
  const down = (i: number) => { sky.over = true; setAt(i) }
  useEffect(() => {
    if (at >= 0) { sky.over = true; return }
    const cue = ([[1.35, 'launch'], [2.35, 'mark'], [3.05, 'gold'], [5.3, 'boom']] as const).map(([s, d]) => window.setTimeout(() => ding(d), s * 1000))
    const end = window.setTimeout(() => down(0), SKY * 1000)
    return () => { cue.forEach(clearTimeout); clearTimeout(end) }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [at])
  useEffect(() => {
    if (at >= 0 && at < 10) ding(all[at].tier === 5 ? 'gold' : all[at].tier === 4 ? 'loot' : 'pop')
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [at])
  useEffect(() => { onSky(at < 0); return () => onSky(true) }, [at < 0]) // oxlint-disable-line react-hooks/exhaustive-deps
  const open = () => { if (!opened) { setOpened(true); ding('miss') } }
  const step = () => (at < 10 ? down(at + 1) : opened ? onMore() : open())
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (!e.repeat && ['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); step() } }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  })
  const cut = (i: number) => EDGES[(i * 3 + n) % 4]
  const piece = (f: Find) => f.tier < 5 || (at === 10 && opened)
  const stars = (f: Find) => <span className="wish-stars" aria-label={`${f.tier}`}>{Array.from({ length: f.tier }, (_, i) => <svg key={i} viewBox="0 0 24 24" style={{ animationDelay: `${0.35 + i * 0.09}s` }}><path d="m12 2 3 7 7 .6-5.400 4.700L18.400 22 12 17.800 5.600 22l1.800-7.700L2 9.600 9 9Z" /></svg>)}</span>
  const f = at >= 0 && at < 10 ? all[at] : null
  // the good one first, then purple, then the rest
  const row = useMemo(() => all.map((f, i) => ({ f, i })).sort((a, b) => b.f.tier - a.f.tier), [all])
  const best = all.find((x) => x.tier === 5)!
  return (
    <div className={`wish ${at < 0 ? 'sky' : at < 10 ? 'one' : 'all'}`} role="dialog" aria-label={t(l('十连抽', 'Ten at once'))} onClick={at < 10 ? step : undefined}>
      {at < 10 && <button className="wish-skip" onClick={(e) => { e.stopPropagation(); down(10); ding('loot') }}>{t(l('跳过', 'Skip'))}</button>}
      {f && (
        <div key={at} className={`wish-one t${f.tier}`} style={{ '--h': HUE[f.tier] } as React.CSSProperties}>
          <i className="wish-rays" /><i className="wish-ring" />
          <span className="wish-pic"><img src={pic(f.id)} alt="" style={piece(f) ? { clipPath: cut(at) } : undefined} /></span>
          <div className="wish-name"><b>{t(f.name)}</b>{stars(f)}</div>
          <small>{at + 1} / 10</small>
        </div>
      )}
      {at === 10 && (
        <>
          <ol className="wish-row">
            {row.map(({ f, i }, k) => (
              <li key={i} className={`t${f.tier} ${f.tier === 5 && opened ? 'broke' : ''}`} style={{ '--h': HUE[f.tier], animationDelay: `${k * 55}ms` } as React.CSSProperties}>
                <img src={pic(f.id)} alt="" style={piece(f) ? { clipPath: cut(i) } : undefined} />
                <b>{t(f.tier === 5 && opened ? f.after : f.name)}</b>
                {f.tier === 5 && !opened ? <button onClick={open}>{t(f.open)}</button> : stars(f)}
              </li>
            ))}
          </ol>
          <p className="wish-say" role="status">{opened && best.tier === 5 ? t(best.say) : ' '}</p>
          <div className="wish-foot">
            <button onClick={onMore}>{t(l('再来十连', 'Ten more'))}</button>
            <button onClick={onClose}>{t(l('不抽了', 'Enough'))}</button>
            <small>{t(l(`第 ${n} 次十连 · `, `Call ${n} · `))}{t(DRY)}</small>
          </div>
        </>
      )}
    </div>
  )
}
