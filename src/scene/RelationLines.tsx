import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { systems } from '../content'
import { useStore } from '../app/store'

/**
 * Key relationship polylines shown in Systems mode (PRD §9.2): 1–3 lines per
 * system that make its internal logic readable (power flow, aiming chain,
 * ground contact, crew coordination). Drawn depth-test-free so they read as
 * an overlay on top of the dimmed vehicle.
 */
export function RelationLines() {
  const displayMode = useStore((s) => s.displayMode)
  const selectedSystemId = useStore((s) => s.selectedSystemId)

  const lines = useMemo(() => {
    if (displayMode !== 'systems' || !selectedSystemId) return []
    const sys = systems.find((s) => s.id === selectedSystemId)
    if (!sys?.relations) return []
    return sys.relations.map((polyline) => {
      const geo = new THREE.BufferGeometry().setFromPoints(
        polyline.map((p) => new THREE.Vector3(...p)),
      )
      const mat = new THREE.LineBasicMaterial({
        color: 0x75d6e6,
        transparent: true,
        opacity: 0.6,
        depthTest: false,
      })
      const line = new THREE.Line(geo, mat)
      line.renderOrder = 20
      return line
    })
  }, [displayMode, selectedSystemId])

  useEffect(() => {
    return () => {
      for (const l of lines) {
        l.geometry.dispose()
        ;(l.material as THREE.Material).dispose()
      }
    }
  }, [lines])

  return (
    <group>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </group>
  )
}
