import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { HotspotData } from '../content'
import { getPart } from '../content'
import { useTankRuntime } from '../tank/TankRuntimeContext'
import { useStore } from '../app/store'
import { cameraDirector } from '../camera/CameraDirector'
import { tick } from '../lib/audio'

/**
 * A museum-style hotspot: small ring + label, projected each frame with a
 * cheap raycast occlusion test against the tank. Clicking focuses the camera
 * (interruptible), highlights the part and opens the info card.
 */
export function Hotspot({ hotspot }: { hotspot: HotspotData }) {
  const runtime = useTankRuntime()
  const part = getPart(hotspot.partId)
  const anchor = useMemoVec(hotspot.anchor)
  const raycaster = useRef(new THREE.Raycaster())
  const wrapperRef = useRef<HTMLDivElement>(null)
  const language = useStore((s) => s.language)
  const reducedMotion = useStore((s) => s.reducedMotion)
  const occluded = useRef(false)

  const label = language === 'zh' ? hotspot.labelZh : hotspot.labelEn

  useEffect(() => {
    const el = wrapperRef.current
    return () => {
      if (el) el.style.opacity = '1'
    }
  }, [])

  useFrame(({ camera }) => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    // occlusion: raycast camera → anchor; translucent ghost/dim materials do
    // not count as occluders so internal hotspots stay usable in X-Ray/Crew
    const toAnchor = new THREE.Vector3().subVectors(anchor, camera.position)
    const dist = toAnchor.length()
    raycaster.current.set(camera.position, toAnchor.normalize())
    raycaster.current.far = dist - 0.25
    const hits = raycaster.current.intersectObjects(runtime.adapter.allMeshes(), false)
    const blocked = hits.some((h) => {
      const mat = (h.object as THREE.Mesh).material
      const mats = Array.isArray(mat) ? mat : [mat]
      return mats.every((m) => !(m instanceof THREE.Material) || !m.transparent) && mats.length > 0
    })
    const isOccluded = blocked
    if (isOccluded !== occluded.current) {
      occluded.current = isOccluded
      wrapper.dataset.occluded = isOccluded ? '1' : '0'
    }

    // gentle size response to distance
    const d = camera.position.distanceTo(anchor)
    const scale = Math.min(1.15, Math.max(0.7, 7.5 / Math.max(d, 1)))
    wrapper.style.transform = `scale(${scale.toFixed(2)})`
  })

  if (!part) return null

  const onSelect = () => {
    const store = useStore.getState()
    if (store.experienceMode === 'intro') return
    tick()
    // internal parts are invisible in exterior/systems — auto-enter the mode
    // that reveals them (PRD §9.3 / §9.4 behavior)
    if (hotspot.suggestMode && (store.displayMode === 'exterior' || store.displayMode === 'systems')) {
      store.setDisplayMode(hotspot.suggestMode)
    }
    store.selectPart(hotspot.highlight ?? hotspot.partId)
    cameraDirector.focusOn(anchor, hotspot.focusDistance, 1.0)
    window.dispatchEvent(new CustomEvent('ironatlas:hotspot-open', { detail: hotspot.id }))
  }

  return (
    <Html position={anchor.toArray()} center zIndexRange={[20, 0]} wrapperClass="hotspot-html">
      <div
        ref={wrapperRef}
        className={`hotspot ${reducedMotion ? '' : 'hotspot--pulse'}`}
        data-discover={hotspot.id === 'H01' ? '1' : '0'}
      >
        <button
          type="button"
          className="hotspot__button"
          onClick={onSelect}
          aria-label={label}
          title={label}
        >
          <span className="hotspot__ring" />
          <span className="hotspot__dot" />
        </button>
        <span className="hotspot__label">{label}</span>
      </div>
    </Html>
  )
}

function useMemoVec(arr: [number, number, number]): THREE.Vector3 {
  return useMemo(() => new THREE.Vector3(...arr), [arr])
}
