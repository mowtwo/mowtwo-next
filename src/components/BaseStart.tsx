import { useEffect, useState } from 'react'
import { useLocale } from '../i18n/context'
import './base-start.css'

/** how long the castle takes to stand up, and how long it takes to walk in through the door */
const UP = 2100
const IN = 1050
const DOING = [{ zh: '翻开第一页', en: 'Opening the book' }, { zh: '给机器人上发条', en: 'Winding up the robot' }, { zh: '找钥匙', en: 'Looking for the key' }, { zh: '开门', en: 'Open!' }]

/**
 * The secret base starts up by itself, and not like the site does: a pop-up book. The hills come up, the
 * towers after them, somebody made of tin jumps out in front; when the place behind is there the door
 * opens, and you go in through it.
 */
export default function BaseStart({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const { t } = useLocale()
  const [up, setUp] = useState(false)
  const [step, setStep] = useState(0)
  useEffect(() => { const id = window.setTimeout(() => setUp(true), UP); const say = window.setInterval(() => setStep((n) => Math.min(2, n + 1)), 1000); return () => { window.clearTimeout(id); window.clearInterval(say) } }, [])
  const go = ready && up
  useEffect(() => {
    if (!go) return
    const id = window.setTimeout(onDone, IN)
    return () => window.clearTimeout(id)
  }, [go, onDone])
  return (
    <div className={`base-start ${go ? 'go' : ''}`} role="status" aria-label={t({ zh: '秘密基地启动中', en: 'The secret base is starting' })}>
      <div className="base-start-in">
        <svg viewBox="0 0 512 512" aria-hidden>
          <g className="far"><path fill="#5d7f9c" d="M-300 330H0L96 210l72 84 44-40 90 86z" /><path fill="#e8f0f4" d="m96 210-34 42 22-6 14 16 16-18 14 4z" /><path fill="#a8553c" d="M812 350H512l-60-140h-46l-86 130z" /></g>
          <path className="sea" fill="#2f9fd0" d="M-600 326H1112V640H-600z" />
          <g className="hill"><path fill="#5cb04a" d="M-600 430 0 400 150 340l220-6 142 58 600 30V700H-600z" /><path fill="#4a9a3e" d="M-600 480 0 452 190 400l322 44 600 30V900H-600z" /><path fill="#e3cfa2" d="M226 392h60l330 660H-104z" /></g>
          <g className="tower t1"><path fill="#d9c08e" d="M128 190h62v206h-62z" /><path fill="#c5a974" d="M160 190h30v206h-30z" /><path fill="#ec7f30" d="m159 88 44 102h-88z" /><path fill="#cf6420" d="m159 88 44 102h-44z" /><path className="flag" fill="#6b3fa0" d="M159 88V58l30 11-30 11z" /></g>
          <g className="tower t2"><path fill="#d9c08e" d="M322 190h62v206h-62z" /><path fill="#c5a974" d="M354 190h30v206h-30z" /><path fill="#ec7f30" d="m353 88 44 102h-88z" /><path fill="#cf6420" d="m353 88 44 102h-44z" /><path className="flag" fill="#6b3fa0" d="M353 88V58l30 11-30 11z" /></g>
          <g className="tower t3"><path fill="#d9c08e" d="M190 226h132v170H190z" /><path fill="#c5a974" d="M256 226h66v170h-66zM216 150h80v80h-80z" /><path fill="#ec7f30" d="m256 62 60 92H196z" /><path fill="#cf6420" d="m256 62 60 92h-60z" /><path className="gem" fill="#5fe6ff" d="m256 176 11 17-11 17-11-17z" /><path className="light" fill="#fff6d8" d="M218 396v-74l38-40 38 40v74z" /><path className="leaf l" fill="#7a5232" d="M256 282v114h-38v-74z" /><path className="leaf r" fill="#5a3a24" d="M256 282v114h38v-74z" /></g>
        </svg>
      </div>
      <img src="/app/base-robot.webp" alt="" draggable={false} />
      <div className="base-start-say"><b>{t({ zh: '秘密基地', en: 'Secret Base' })}</b><i /><small>{t(DOING[go ? 3 : step])}</small></div>
    </div>
  )
}
