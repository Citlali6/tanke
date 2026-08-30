import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { TankAssetAdapter } from './TankAssetAdapter'
import { MaterialDirector } from './MaterialDirector'
import { buildLeopardBlockout } from './procedural/LeopardBlockout'
import { buildInteriorProxies } from './procedural/InteriorProxies'
import { TankRuntimeProvider, useTankRuntime, type TankRuntime } from './TankRuntimeContext'
import { useStore } from '../app/store'
import type { DisplayMode } from '../app/store'
import { model, getPart } from '../content'

// warm the GLB cache while the boot overlay is still up
useGLTF.preload(model.glbPath)

/**
 * Owns the tank runtime (adapter + material director) and renders the asset.
 * M1: the external GLB (public/models/leo2a6_buh.glb) is the default hero
 * asset; the M0 procedural blockout stays available via ?model=blockout.
 * Material state is applied centrally from the store — no other component
 * mutates tank materials.
 */

interface RuntimeWithRoot extends TankRuntime {
  root: THREE.Group
}

function useForcedBlockout(): boolean {
  return new URLSearchParams(window.location.search).get('model') === 'blockout'
}

export function TankModel({ children }: { children?: ReactNode }) {
  const forcedBlockout = useForcedBlockout()
  if (forcedBlockout || !model.glbPath) {
    return <BlockoutTank>{children}</BlockoutTank>
  }
  return <GlbTank>{children}</GlbTank>
}

/** Central material-state application from the store (PRD Rule 5). */
function MaterialSync() {
  const { materials } = useTankRuntime()
  const displayMode = useStore((s) => s.displayMode)
  const selectedPartId = useStore((s) => s.selectedPartId)
  const selectedSystemId = useStore((s) => s.selectedSystemId)
  const qualityTier = useStore((s) => s.qualityTier)

  useEffect(() => {
    materials.setQualityTier(qualityTier)
    materials.apply(displayMode as DisplayMode, selectedPartId, selectedSystemId)
    if (displayMode === 'xray' || displayMode === 'crew') {
      materials.fadeGhost(0.12, 0.6)
    } else {
      materials.fadeGhost(0, 0.35)
    }
  }, [materials, displayMode, selectedPartId, selectedSystemId, qualityTier])

  return null
}

function RuntimeShell({
  runtime,
  children,
}: {
  runtime: RuntimeWithRoot
  children?: ReactNode
}) {
  const groupRef = useRef<THREE.Group>(null)

  useEffect(() => {
    const group = groupRef.current
    if (group && runtime.root.parent !== group) {
      group.add(runtime.root)
    }
    ;(window as unknown as { __tankRoot?: THREE.Group }).__tankRoot = runtime.root
  }, [runtime])

  // cleanup disposes what WE created; external GLB geometry stays cached
  useEffect(() => {
    const r = runtime
    return () => {
      r.materials.dispose()
      r.adapter.dispose()
    }
  }, [runtime])

  return (
    <TankRuntimeProvider value={runtime}>
      <group ref={groupRef} />
      <MaterialSync />
      {children}
    </TankRuntimeProvider>
  )
}

/** M0 fallback: procedural blockout (also the ?model=blockout test path). */
function BlockoutTank({ children }: { children?: ReactNode }) {
  const runtime = useMemo<RuntimeWithRoot>(() => {
    const adapter = new TankAssetAdapter()
    const materials = new MaterialDirector(adapter)
    const { root, edgeProxy } = buildLeopardBlockout(adapter)
    materials.registerEdgeProxy(edgeProxy)
    return { adapter, materials, root }
  }, [])

  return <RuntimeShell runtime={runtime}>{children}</RuntimeShell>
}

/**
 * M1 hero asset: external GLB mapped onto the semantic part registry.
 * The file's own PBR materials are preserved in exterior modes; X-Ray /
 * selection override them through the MaterialDirector like every other path.
 */
function GlbTank({ children }: { children?: ReactNode }) {
  const qualityTier = useStore((s) => s.qualityTier)
  const glbPath = qualityTier === 'low' && model.lowGlbPath ? model.lowGlbPath : model.glbPath
  const gltf = useGLTF(glbPath) as unknown as { scene: THREE.Group }
  const runtime = useMemo<RuntimeWithRoot>(() => buildGlbRuntime(gltf.scene), [gltf])

  return <RuntimeShell runtime={runtime}>{children}</RuntimeShell>
}

function buildGlbRuntime(scene: THREE.Group): RuntimeWithRoot {
  const adapter = new TankAssetAdapter()
  const materials = new MaterialDirector(adapter)
  const root = new THREE.Group()
  root.name = 'TankRoot'

  const src = scene.clone(true)
  src.name = 'GLB_Source'
  const n = model.normalize
  src.rotation.y = THREE.MathUtils.degToRad(n.rotateYDeg)
  src.scale.setScalar(n.scale)
  src.position.y = n.groundOffsetY
  root.add(src)

  // fine-ground + measure: keep the hull close to blockout anchor space
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(src)
  root.position.y = -box.min.y
  root.updateMatrixWorld(true)

  // node index (GLTFLoader preserves node names)
  const nodeByName = new Map<string, THREE.Object3D>()
  src.traverse((o) => {
    if (o.name) nodeByName.set(o.name, o)
  })

  /** Explode dirs in parts.json are tank-space; GLB nodes live in the
   *  model's native space, so convert the direction into node-local. */
  const tankDirToLocal = (node: THREE.Object3D, dir: [number, number, number]) => {
    const worldQ = node.getWorldQuaternion(new THREE.Quaternion()).invert()
    return new THREE.Vector3(...dir).applyQuaternion(worldQ).normalize()
  }

  const registerPartNode = (partId: string, node: THREE.Object3D, shell: boolean) => {
    const part = getPart(partId)
    let meta = part?.explode
    if (meta) {
      const localDir = tankDirToLocal(node, meta.dir)
      meta = { ...meta, dir: [localDir.x, localDir.y, localDir.z] }
    }
    if (!adapter.getPart(partId)) {
      adapter.registerPart(partId, part?.systemId ?? 'S1_HULL', node, meta)
    }
    node.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!(mesh as THREE.Mesh).isMesh) return
      adapter.registerMesh(partId, mesh, 'glb', {
        preserveOriginal: true,
        shell,
        trackDeps: false,
      })
    })
  }

  for (const [nodeName, rule] of Object.entries(model.mapping.exact)) {
    const node = nodeByName.get(nodeName)
    if (node) registerPartNode(rule.part, node, rule.shell)
  }

  // pattern rules: wheels → left/right part by measured world position
  for (const [pattern, rule] of Object.entries(model.mapping.pattern)) {
    for (const [name, node] of nodeByName) {
      if (!name.includes(pattern) || model.mapping.exact[name]) continue
      const world = node.getWorldPosition(new THREE.Vector3())
      const sidePart = world.x >= 0 ? 'roadwheels_R' : 'roadwheels_L'
      registerPartNode(sidePart, node, rule.shell)
    }
  }

  // fallback: any mesh not covered rides with the hull (ghosts in X-Ray)
  const covered = new Set<THREE.Object3D>()
  for (const p of adapter.allParts()) {
    for (const rm of p.meshes) covered.add(rm.mesh)
  }
  const fallbackPart = model.mapping.fallback.part
  if (!adapter.getPart(fallbackPart)) {
    adapter.registerPart(fallbackPart, getPart(fallbackPart)?.systemId ?? 'S1_HULL', root)
  }
  src.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!(mesh as THREE.Mesh).isMesh) return
    if (covered.has(mesh)) return
    adapter.registerMesh(fallbackPart, mesh, 'glb', {
      preserveOriginal: true,
      shell: model.mapping.fallback.shell,
      trackDeps: false,
    })
  })

  // conceptual interior (S5 volumes + S8 crew) — hidden until X-Ray/Crew
  buildInteriorProxies(adapter, root)

  return { adapter, materials, root }
}
