import { ContactShadows, MeshReflectorMaterial, Sparkles } from '@react-three/drei'
import { useStore } from '../app/store'

/**
 * Hangar floor + atmosphere. A slightly reflective dark floor grounds the
 * vehicle like a museum plinth; dust is nearly invisible except in light
 * beams. Reflections are dropped on the low quality tier (PRD §14, §28).
 */
export function Hangar() {
  const qualityTier = useStore((s) => s.qualityTier)
  const showReflections = qualityTier === 'high'

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0}>
        <planeGeometry args={[120, 120]} />
        {showReflections ? (
          <MeshReflectorMaterial
            blur={[280, 60]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={5}
            roughness={0.92}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#0a0c0d"
            metalness={0.35}
            mirror={0.35}
          />
        ) : (
          <meshStandardMaterial color="#0a0c0d" roughness={0.95} metalness={0.1} />
        )}
      </mesh>

      {/* contact grounding */}
      <ContactShadows
        position={[0, 0.001, 0]}
        scale={16}
        blur={2.6}
        opacity={0.62}
        far={4}
        resolution={512}
        frames={1}
        color="#000000"
      />

      {qualityTier !== 'low' && (
        <Sparkles
          count={50}
          scale={[18, 5.5, 18]}
          position={[0, 2.8, 0]}
          size={1.4}
          speed={0.05}
          opacity={0.22}
          color="#9fb4bd"
        />
      )}
    </group>
  )
}
