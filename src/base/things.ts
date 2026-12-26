import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { PrizeId, ThingId } from './fall'
import { unmasked } from './seethrough'
import type { FormId, HeroId } from './game'
import type { GuestId } from './guests'
import { spareRobot } from '../robot/Robot'
import type { SkinId } from '../robot/ids'
import { faceOf, maskFor, statue } from './Hero'
import { headOf, wholeBody } from './Helper'
import type { BodyId, CoatId } from './mate'
import { block, bone, hull, pair, plate, prism, rock, solid } from './shape'
import { ball, flat, type G, put, torus, type V3 } from './areas/shared'

/** What the meteors bring, as models, and a small studio that takes their pictures. */
const PI = Math.PI
/** the things themselves, about a metre tall */
const THINGS: Record<ThingId | PrizeId, () => G[]> = {
  sock: () => [bone('#e8e2d4', [0, 0.9, 0], [0, 0.34, 0], 0.17, 0.16), bone('#e8e2d4', [0, 0.3, 0], [0.38, 0.16, 0], 0.17, 0.14), put(ball, '#d8584a', [0.42, 0.16, 0], [0.13, 0.12, 0.13]), ...[0.62, 0.76].map((y) => put(prism(0.178, 0.178, 0.06, 10), '#4a7ac0', [0, y, 0])), put(prism(0.2, 0.19, 0.12, 10), '#d8584a', [0, 0.92, 0])],
  pebble: () => [put(rock, '#a3a6b6', [0, 0.45, 0], [0.42, 0.34, 0.38])],
  remote: () => [put(block(0.36, 1, 0.16, 0.05), '#2a2d38', [0, 0.5, 0]), put(prism(0.07, 0.07, 0.05, 10), '#d8362a', [0, 0.86, 0.09], 1, [PI / 2, 0, 0]), ...Array.from({ length: 9 }, (_, i) => put(block(0.07, 0.07, 0.05), '#b8bcc8', [(i % 3 - 1) * 0.1, 0.66 - Math.floor(i / 3) * 0.12, 0.09])), put(block(0.24, 0.05, 0.05), '#6a7080', [0, 0.22, 0.09])],
  duck: () => [put(ball, '#ffd23d', [0, 0.32, -0.04], [0.32, 0.27, 0.4]), put(ball, '#ffd23d', [0, 0.72, 0.16], 0.23), put(hull([[0.12, 0.7, 0.34], [0.09, 0.67, 0.5], [0, 0.75, 0.36], [0, 0.64, 0.36]]), '#ff8a2a'), ...pair((s) => [put(ball, '#1b1a20', [s * 0.1, 0.79, 0.34], 0.035), bone('#ffc21f', [s * 0.3, 0.36, 0.06], [s * 0.34, 0.44, -0.3], 0.1, 0.03)]), put(torus(0.25, 0.035), '#e8edf5', [0, 0.57, 0.12], 1, [PI / 2, 0, 0]), bone('#c8ccd6', [0, 0.92, 0.14], [0, 1.16, 0.12], 0.015, 0.015), put(ball, '#ff4a3a', [0, 1.18, 0.12], 0.045)],
  letter: () => [put(block(1.1, 0.72, 0.05, 0.02), '#f4ecd8', [0, 0.5, 0]), put(plate([[-0.54, 0.35], [0.54, 0.35], [0, -0.06]], 0.03), '#e0d2b0', [0, 0.5, 0.035]), put(prism(0.1, 0.1, 0.04, 10), '#c8322c', [0, 0.46, 0.07], 1, [PI / 2, 0, 0]), ...Array.from({ length: 8 }, (_, i) => put(block(0.08, 0.05, 0.06), i % 2 ? '#c8322c' : '#3a6ac8', [-0.48 + i * 0.137, 0.16, 0.01]))],
  clock: () => [put(prism(0.42, 0.42, 0.24, 16), '#d8483a', [0, 0.5, 0], 1, [PI / 2, 0, 0]), put(prism(0.35, 0.35, 0.03, 16), '#fbf6e8', [0, 0.5, 0.13], 1, [PI / 2, 0, 0]), bone('#1b1a20', [0, 0.5, 0.16], [0, 0.76, 0.16], 0.018, 0.014), bone('#1b1a20', [0, 0.5, 0.16], [0.16, 0.44, 0.16], 0.022, 0.018), ...pair((s) => [put(ball, '#e8b83a', [s * 0.24, 0.94, 0], [0.16, 0.12, 0.14]), bone('#8a4a2a', [s * 0.24, 0.18, 0], [s * 0.34, 0, 0], 0.04, 0.03)])],
  nugget: () => [put(rock, '#ffc83a', [0, 0.5, 0], [0.5, 0.42, 0.44]), put(rock, '#ffe07a', [0.26, 0.68, 0.2], 0.16), put(rock, '#e8a020', [-0.3, 0.34, 0.2], 0.18)],
  reply: () => [put(block(0.56, 1.06, 0.08, 0.05), '#1c1f2a', [0, 0.55, 0]), put(block(0.48, 0.92, 0.02), '#dfe8f4', [0, 0.55, 0.045]), put(block(0.3, 0.12, 0.02), '#6ad07a', [0.06, 0.8, 0.06]), put(block(0.34, 0.12, 0.02), '#6ad07a', [0.04, 0.62, 0.06]), put(block(0.2, 0.12, 0.02), '#6ad07a', [0.11, 0.44, 0.06]), ...pair((s) => [bone('#5a7088', [0.0 + s * 0.02 - 0.12, 0.28, 0.065], [-0.08 + s * 0.02, 0.34, 0.065], 0.01, 0.01), bone('#5a7088', [-0.12 + s * 0.02, 0.28, 0.065], [-0.15 + s * 0.02, 0.31, 0.065], 0.01, 0.01)])],
  noodle: () => [put(prism(0.44, 0.32, 0.8, 14), '#d8382c', [0, 0.42, 0]), put(prism(0.45, 0.43, 0.16, 14), '#f6efe0', [0, 0.62, 0]), put(prism(0.47, 0.47, 0.05, 14), '#f6efe0', [0, 0.84, 0]), put(plate([[-0.1, 0], [0.3, 0.1], [0.28, 0.4], [-0.05, 0.3]], 0.02), '#e8dcc0', [0.12, 0.84, 0.1], 1, [-0.5, 0, 0]), ...[-1, 1].map((s) => bone('#c98f45', [s * 0.05, 0.86, 0], [0.4 + s * 0.05, 1.2, -0.1], 0.025, 0.02))],
  slipper: () => [put(prism(0.34, 0.34, 0.12, 14), '#3a7ac8', [0, 0.2, 0.32], [0.9, 1, 1]), put(prism(0.28, 0.28, 0.12, 14), '#3a7ac8', [0, 0.2, -0.3], [0.9, 1, 1]), put(block(0.52, 0.12, 0.62, 0.03), '#3a7ac8', [0, 0.2, 0]), put(block(0.44, 0.03, 0.9, 0.01), '#9cc4f0', [0, 0.275, 0]), put(torus(0.31, 0.07, PI), '#f4f2ee', [0, 0.24, 0.26], [1, 1, 3.2])],
  plug: () => [put(block(0.62, 0.62, 0.5, 0.09), '#f4f4f6', [0, 0.45, 0]), ...pair((s) => [put(block(0.06, 0.26, 0.16, 0.01), '#b8bcc8', [s * 0.14, 0.88, 0])]), put(block(0.24, 0.09, 0.04), '#3a3e48', [0, 0.36, 0.25]), bone('#e4e4ea', [0, 0.16, 0], [0.4, 0.04, 0.2], 0.04, 0.04)],
  spoon: () => [bone('#c8ccd8', [0, 0.1, 0], [0, 0.72, 0], 0.06, 0.045), put(ball, '#dce0ea', [0, 0.92, 0], [0.24, 0.32, 0.08]), put(ball, '#9aa0b0', [0, 0.92, 0.05], [0.17, 0.24, 0.05])],
  bulb: () => [put(ball, '#fff2b8', [0, 0.74, 0], 0.36), put(prism(0.24, 0.17, 0.22, 12), '#fff2b8', [0, 0.42, 0]), ...[0.3, 0.22, 0.14].map((y) => put(prism(0.18, 0.18, 0.06, 12), '#a8aebc', [0, y, 0])), put(prism(0.12, 0.06, 0.08, 10), '#3a3e48', [0, 0.07, 0]), bone('#e08a2a', [-0.1, 0.62, 0.3], [0.1, 0.62, 0.3], 0.02, 0.02)],
  umbrella: () => [...Array.from({ length: 8 }, (_, i) => { const [a, b] = [(i * PI) / 4, ((i + 1) * PI) / 4]; return put(solid([[0, 1.12, 0], [Math.sin(a) * 0.62, 0.72, Math.cos(a) * 0.62], [Math.sin(b) * 0.62, 0.72, Math.cos(b) * 0.62], [0, 0.86, 0]]), i % 2 ? '#7a4ac8' : '#a47ae8') }), bone('#e8e2d4', [0, 0.9, 0], [0, 0.12, 0], 0.025, 0.025), put(torus(0.1, 0.03, PI), '#c98f45', [0.1, 0.12, 0], 1, [PI, 0, 0]), bone('#e8e2d4', [0, 1.1, 0], [0, 1.24, 0], 0.03, 0.01)],
  sword: () => [put(solid([[0, 1.5, 0], [0.11, 1.3, 0], [-0.11, 1.3, 0], [0.11, 0.42, 0], [-0.11, 0.42, 0], [0, 0.42, 0.05], [0, 1.3, 0.05], [0, 0.42, -0.05], [0, 1.3, -0.05]]), '#dff2ff'), put(plate([[-0.025, 0], [0.025, 0], [0.015, 0.8], [-0.015, 0.8]], 0.02), '#4ac8ff', [0, 0.46, 0.05]), put(solid([[-0.42, 0.46, 0], [0.42, 0.46, 0], [-0.1, 0.3, 0.08], [0.1, 0.3, 0.08], [-0.1, 0.3, -0.08], [0.1, 0.3, -0.08], [0, 0.48, 0.08], [0, 0.48, -0.08]]), '#ffc83a'), bone('#6a3a8a', [0, 0.3, 0], [0, 0.02, 0], 0.05, 0.045), put(rock, '#ffc83a', [0, -0.03, 0], 0.09), put(rock, '#4ac8ff', [0, 0.39, 0.08], 0.07)],
  crown: () => [put(prism(0.46, 0.42, 0.24, 16), '#ffc83a', [0, 0.34, 0]), put(prism(0.38, 0.38, 0.03, 16), '#8a2a5a', [0, 0.47, 0]), ...Array.from({ length: 8 }, (_, i) => { const a = (i * PI) / 4; const h = i % 2 ? 0.34 : 0.5; return [put(solid([[-0.14, 0, 0], [0.14, 0, 0], [0, h, 0], [0, 0, 0.05], [0, 0, -0.05]]), '#ffd860', [Math.sin(a) * 0.42, 0.44, Math.cos(a) * 0.42], 1, [0, a, 0]), put(rock, i % 2 ? '#4ac8ff' : '#ff5a7a', [Math.sin(a) * 0.45, 0.34, Math.cos(a) * 0.45], 0.065), put(ball, '#fff6d8', [Math.sin(a) * 0.42, 0.46 + h, Math.cos(a) * 0.42], 0.045)] }).flat()],
  chest: () => [put(block(1.1, 0.5, 0.7, 0.05), '#8a4a24', [0, 0.27, 0]), put(solid([-0.55, 0.55].flatMap((x): V3[] => [[x, 0.54, 0.35], [x, 0.54, -0.35], [x, 0.76, 0.28], [x, 0.76, -0.28], [x, 0.88, 0.12], [x, 0.88, -0.12]])), '#a45a2c'), ...[-0.42, 0, 0.42].map((x) => put(block(0.1, 0.52, 0.74, 0.02), '#ffc83a', [x, 0.27, 0])), put(block(1.14, 0.08, 0.74, 0.02), '#ffc83a', [0, 0.54, 0]), put(block(0.22, 0.26, 0.08, 0.03), '#ffe07a', [0, 0.5, 0.38]), put(ball, '#2a1c14', [0, 0.49, 0.42], 0.04)],
  egg: () => [put(ball, '#3aa88a', [0, 0.6, 0], [0.42, 0.56, 0.42]), ...Array.from({ length: 22 }, (_, i) => { const y = 1 - (i + 0.5) / 11; const a = i * 2.4; const r = Math.sqrt(1 - y * y); return put(rock, i % 3 ? '#ffc83a' : '#7ae8c8', [Math.cos(a) * r * 0.41, 0.6 + y * 0.55, Math.sin(a) * r * 0.41], 0.08) }), put(torus(0.4, 0.07), '#8a5a2c', [0, 0.12, 0], 1, flat)],
}

const SIDE = 300
const shots = new Map<string, string>()
let set: { scene: THREE.Scene; cam: THREE.PerspectiveCamera; at: THREE.Mesh; to: THREE.WebGLRenderTarget } | null = null
const curve = Uint8ClampedArray.from({ length: 256 }, (_, i) => { const v = i / 255; return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) })
/** one of them, on nothing, as a picture. Taken once */
export const shot = (gl: THREE.WebGLRenderer, id: ThingId | PrizeId) => photo(gl, id, () => mergeGeometries(THINGS[id]()))
/** somebody's face, for the page where you choose who to be */
export const mug = (gl: THREE.WebGLRenderer, id: HeroId | GuestId | FormId) => photo(gl, `who-${id}${id === 'g3' && !maskFor(id) ? '-' : ''}`, () => {
  const { solid, glow, color } = statue(id)
  const lit = glow.clone()
  const c = lit.getAttribute('color')
  if (c) for (let i = 0; i < c.count; i++) c.setXYZ(i, ...(color.map((v) => Math.min(1, v * 0.6 + 0.2)) as V3))
  return mergeGeometries([solid, lit])
}, faceOf(id), maskFor(id))
/** your helper, as it would look like that */
export const matePic = (gl: THREE.WebGLRenderer, face: SkinId, body: BodyId, coat: CoatId) => {
  const m = spareRobot(headOf(face, coat))?.model ?? null
  return photo(gl, `mate-${face}-${body}-${coat}${m ? '' : '-'}`, () => mergeGeometries(wholeBody(body, coat).map((g) => g.scale(1.22, 1.22, 1.22).translate(0, 0.16, 0))), undefined, m)
}
function photo(gl: THREE.WebGLRenderer, id: string, make: () => G, face?: { y: number; size: number }, more: THREE.Object3D | null = null): string {
  const had = shots.get(id)
  if (had) return had
  if (!set) {
    const scene = new THREE.Scene()
    const key = new THREE.DirectionalLight('#fff4e4', 2.7); key.position.set(2, 3.5, 4)
    const rim = new THREE.DirectionalLight('#9fc8ff', 2.2); rim.position.set(-3, 1.5, -2)
    const at = new THREE.Mesh(undefined, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
    scene.add(key, rim, new THREE.HemisphereLight('#e4ecff', '#5a5068', 1.5), at)
    set = { scene, cam: new THREE.PerspectiveCamera(16, 1, 0.5, 30), at, to: new THREE.WebGLRenderTarget(SIDE, SIDE, { samples: 4 }) }
  }
  const { scene, cam, at, to } = set
  const g = make()
  g.computeBoundingSphere()
  const { center, radius } = g.boundingSphere!
  at.geometry = g
  at.rotation.set(0, -0.35, 0)
  if (more) { at.add(more); /* helpers all from the same distance, whatever they wear */ if (!face) { center.set(0, -0.15, 0); at.geometry.boundingSphere!.radius = 2.2 } }
  const far = (at.geometry.boundingSphere!.radius * 1.05) / Math.sin((8 * PI) / 180)
  center.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.35)
  cam.position.set(center.x, center.y + far * 0.3, center.z + far * 0.95)
  cam.lookAt(center)
  if (face) {
    const d = (Math.max(0.42, face.size) * 1.42) / (2 * Math.tan((8 * PI) / 180))
    cam.position.set(d * 0.1, face.y + d * 0.06, d)
    cam.lookAt(0, face.y - face.size * 0.05, 0)
  }
  const [was, tone, clear, alpha] = [gl.getRenderTarget(), gl.toneMapping, gl.getClearColor(new THREE.Color()), gl.getClearAlpha()]
  gl.setRenderTarget(to)
  gl.toneMapping = THREE.NoToneMapping
  gl.setClearColor('#000', 0)
  gl.clear()
  unmasked(() => gl.render(scene, cam))
  const raw = new Uint8Array(SIDE * SIDE * 4)
  gl.readRenderTargetPixels(to, 0, 0, SIDE, SIDE, raw)
  gl.setRenderTarget(was)
  gl.toneMapping = tone
  gl.setClearColor(clear, alpha)
  g.dispose()
  if (more) at.remove(more)
  const c = document.createElement('canvas')
  c.width = c.height = SIDE
  const x = c.getContext('2d')!
  const img = x.createImageData(SIDE, SIDE)
  for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) {
    const [a, b] = [((SIDE - 1 - j) * SIDE + i) * 4, (j * SIDE + i) * 4]
    for (let k = 0; k < 3; k++) img.data[b + k] = curve[raw[a + k]]
    img.data[b + 3] = raw[a + 3]
  }
  x.putImageData(img, 0, 0)
  const url = c.toDataURL()
  shots.set(id, url)
  return url
}
