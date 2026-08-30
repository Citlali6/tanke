export type QualityTier = 'low' | 'medium' | 'high'

/**
 * Initial quality guess from device signals (PRD §27).
 * Can be overridden via URL: ?quality=low|medium|high or ?light=1.
 */
export function detectQualityTier(): QualityTier {
  try {
    const params = new URLSearchParams(window.location.search)
    const forced = params.get('quality') ?? (params.get('light') ? 'low' : null)
    if (forced === 'low' || forced === 'medium' || forced === 'high') return forced

    const nav = navigator as Navigator & { deviceMemory?: number }
    const memory = nav.deviceMemory ?? 8
    const cores = navigator.hardwareConcurrency ?? 8
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)

    if (mobileUA || coarse || memory <= 2) return 'low'
    if (memory >= 8 && cores >= 8) return 'high'
    return 'medium'
  } catch {
    return 'medium'
  }
}

export function reducedMotionPreferred(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

/** Dev/testing affordance: ?skipintro boots straight into explore mode. */
export function skipIntroForced(): boolean {
  try {
    return new URLSearchParams(window.location.search).has('skipintro')
  } catch {
    return false
  }
}

export function isTouchDevice(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches
  } catch {
    return false
  }
}
