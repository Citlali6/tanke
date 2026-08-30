import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { cameraDirector } from './CameraDirector'
import { useStore } from '../app/store'

/**
 * Binds the R3F camera + OrbitControls to the CameraDirector and wires
 * interruptible interaction: any pointer grab while a focus/cinematic move is
 * running returns the user to Free Camera immediately (PRD §18.4).
 *
 * The director is initialized from a callback ref — it fires during commit,
 * independent of makeDefault's state registration timing.
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const [ready, setReady] = useState(false)
  const gl = useThree((s) => s.gl)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const experienceMode = useStore((s) => s.experienceMode)
  const cameraMode = useStore((s) => s.cameraMode)

  const attachControls = useCallback(
    (node: OrbitControlsImpl | null) => {
      controlsRef.current = node
      if (node && !ready) {
        cameraDirector.init(camera, node)
        ;(window as unknown as { __camera?: THREE.PerspectiveCamera }).__camera = camera
        ;(window as unknown as { __controls?: OrbitControlsImpl }).__controls = node
        setReady(true)
      }
    },
    [camera, ready],
  )

  // controls locked unless we are in free mode
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls || !ready) return
    controls.enabled = cameraMode === 'free' && experienceMode !== 'intro'
  }, [ready, cameraMode, experienceMode])

  // pointer-down interrupts director moves; in guided mode it is a takeover
  // (PRD §33 tour_takeover): the tour ends, the user keeps the camera
  useEffect(() => {
    const el = gl.domElement
    const onDown = () => {
      const store = useStore.getState()
      if (store.experienceMode === 'intro') return
      if (store.experienceMode === 'guided') store.stopTour()
      cameraDirector.interrupt()
    }
    el.addEventListener('pointerdown', onDown)
    return () => el.removeEventListener('pointerdown', onDown)
  }, [gl])

  // first user drag ends the "drag to explore" prompt (PRD §19)
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls || !ready) return
    const onStart = () => {
      const state = useStore.getState()
      if (state.experienceMode === 'explore') {
        window.dispatchEvent(new CustomEvent('ironatlas:first-drag'))
      }
    }
    controls.addEventListener('start', onStart)
    return () => controls.removeEventListener('start', onStart)
  }, [ready])

  return (
    <OrbitControls
      ref={attachControls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.55}
      zoomSpeed={0.8}
      panSpeed={0.6}
      minDistance={3.4}
      maxDistance={17}
      maxPolarAngle={1.51}
      minPolarAngle={0.12}
    />
  )
}
