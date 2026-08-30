import * as THREE from 'three'
import gsap from 'gsap'
import type { DisplayMode, QualityTier } from '../app/store'
import type { TankAssetAdapter, RegisteredMesh } from './TankAssetAdapter'

/**
 * Single owner of every material state the tank can be in (PRD Rule 5).
 * Modes never clone materials; they re-assign shared instances and tween
 * shared uniforms, so repeated mode switching cannot leak.
 */

/** Slots that form the outer "shell" seen through in X-Ray. */
const SHELL_SLOTS: ReadonlySet<string> = new Set(['hull', 'turret'])
/** Slots hidden entirely until an internal mode needs them. */
const INTERNAL_SLOTS: ReadonlySet<string> = new Set(['crew', 'proxy'])

export class MaterialDirector {
  private slots = new Map<string, THREE.MeshStandardMaterial>()
  readonly ghostMaterial: THREE.ShaderMaterial
  private edgeProxy: THREE.Object3D | null = null
  private edgeMaterial: THREE.LineBasicMaterial
  private ghostTween: gsap.core.Tween | null = null
  private mode: DisplayMode = 'exterior'
  private qualityTier: QualityTier = 'high'
  private highlightMats = new Map<string, THREE.MeshStandardMaterial>()

  constructor(private adapter: TankAssetAdapter) {
    const std = (color: number, roughness: number, metalness: number, extra = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })

    this.slots.set('hull', std(0x4a5245, 0.62, 0.3))
    this.slots.set('turret', std(0x434c3f, 0.58, 0.32))
    this.slots.set('barrel', std(0x3a4034, 0.48, 0.55))
    this.slots.set('track', std(0x1a1c1d, 0.92, 0.08))
    this.slots.set('steelWheel', std(0x6e7477, 0.4, 0.85))
    this.slots.set('rubberWheel', std(0x141618, 0.95, 0.0))
    this.slots.set('detail', std(0x232a2c, 0.7, 0.45))
    this.slots.set('optic', std(0x0d1418, 0.18, 0.2, { envMapIntensity: 1.6 }))
    this.slots.set('crew', std(0x2e3a40, 0.85, 0.05))
    this.slots.set('proxy', std(0x2a3136, 0.85, 0.1))
    // neutral base used only as the clone source when highlighting an
    // external PBR mesh that has no slot material of its own
    this.slots.set('glb', std(0x4a5245, 0.6, 0.3))
    // silhouette material for un-selected parts in Systems mode
    this.slots.set('darkDim', std(0x0b0e10, 0.95, 0.05))

    for (const m of this.slots.values()) this.adapter.track(m)

    this.ghostMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      uniforms: {
        uColor: { value: new THREE.Color(0x2a3844) },
        uEdgeColor: { value: new THREE.Color(0x9fd8e8) },
        uOpacity: { value: 0 },
        uEdgePower: { value: 2.6 },
        uEdgeBoost: { value: 1.8 },
        uFadeNear: { value: 5.0 },
        uFadeFar: { value: 18.0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormalW;
        varying vec3 vViewW;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewW = cameraPosition - worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform vec3 uEdgeColor;
        uniform float uOpacity;
        uniform float uEdgePower;
        uniform float uEdgeBoost;
        uniform float uFadeNear;
        uniform float uFadeFar;
        varying vec3 vNormalW;
        varying vec3 vViewW;
        void main() {
          vec3 n = normalize(vNormalW);
          vec3 v = normalize(vViewW);
          float fresnel = pow(1.0 - abs(dot(n, v)), uEdgePower);
          float distFade = smoothstep(uFadeFar, uFadeNear, length(vViewW));
          float alpha = uOpacity * (1.0 + fresnel * uEdgeBoost) * distFade;
          vec3 color = mix(uColor, uEdgeColor, clamp(fresnel * 1.25, 0.0, 1.0));
          gl_FragColor = vec4(color, alpha);
        }
      `,
    })
    this.adapter.track(this.ghostMaterial)

    this.edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x7fb7c6,
      transparent: true,
      opacity: 0,
    })
    this.adapter.track(this.edgeMaterial)
  }

  registerEdgeProxy(obj: THREE.Object3D): void {
    this.edgeProxy = obj
    obj.visible = false
  }

  slotMaterial(slot: string): THREE.MeshStandardMaterial | undefined {
    return this.slots.get(slot)
  }

  /**
   * One emissive copy per slot, created lazily but exactly once — selection
   * never mutates the shared base materials (no leakage across parts).
   */
  private highlightMaterialFor(slot: string, inXray: boolean): THREE.MeshStandardMaterial {
    let mat = this.highlightMats.get(slot)
    if (!mat) {
      const base = this.slots.get(slot)!
      mat = base.clone()
      this.adapter.track(mat)
      this.highlightMats.set(slot, mat)
    }
    mat.emissive.setHex(0x75d6e6)
    mat.emissiveIntensity = inXray ? 0.9 : 0.5
    return mat
  }

  apply(mode: DisplayMode, selectedPartId: string | null, selectedSystemId: string | null = null): void {
    this.mode = mode

    const ghostOn = mode === 'xray' || mode === 'crew'
    const internalVisible = ghostOn || mode === 'systems'
    const systemsMode = mode === 'systems'
    const lowTierGhost = ghostOn && this.qualityTier === 'low'

    const baseMaterial = (rm: RegisteredMesh): THREE.Material | THREE.Material[] =>
      rm.preserveOriginal ? rm.originalMaterial : this.slots.get(rm.slot)!

    const setMat = (rm: RegisteredMesh, material: THREE.Material | THREE.Material[], order = 0) => {
      rm.mesh.material = material
      rm.mesh.renderOrder = order
    }

    for (const part of this.adapter.allParts()) {
      const selected = part.partId === selectedPartId
      const inActiveSystem = systemsMode && !!selectedSystemId && part.systemId === selectedSystemId

      for (const rm of part.meshes) {
        if (!(rm.mesh instanceof THREE.Mesh)) continue
        const slot = rm.slot

        if (INTERNAL_SLOTS.has(slot)) {
          rm.mesh.visible = internalVisible || selected
          rm.mesh.material = selected
            ? this.highlightMaterialFor(slot, ghostOn)
            : this.slots.get(systemsMode && !inActiveSystem ? 'darkDim' : slot)!
          rm.mesh.renderOrder = 0
          continue
        }

        rm.mesh.visible = true

        // selection always wins over the mode styling
        if (selected) {
          rm.mesh.material = rm.preserveOriginal
            ? this.highlightMaterialFor('glb', ghostOn)
            : this.highlightMaterialFor(slot, ghostOn)
          rm.mesh.renderOrder = 0
          continue
        }

        if (lowTierGhost && (rm.shell || (!rm.preserveOriginal && SHELL_SLOTS.has(slot)))) {
          // mobile / low tier: hide shell completely (PRD §9.4 fallback)
          rm.mesh.visible = false
          continue
        }

        if (ghostOn && (rm.shell || (!rm.preserveOriginal && SHELL_SLOTS.has(slot)))) {
          setMat(rm, this.ghostMaterial, 10)
          continue
        }

        if (systemsMode) {
          if (inActiveSystem) {
            setMat(rm, baseMaterial(rm))
          } else {
            setMat(rm, this.slots.get('darkDim')!)
          }
          continue
        }

        setMat(rm, baseMaterial(rm))
      }
    }

    if (this.edgeProxy) {
      this.edgeProxy.visible = lowTierGhost
    }
  }

  setQualityTier(tier: QualityTier): void {
    this.qualityTier = tier
  }

  /** Fade the ghost shell in/out; assignments must already be applied. */
  fadeGhost(target: number, duration = 0.5): void {
    this.ghostTween?.kill()
    this.ghostTween = gsap.to(this.ghostMaterial.uniforms.uOpacity, {
      value: target,
      duration,
      ease: 'power2.out',
    })
    gsap.to(this.edgeMaterial, { opacity: target > 0 ? 0.32 : 0, duration, ease: 'power2.out' })
  }

  clearSelection(): void {
    this.apply(this.mode, null)
  }

  dispose(): void {
    this.ghostTween?.kill()
  }
}
