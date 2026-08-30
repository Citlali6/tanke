import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { useTankRuntime } from '../tank/TankRuntimeContext'
import { useStore } from '../app/store'
import { thock } from '../lib/audio'

/**
 * Exploded view runtime. The store holds the TARGET amount only (0..1);
 * this component integrates the CURRENT value per frame and applies
 * position = basePosition + dir * distance * eased(local) — always computed
 * from the assembly base, so it is perfectly reversible with zero drift.
 *
 * Each group owns a sub-range of the master 0..1 (skirts → tracks → turret →
 * gun → power → crew), giving the slider its layered reveal and matching the
 * 25/50/75 magnet labels (PRD §9.5).
 */

export const explodeRuntime = { current: 0 }

let lastApplied = -1

const smooth = (t: number) => t * t * (3 - 2 * t)

export function ExplodedMode() {
  const { adapter } = useTankRuntime()
  const explodedTarget = useStore((s) => s.explodedTarget)

  const explodedEntries = useMemo(
    () =>
      Array.from(adapter.allParts())
        .filter((p) => p.explode)
        .map((p) => ({
          node: p.node,
          base: p.basePosition,
          dir: new THREE.Vector3(...p.explode!.dir).normalize(),
          distance: p.explode!.distance,
          range: p.explode!.range,
        })),
    [adapter],
  )

  useFrame((_, delta) => {
    const cur = explodeRuntime.current
    const diff = explodedTarget - cur
    if (Math.abs(diff) < 0.0004) {
      if (cur !== explodedTarget) explodeRuntime.current = explodedTarget
    } else {
      explodeRuntime.current = cur + diff * Math.min(1, delta * 9)
    }

    const t = explodeRuntime.current
    if (Math.abs(t - lastApplied) < 0.00015) return
    lastApplied = t

    for (const e of explodedEntries) {
      const local = Math.min(1, Math.max(0, (t - e.range[0]) / (e.range[1] - e.range[0])))
      const k = smooth(local) * e.distance
      e.node.position.set(e.base.x + e.dir.x * k, e.base.y + e.dir.y * k, e.base.z + e.dir.z * k)
    }
  })

  // leaving the mode returns every group exactly home (also covers unmount)
  useEffect(() => {
    return () => {
      for (const e of explodedEntries) e.node.position.copy(e.base)
      explodeRuntime.current = 0
      lastApplied = -1
    }
  }, [explodedEntries])

  return null
}

/** Magnet snap used by the slider on release (nodes 0/25/50/75/100). */
export function snapExplode(nodeValue: number): void {
  const proxy = { v: useStore.getState().explodedTarget }
  gsap.to(proxy, {
    v: nodeValue,
    duration: 0.28,
    ease: 'power2.out',
    onUpdate: () => useStore.getState().setExplodedTarget(proxy.v),
    onComplete: () => {
      useStore.getState().setExplodedTarget(nodeValue)
      thock()
    },
  })
}
