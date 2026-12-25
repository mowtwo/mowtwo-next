import { useEffect } from 'react'
import type { PlayerProps } from './index'

export default function SkipEgg({ onLeave, onGone }: PlayerProps) {
  useEffect(() => {
    onLeave()
    onGone()
  }, [onLeave, onGone])
  return null
}
