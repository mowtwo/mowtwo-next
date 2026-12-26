import type { Sound } from '../life'
import type { Switch } from '../typing/switches'
import Typing from '../typing/Typing'
import { Gomoku, Weiqi, Xiangqi } from './Boards'
import './play.css'
import Trio from './Trio'

export type TableId = 'trio' | 'xiangqi' | 'go' | 'gomoku' | 'typing'
/** whatever is played sitting down */
export default function Table({ id, ding, flair, owner, touch, clack, onClose, onWin }: { id: TableId; /** somebody who calls out his moves */ flair?: boolean; /** and somebody who brought the keyboard */ owner: boolean; touch: boolean; clack: (s: Switch, down: boolean, big?: boolean, travel?: number) => void; ding: (s: Sound) => void; onClose: () => void; onWin: () => void }) {
  if (id === 'typing') return <Typing owner={owner} touch={touch} clack={clack} ding={ding} onClose={onClose} onWin={onWin} />
  return id === 'trio' ? <Trio ding={ding} onClose={onClose} onWin={onWin} /> : id === 'go' ? <Weiqi flair={flair} ding={ding} onClose={onClose} onWin={onWin} /> : id === 'gomoku' ? <Gomoku ding={ding} onClose={onClose} onWin={onWin} /> : <Xiangqi ding={ding} onClose={onClose} onWin={onWin} />
}
