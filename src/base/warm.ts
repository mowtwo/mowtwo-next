import * as THREE from 'three'

/**
 * Everything a change is going to show, made ready before it starts. A shader is written for a
 * certain number of lights, and during a change the place and its lamps are gone: that is a second
 * set for whoever is standing there. Left to the last moment, the picture stops while they are made,
 * once on the way in and once on the way out.
 */
type Parts = { world: THREE.Object3D | null; self: THREE.Object3D | null; show: THREE.Object3D | null }
/** what is drawn goes through the glow first, so it is written for a picture that is not the screen */
const paper = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
export function warm(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, { world, self, show }: Parts) {
  if (!self || !show) return
  const was = gl.getRenderTarget()
  gl.setRenderTarget(paper)
  // the whole place as it is, with everything in it that has not been seen yet
  gl.compile(scene, camera)
  // then whoever changes, and what there is round them, with the place gone; the lights are counted from the scene
  const both = { traverse: (f: (o: THREE.Object3D) => void) => { self.traverse(f); show.traverse(f) }, traverseVisible: () => {} } as unknown as THREE.Object3D
  const lamps = show.children.find((q) => q.userData.lamps)
  const [a, b, c] = [world?.visible, show.visible, lamps?.visible]
  if (world) world.visible = false
  show.visible = true
  if (lamps) lamps.visible = true
  gl.compile(both, camera, scene)
  if (world) world.visible = a!
  show.visible = b
  if (lamps) lamps.visible = c!
  gl.setRenderTarget(was)
}
/** the people on your list, one whenever there is a moment: choosing one is then only a matter of showing them */
export function gather(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, jobs: (() => THREE.Object3D | null | void)[]) {
  let id = 0; let i = 0
  const next = () => {
    if (i >= jobs.length) return
    const extra = jobs[i++]()
    // something of their own on top: its shaders are written off to one side, and the picture never waits
    if (extra) { const was = gl.getRenderTarget(); gl.setRenderTarget(paper); void gl.compileAsync(extra, camera, scene).catch(() => {}); gl.setRenderTarget(was) }
    id = window.setTimeout(next, 180)
  }
  id = window.setTimeout(next, 2500)
  return () => window.clearTimeout(id)
}
