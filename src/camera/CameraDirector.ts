import * as THREE from 'three'
import gsap from 'gsap'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useStore } from '../app/store'

/**
 * The ONLY module allowed to move the camera (PRD Rule 4). Intro, presets,
 * focus moves and future tour cameras all go through here. Every move is a
 * GSAP tween on a shared proxy; user pointer-down always interrupts.
 */
export class CameraDirector {
  private camera: THREE.PerspectiveCamera | null = null
  private controls: OrbitControlsImpl | null = null
  private tween: gsap.core.Tween | null = null
  private readyResolve: (() => void) | null = null
  private readonly ready: Promise<void> = new Promise<void>((resolve) => {
    this.readyResolve = resolve
  })

  /** shared animation proxy — position + lookAt target (+ optional fov) */
  private proxy = { x: 7.4, y: 2.7, z: 6.6, tx: 0.3, ty: 1.35, tz: 0, fov: 38 }

  /** Resolves once the camera + controls are bound (intro awaits this). */
  waitReady(): Promise<void> {
    return this.ready
  }

  init(camera: THREE.PerspectiveCamera, controls: OrbitControlsImpl): void {
    this.camera = camera
    this.controls = controls
    this.apply()
    this.controls.target.set(this.proxy.tx, this.proxy.ty, this.proxy.tz)
    this.controls.update()
    this.readyResolve?.()
    this.readyResolve = null
  }

  private apply(): void {
    const { camera } = this
    if (!camera) return
    camera.position.set(this.proxy.x, this.proxy.y, this.proxy.z)
    if (this.controls && this.controls.enabled) {
      // free mode: OrbitControls owns the orientation; keep its target in sync
      this.controls.target.set(this.proxy.tx, this.proxy.ty, this.proxy.tz)
    } else {
      camera.lookAt(this.proxy.tx, this.proxy.ty, this.proxy.tz)
    }
  }

  private killTween(): void {
    this.tween?.kill()
    this.tween = null
  }

  /**
   * Move to a position/target. cut=true snaps instantly (hard cinematic cut).
   */
  goTo(
    position: THREE.Vector3,
    target: THREE.Vector3,
    opts: { duration?: number; ease?: string; cut?: boolean; onComplete?: () => void } = {},
  ): void {
    const { duration = 1.0, ease = 'power2.inOut', cut = false, onComplete } = opts
    if (!this.camera) return
    this.killTween()

    const store = useStore.getState()
    if (store.cameraMode !== 'cinematic') store.setCameraMode('focusing')
    if (this.controls) this.controls.enabled = false

    const d = cut || duration <= 0 ? 0.001 : duration
    this.proxy.x = cut ? position.x : this.proxy.x
    this.proxy.y = cut ? position.y : this.proxy.y
    this.proxy.z = cut ? position.z : this.proxy.z

    this.tween = gsap.to(this.proxy, {
      x: position.x,
      y: position.y,
      z: position.z,
      tx: target.x,
      ty: target.y,
      tz: target.z,
      duration: d,
      ease,
      onUpdate: () => this.apply(),
      onComplete: () => {
        this.tween = null
        this.handBackToFree()
        onComplete?.()
      },
    })
  }

  /** Focus on an anchor point, approaching from the current viewing direction. */
  focusOn(anchor: THREE.Vector3, distance: number, duration = 1.0): void {
    if (!this.camera) return
    const dir = new THREE.Vector3().subVectors(this.camera.position, anchor)
    dir.y = Math.max(dir.y, 0.35)
    if (dir.lengthSq() < 1e-6) dir.set(1, 0.4, 1)
    dir.normalize()
    const pos = new THREE.Vector3().copy(anchor).addScaledVector(dir, distance)
    pos.y = Math.max(pos.y, 0.7)
    this.goTo(pos, anchor, { duration, ease: 'power2.inOut' })
  }

  goToPreset(preset: { position: THREE.Vector3; target: THREE.Vector3 }, duration = 1.2): void {
    this.goTo(preset.position, preset.target, { duration, ease: 'power2.inOut' })
  }

  /** User grabbed the camera mid-animation: kill everything, return control. */
  interrupt(): void {
    if (!this.tween) return
    this.killTween()
    this.handBackToFree()
  }

  /** Whether a director-driven move is currently running. */
  isAnimating(): boolean {
    return this.tween !== null
  }

  private handBackToFree(): void {
    const store = useStore.getState()
    if (store.cameraMode !== 'cinematic') {
      store.setCameraMode('free')
    }
    if (this.controls) {
      this.controls.target.set(this.proxy.tx, this.proxy.ty, this.proxy.tz)
      this.controls.enabled = store.cameraMode !== 'cinematic'
      this.controls.update()
    }
  }

  /** Jump (no tween) — used by skip / reduced-motion to reach hero instantly. */
  snapTo(position: THREE.Vector3, target: THREE.Vector3): void {
    this.killTween()
    this.proxy.x = position.x
    this.proxy.y = position.y
    this.proxy.z = position.z
    this.proxy.tx = target.x
    this.proxy.ty = target.y
    this.proxy.tz = target.z
    if (this.camera) this.camera.fov = this.proxy.fov
    this.apply()
    if (this.controls) {
      this.controls.target.set(target.x, target.y, target.z)
      this.controls.update()
    }
  }

  currentTarget(): THREE.Vector3 {
    return new THREE.Vector3(this.proxy.tx, this.proxy.ty, this.proxy.tz)
  }
}

/** Module-level singleton: exactly one camera, one owner. */
export const cameraDirector = new CameraDirector()
