import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { useStore } from '../app/store'

/**
 * SCALE chapter props (PRD §10 Chapter 01): abstract human + family-car
 * silhouettes that fade in beside the vehicle so size lands before numbers.
 * Pure primitives, ghost material — they read as diagrams, not content.
 */
export function ScaleProps() {
  const scaleStage = useStore((s) => s.scaleStage)
  const humanRef = useRef<THREE.Group>(null)
  const carRef = useRef<THREE.Group>(null)

  const materials = useMemo(() => {
    const mat = () =>
      new THREE.MeshStandardMaterial({
        color: 0x8fb4c4,
        transparent: true,
        opacity: 0,
        roughness: 0.7,
        metalness: 0.1,
        depthWrite: true,
      })
    const human = mat()
    const car = mat()
    return { human, car }
  }, [])

  useEffect(() => {
    return () => {
      materials.human.dispose()
      materials.car.dispose()
    }
  }, [materials])

  // fade to the stage's target opacity
  useEffect(() => {
    const humanTarget = scaleStage === 'human' || scaleStage === 'both' ? 0.5 : 0
    const carTarget = scaleStage === 'car' || scaleStage === 'both' ? 0.42 : 0
    gsap.to(materials.human, { opacity: humanTarget, duration: 0.9, ease: 'power2.out' })
    gsap.to(materials.car, { opacity: carTarget, duration: 0.9, ease: 'power2.out' })
    if (humanRef.current) humanRef.current.visible = scaleStage !== 'none'
    if (carRef.current) carRef.current.visible = scaleStage !== 'none'
  }, [scaleStage, materials])

  const buildHuman = () => {
    const g = new THREE.Group()
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.85, 6, 12), materials.human)
    body.position.y = 0.22 + 0.85 / 2 + 0.62
    const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 12), materials.human)
    legs.position.y = 0.55 / 2 + 0.06
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), materials.human)
    head.position.y = 1.66
    g.add(body, legs, head)
    g.position.set(3.2, 0, 3.7)
    return g
  }

  const buildCar = () => {
    const g = new THREE.Group()
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.52, 1.78), materials.car)
    base.position.y = 0.32 + 0.52 / 2
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.5, 1.6), materials.car)
    cabin.position.set(-0.25, 0.84 + 0.25, 0)
    g.add(base, cabin)
    for (const [wx, wz] of [
      [1.45, 0.82],
      [1.45, -0.82],
      [-1.45, 0.82],
      [-1.45, -0.82],
    ]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18), materials.car)
      wheel.rotation.x = Math.PI / 2
      wheel.position.set(wx, 0.32, wz)
      g.add(wheel)
    }
    g.position.set(-0.9, 0, 4.9)
    g.rotation.y = 0.12
    return g
  }

  const humanGroup = useMemo(buildHuman, [materials])
  const carGroup = useMemo(buildCar, [materials])

  return (
    <group>
      <group ref={humanRef} visible={false}>
        <primitive object={humanGroup} />
      </group>
      <group ref={carRef} visible={false}>
        <primitive object={carGroup} />
      </group>
    </group>
  )
}
