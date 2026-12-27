// oxlint-disable react/only-export-components
import { useFrame, useThree } from '@react-three/fiber'
import type { Game } from '../game'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { air } from '../air'
import { seeThrough } from '../seethrough'
import { type G, put, type V3 } from '../shape'

/** Everything the weather does to a place: sun and moon, sky, wind in the leaves, rain, snow, fog. */
const U = { uT: { value: 0 }, uWind: { value: 0.2 }, uSnow: { value: 0 }, uWet: { value: 0 } }

const SWAY = /* glsl */ `
  { vec3 at = (modelMatrix * vec4(position, 1.)).xyz; float ph = uT * 1.9 - at.x * .42 - at.z * .27;
    float push = sin(ph) + .45 * sin(ph * 2.63 + at.z) ;
    transformed.x += aSway * (push * (.35 + uWind * .75) + uWind * 1.1);
    transformed.z += aSway * .55 * sin(ph * .83 + at.x) * (.35 + uWind * .7); }`
/** teaches a material about wind and snow */
export function outdoors(m: THREE.Material, sway: boolean, most = 1) {
  m.onBeforeCompile = (s) => {
    seeThrough(s)
    Object.assign(s.uniforms, U)
    s.vertexShader = `uniform float uT; uniform float uWind; varying float vUp;${sway ? 'attribute float aSway;' : ''}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vUp = normalize(mat3(modelMatrix) * normal).y;${sway ? SWAY : ''}`)
    s.fragmentShader = 'uniform float uSnow; uniform float uWet; varying float vUp;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb *= 1. - uWet * .22; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .91, 1.), uSnow * ${most.toFixed(2)} * smoothstep(.3, .75, vUp));`)
  }
  m.customProgramCacheKey = () => `air${sway}${most}`
  return m
}
const shade = () => {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U)
    s.vertexShader = 'uniform float uT; uniform float uWind; attribute float aSway;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${SWAY}`)
  }
  return m
}
/** many painted shapes in one, out in the open. `sway` says how far a point gives way to the wind, in metres. */
export function Open({ build, rough = 0.8, sway, most }: { build: () => G[]; rough?: number; sway?: (x: number, y: number, z: number) => number; most?: number }) {
  const { g, mat, depth } = useMemo(() => {
    const geo = mergeGeometries(build())
    if (sway) {
      const p = geo.getAttribute('position')
      geo.setAttribute('aSway', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => sway(p.getX(i), p.getY(i), p.getZ(i))), 1))
    }
    return { g: geo, mat: outdoors(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough * 0.8, metalness: 0.12, side: THREE.DoubleSide }), !!sway, most), depth: sway ? shade() : undefined }
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])
  return <mesh geometry={g} material={mat} customDepthMaterial={depth} castShadow receiveShadow />
}
/** cloth on a pole: held along one edge, `long` metres in the wind */
export function Flags({ list }: { list: { at: V3; w: number; h: number; color: string; hang?: boolean }[] }) {
  const { g, mat } = useMemo(() => {
    const parts = list.map(({ at, w, h, color, hang }) => {
      const p = new THREE.PlaneGeometry(w, h, hang ? 2 : 7, hang ? 6 : 2).translate(hang ? 0 : w / 2, hang ? -h / 2 : 0, 0)
      const q = put(p, color, at)
      const pos = q.getAttribute('position')
      const free = Array.from({ length: pos.count }, (_, i) => (hang ? (at[1] - pos.getY(i)) * 0.35 : (pos.getX(i) - at[0]) / w))
      q.setAttribute('aFree', new THREE.Float32BufferAttribute(free, 1))
      q.setAttribute('aLong', new THREE.Float32BufferAttribute(free.map(() => (hang ? 0 : w)), 1))
      return q
    })
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })
    m.onBeforeCompile = (s) => {
      seeThrough(s)
      Object.assign(s.uniforms, U)
      s.vertexShader = 'uniform float uT; uniform float uWind; attribute float aFree; attribute float aLong;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float k = .3 + uWind; float w = sin(aFree * 6. - uT * (4. + uWind * 5.) + position.x) * aFree;
          transformed.z += w * (aLong > 0. ? aLong * .3 : .45) * k; transformed.y -= aLong * aFree * aFree * max(0., .75 - uWind * 1.5); transformed.x -= aLong * aFree * .3 * max(0., .7 - uWind); }`)
    }
    return { g: mergeGeometries(parts), mat: m }
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])
  return <mesh geometry={g} material={mat} castShadow />
}
/** lamps and windows: `night` colour after dark, `day` colour before */
export function Lamp({ build, day, night }: { build: () => G[]; day: V3; night: V3 }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  // oxlint-disable-next-line react/exhaustive-deps
  const g = useMemo(() => mergeGeometries(build().map((q) => put(q, '#fff'))), [])
  useFrame(() => {
    const k = Math.max(air.night, air.grey * 0.5)
    mat.current?.color.setRGB(...([0, 1, 2].map((i) => day[i] + (night[i] - day[i]) * k) as V3))
  })
  return (
    <mesh geometry={g}>
      <meshBasicMaterial ref={mat} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

/** where the shadows are wanted, on a map too big to have them everywhere */
export const under = { x: 0, z: 0 }
/** the sun by day, the moon by night, and what the sky sends down from everywhere */
const TEXEL = 27 / 2048
const [ray, side, rise, spot] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]
export function Daylight({ at = [0, 0, 0], gain = 1, env = 0.45 }: { at?: V3; gain?: number; env?: number }) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const scene = useThree((s) => s.scene)
  useFrame(() => {
    const [s, h] = [sun.current, hemi.current]
    if (!s || !h) return
    // it follows you a whole texel at a time, or every edge would shiver as you walk
    ray.set(...air.sun).normalize()
    side.set(0, 1, 0).cross(ray).normalize()
    rise.copy(ray).cross(side)
    spot.set(at[0] + under.x, at[1], at[2] + under.z)
    const [a, b] = [spot.dot(side), spot.dot(rise)]
    spot.addScaledVector(side, Math.round(a / TEXEL) * TEXEL - a).addScaledVector(rise, Math.round(b / TEXEL) * TEXEL - b)
    s.target.position.copy(spot)
    s.target.updateMatrixWorld()
    s.position.set(spot.x + air.sun[0], spot.y + air.sun[1], spot.z + air.sun[2])
    s.color.setRGB(...air.light)
    s.intensity = air.power * gain
    h.color.setRGB(...air.fill)
    h.groundColor.setRGB(...air.soil)
    h.intensity = air.soft
    // oxlint-disable-next-line react/immutability
    scene.environmentIntensity = env * (0.35 + air.day * 0.65)
    U.uT.value = air.t
    U.uWind.value = air.wind
    U.uSnow.value = air.white
    U.uWet.value = air.wet
  })
  return (
    <>
      <hemisphereLight ref={hemi} />
      <directionalLight ref={sun} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.035}>
        <orthographicCamera attach="shadow-camera" args={[-13.5, 13.5, 13.5, -13.5, 0.5, 45]} />
      </directionalLight>
    </>
  )
}

const SKY = /* glsl */ `
  varying vec3 vD; uniform vec3 uTop, uLow, uSun, uGlow; uniform float uNight, uDusk, uGrey, uT, uUp;
  float h1(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  void main(){
    vec3 d = normalize(vD); float h = clamp(d.y, 0., 1.);
    vec3 c = mix(uLow, uTop, pow(h, .55));
    c = mix(c, uLow * .8 + uTop * .2, smoothstep(0., -.25, d.y));
    float s = max(0., dot(d, uSun)); float open = 1. - uGrey;
    c += uGlow * (pow(s, 6.) * .28 * uDusk + pow(s, 90.) * .35) * open;
    if (uUp > .5) c += uGlow * 2.6 * smoothstep(.9975, .9982, s) * open;
    else { float bite = smoothstep(.9968, .9974, dot(d, normalize(uSun + vec3(.045, .03, 0.)))); c += vec3(1.5, 1.6, 1.9) * smoothstep(.9966, .9972, s) * (1. - bite) * open; }
    vec3 g = floor(d * 90.); vec3 f = fract(d * 90.) - .5; float r = h1(g);
    c += vec3(.8, .9, 1.2) * step(.985, r) * smoothstep(.28, .05, length(f)) * (.6 + .4 * sin(uT * (1. + r * 40.) + r * 900.)) * uNight * open * smoothstep(.02, .25, d.y);
    gl_FragColor = vec4(c, 1.);
  }`
export function Sky({ r = 68 }: { r?: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTop: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Color() }, uNight: { value: 0 }, uDusk: { value: 0 }, uGrey: { value: 0 }, uT: { value: 0 }, uUp: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: SKY,
  }), [])
  useFrame(() => {
    const u = mat.uniforms
    u.uTop.value.setRGB(...air.top)
    u.uLow.value.setRGB(...air.low)
    // the light stands in the south for the sake of shadows; the disc is where you can see it
    u.uSun.value.set(air.sun[0], Math.max(0.6, air.sun[1] - 2), -air.sun[2]).normalize()
    u.uGlow.value.setRGB(...air.light)
    u.uNight.value = air.night
    u.uDusk.value = air.dusk
    u.uGrey.value = air.grey
    u.uT.value = air.t
    u.uUp.value = air.hour > 5.2 && air.hour < 19.2 ? 1 : 0
  })
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[r, 32, 24]} />
    </mesh>
  )
}
/** a basic material that should look dimmer after dark: clouds, sea */
export function dim(m: THREE.MeshBasicMaterial | null, base: V3, least = 0.16) {
  if (!m) return
  const k = least + (1 - least) * air.day
  const g = 1 - air.grey * 0.3
  m.color.setRGB(base[0] * (k * (1 + air.dusk * 0.12)) * g, base[1] * k * g, base[2] * (k + (1 - air.day) * 0.09) * g)
}

/** rain and snow, falling through a box that is always round you, though each drop keeps its own place */
export function Falling() {
  const [rain, snow] = useMemo(() => {
    const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x) }
    const R = 700
    const a = new Float32Array(R * 6)
    const e = new Float32Array(R * 2)
    for (let i = 0; i < R; i++) { const [x, y, z] = [rnd(i) * 30 - 15, rnd(i + 0.3) * 14, rnd(i + 0.7) * 30 - 15]; a.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1 }
    const rg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(a, 3)).setAttribute('aEnd', new THREE.BufferAttribute(e, 1))
    const S = 900
    const b = new Float32Array(S * 3)
    for (let i = 0; i < S; i++) b.set([rnd(i) * 30 - 15, rnd(i + 0.3) * 14, rnd(i + 0.7) * 30 - 15], i * 3)
    const sg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(b, 3))
    const uniforms = () => ({ uF: { value: 0 }, uA: { value: 0 }, uWind: U.uWind, uAt: { value: new THREE.Vector2() }, uC: { value: new THREE.Color() }, uPx: { value: 1 } })
    const mat = (vertexShader: string, fragmentShader: string) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uniforms(), vertexShader, fragmentShader })
    const rm = mat('attribute float aEnd; uniform float uF, uWind; uniform vec2 uAt; varying float vE; void main(){ vec3 p = position; p.xz = mod(p.xz - uAt + 15., 30.) - 15. + uAt; p.y = mod(p.y - uF * (1. + fract(position.x) * .3), 14.); float l = aEnd * .55; p.y += l; p.x += (p.y - 7.) * -(.05 + uWind * .22); vE = aEnd; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', 'uniform float uA; uniform vec3 uC; varying float vE; void main(){ gl_FragColor = vec4(uC, uA * (.5 - vE * .4)); }')
    const sm = mat('uniform float uF, uWind, uPx; uniform vec2 uAt; void main(){ vec3 p = position; float k = .7 + fract(position.z) * .6; p.y = mod(p.y - uF * k, 14.); p.x += uF * uWind * 1.4 + sin(uF * 1.3 + position.z) * .5; p.z += cos(uF * 1.1 + position.x) * .4; p.xz = mod(p.xz - uAt + 15., 30.) - 15. + uAt; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uPx * k / -v.z, 1.5, 14.); }', 'uniform float uA; uniform vec3 uC; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(uC, uA * smoothstep(.5, .2, d)); }')
    return [new THREE.LineSegments(rg, rm), new THREE.Points(sg, sm)] as const
  }, [])
  useFrame(({ size, camera, gl }, dt) => {
    const d = Math.min(dt, 0.1)
    const lit = 0.3 + air.day * 0.7
    for (const [o, much, speed] of [[rain, air.rain, 15], [snow, air.snow, 1.5]] as const) {
      o.visible = much > 0.02
      o.frustumCulled = false
      const u = (o.material as THREE.ShaderMaterial).uniforms
      u.uF.value += d * speed
      u.uAt.value.set(under.x, under.z)
      u.uA.value = much * (o === rain ? 0.75 : 0.95)
      u.uC.value.setRGB(0.75 * lit, 0.86 * lit, lit)
      u.uPx.value = (0.09 * size.height * gl.getPixelRatio()) / Math.tan(((camera as THREE.PerspectiveCamera).fov / 2) * (Math.PI / 180)) / 2
    }
  })
  return (
    <>
      <primitive object={rain} />
      <primitive object={snow} />
    </>
  )
}
/** fog that thickens and thins with the weather */
export function Mist({ game }: { game: Game }) {
  const scene = useThree((s) => s.scene)
  const fog = useMemo(() => new THREE.Fog('#ffffff', 10, 1000), [])
  // it stays outside when you go in
  useEffect(() => () => void Object.assign(fog, { near: 900, far: 1000 }), [fog])
  useFrame(({ camera }) => {
    const m = air.fog
    // it begins behind you, however far off the camera is: never a grey sheet over everything
    fog.near = Math.hypot(camera.position.x - game.x, camera.position.y, camera.position.z - game.z) + 3
    fog.far = fog.near + 24 / Math.max(0.001, m * 0.8 + air.rain * 0.3 + air.snow * 0.3)
    fog.color.setRGB(...air.low)
    // oxlint-disable-next-line react/immutability
    scene.fog = fog // always there, only thinner: taking it away or putting it back would rebuild every material and freeze the picture
  })
  return null
}
/** after the rain */
export function Bow({ at, r }: { at: V3; r: number }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const g = useMemo(() => {
    const out = ['#e8474f', '#f5903c', '#ffd84a', '#5fc46a', '#4a9ce0', '#8a68d0'].map((c, i) => put(new THREE.RingGeometry(r - (i + 1) * 0.62, r - i * 0.62, 48, 1, 0, Math.PI), c, at))
    return mergeGeometries(out)
  }, [at, r])
  useFrame(() => {
    if (!mat.current) return
    mat.current.opacity = air.bow * 0.4
    mat.current.visible = air.bow > 0.02
  })
  return (
    <mesh geometry={g}>
      <meshBasicMaterial ref={mat} vertexColors transparent depthWrite={false} side={THREE.DoubleSide} fog={false} />
    </mesh>
  )
}
/** small lights that come out after dark and keep away from nobody */
export function Fireflies({ at }: { at: V3[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const { d, geo } = useMemo(() => ({ d: new THREE.Object3D(), geo: new THREE.OctahedronGeometry(0.035) }), [])
  const n = at.length * 6
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const on = air.night * (1 - Math.max(air.rain, air.snow, air.wind > 0.8 ? 1 : 0))
    m.visible = on > 0.05
    if (!m.visible) return
    for (let i = 0; i < n; i++) {
      const [x, y, z] = at[i % at.length]
      const t = air.t * (0.35 + (i % 5) * 0.06) + i * 1.7
      d.position.set(x + Math.sin(t) * 1.5 + Math.sin(t * 2.3) * 0.4, y + 0.7 + Math.sin(t * 1.4) * 0.5, z + Math.cos(t * 0.9) * 1.5)
      d.scale.setScalar(on * Math.max(0.01, Math.sin(air.t * 1.6 + i * 2.1)))
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[geo, undefined, n]} frustumCulled={false}>
      <meshBasicMaterial color={[2.2, 2.6, 0.7]} toneMapped={false} />
    </instancedMesh>
  )
}
