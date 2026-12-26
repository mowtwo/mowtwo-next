import * as THREE from 'three'

/**
 * Nothing on the map may hide you. Whatever stands between the camera and the hero is thinned out
 * dot by dot in a circle round the hero, and whatever is pressed against the camera is thinned out
 * altogether. It works on every ordinary material without the maps knowing about it; shadows are
 * left alone, so a wall you see through still throws one.
 */
const U = {
  /** the hero as the camera sees them: right, up, depth; and how strong the effect is */
  uSeeAt: { value: new THREE.Vector4(0, 0, 1, 0) },
  /** half the picture's width and height at depth 1, near and far */
  uSeeCam: { value: new THREE.Vector4(1, 1, 0.1, 100) },
  /** picture size in pixels; lowest height that may go; how near is too near */
  uSeeRes: { value: new THREE.Vector4(1, 1, 0, 0) },
  /** turns a point the camera sees into its height in the world */
  uSeeUp: { value: new THREE.Vector4(0, 1, 0, 0) },
}
const HEAD = /* glsl */ `
uniform vec4 uSeeAt; uniform vec4 uSeeCam; uniform vec4 uSeeRes; uniform vec4 uSeeUp;
float seeDots(vec2 p) { ivec2 q = ivec2(mod(p, 4.)); int i = q.x + q.y * 4;
  float m[16] = float[16](.03,.53,.16,.66,.78,.28,.91,.41,.22,.72,.09,.59,.97,.47,.84,.34); return m[i]; }
`
const BODY = /* glsl */ `
#include <opaque_fragment>
if (uSeeAt.w + uSeeRes.w > 0.) {
  float n = uSeeCam.z, f = uSeeCam.w;
  float d = n * f / (f - gl_FragCoord.z * (f - n));
  float keep = 1.;
  if (uSeeRes.w > 0.) keep = smoothstep(uSeeRes.w * .55, uSeeRes.w, d);
  if (uSeeAt.w > 0. && d < uSeeAt.z - .6) {
    vec2 v = (gl_FragCoord.xy / uSeeRes.xy * 2. - 1.) * uSeeCam.xy * d;
    if (dot(uSeeUp, vec4(v, -d, 1.)) > uSeeRes.z) {
      float k = d / uSeeAt.z;
      float out_ = smoothstep(.95, 1.7, length(v - uSeeAt.xy * k) / k);
      keep = min(keep, max(out_, 1. - uSeeAt.w));
    }
  }
  if (keep < seeDots(gl_FragCoord.xy)) discard;
}
`
/** for materials that already change their own shader */
export function seeThrough(s: { fragmentShader: string; uniforms: Record<string, unknown> }) {
  if (!s.fragmentShader.includes('#include <opaque_fragment>') || s.fragmentShader.includes('uSeeAt')) return
  Object.assign(s.uniforms, U)
  s.fragmentShader = HEAD + s.fragmentShader.replace('#include <opaque_fragment>', BODY)
}
let on = false
/** from now on, for every material made */
export function installSeeThrough() {
  if (on) return
  on = true
  // oxlint-disable-next-line react/immutability
  THREE.Material.prototype.onBeforeCompile = function (this: THREE.Material, s) {
    if (!(this as THREE.SpriteMaterial).isSpriteMaterial) seeThrough(s as never)
  }
}
/** for something drawn by itself, that nobody has to look past */
export function unmasked(draw: () => void) {
  const [a, b] = [U.uSeeAt.value.w, U.uSeeRes.value.w]
  U.uSeeAt.value.w = U.uSeeRes.value.w = 0
  draw()
  U.uSeeAt.value.w = a; U.uSeeRes.value.w = b
}
/** a whole other show on top: nothing of it may be thinned out */
let off = false
export function lookAtAll(all: boolean) { off = all; if (all) { U.uSeeAt.value.w = U.uSeeRes.value.w = 0; k = 0 } }
const p = new THREE.Vector3()
let k = 0
/** each frame: where the hero is, whether to look past things, how near is too near */
export function lookPast(cam: THREE.PerspectiveCamera, gl: THREE.WebGLRenderer, hero: THREE.Vector3, floor: number, past: boolean, near: number, dt: number) {
  if (off) return
  k += ((past ? 1 : 0) - k) * Math.min(1, dt * 8)
  cam.updateMatrixWorld()
  p.copy(hero).applyMatrix4(cam.matrixWorldInverse)
  U.uSeeAt.value.set(p.x, p.y, Math.max(0.1, -p.z), k > 0.02 ? k : 0)
  const t = Math.tan((cam.fov * Math.PI) / 360)
  U.uSeeCam.value.set(t * cam.aspect, t, cam.near, cam.far)
  gl.getDrawingBufferSize(size)
  U.uSeeRes.value.set(size.x, size.y, floor + 0.4, near)
  const m = cam.matrixWorld.elements
  U.uSeeUp.value.set(m[1], m[5], m[9], m[13])
}
const size = new THREE.Vector2()
