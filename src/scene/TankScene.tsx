import { Canvas } from '@react-three/fiber'
import { useStore, type QualityTier } from '../app/store'
import { Lighting } from './Lighting'
import { Hangar } from './Hangar'
import { PostFX } from './PostFX'
import { MoodSync } from './MoodSync'
import { DebugStats } from './DebugStats'
import { RelationLines } from './RelationLines'
import { TankModel } from '../tank/TankModel'
import { ScaleProps } from '../tour/ScaleProps'
import { HotspotLayer } from '../hotspots/HotspotLayer'
import { ExplodedMode } from '../systems/ExplodedMode'
import { CameraRig } from '../camera/CameraRig'
import { PerformanceGuard } from './PerformanceGuard'

const DPR: Record<QualityTier, [number, number]> = {
  low: [1, 1],
  medium: [1, 1.5],
  high: [1, 2],
}

/**
 * The full 3D viewport. The canvas always fills the screen (PRD §8.1);
 * panels overlay it instead of squeezing it.
 */
export function TankScene() {
  const qualityTier = useStore((s) => s.qualityTier)

  return (
    <Canvas
      className="scene-canvas"
      dpr={DPR[qualityTier]}
      camera={{ fov: 38, near: 0.2, far: 120, position: [7.4, 2.7, 6.6] }}
      gl={{ antialias: qualityTier === 'low', powerPreference: 'high-performance' }}
      onPointerMissed={() => {
        const store = useStore.getState()
        if (store.experienceMode !== 'intro') store.selectPart(null)
      }}
    >
      <color attach="background" args={['#07090A']} />
      <fog attach="fog" args={['#07090A', 16, 48]} />

      <Lighting />
      <Hangar />
      <ScaleProps />

      <TankModel>
        <HotspotLayer />
        <ExplodedMode />
      </TankModel>

      <MoodSync />
      <RelationLines />
      <PerformanceGuard />
      <CameraRig />
      <PostFX />
      <DebugStats />
    </Canvas>
  )
}
