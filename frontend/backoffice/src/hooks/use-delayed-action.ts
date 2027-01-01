import { useEffect, useRef } from 'react'

/** Runs an action once nobody has asked for it for a while. */
export function useDelayedAction(action: () => void, delayMs: number) {
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function cancel() {
    window.clearTimeout(timer.current)
    timer.current = undefined
  }

  return {
    schedule() {
      cancel()
      timer.current = window.setTimeout(() => {
        timer.current = undefined
        action()
      }, delayMs)
    },
    /** Runs the action now if it is still waiting. */
    flush() {
      if (timer.current === undefined) return
      cancel()
      action()
    },
    cancel,
  }
}
