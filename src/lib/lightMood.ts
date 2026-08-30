/**
 * Central lighting mood — the only place light intensities are animated.
 * Intro (sweep / reveal), X-Ray (background attenuation) and future tour
 * chapters tween these values; Lighting reads them every frame.
 */
export interface LightMood {
  /** master environment / ambient level 0..1 */
  env: number
  key: number
  fill: number
  rim: number
  /** moving narrow top light band used by the intro, 0..1 */
  sweep: number
  /** sweep light travel progress along the hull 0..1 */
  sweepX: number
  /** ground reflection strength multiplier */
  ground: number
}

export const lightMood: LightMood = {
  env: 0,
  key: 0,
  fill: 0,
  rim: 0,
  sweep: 0,
  sweepX: 0,
  ground: 1,
}

export const MOOD_DEFAULT: LightMood = {
  env: 1,
  key: 1,
  fill: 1,
  rim: 1,
  sweep: 0,
  sweepX: 0,
  ground: 1,
}

export const MOOD_XRAY: LightMood = {
  env: 0.42,
  key: 0.5,
  fill: 0.6,
  rim: 0.9,
  sweep: 0,
  sweepX: 0,
  ground: 0.45,
}
