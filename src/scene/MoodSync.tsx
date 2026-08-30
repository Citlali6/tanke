import { useEffect } from 'react'
import gsap from 'gsap'
import { lightMood, MOOD_DEFAULT, MOOD_XRAY } from '../lib/lightMood'
import { useStore } from '../app/store'

/**
 * Tweens the central light mood when the display mode changes — X-Ray
 * attenuates the environment so internal highlights read clearly (PRD §9.4).
 */
export function MoodSync() {
  const displayMode = useStore((s) => s.displayMode)

  useEffect(() => {
    const target = displayMode === 'xray' ? MOOD_XRAY : MOOD_DEFAULT
    gsap.to(lightMood, {
      ...target,
      duration: 0.8,
      ease: 'power2.out',
      overwrite: true,
    })
  }, [displayMode])

  return null
}
