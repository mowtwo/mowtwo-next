import { useLocale } from '../i18n/context'
import { type Way, WAYS } from './dare'
import { RIVALS } from './meet'

/** how would you like it? */
export function DarePanel({ rival, won, lost, onPick, onClose }: { rival: string; /** how often you have come back empty-handed */ lost: number; /** the spark is yours already: this is for fun */ won: boolean; onPick: (w: Way) => void; onClose: () => void }) {
  const { t } = useLocale()
  const q = RIVALS[rival]
  return (
    <div className="base-map" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="base-about base-bag base-pals dare">
        <button className="base-x" aria-label={t({ en: 'Close', zh: '关闭' })} onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        <h2>{t(q.name)}</h2>
        <p className="wide">{t(q.before)}</p>
        {lost > 0 && !won && <p className="wide">{t({ en: 'He has seen you try. Fists and guns go a little easier this time.', zh: '他看你打得辛苦，这次格斗和射击会收着点。' })}</p>}
        <div className="pals-first">{WAYS.map((w, i) => <button key={w.id} autoFocus={!i} onClick={() => onPick(w.id)}><svg viewBox="0 0 24 24" aria-hidden><path d={w.d} /></svg><b>{t(w.name)}</b><small>{t(w.what(rival))}</small></button>)}</div>
        <p className="wide">{t(won ? { en: 'You have this spark already. Again, then?', zh: '这颗火种你已经拿到了，再打一场也行。' } : { en: 'Whichever you win, the spark is yours.', zh: '三选一，赢哪种都给火种。' })}</p>
      </article>
    </div>
  )
}
