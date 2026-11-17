'use client'

import { useEffect, useRef, useState } from 'react'

type CountdownOptions = { enabled: boolean; onDone: () => void; seconds?: number }

/**
 * The verify page's countdown to sign-in (spec M2-01 AC-5, AC-6; M2-08 Q5 B). It runs only when enabled (the link
 * worked) and stops for good on `stop()`, any key press or any focus move, so the timed move passes WCAG 2.2.1.
 */
export function useVerifyCountdown({ enabled, onDone, seconds = 5 }: CountdownOptions) {
  const [secondsLeft, setSecondsLeft] = useState(seconds)
  const [isStopped, setStopped] = useState(false)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!enabled || isStopped) return
    const stop = () => setStopped(true)
    document.addEventListener('keydown', stop)
    document.addEventListener('focusin', stop)
    const timer = setInterval(() => setSecondsLeft((left) => Math.max(left - 1, 0)), 1000)
    return () => {
      clearInterval(timer)
      document.removeEventListener('keydown', stop)
      document.removeEventListener('focusin', stop)
    }
  }, [enabled, isStopped])

  useEffect(() => {
    if (enabled && !isStopped && secondsLeft === 0) onDoneRef.current()
  }, [enabled, isStopped, secondsLeft])

  return { secondsLeft, isStopped, stop: () => setStopped(true) }
}
