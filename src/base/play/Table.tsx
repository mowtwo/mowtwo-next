import type { Sound } from '../life'
import { Gomoku, Weiqi, Xiangqi } from './Boards'
import './play.css'
import Trio from './Trio'

export type TableId = 'trio' | 'xiangqi' | 'go' | 'gomoku'
/** whatever is played sitting down */
export default function Table({ id, ding, flair, onClose, onWin }: { id: TableId; /** somebody who calls out his moves */ flair?: boolean; ding: (s: Sound) => void; onClose: () => void; onWin: () => void }) {
  return id === 'trio' ? <Trio ding={ding} onClose={onClose} onWin={onWin} /> : id === 'go' ? <Weiqi flair={flair} ding={ding} onClose={onClose} onWin={onWin} /> : id === 'gomoku' ? <Gomoku ding={ding} onClose={onClose} onWin={onWin} /> : <Xiangqi ding={ding} onClose={onClose} onWin={onWin} />
}
