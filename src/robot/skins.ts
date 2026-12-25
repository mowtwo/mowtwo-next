import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { SkinId } from './ids'

/**
 * One robot, four faces. "mowtwo" sounds like 猫兔 (cat, rabbit); its maker was born in a
 * year of the tiger; and as a Gemini it turns round to show another face.
 *
 * They all share the Blender mask (m2-mask.glb). A skin removes its antennas, adds machined
 * parts built here, and repaints it. Every part has an `out`, so new parts take part in the
 * site's explode / reassemble animation like the original ones.
 */
export { SKIN_IDS, type SkinId } from './ids'
export type Finish = 'shell' | 'trim' | 'dark' | 'glow' | 'accent'
type V3 = [number, number, number]
export type Extra = { name: string; geo: THREE.BufferGeometry; finish: Finish; at: V3; rot?: V3; out: V3; /** ears twitch about their root */ ear?: 1 | -1 }
export type Skin = { id: string; shell: string; trim: string; dark: string; accent: string; eye: string; /** painted markings: 0 none, 1 tabby, 2 tiger stripes */ marks: number; hide: string[]; extras: Extra[] }

/** where each part flies to in the exploded view (model space, ~units) */
export const EXPLODE: Record<string, V3> = {
  Helmet: [0, 0.05, 0.25],
  Visor: [0, -0.05, 0.7],
  Skull: [0, 0, -1.0],
  Cheek_L: [-1.0, -0.1, -0.1],
  Cheek_R: [1.0, -0.1, -0.1],
  Antenna_L: [-0.55, 0.75, 0],
  Antenna_C: [0, 1.0, 0],
  Antenna_R: [0.55, 0.75, 0],
  Eye_L: [-0.25, 0, 1.05],
  Eye_R: [0.25, 0, 1.05],
}

export const ANTENNAS = ['Antenna_C', 'Antenna_L', 'Antenna_R']
export type P2 = [number, number]

/** a bevelled plate cut from an outline, the same hard edges as the Blender parts */
export function plate(points: P2[], depth: number, bevel = 0.03, holes: P2[][] = []) {
  const s = new THREE.Shape(points.map((p) => new THREE.Vector2(...p)))
  for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(...p))))
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 })
  g.translate(0, 0, -depth / 2 + bevel)
  return g
}
const flip = (pts: P2[], s: number): P2[] => (s > 0 ? pts : pts.map(([x, y]) => [-x, y] as P2).reverse())
const both = (f: (s: 1 | -1) => Extra[]) => [...f(1), ...f(-1)]
const side = (s: number) => (s > 0 ? 'R' : 'L')
/** hollow the plate back toward the front so ears cup forward */
function cup(g: THREE.BufferGeometry, k: number) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - k * p.getX(i) * p.getX(i))
  g.computeVertexNormals()
  return g
}

/* cat: tall sharp ears, slit pupils, blade whiskers */
const cat = (): Extra[] => [
  ...both((s) => {
    const at: V3 = [s * 0.7, 0.72, -0.22]
    const rot: V3 = [-0.08, s * 0.22, -s * 0.16]
    const out: V3 = [s * 0.55, 0.8, 0]
    const ear = s
    return [
      { name: `Ear_${side(s)}`, geo: cup(plate(flip([[-0.34, 0.02], [-0.3, -0.16], [0.26, -0.3], [0.33, -0.12], [0.16, 0.78], [0.06, 0.84]], s), 0.24, 0.035), 0.12), finish: 'shell', at, rot, out, ear },
      { name: `EarIn_${side(s)}`, geo: plate(flip([[-0.18, 0.06], [0.17, -0.08], [0.1, 0.56]], s), 0.05, 0.012), finish: 'dark', at: [at[0], at[1], at[2] + 0.115], rot, out: [out[0], out[1], 0.25], ear },
      { name: `EarLine_${side(s)}`, geo: mergeGeometries([plate(flip([[-0.1, 0.085], [-0.055, 0.07], [0.09, 0.43], [0.085, 0.49]], s), 0.03, 0.006), plate(flip([[0.02, 0.045], [0.065, 0.03], [0.11, 0.3], [0.1, 0.35]], s), 0.03, 0.006)]), finish: 'glow', at: [at[0], at[1], at[2] + 0.15], rot, out: [out[0], out[1], 0.45], ear },
      ...[0, 1, 2].map((i): Extra => ({ name: `Whisker_${side(s)}${i}`, geo: plate(flip([[0, -0.028], [0.62 - Math.abs(i - 1) * 0.1, 0], [0, 0.028]], s), 0.035, 0.008), finish: i === 1 ? 'glow' : 'trim', at: [s * 0.93, -0.42 - i * 0.15, 0.03], rot: [0, s * 0.5, s * (0.2 - i * 0.17)], out: [s * 1.1, 0.12 - i * 0.12, 0.3] })),
    ]
  }),
  { name: 'Nose', geo: plate([[-0.075, 0.035], [-0.05, 0.055], [0.05, 0.055], [0.075, 0.035], [0, -0.055]], 0.06, 0.012), finish: 'glow', at: [0, -0.62, 0.2], out: [0, -0.1, 1.2] },
]

/* rabbit: long two-piece ears on hinges, one of them folded, and front teeth */
const rabbit = (): Extra[] => [
  ...both((s) => {
    const folded = s > 0
    const tilt = -s * 0.1
    const at: V3 = [s * 0.44, 0.78, -0.24]
    const out: V3 = [s * 0.4, 1.0, 0]
    const ear = s
    const hinge = new THREE.Vector3(0, 0.72, 0).applyEuler(new THREE.Euler(-0.05, 0, tilt)).add(new THREE.Vector3(...at))
    const top: V3 = hinge.toArray() as V3
    const topRot: V3 = folded ? [0.28, 0, -s * 1.95] : [-0.02, 0, tilt * 0.6]
    const lower: P2[] = [[-0.13, -0.3], [0.13, -0.3], [0.2, 0.1], [0.19, 0.64], [-0.19, 0.64], [-0.2, 0.1]]
    const upper: P2[] = [[-0.185, 0.07], [0.185, 0.07], [0.2, 0.42], [0.12, 0.74], [0.03, 0.84], [-0.03, 0.84], [-0.12, 0.74], [-0.2, 0.42]]
    return [
      { name: `EarLow_${side(s)}`, geo: plate(lower, 0.2, 0.035), finish: 'shell', at, rot: [-0.05, 0, tilt], out, ear },
      { name: `EarLowIn_${side(s)}`, geo: plate([[-0.075, -0.1], [0.075, -0.1], [0.105, 0.12], [0.1, 0.56], [-0.1, 0.56], [-0.105, 0.12]], 0.04, 0.01), finish: 'accent', at: [at[0], at[1], at[2] + 0.1], rot: [-0.05, 0, tilt], out: [out[0], out[1], 0.25], ear },
      { name: `Hinge_${side(s)}`, geo: mergeGeometries([new THREE.CylinderGeometry(0.075, 0.075, 0.44, 20).rotateZ(Math.PI / 2), new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20).rotateZ(Math.PI / 2).translate(0.22, 0, 0), new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20).rotateZ(Math.PI / 2).translate(-0.22, 0, 0)]), finish: 'trim', at: top, rot: [0, 0, tilt], out: [s * 0.55, 1.25, 0.1], ear },
      { name: `EarTop_${side(s)}`, geo: plate(upper, 0.17, 0.032), finish: 'shell', at: top, rot: topRot, out: [s * 0.7, 1.55, 0], ear },
      { name: `EarTopIn_${side(s)}`, geo: plate([[-0.095, 0.15], [0.095, 0.15], [0.105, 0.42], [0.04, 0.68], [-0.04, 0.68], [-0.105, 0.42]], 0.04, 0.01), finish: 'accent', at: [top[0], top[1], top[2] + 0.085], rot: topRot, out: [s * 0.7, 1.55, 0.25], ear },
      { name: `Tooth_${side(s)}`, geo: plate([[-0.062, 0.1], [0.062, 0.1], [0.062, -0.09], [0.04, -0.12], [-0.04, -0.12], [-0.062, -0.09]], 0.07, 0.014), finish: 'shell', at: [s * 0.075, -0.86, 0.24], out: [s * 0.15, -0.3, 1.0] },
      { name: `Blush_${side(s)}`, geo: new THREE.CylinderGeometry(0.085, 0.085, 0.05, 6).rotateX(Math.PI / 2), finish: 'glow', at: [s * 0.72, -0.72, 0.1], rot: [0.15, s * 0.6, 0], out: [s * 0.9, -0.3, 0.5] },
    ]
  }),
  { name: 'Nose', geo: plate([[-0.06, 0.03], [-0.03, 0.05], [0.03, 0.05], [0.06, 0.03], [0, -0.045]], 0.06, 0.012), finish: 'glow', at: [0, -0.62, 0.2], out: [0, -0.1, 1.2] },
]

/* tiger: round heavy ears, stripes, fangs, and the king character as its crest */
export const arc = (r: number, a0: number, a1: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * r, Math.sin(a) * r] })
const bar = (x: number, y: number, w: number, h: number) => plate([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], 0.04, 0.008)
const tiger = (): Extra[] => [
  ...both((s) => {
    const at: V3 = [s * 0.76, 0.74, -0.26]
    const rot: V3 = [-0.06, s * 0.25, -s * 0.42]
    const out: V3 = [s * 0.6, 0.7, 0]
    const ear = s
    return [
      { name: `Ear_${side(s)}`, geo: plate([...arc(0.36, -0.35, Math.PI + 0.35), [-0.2, -0.3], [0.2, -0.3]], 0.26, 0.045), finish: 'shell', at, rot, out, ear },
      { name: `EarRim_${side(s)}`, geo: plate([...arc(0.27, 0.05, Math.PI - 0.05), ...arc(0.2, Math.PI - 0.05, 0.05)], 0.05, 0.012), finish: 'dark', at: [at[0], at[1], at[2] + 0.13], rot, out: [out[0], out[1], 0.25], ear },
      { name: `EarIn_${side(s)}`, geo: plate([...arc(0.15, 0, Math.PI), [-0.1, -0.08], [0.1, -0.08]], 0.05, 0.012), finish: 'trim', at: [at[0], at[1], at[2] + 0.13], rot, out: [out[0], out[1], 0.4], ear },
      { name: `Fang_${side(s)}`, geo: new THREE.ConeGeometry(0.062, 0.3, 4).rotateY(Math.PI / 4).rotateX(Math.PI), finish: 'trim', at: [s * 0.2, -0.86, 0.22], rot: [0.05, 0, s * 0.08], out: [s * 0.3, -0.35, 0.9] },
      ...[0, 1].map((i): Extra => ({ name: `Ruff_${side(s)}${i}`, geo: plate(flip([[0, 0.14], [0.36 - i * 0.05, -0.02], [0.02, -0.14]], s), 0.12, 0.025), finish: i ? 'dark' : 'shell', at: [s * 0.96, -0.4 - i * 0.27, -0.28], rot: [0, s * 0.35, -s * (0.1 + i * 0.22)], out: [s * 1.2, -0.05 - i * 0.2, 0] })),
    ]
  }),
  { name: 'Crest', geo: plate([[-0.27, 0.2], [-0.2, 0.28], [0.2, 0.28], [0.27, 0.2], [0.2, -0.22], [0, -0.36], [-0.2, -0.22]], 0.12, 0.025), finish: 'dark', at: [0, 0.6, 0.02], rot: [-0.1, 0, 0], out: [0, 1.0, 0.1] },
  { name: 'King', geo: mergeGeometries([bar(0, 0.16, 0.13, 0.02), bar(0, 0.02, 0.1, 0.02), bar(0, -0.12, 0.13, 0.02), bar(0, 0.02, 0.02, 0.13)]), finish: 'glow', at: [0, 0.605, 0.085], rot: [-0.1, 0, 0], out: [0, 1.0, 0.5] },
]

const STRIPES = /* glsl */ `
  float ax = abs(p.x);
  float m = 0.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float y0 = 0.62 - fi * 0.33;
    float reach = 0.42 + 0.1 * mod(fi, 2.0) + 0.05 * fi;
    float w = 0.075 * smoothstep(reach, 1.05, ax);
    m = max(m, 1.0 - smoothstep(w - 0.008, w + 0.008, abs(p.y - y0 - (ax - 0.8) * (0.42 - fi * 0.16) - 0.02 * sin(ax * 14.0 + fi))));
  }
  return m * step(0.44, ax);`
const TABBY = /* glsl */ `
  float ax = abs(p.x);
  float m = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float w = 0.035 * smoothstep(0.35 + fi * 0.12, 0.95, p.y + 0.18);
    m = max(m, 1.0 - smoothstep(w - 0.006, w + 0.006, abs(ax - 0.34 - fi * 0.19 - (p.y - 0.4) * 0.16)));
  }
  return m * step(0.12, p.y);`

let cache: Record<SkinId, Skin> | undefined
export const skins = () =>
  (cache ??= {
    m2: { id: 'm2', shell: '#dcebf2', trim: '#8ea5b1', dark: '#0a0f17', accent: '#8ea5b1', eye: '#5fe6ff', marks: 0, hide: [], extras: [] },
    cat: { id: 'cat', shell: '#475069', trim: '#c7ccd8', dark: '#0b0d14', accent: '#8b94ab', eye: '#74ff5e', marks: 1, hide: ANTENNAS, extras: cat() },
    rabbit: { id: 'rabbit', shell: '#fbf4f4', trim: '#d9b9bf', dark: '#1a0f16', accent: '#ff9db0', eye: '#ff5c8a', marks: 0, hide: ANTENNAS, extras: rabbit() },
    tiger: { id: 'tiger', shell: '#ff8a1e', trim: '#fff1d8', dark: '#17110f', accent: '#17110f', eye: '#ffd23d', marks: 2, hide: ANTENNAS, extras: tiger() },
  })

export type Paint = { accent: { value: THREE.Color }; kind: { value: number }; amount: { value: number } }
export const newPaint = (skin?: Skin): Paint => ({ accent: { value: new THREE.Color(skin?.accent ?? '#000') }, kind: { value: skin?.marks ?? 0 }, amount: { value: 1 } })

/**
 * Paint markings by position (the mask has no UVs). Both patterns live in one shader and a
 * uniform picks, so changing faces never compiles anything.
 */
export function paintMarks(mat: THREE.Material, paint: Paint) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uAccent = paint.accent
    shader.uniforms.uKind = paint.kind
    shader.uniforms.uMarks = paint.amount
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMask;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMask = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMask;\nuniform vec3 uAccent;\nuniform float uKind;\nuniform float uMarks;\nfloat tabby(vec3 p) {${TABBY}\n}\nfloat stripes(vec3 p) {${STRIPES}\n}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uKind > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, uAccent, (uKind > 1.5 ? stripes(vMask) : tabby(vMask)) * uMarks);')
  }
  mat.customProgramCacheKey = () => 'mask-marks'
}
