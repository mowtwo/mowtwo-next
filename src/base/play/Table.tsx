import type { Sound } from '../life'
import { Weiqi, Xiangqi } from './Boards'
import './play.css'
import Trio from './Trio'

export type TableId = 'trio' | 'xiangqi' | 'go'
/** whatever is played sitting down */
export default function Table({ id, ding, onClose, onWin }: { id: TableId; ding: (s: Sound) => void; onClose: () => void; onWin: () => void }) {
  return id === 'trio' ? <Trio ding={ding} onClose={onClose} onWin={onWin} /> : id === 'go' ? <Weiqi ding={ding} onClose={onClose} onWin={onWin} /> : <Xiangqi ding={ding} onClose={onClose} onWin={onWin} />
}
