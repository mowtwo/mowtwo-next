import { useFrame, useThree } from '@react-three/fiber'
import { type RefObject, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GROVE, ISLE, LOCALS, shore, SURFACE } from '../deep'
import type { Game } from '../game'
import { rock, solid } from '../shape'
import { Chatter, type Move, One, shake } from './cast'
import { block, bone, INK, pair, prism, put, torus } from './person'
import { limb, o, rnd, type Tide } from './Reef'
import { box, flat, type G, Lit, painted, Solid, Spin, type V3 } from './shared'

/** Where the water ends. An island that is somebody's back, a boat, a duck, and a great deal of sky. */
const PI = Math.PI
const [IX, IZ, R] = [ISLE.x, ISLE.z, ISLE.r]
const up = (x: number, z: number) => shore(x, z) - 0.02

/** the skin of the water: a bright ceiling from below, a sea from above */
function Skin({ tide, above }: { tide: Tide; above: RefObject<boolean> }) {
  const [top, under] = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)]
  useFrame(() => { if (top.current) top.current.visible = above.current; if (under.current) under.current.visible = !above.current })
  const paint = (size: string, body: string) => (s: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, tide)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = (modelMatrix * vec4(position, 1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea; uniform float uT; uniform sampler2D uNet;').replace('#include <color_fragment>', `vec2 q = vSea.xz; float n = texture2D(uNet, q * SCALE + vec2(uT * .011, uT * .006)).r + texture2D(uNet, q * SCALE * 1.37 - vec2(uT * .008, -uT * .013)).r;\n${body}`.replaceAll('SCALE', size))
  }
  return (
    <>
      <mesh ref={top} position={[0, SURFACE, 0]} rotation={flat}><planeGeometry args={[156, 156]} /><meshBasicMaterial toneMapped={false} onBeforeCompile={paint('.15', `
        float d = length(q - vec2(${IX.toFixed(1)}, ${IZ.toFixed(1)})) - ${R.toFixed(1)};
        vec3 c = mix(vec3(.012, .2, .42), vec3(.1, .62, .66), smoothstep(8.5, .4, d + n * .8));
        vec3 eye = normalize(cameraPosition - vSea);
        c = mix(c, vec3(.55, .8, .92), pow(1. - max(eye.y, 0.), 5.) * .6);
        float away = smoothstep(46., 6., length(cameraPosition - vSea));
        c *= 1. - .16 * smoothstep(.25, 0., n) * away;
        c += vec3(.5, .55, .5) * smoothstep(.62, 1.1, n) * .3 * away;
        float edge = d - 1.05 - sin(uT * .8 + q.x * .7 + q.y * .5) * .16;
        c = mix(c, vec3(.96, 1., .98), smoothstep(.42 + n * .3, .1, abs(edge)) * .85);
        diffuseColor.rgb = c;`)} /></mesh>
      <mesh ref={under} position={[0, SURFACE, 0]} rotation={[PI / 2, 0, 0]}><planeGeometry args={[156, 156]} /><meshBasicMaterial toneMapped={false} onBeforeCompile={paint('.06', `
        float open = smoothstep(19., 2., length(q - cameraPosition.xz));
        diffuseColor.rgb = mix(vec3(.05, .42, .56), vec3(.5, .95, .95), open * .8) + vec3(.5, .62, .55) * n * (.22 + open * .55);`)} /></mesh>
    </>
  )
}
const ground = () => {
  const [rings, n] = [14, 40]
  const [pos, col, idx] = [[] as number[], [] as number[], [] as number[]]
  const c = new THREE.Color()
  const [grass, moss, sand, wet] = ['#6fb850', '#4f9f50', '#e2c88c', '#c2a368'].map((q) => new THREE.Color(q))
  for (let i = 0; i <= rings; i++) for (let k = 0; k <= n; k++) {
    const a = (k / n) * PI * 2
    const r = (i / rings) * (R + 1.3)
    const [x, z] = [IX + Math.cos(a) * r, IZ + Math.sin(a) * r]
    pos.push(x, up(x, z), z)
    const edge = r + Math.sin(a * 5) * 0.35 + Math.sin(a * 3 + 1) * 0.3
    c.copy(rnd(i * 9 + k) > 0.5 ? grass : moss).lerp(sand, THREE.MathUtils.smoothstep(edge, 3.9, 4.6)).lerp(wet, THREE.MathUtils.smoothstep(edge, 6.3, 6.9))
    col.push(c.r, c.g, c.b)
    if (i < rings && k < n) { const q = i * (n + 1) + k; idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
/** what you see on the way up: a shell the size of a house */
const belly = (): G[] => {
  const g = new THREE.SphereGeometry(1, 30, 9, 0, PI * 2, PI / 2, PI / 2)
  const out: G[] = [put(g, '#8a9a68', [IX, SURFACE - 0.25, IZ], [R + 1.05, 3.7, R + 1.05])]
  const plateAt = (a: number, k: number, s: number, c: string) => { const [t, r] = [k * PI * 0.5, R + 1.05]; out.push(put(prism(s, s * 0.94, 0.3, 6), c, [IX + Math.cos(a) * Math.sin(t) * r, SURFACE - 0.25 - Math.cos(t) * 3.7, IZ + Math.sin(a) * Math.sin(t) * r], [1, 1, 1], [Math.sin(a) * t * -0.62, 0, Math.cos(a) * t * 0.62])) }
  plateAt(0, 0, 1.75, '#c8c48a')
  for (let i = 0; i < 6; i++) plateAt(i * 1.047, 0.46, 1.65, i % 2 ? '#b4b47c' : '#d0ca92')
  for (let i = 0; i < 12; i++) plateAt(i * 0.5236 + 0.26, 0.8, 1.35, i % 2 ? '#93a06a' : '#a8ac78')
  // the rim, scute by scute, with weed hanging from it
  for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; const r = R + 1.05; out.push(put(block(1.75, 0.55, 0.75, 0.12), i % 2 ? '#6f8a56' : '#7d9660', [IX + Math.cos(a) * r, SURFACE - 0.42, IZ + Math.sin(a) * r], 1, [0, PI / 2 - a, 0])); if (i % 2) out.push(bone('#4f9a5c', [IX + Math.cos(a) * r, SURFACE - 0.6, IZ + Math.sin(a) * r], [IX + Math.cos(a) * r * 1.02, SURFACE - 1.6 - rnd(i) * 1.6, IZ + Math.sin(a) * r], 0.1, 0.02)) }
  out.push(bone('#7fa06a', [IX, SURFACE - 0.8, IZ - R - 0.6], [IX + 0.3, SURFACE - 1.1, IZ - R - 2.6], 0.6, 0.08))
  return out
}
const flipper = (s: number, front: boolean): G[] => { const l = front ? 5.2 : 2.9; return [put(solid([[0, 0.3, 0.9], [0, -0.3, 0.9], [0, 0.3, -0.9], [0, -0.3, -0.9], [s * l * 0.55, 0.12, 0.7], [s * l * 0.6, -0.1, -1.3], [s * l, 0, front ? -2.1 : -1.2], [s * l * 0.9, 0.05, -0.8]]), '#86a86e'), ...[0.25, 0.45, 0.66].map((k, i) => put(prism(0.42 - i * 0.08, 0.42 - i * 0.08, 0.14, 6), '#6b8c58', [s * l * k, 0.24 - k * 0.2, -0.1 - k * 0.8]))] }
const head = (): G[] => [
  bone('#8fb276', [0, -0.55, -2.4], [0, -0.1, -0.3], 1.25, 0.95), put(new THREE.SphereGeometry(1, 18, 12), '#94b87a', [0, 0.35, 0.35], [1.12, 0.98, 1.35]), put(solid([[0.6, 0.35, 1.4], [-0.6, 0.35, 1.4], [0.72, -0.1, 1.1], [-0.72, -0.1, 1.1], [0, 0.42, 1.95], [0, -0.12, 1.85], [0.5, 0.75, 0.9], [-0.5, 0.75, 0.9]]), '#a4c488'), bone('#5a7648', [-0.62, 0.02, 1.35], [0.62, 0.02, 1.35], 0.035, 0.035), ...pair((s) => [o('#5a7648', [s * 0.2, 0.42, 1.86], 0.05), put(torus(0.36, 0.09), '#6b8c58', [s * 0.86, 0.62, 0.86], 1, [0, s * 0.95, 0]), ...[0, 1, 2].map((i) => bone('#6b8c58', [s * (0.7 + i * 0.07), 0.98 - i * 0.05, 0.4 + i * 0.25], [s * (0.95 + i * 0.05), 1.06 - i * 0.06, 0.3 + i * 0.3], 0.07, 0.05))]), ...[[0, 1.2, 0.1, 0.4], [0.5, 1.06, -0.3, 0.28], [-0.5, 1.06, -0.3, 0.28]].map(([x, y, z, r]) => put(prism(r, r * 1.1, 0.12, 6), '#6b8c58', [x, y, z], 1, [z * 0.4, 0, -x * 0.6])),
  // someone small has chosen the top of it to live on
  put(prism(0.2, 0.2, 0.05, 8), '#e8503a', [0.1, 1.46, 0.1]), bone('#8a5e3c', [0.1, 1.24, 0.1], [0.1, 1.46, 0.1], 0.03, 0.03),
]
const eyes = (): G[] => pair((s) => [o('#fff6d8', [s * 0.86, 0.62, 0.86], 0.3), o('#c87a2a', [s * 0.98, 0.62, 0.98], 0.2), o(INK, [s * 1.07, 0.62, 1.06], [0.09, 0.14, 0.09])])
const lids = (): G[] => pair((s) => [o('#86a86e', [s * 0.89, 0.62, 0.89], 0.33), bone('#5a7648', [s * 1.18, 0.55, 0.78], [s * 0.86, 0.53, 1.2], 0.03, 0.03)])

const palm = (): G[] => {
  const [x, z] = [GROVE[0].x, GROVE[0].z]
  const y = up(x, z)
  const at = (u: number): V3 => [x + u * u * 1.5, y + u * 4.4, z + u * 0.5]
  const [tx, ty, tz] = at(1)
  return [
    ...Array.from({ length: 11 }, (_, i) => { const p = at(i / 11); return [bone(i % 2 ? '#a87c4e' : '#96693e', p, at((i + 1) / 11), 0.24 - i * 0.009, 0.19 - i * 0.008), put(torus(0.215 - i * 0.008, 0.035), '#7a5432', p, 1, [PI / 2, 0.15, 0])] }).flat(),
    ...Array.from({ length: 9 }, (_, i) => { const a = i * 0.698 + 0.2; const lift = i % 2 ? 0.55 : 0.9; const out: G[] = []; for (let k = 0; k < 5; k++) { const p = (u: number): V3 => [tx + Math.cos(a) * u * 2.7, ty + Math.sin(u * 2.5) * lift - u * u * 1.35, tz + Math.sin(a) * u * 2.7]; const [q0, q1] = [p(k / 5), p((k + 1) / 5)]; const w = [0.2, 0.42, 0.46, 0.36, 0.2, 0.02]; const [nx, nz] = [-Math.sin(a), Math.cos(a)]; out.push(put(solid([[q0[0], q0[1] + 0.06, q0[2]], [q1[0], q1[1] + 0.06, q1[2]], ...[-1, 1].flatMap((s): V3[] => [[q0[0] + nx * s * w[k], q0[1] - 0.16, q0[2] + nz * s * w[k]], [q1[0] + nx * s * w[k + 1], q1[1] - 0.16, q1[2] + nz * s * w[k + 1]]])]), (i + k) % 2 ? '#4aa850' : '#62bc58')) } return out }).flat(),
    ...[0, 1, 2].map((i) => o(i ? '#6a4426' : '#7e9a3a', [tx + Math.cos(i * 2.1) * 0.27, ty - 0.24, tz + Math.sin(i * 2.1) * 0.27], [0.19, 0.22, 0.19])),
  ]
}
/** a chair nobody lies in, a fire nobody lit, and three letters in stone */
const camp = (): G[] => {
  const on = (x: number, z: number, y: number): V3 => [x, up(x, z) + y, z]
  const [cx, cz] = [GROVE[2].x, GROVE[2].z]
  const [fx, fz] = [GROVE[3].x, GROVE[3].z]
  const y = up(cx, cz)
  const letters = ['111100111001111', '111101101101111', '111100111001111']
  return [
    ...pair((s) => [bone('#b07a48', [cx + s * 0.36, y + 0.36, cz + 0.95], [cx + s * 0.36, y + 0.36, cz - 0.35], 0.045, 0.045), bone('#b07a48', [cx + s * 0.36, y + 0.36, cz - 0.3], [cx + s * 0.36, y + 1.05, cz - 0.95], 0.045, 0.045), ...[0.8, -0.25].map((d) => bone('#b07a48', [cx + s * 0.36, y, cz + d], [cx + s * 0.36, y + 0.36, cz + d], 0.045, 0.045))]),
    ...Array.from({ length: 9 }, (_, i) => { const k = i / 8; const back = k < 0.42; const u = back ? k / 0.42 : (k - 0.42) / 0.58; return put(box, i % 2 ? '#ffffff' : '#e8584a', back ? [cx, y + 1.02 - u * 0.6, cz - 0.92 + u * 0.58] : [cx, y + 0.42, cz - 0.24 + u * 1.12], [0.72, 0.05, 0.17], [back ? 0.82 : 0, 0, 0]) }),
    bone('#f4efe4', [cx + 0.8, y, cz - 0.7], [cx + 0.62, y + 2.4, cz - 0.6], 0.045, 0.04), ...Array.from({ length: 10 }, (_, i) => { const [a, b] = [(i / 10) * PI * 2, ((i + 1) / 10) * PI * 2]; const p: V3 = [cx + 0.6, y + 2.5, cz - 0.58]; const q = (t: number): V3 => [p[0] + Math.cos(t) * 1.35 - 0.06, p[1] - 0.48, p[2] + Math.sin(t) * 1.35]; const [m, n] = [q(a), q(b)]; return put(solid([p, m, n, [p[0], p[1] - 0.05, p[2]], [m[0], m[1] - 0.04, m[2]], [n[0], n[1] - 0.04, n[2]]]), i % 2 ? '#ffffff' : '#ff9a3c') }),
    // half a coconut with a straw in it
    put(prism(0.16, 0.16, 0.36, 8), '#b07a48', on(cx - 0.75, cz + 0.4, 0.18)), o('#6a4426', on(cx - 0.75, cz + 0.4, 0.44), [0.13, 0.12, 0.13]), bone('#ff6a8a', on(cx - 0.75, cz + 0.4, 0.46), on(cx - 0.68, cz + 0.42, 0.74), 0.014, 0.014),
    ...Array.from({ length: 9 }, (_, i) => put(rock, i % 2 ? '#9aa0a4' : '#80888e', on(fx + Math.cos(i * 0.698) * 0.5, fz + Math.sin(i * 0.698) * 0.5, 0.05), [0.16, 0.13, 0.15], [i, i, 0])), ...[0, 1, 2, 3].map((i) => bone('#5a3c26', on(fx + Math.cos(i * 1.57) * 0.34, fz + Math.sin(i * 1.57) * 0.34, 0.06), on(fx - Math.cos(i * 1.57) * 0.05, fz - Math.sin(i * 1.57) * 0.05, 0.42), 0.055, 0.04)),
    ...letters.flatMap((l, k) => [...l].flatMap((c, i) => { const [x, z] = [IX + 2.2 + k * 0.98 + (i % 3) * 0.27, IZ + 2.5 + Math.floor(i / 3) * 0.3]; return c === '1' ? [put(rock, i % 2 ? '#f0ece0' : '#dcd4c4', on(x, z, 0.03), [0.14, 0.08, 0.14], [0, i, 0])] : [] })),
    // a castle, somebody's best work so far
    ...[[0, 0, 0.42, 0.24], [0.42, 0.1, 0.28, 0.15], [-0.4, 0.14, 0.3, 0.15], [0.05, 0.42, 0.22, 0.13]].flatMap(([a, b, h, r]) => [put(prism(r * 0.82, r, h, 9), '#ecd096', on(-9 + a, 3 + b, h / 2)), put(prism(0.01, r * 0.8, r * 1.2, 9), '#e2c284', on(-9 + a, 3 + b, h + r * 0.5))]), bone('#e8584a', on(-9, 3, 0.68), on(-9, 3, 0.98), 0.012, 0.012), put(box, '#e8584a', on(-8.92, 3, 0.94), [0.16, 0.1, 0.015]),
    // the bottle, and what grows on an island
    put(prism(0.1, 0.1, 0.3, 9), '#8adcc0', on(-8.4, 5, 0.11), 1, [1.35, 0, 0.5]), bone('#8adcc0', on(-8.33, 5.15, 0.14), on(-8.28, 5.27, 0.18), 0.045, 0.04), put(prism(0.05, 0.05, 0.22, 7), '#fff6dc', on(-8.4, 5, 0.11), 1, [1.35, 0, 0.5]),
    ...Array.from({ length: 34 }, (_, i) => { const [a, r] = [i * 2.4, Math.sqrt(rnd(i)) * 4]; const [x, z] = [IX + Math.cos(a) * r, IZ + Math.sin(a) * r]; return i % 4 ? [0, 1, 2].map((k) => bone(k % 2 ? '#8ad45e' : '#4f9e4c', on(x, z, 0), on(x + (rnd(i + k) - 0.5) * 0.3, z + (rnd(i * 2 + k) - 0.5) * 0.3, 0.24 + rnd(i + k * 0.4) * 0.14), 0.03, 0.005)) : [bone('#4f9e4c', on(x, z, 0), on(x, z, 0.2), 0.014, 0.012), o(['#ff8ab0', '#ffe06a', '#ffffff'][i % 3], on(x, z, 0.23), [0.09, 0.05, 0.09]), o('#ffb03a', on(x, z, 0.26), 0.035)] }).flat(),
  ]
}
/* the three who live up here */
const ball = (): G[] => [put(rock, '#a89a86', [0, 0.1, 0], [0.55, 0.42, 0.5]), put(new THREE.SphereGeometry(0.36, 18, 13), '#f4efe2', [0, 0.82, 0]), ...[0, 1, 2].map((i) => put(torus(0.362, 0.008), '#b8ae98', [0, 0.82, 0], 1, [i * 1.05, i * 0.7, 0])), put(solid([[-0.2, 0.98, 0.3], [0.2, 1.0, 0.3], [0.24, 0.72, 0.29], [0.1, 0.6, 0.3], [-0.1, 0.62, 0.3], [-0.25, 0.76, 0.28], [0, 0.84, 0.375]]), '#c23a2a'), ...pair((s) => [o('#f4efe2', [s * 0.1, 0.88, 0.345], [0.05, 0.065, 0.03])]), bone('#f4efe2', [-0.09, 0.72, 0.355], [0.1, 0.73, 0.355], 0.018, 0.018), ...Array.from({ length: 9 }, (_, i) => bone(i % 2 ? '#8aa04a' : '#b09a4a', [0, 1.14, 0], [Math.sin(i * 0.7) * 0.2, 1.42 + (i % 3) * 0.06, Math.cos(i * 0.7) * 0.14], 0.03, 0.008))]
const oldman = (): G[] => [
  // a small boat, patched
  put(solid([[0, 0.45, 2.3], [0, 0.1, 1.8], ...[-1, 1].flatMap((s): V3[] => [[s * 0.85, 0.4, 0.8], [s * 0.85, 0.4, -1.3], [s * 0.5, -0.32, 0.9], [s * 0.5, -0.32, -1.3], [s * 0.66, 0.42, -1.75]])]), '#7a94a0'), put(solid([[0, 0.5, 2.0], ...[-1, 1].flatMap((s): V3[] => [[s * 0.7, 0.44, 0.75], [s * 0.7, 0.44, -1.3], [s * 0.6, 0.3, 0.7], [s * 0.6, 0.3, -1.2]])]), '#5a4030'), ...pair((s) => [bone('#c8b48c', [s * 0.86, 0.42, 0.8], [s * 0.86, 0.42, -1.4], 0.06, 0.06), bone('#c8b48c', [s * 0.86, 0.42, 0.8], [0, 0.52, 2.32], 0.06, 0.05)]), ...[0.7, -0.9].map((z) => put(box, '#b08a5a', [0, 0.52, z], [1.4, 0.08, 0.32])), bone('#c8a878', [0.1, 0.4, 1.1], [0.2, 2.9, 1.0], 0.06, 0.045), put(solid([[0.2, 2.75, 1.0], [0.16, 0.9, 1.05], [0.14, 1.1, -0.35], [0.24, 1.5, 0.95], [0.3, 1.6, 0.4]]), '#efe6d0'), put(box, '#b8a888', [0.27, 1.6, 0.55], [0.03, 0.34, 0.3], [0.1, 0, 0]),
  // he
  limb('#5a7a94', [0, 0.72, -0.9], [0, 1.22, -0.92], 0.21), o('#c48a62', [0, 1.62, -0.88], [0.19, 0.22, 0.2]), o('#f4f0e6', [0, 1.52, -0.8], [0.17, 0.15, 0.16]), put(prism(0.4, 0.42, 0.04, 14), '#d8bc7a', [0, 1.77, -0.88]), put(prism(0.17, 0.22, 0.2, 12), '#d8bc7a', [0, 1.88, -0.88]), put(torus(0.21, 0.025), '#8a4a2a', [0, 1.81, -0.88], 1, flat), ...pair((s) => [o(INK, [s * 0.07, 1.65, -0.7], 0.022), limb('#5a7a94', [s * 0.22, 1.2, -0.9], [s * 0.26, 0.92, -0.62], 0.075), o('#c48a62', [s * 0.24, 0.9, -0.55], 0.075), limb('#6a5a48', [s * 0.12, 0.66, -0.82], [s * 0.15, 0.56, -0.4], 0.1)]), bone('#6a4a2c', [0.22, 0.9, -0.5], [1.5, 2.2, 0.1], 0.03, 0.012), bone('#f4f8fa', [1.5, 2.2, 0.1], [1.75, -0.3, 0.25], 0.006, 0.006),
  // the bones, longer than the boat
  bone('#f2ecdc', [-1.35, 0.12, 2.6], [-1.35, 0.12, -2.6], 0.065, 0.045), ...Array.from({ length: 11 }, (_, i) => { const z = 1.7 - i * 0.38; const l = 0.55 - Math.abs(i - 3) * 0.045; return pair((s) => [bone('#f2ecdc', [-1.35, 0.12, z], [-1.35 + s * l * 0.5, 0.12 + s * l * 0.55, z - 0.16], 0.03, 0.014)]) }).flat(), put(solid([[-1.35, 0.38, 2.2], [-1.35, -0.1, 2.2], [-1.15, 0.14, 2.3], [-1.55, 0.14, 2.3], [-1.35, 0.2, 3], [-1.35, 0.06, 2.9]]), '#f2ecdc'), bone('#f2ecdc', [-1.35, 0.17, 2.9], [-1.35, 0.3, 4.5], 0.05, 0.008), ...[-1, 1].map((s) => bone('#f2ecdc', [-1.35, 0.12, -2.5], [-1.35, 0.12 + s * 0.8, -3.1], 0.05, 0.015)), ...[1, -0.8].map((z) => bone('#c8a878', [-0.85, 0.42, z], [-1.35, 0.16, z], 0.02, 0.02)),
]
const DOES: Record<string, [() => G[], Move, number]> = {
  ball: [ball, (g, t, p) => { g.rotation.y = Math.sin(t * 0.5) * 0.12 + Math.sin(p * 14) * 0.4 * shake(p); g.position.y = Math.abs(Math.sin(p * 9)) * 0.25 * shake(p) }, up(LOCALS[0].x, LOCALS[0].z)],
  oldman: [oldman, (g, t) => { g.position.y = Math.sin(t * 0.9) * 0.07; g.rotation.set(Math.sin(t * 0.7) * 0.025, 0, Math.sin(t * 0.9 + 1) * 0.04) }, SURFACE + 0.12],
}
const duck = (): G[] => [put(new THREE.SphereGeometry(1, 22, 14), '#ffd52e', [0, 0.5, 0], [1.5, 1.05, 1.75]), bone('#ffd52e', [0, 0.8, -1.2], [0, 1.6, -2], 0.7, 0.12), put(new THREE.SphereGeometry(1, 20, 14), '#ffd52e', [0, 2.05, 0.85], 0.9), put(solid([[-0.42, 1.95, 1.6], [0.42, 1.95, 1.6], [0, 2.16, 1.62], [-0.34, 1.9, 2.25], [0.34, 1.9, 2.25], [0, 1.78, 1.65], [0, 2, 2.3]]), '#ff7e1e'), ...pair((s) => [o(INK, [s * 0.4, 2.36, 1.52], [0.15, 0.19, 0.1]), o('#ffffff', [s * 0.4 + 0.05, 2.44, 1.6], 0.055), put(solid([[s * 1.36, 0.95, 0.6], [s * 1.46, 0.4, 0.4], [s * 1.5, 0.75, -0.8], [s * 1.3, 1.3, -1.35], [s * 1.62, 0.7, -0.2]]), '#f4bf1c')])]
const gull = (): G[] => [put(solid([[0, 0.08, 0.32], [0, -0.09, 0.2], [0.09, 0, 0], [-0.09, 0, 0], [0, 0.04, -0.45], [0, -0.03, -0.4]]), '#ffffff'), bone('#ffa62e', [0, 0.04, 0.3], [0, 0.01, 0.44], 0.03, 0.008)]
const wing = (s: number): G[] => [put(solid([[0, 0.02, 0.12], [0, 0.02, -0.14], [s * 0.5, 0.1, 0.06], [s * 0.5, 0.1, -0.12], [s * 0.3, 0.12, 0]]), '#f4f8fa'), put(solid([[s * 0.5, 0.1, 0.06], [s * 0.5, 0.1, -0.12], [s * 1, 0, -0.16], [s * 0.7, 0.11, -0.02]]), '#8a98a8')]
const dolphin = (): G[] => [put(new THREE.SphereGeometry(1, 14, 9), '#5a86a8', [0, 0, 0], [0.32, 0.36, 1.05]), o('#d8e8f0', [0, -0.12, 0.15], [0.26, 0.27, 0.85]), bone('#5a86a8', [0, 0, 0.85], [0, -0.06, 1.35], 0.15, 0.07), put(solid([[0, 0.3, 0.2], [0, 0.72, -0.25], [0.04, 0.28, -0.3], [-0.04, 0.28, -0.3]]), '#4a7494'), bone('#5a86a8', [0, 0, -0.8], [0, 0.1, -1.4], 0.18, 0.06), ...pair((s) => [put(solid([[0, 0.14, -1.3], [0, 0.06, -1.35], [s * 0.5, 0.12, -1.75], [s * 0.1, 0.1, -1.6]]), '#4a7494'), put(solid([[s * 0.26, -0.1, 0.45], [s * 0.26, -0.14, 0.2], [s * 0.66, -0.4, -0.05]]).scale(1, 1, 1), '#4a7494'), o(INK, [s * 0.24, 0.06, 0.78], 0.035)])]
const sky = () => painted(64, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#2f86d8'); g.addColorStop(0.3, '#69b4ea'); g.addColorStop(0.47, '#bfe4f4'); g.addColorStop(0.5, '#e4f3f2'); g.addColorStop(1, '#bfe4f4'); x.fillStyle = g; x.fillRect(0, 0, 64, 512) })
/** white on top, a little blue underneath; no lamp needed */
const clouds = () => {
  const g = mergeGeometries(puffs())
  const [n, c] = [g.attributes.normal, g.attributes.color]
  for (let i = 0; i < c.count; i++) { const k = THREE.MathUtils.smoothstep(n.getY(i), -0.7, 0.5); c.setXYZ(i, 0.72 + 0.28 * k, 0.84 + 0.16 * k, 0.93 + 0.07 * k) }
  return g
}
const puffs = (): G[] => Array.from({ length: 9 }, (_, i) => { const [a, r] = [i * 0.7 + 0.2, 52 + rnd(i) * 10]; const [x, y, z] = [Math.cos(a) * r, 9 + rnd(i + 0.3) * 15, Math.sin(a) * r]; const s = 2.4 + rnd(i + 0.6) * 2; return Array.from({ length: 6 }, (_, k) => put(rock, k % 2 ? '#ffffff' : '#eef8fc', [x + Math.sin(a) * (k - 2.5) * s * 0.7, y + Math.sin(k * 1.3) * s * 0.18 + (k === 2 || k === 3 ? s * 0.35 : 0), z - Math.cos(a) * (k - 2.5) * s * 0.7], [s * (k === 2 || k === 3 ? 1 : 0.72), s * (k === 2 || k === 3 ? 0.85 : 0.5), s * 0.8], [0, k, 0])) }).flat()
/** land, a long way off: enough to wonder about */
const horizon = (): G[] => [[-48, -34, 9, 6], [-38, -42, 6, 3.6], [44, -40, 7, 4.4], [56, 18, 8, 3.2]].flatMap(([x, z, w, h], i) => [0, 1, 2].map((k) => put(rock, i % 2 ? '#8fb8cc' : '#9cc2d2', [x + (k - 1) * w * 0.7, 0, z], [w * (k === 1 ? 0.8 : 0.6), h * (k === 1 ? 1 : 0.6), 3], [0, k + i, 0])))

/** everything above, and the change from one world to the other */
export function SeaTop({ game, tide, depths }: { game: Game; tide: Tide; depths: RefObject<THREE.Group | null> }) {
  const { scene } = useThree()
  const above = useRef(false)
  const [sun, air, far, face, lid, ring] = [useRef<THREE.DirectionalLight>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Mesh>(null)]
  const m = useMemo(() => ({ ground: ground(), sky: sky(), clouds: clouds() }), [])
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime
    // from high up it depends on where you are, not on where the eye is
    const now = game.view === 'classic' && !game.close ? game.sea.out : camera.position.y > SURFACE
    above.current = now
    if (depths.current) depths.current.visible = !now
    if (air.current) air.current.visible = now
    // always there, only turned down: a lamp that comes and goes would rebuild every material
    if (sun.current) sun.current.intensity = now ? 0.6 : 0
    far.current?.position.set(camera.position.x, SURFACE, camera.position.z)
    const fog = scene.fog as THREE.Fog | null
    if (fog?.isFog) { fog.color.set(now ? '#cfeaf2' : '#1f86ac'); fog.near = now ? 34 : 13; fog.far = now ? 120 : 58 }
    if (scene.background instanceof THREE.Color) scene.background.set(now ? '#bfe4f4' : '#1f86ac')
    const p = game.poked.id === 'sleeper' ? (tide.uT.value - woke.current.at) : 99
    if (game.poked.id === 'sleeper' && game.poked.n !== woke.current.n) woke.current = { n: game.poked.n, at: tide.uT.value }
    if (lid.current) lid.current.scale.y = p > 0.2 && p < 5 ? 0.35 : Math.sin(t * 0.4) > 0.995 ? 0.6 : 1
    if (face.current) { face.current.position.y = SURFACE - 0.15 + Math.sin(t * 0.5) * 0.12 + (p < 5 ? Math.sin((p / 5) * PI) * 0.25 : 0); face.current.rotation.y = p < 5 ? Math.sin(p * 1.3) * 0.16 : Math.sin(t * 0.2) * 0.05 }
    if (ring.current) { const w = ring.current; w.visible = now && game.sea.swims; const k = (t * 0.9) % 1; w.position.set(game.x, SURFACE + 0.03, game.z); w.scale.setScalar(0.5 + k * 1.1); (w.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.6 }
  })
  const woke = useRef({ n: 0, at: -99 })
  return (
    <>
      <Skin tide={tide} above={above} />
      <directionalLight ref={sun} position={[9, 40, 22]} color="#fff2d8" intensity={0} />
      <Solid rough={0.85} build={belly} />
      {([[1, true], [-1, true], [1, false], [-1, false]] as const).map(([s, front], i) => <group key={i} position={[IX + s * (front ? 5.4 : 4.4), SURFACE - 1.1, IZ + (front ? 4.6 : -5)]} rotation={[0, front ? -s * 0.5 : s * 0.9, 0]}><Spin f={(g, t) => { g.rotation.z = s * (Math.sin(t * 0.55 + (front ? 0 : 1.4)) * 0.3 - 0.2); g.rotation.y = s * Math.cos(t * 0.55) * 0.16 }}><Solid rough={0.8} build={() => flipper(s, front)} /></Spin></group>)}
      <group ref={face} position={[IX, SURFACE - 0.15, IZ + 8.9]}><Solid rough={0.75} build={head} /><Solid rough={0.3} build={eyes} /><group ref={lid} position={[0, 0.62, 0]}><group position={[0, -0.62, 0]}><Solid rough={0.75} build={lids} /></group></group></group>
      <mesh geometry={m.ground}><meshStandardMaterial vertexColors roughness={0.95} side={THREE.DoubleSide} /></mesh>
      {LOCALS.filter((f) => DOES[f.id]).map((f) => <group key={f.id} position={[0, DOES[f.id][2], 0]}><One who={f} game={game} move={DOES[f.id][1]}><Solid rough={0.7} build={DOES[f.id][0]} /></One></group>)}
      <Spin f={(g, t) => { g.position.set(-13.4, SURFACE + 0.1 + Math.sin(t * 0.8) * 0.1, -2.6); g.rotation.set(Math.sin(t * 0.7) * 0.04, 0.9 + Math.sin(t * 0.13) * 0.4, Math.sin(t * 0.8 + 1) * 0.06) }}><Solid rough={0.35} build={duck} /></Spin>
      <group ref={air} visible={false}>
        <group ref={far}>
          <mesh renderOrder={-2}><sphereGeometry args={[74, 24, 20]} /><meshBasicMaterial map={m.sky} side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} /></mesh>
          <mesh position={[22, 38, -48]}><circleGeometry args={[4.2, 30]} /><meshBasicMaterial color={[2.4, 2.1, 1.5]} toneMapped={false} fog={false} /></mesh>
          <Spin f={(g, t) => { g.rotation.y = t * 0.004 }}><mesh geometry={m.clouds}><meshBasicMaterial vertexColors toneMapped={false} fog={false} /></mesh></Spin>
          <Solid rough={1} build={horizon} />
        </group>
        <Solid rough={0.8} build={palm} /><Solid rough={0.8} build={camp} />
        <Lit color={[2.6, 1.1, 0.25]} build={() => [0, 1, 2].map((i) => put(solid([[0.1, 0, 0], [-0.1, 0, 0.06], [0, 0, -0.1], [0.02, 0.42 - i * 0.08, 0]]), '#fff', [GROVE[3].x + Math.cos(i * 2.1) * 0.09, up(GROVE[3].x, GROVE[3].z) + 0.14, GROVE[3].z + Math.sin(i * 2.1) * 0.09]))} />
        {[0, 1, 2, 3, 4].map((i) => <Spin key={i} f={(g, t) => { const a = t * (0.16 + i * 0.02) + i * 1.3; const r = 8 + i * 2.6; g.position.set(IX + Math.cos(a) * r, SURFACE + 6.5 + i * 0.8 + Math.sin(t * 0.5 + i) * 0.6, IZ + Math.sin(a) * r); g.rotation.set(0, -a, -0.25); g.children.slice(1).forEach((w, k) => { w.rotation.z = (Math.sin(t * 0.6 + i) > 0.2 ? 0.15 : Math.sin(t * 7 + i) * 0.5) * (k ? -1 : 1) }) }}><Solid build={gull} />{[1, -1].map((s) => <group key={s}><Solid build={() => wing(s)} /></group>)}</Spin>)}
        {[0, 1].map((i) => <Spin key={i} f={(g, t) => { const u = ((t + i * 0.55) % 9) / 1.7; g.visible = u < 1; g.position.set(16 - u * 6 + i * 1.6, SURFACE - 0.7 + Math.sin(u * PI) * 2.3, -9 - i * 1.4); g.rotation.set((u - 0.5) * 2.1, -PI / 2, 0, 'YXZ') }}><Solid rough={0.3} build={dolphin} /></Spin>)}
        <Chatter game={game} cast={LOCALS} />
      </group>
      <mesh ref={ring} rotation={flat} visible={false}><ringGeometry args={[0.92, 1, 30]} /><meshBasicMaterial color="#f0ffff" transparent depthWrite={false} toneMapped={false} /></mesh>
    </>
  )
}
