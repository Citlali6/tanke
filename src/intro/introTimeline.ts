import * as THREE from 'three'
import gsap from 'gsap'
import { cameraDirector } from '../camera/CameraDirector'
import { lightMood, MOOD_DEFAULT } from '../lib/lightMood'
import { getPreset } from '../camera/presets'

/**
 * Cinematic intro shot list (PRD §7.2). Camera moves go ONLY through the
 * CameraDirector; DOM text is driven by phases; lights by lightMood.
 */

export type IntroPhase = 'black' | 'logo' | 'silhouette' | 'dolly' | 'hero' | 'title' | 'handoff'

const S1_POS = new THREE.Vector3(4.7, 1.62, 0.85)
const S1_TGT = new THREE.Vector3(3.2, 2.0, 0)
const DOLLY_FROM = new THREE.Vector3(4.6, 0.62, -3.2)
const DOLLY_TGT_FROM = new THREE.Vector3(3.0, 1.2, -0.3)
const DOLLY_TO = new THREE.Vector3(2.3, 0.85, -4.7)
const DOLLY_TGT_TO = new THREE.Vector3(3.5, 1.55, 0.2)
const HERO = getPreset('HERO_3Q')

interface IntroHandle {
  kill: () => void
}

export function playIntroTimeline(
  setPhase: (p: IntroPhase) => void,
  onHandoff: () => void,
): IntroHandle {
  const tl = gsap.timeline()

  // dev affordance: ?introslow=N stretches the timeline N× for inspection
  const slow = Number(new URLSearchParams(window.location.search).get('introslow') ?? '1')
  if (slow > 1 && Number.isFinite(slow)) tl.timeScale(1 / slow)

  // start: darkness with only rim light — camera already on the gun / turret edge
  cameraDirector.snapTo(S1_POS, S1_TGT)
  gsap.set(lightMood, { ...MOOD_DEFAULT, env: 0.1, key: 0, fill: 0.15, rim: 0.95, sweep: 0, sweepX: 0 })

  // 00:00–00:01.5 logo in darkness
  tl.call(() => setPhase('logo'), undefined, 0.15)
  tl.to(lightMood, { sweep: 1, duration: 1.6, ease: 'power1.inOut' }, 0.3)

  // 00:01.5–00:03.0 silhouette: top light band travels rear → front
  tl.call(() => setPhase('silhouette'), undefined, 1.5)
  tl.to(lightMood, { sweepX: 1, duration: 1.8, ease: 'power1.inOut' }, 1.5)
  tl.to(lightMood, { sweep: 0.55, duration: 1.8, ease: 'power1.in' }, 1.5)
  tl.call(
    () => cameraDirector.goTo(new THREE.Vector3(5.5, 1.7, 1.2), S1_TGT, { duration: 1.6, ease: 'power1.inOut' }),
    undefined,
    1.5,
  )

  // 00:03.0–00:05.0 low dolly along the left-front track; key light ramps up
  tl.call(() => setPhase('dolly'), undefined, 3.0)
  tl.call(
    () =>
      cameraDirector.goTo(DOLLY_FROM, DOLLY_TGT_FROM, {
        duration: 0.001,
        cut: true,
      }),
    undefined,
    3.0,
  )
  tl.call(
    () =>
      cameraDirector.goTo(DOLLY_TO, DOLLY_TGT_TO, {
        duration: 2.0,
        ease: 'power1.inOut',
      }),
    undefined,
    3.05,
  )
  tl.to(lightMood, { sweep: 0, duration: 1.2, ease: 'power2.in' }, 3.0)
  tl.to(lightMood, { key: 1, env: 1, fill: 1, duration: 2.0, ease: 'power2.out' }, 3.2)

  // 00:05.0–00:07.0 hard cut to 3/4 hero; freeze; stats appear
  tl.call(() => setPhase('hero'), undefined, 5.0)
  tl.call(
    () =>
      cameraDirector.goTo(HERO.position, HERO.target, {
        duration: 0.001,
        cut: true,
      }),
    undefined,
    5.0,
  )
  tl.call(
    () =>
      cameraDirector.goTo(new THREE.Vector3(7.65, 2.75, 6.95), HERO.target, {
        duration: 2.4,
        ease: 'power1.out',
      }),
    undefined,
    5.45,
  )

  // 00:07.0–00:09.0 title; slight pull back
  tl.call(() => setPhase('title'), undefined, 7.0)
  tl.call(
    () =>
      cameraDirector.goTo(new THREE.Vector3(8.25, 2.95, 7.6), new THREE.Vector3(0.2, 1.4, 0), {
        duration: 2.2,
        ease: 'power1.out',
      }),
    undefined,
    7.2,
  )

  // 00:09.0–00:10.0 hand over control
  tl.call(() => setPhase('handoff'), undefined, 9.0)
  tl.call(onHandoff, undefined, 9.35)

  return {
    kill: () => tl.kill(),
  }
}
