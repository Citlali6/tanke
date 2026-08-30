import { EffectComposer, Bloom, Vignette, SMAA } from '@react-three/postprocessing'
import { useStore } from '../app/store'

/**
 * Restrained post: subtle bloom for hot steel highlights, gentle vignette,
 * SMAA when the composer is active. No DOF / flare / heavy CA (PRD §14.3).
 * Low tier renders without a composer at native AA.
 */
export function PostFX() {
  const qualityTier = useStore((s) => s.qualityTier)
  if (qualityTier === 'low') return null

  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.32} luminanceThreshold={0.72} luminanceSmoothing={0.25} mipmapBlur />
      <Vignette offset={0.22} darkness={0.42} />
      <SMAA />
    </EffectComposer>
  )
}
