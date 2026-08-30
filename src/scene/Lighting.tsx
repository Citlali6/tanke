import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { lightMood } from '../lib/lightMood'

/**
 * Digital Hangar lighting: large soft key from above-front, cool rim from the
 * rear, gentle fill — a museum stage, never noon sunlight (PRD §14). All
 * intensities are multiplied by lightMood every frame (intro/xray moods).
 */
export function Lighting() {
  const scene = useThree((s) => s.scene)
  const keyRef = useRef<THREE.SpotLight>(null)
  const rimRef = useRef<THREE.SpotLight>(null)
  const sweepRef = useRef<THREE.SpotLight>(null)
  const hemiRef = useRef<THREE.HemisphereLight>(null)

  const base = useMemo(
    () => ({
      key: 260,
      rim: 260,
      sweep: 900,
      hemi: 0.18,
    }),
    [],
  )

  useFrame(() => {
    const m = lightMood
    if (keyRef.current) keyRef.current.intensity = base.key * m.key
    if (rimRef.current) rimRef.current.intensity = base.rim * m.rim
    if (hemiRef.current) hemiRef.current.intensity = base.hemi * m.env
    scene.environmentIntensity = 0.5 * m.env

    const sweep = sweepRef.current
    if (sweep) {
      sweep.intensity = base.sweep * m.sweep
      // travels rear → front across the hangar during the intro
      sweep.position.x = -6 + m.sweepX * 12
      sweep.target.position.x = -6 + m.sweepX * 12
      sweep.target.updateMatrixWorld()
    }
  })

  return (
    <>
      <hemisphereLight ref={hemiRef} args={['#39424a', '#0a0c0d', 0.18]} />

      {/* key: big soft top-front light, slightly left */}
      <spotLight
        ref={keyRef}
        position={[5, 9, 6]}
        angle={0.6}
        penumbra={1}
        distance={40}
        decay={1.6}
        color="#fff4e4"
      />

      {/* rim: cool backlight for steel edges */}
      <spotLight
        ref={rimRef}
        position={[-7, 7.5, -7]}
        angle={0.7}
        penumbra={1}
        distance={42}
        decay={1.6}
        color="#cfe4f2"
      />

      {/* narrow top band that sweeps the hull during the cinematic intro */}
      <spotLight
        ref={sweepRef}
        position={[-6, 7, 0]}
        angle={0.32}
        penumbra={0.6}
        distance={26}
        decay={1.4}
        color="#e8f2f8"
        target-position={[0, 1, 0]}
      />

      {/* very subtle studio environment built procedurally — no network HDR */}
      <Environment resolution={128} frames={1} background={false} environmentIntensity={0.5}>
        <color attach="background" args={['#050708']} />
        <Lightformer form="rect" intensity={1.4} position={[0, 6, 0]} scale={[12, 4, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.5} position={[6, 2.5, -6]} scale={[8, 2, 1]} rotation-y={Math.PI / 3} />
        <Lightformer form="rect" intensity={0.35} position={[-7, 2, 5]} scale={[8, 2, 1]} rotation-y={-Math.PI / 3} />
      </Environment>
    </>
  )
}
