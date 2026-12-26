import { draw } from './draw'
import { fresh, H, type Input, type Noise, type State, step, W } from './run'

/** the console under the big screen: keeps the picture going, runs the level when somebody plays */
export class Machine {
  canvas = document.createElement('canvas')
  state: State = fresh()
  input: Input = { left: false, right: false, jump: false }
  on = false
  onNoise: (n: Noise) => void = () => {}
  private beat = 0
  private rest = 0
  private x: CanvasRenderingContext2D
  constructor() {
    this.canvas.width = W
    this.canvas.height = H
    this.x = this.canvas.getContext('2d')!
    this.x.imageSmoothingEnabled = false
    draw(this.x, this.state, 0)
  }
  start(level = this.state.level) {
    this.state = fresh('run', level)
    this.input = { left: false, right: false, jump: false }
    this.state.held = true
    this.on = true
  }
  stop() {
    this.on = false
    this.state = fresh('title', this.state.level)
  }
  /** true when there is a new picture */
  tick(dt: number) {
    this.rest = Math.min(0.1, this.rest + dt)
    const n = Math.floor(this.rest * 60 + 1e-6)
    this.rest -= n / 60
    for (let i = 0; i < n; i++) {
      this.beat++
      if (this.on) step(this.state, this.input, this.onNoise)
    }
    // nobody playing: a few pictures a second are plenty
    if (!n || (!this.on && this.beat % 6 >= n)) return false
    draw(this.x, this.state, this.beat)
    return true
  }
}
