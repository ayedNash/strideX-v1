import { useCallback, useEffect, useRef, useState } from 'react'
import { advance, emptySession, sports, type Sport } from './pacing'

export function useSession() {
  const values = useRef({
    sport: 'running' as Sport,
    current: 330,
    target: 330,
  })
  const accumulated = useRef(emptySession())
  const timestamp = useRef<number | null>(null)
  const [session, publish] = useState(accumulated.current)
  const [active, setActive] = useState(false)
  const [settings, setSettings] = useState(values.current)

  function settle(now: number) {
    if (timestamp.current === null) return
    const { sport, current, target } = values.current
    accumulated.current = advance(
      accumulated.current,
      Math.max(0, now - timestamp.current) / 1000,
      sport,
      current,
      target,
    )
    timestamp.current = now
    publish(accumulated.current)
  }
  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => settle(performance.now()), 100)
    return () => window.clearInterval(timer)
  }, [active])

  const reset = useCallback(() => {
    timestamp.current = null
    setActive(false)
    accumulated.current = emptySession()
    publish(accumulated.current)
  }, [])
  const selectSport = useCallback(
    (sport: Sport) => {
      if (sport === values.current.sport) return
      reset()
      const { initial } = sports[sport]
      values.current = { sport, current: initial, target: initial }
      setSettings(values.current)
    },
    [reset],
  )
  const configure = useCallback(
    (field: 'current' | 'target', value: number) => {
      const { min, max, targets } = sports[values.current.sport]
      if (!Number.isFinite(value) || value < min || value > max) return
      if (field === 'target' && !(targets as readonly number[]).includes(value))
        return
      settle(performance.now())
      values.current = { ...values.current, [field]: value }
      setSettings(values.current)
    },
    [],
  )
  function toggle() {
    const now = performance.now()
    if (timestamp.current === null) {
      timestamp.current = now
      setActive(true)
    } else {
      settle(now)
      timestamp.current = null
      setActive(false)
    }
  }
  return { session, active, ...settings, selectSport, configure, toggle, reset }
}
