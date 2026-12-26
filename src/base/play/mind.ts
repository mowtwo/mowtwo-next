import * as Go from './go'
import * as Five from './gomoku'
import * as Xq from './xiangqi'

/** The board games think in here, away from the page, so that nothing on it stops moving. */
export type Ask = { n: number } & ({ game: 'xiangqi'; g: Xq.Play; level: Xq.Level } | { game: 'go'; g: Go.Play; level: Go.Level } | { game: 'gomoku'; g: Five.Play; level: Five.Level } | { game: 'count'; g: Go.Play })
export type Answer = { n: number; step?: Xq.Step; five?: number; stone?: Go.Thought; score?: ReturnType<typeof Go.score> }
self.onmessage = ({ data: a }: MessageEvent<Ask>) => {
  const out: Answer = a.game === 'xiangqi' ? { n: a.n, step: Xq.think(a.g, a.level) } : a.game === 'go' ? { n: a.n, stone: Go.think(a.g, a.level) } : a.game === 'gomoku' ? { n: a.n, five: Five.think(a.g, a.level) } : { n: a.n, score: Go.score(a.g, Go.owners(a.g, 500)) }
  self.postMessage(out)
}
