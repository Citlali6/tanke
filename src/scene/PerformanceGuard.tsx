import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useStore } from '../app/store'
import { isTouchDevice } from '../lib/detect'

/**
 * Rolling FPS watchdog (PRD §27): three consecutive seconds below the floor
 * trigger exactly one tier downgrade + a gentle toast. Never upgrades back
 * mid-session to avoid oscillation.
 */
export function PerformanceGuard() {
  const setQualityTier = useStore((s) => s.setQualityTier)
  const accum = useRef({ time: 0, frames: 0, strikes: 0, downgraded: false })

  useFrame((_, delta) => {
    const a = accum.current
    if (a.downgraded) return
    a.time += delta
    a.frames += 1
    if (a.time < 3) return

    const fps = a.frames / a.time
    const floor = isTouchDevice() ? 26 : 42
    const tier = useStore.getState().qualityTier

    if (fps < floor && tier !== 'low') {
      // two consecutive slow windows before degrading — a one-off stall
      // (shader compile, GC) must not permanently downgrade the session
      a.strikes += 1
      if (a.strikes >= 2) {
        a.downgraded = true
        setQualityTier(tier === 'high' ? 'medium' : 'low')
        window.dispatchEvent(new CustomEvent('ironatlas:quality-downgrade'))
      }
    } else {
      a.strikes = 0
    }
    a.time = 0
    a.frames = 0
  })

  return null
}
