import * as THREE from 'three'
import type { ExplodeMeta, SystemId } from '../content'

/**
 * Semantic node registry between content IDs and scene graph objects.
 *
 * Business code (hotspots, modes, camera) never touches raw GLTF/DCC node
 * names — it asks the adapter for a partId. When the real Leopard 2 A7V GLB
 * arrives (M1), only the mapping from file node names to partIds changes;
 * nothing above this layer is affected (PRD §8, §15, M0 §3).
 */

export interface RegisteredMesh {
  mesh: THREE.Mesh | THREE.LineSegments
  slot: string
  originalMaterial: THREE.Material | THREE.Material[]
  /** external PBR materials are kept in exterior modes instead of slot materials */
  preserveOriginal: boolean
  /** exterior surface — replaced by the ghost shader in X-Ray */
  shell: boolean
}

export interface PartEntry {
  partId: string
  systemId: SystemId
  node: THREE.Object3D
  explode?: ExplodeMeta
  /** node position at assembly — explode offsets are always base + vector, never accumulated */
  basePosition: THREE.Vector3
  meshes: RegisteredMesh[]
}

export class TankAssetAdapter {
  private parts = new Map<string, PartEntry>()
  private disposables: Array<{ dispose(): void }> = []

  registerPart(partId: string, systemId: SystemId, node: THREE.Object3D, explode?: ExplodeMeta): void {
    if (this.parts.has(partId)) {
      throw new Error(`TankAssetAdapter: duplicate partId "${partId}"`)
    }
    this.parts.set(partId, {
      partId,
      systemId,
      node,
      explode,
      basePosition: node.position.clone(),
      meshes: [],
    })
  }

  registerMesh(
    partId: string,
    mesh: THREE.Mesh | THREE.LineSegments,
    slot: string,
    opts: { preserveOriginal?: boolean; shell?: boolean; trackDeps?: boolean } = {},
  ): void {
    const part = this.parts.get(partId)
    if (!part) throw new Error(`TankAssetAdapter: registerMesh for unknown part "${partId}"`)
    part.meshes.push({
      mesh,
      slot,
      originalMaterial: mesh.material,
      preserveOriginal: opts.preserveOriginal ?? false,
      shell: opts.shell ?? false,
    })
    // trackDeps=false: external assets own their GPU resources (useGLTF cache)
    if (opts.trackDeps !== false) {
      this.track(mesh.geometry)
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        this.track(m)
      }
    }
  }

  getPart(partId: string): PartEntry | undefined {
    return this.parts.get(partId)
  }

  getNode(partId: string): THREE.Object3D | undefined {
    return this.parts.get(partId)?.node
  }

  allParts(): IterableIterator<PartEntry> {
    return this.parts.values()
  }

  allMeshes(): Array<THREE.Mesh | THREE.LineSegments> {
    const out: Array<THREE.Mesh | THREE.LineSegments> = []
    for (const part of this.parts.values()) out.push(...part.meshes.map((m) => m.mesh))
    return out
  }

  /** Look up which part a mesh belongs to (for picking / highlighting). */
  partOfMesh(mesh: THREE.Object3D): PartEntry | undefined {
    for (const part of this.parts.values()) {
      for (const rm of part.meshes) {
        if (rm.mesh === mesh) return part
        let parent: THREE.Object3D | null = mesh.parent
        while (parent) {
          if (parent === part.node) return part
          parent = parent.parent
        }
      }
    }
    return undefined
  }

  track<T extends { dispose(): void }>(disposable: T): T {
    this.disposables.push(disposable)
    return disposable
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose()
    this.disposables = []
    this.parts.clear()
  }
}
