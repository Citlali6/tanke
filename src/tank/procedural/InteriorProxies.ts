import * as THREE from 'three'
import { getPart } from '../../content'
import type { TankAssetAdapter } from '../TankAssetAdapter'

/**
 * Conceptual interior volumes + crew proxies (PRD §15.2 S5/S8, §16 interior
 * accuracy B/C). Used with BOTH the procedural blockout and the external GLB:
 * the exterior model has no interior, so these *_proxy volumes (marked
 * CONCEPTUAL_VISUALIZATION in parts.json) provide the X-Ray / Crew content.
 *
 * Coordinates are in tank space (+X forward, +Y up, +Z vehicle right) sized
 * for the normalized production model: deck ≈ 1.87 m, hull rear ≈ -4.1 m,
 * turret roof ≈ 2.9 m.
 */
export function buildInteriorProxies(adapter: TankAssetAdapter, root: THREE.Object3D): void {
  const box = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const g = new THREE.BoxGeometry(w, h, d)
    g.translate(x, y, z)
    adapter.track(g)
    return g
  }
  const capsule = (r: number, len: number) => {
    const g = new THREE.CapsuleGeometry(r, len, 6, 12)
    adapter.track(g)
    return g
  }

  const volumeMesh = (partId: string, geometry: THREE.BufferGeometry) => {
    const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial())
    m.name = partId
    adapter.registerPart(partId, getPart(partId)?.systemId ?? 'S5_POWER', m, getPart(partId)?.explode)
    adapter.registerMesh(partId, m, getPart(partId)?.materialSlot ?? 'proxy')
    root.add(m)
  }

  // S4 suspension (conceptual)
  const susp = new THREE.Mesh(
    (() => {
      const g1 = new THREE.BoxGeometry(5.4, 0.16, 0.18)
      g1.translate(0.2, 0.5, -1.3)
      const g2 = new THREE.BoxGeometry(5.4, 0.16, 0.18)
      g2.translate(0.2, 0.5, 1.3)
      const merged = mergeBoxes([g1, g2])
      adapter.track(merged)
      return merged
    })(),
    new THREE.MeshStandardMaterial(),
  )
  susp.name = 'suspension_proxy'
  adapter.registerPart('suspension_proxy', 'S4_MOBILITY', susp)
  adapter.registerMesh('suspension_proxy', susp, 'proxy')
  root.add(susp)

  // S5 powerpack (conceptual volumes, rear hull)
  volumeMesh('engine_volume', box(1.3, 1.0, 1.9, -2.9, 1.35, 0))
  volumeMesh('transmission_volume', box(0.8, 0.6, 1.5, -2.0, 1.1, 0))
  volumeMesh('cooling_volume', box(1.1, 0.35, 2.4, -3.3, 1.72, 0))
  volumeMesh('apu_volume', box(0.55, 0.5, 0.55, -1.55, 1.55, 0.6))
  volumeMesh('nbc_proxy', box(0.55, 0.45, 0.55, -2.5, 0.95, -0.65))

  // S8 crew proxies (conceptual, seated positions)
  const crew: Array<{ id: string; pos: [number, number, number]; parent?: THREE.Object3D }> = [
    { id: 'driver_proxy', pos: [2.5, 1.15, 0.85] },
    { id: 'gunner_proxy', pos: [0.9, 2.15, 0.55] },
    { id: 'commander_proxy', pos: [-1.0, 2.25, 0.55] },
    { id: 'loader_proxy', pos: [-0.6, 2.15, -0.65] },
  ]
  for (const spec of crew) {
    const g = new THREE.Group()
    g.name = spec.id
    g.position.set(...spec.pos)
    const body = new THREE.Mesh(capsule(0.17, 0.34), new THREE.MeshStandardMaterial())
    body.position.y = 0.17
    g.add(body)
    adapter.registerPart(spec.id, 'S8_CREW', g)
    adapter.registerMesh(spec.id, body, 'crew')
    adapter.track(body.material as THREE.Material)
    root.add(g)
  }
}

function mergeBoxes(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  // tiny local merge to avoid pulling BufferGeometryUtils for two boxes
  const arrays = geos.map((g) => {
    const pos = g.getAttribute('position')
    const norm = g.getAttribute('normal')
    const uv = g.getAttribute('uv')
    return { pos, norm, uv, index: g.getIndex() }
  })
  let vCount = 0
  let iCount = 0
  for (const a of arrays) {
    vCount += a.pos.count
    iCount += a.index ? a.index.count : a.pos.count
  }
  const positions = new Float32Array(vCount * 3)
  const normals = new Float32Array(vCount * 3)
  const uvs = new Float32Array(vCount * 2)
  const indices = new Uint16Array(iCount)
  let vOff = 0
  let iOff = 0
  for (const a of arrays) {
    for (let i = 0; i < a.pos.count; i++) {
      positions[(vOff + i) * 3] = a.pos.getX(i)
      normals[(vOff + i) * 3] = a.norm ? a.norm.getX(i) : 0
      uvs[(vOff + i) * 2] = a.uv ? a.uv.getX(i) : 0
      positions[(vOff + i) * 3 + 1] = a.pos.getY(i)
      normals[(vOff + i) * 3 + 1] = a.norm ? a.norm.getY(i) : 0
      uvs[(vOff + i) * 2 + 1] = a.uv ? a.uv.getY(i) : 0
      positions[(vOff + i) * 3 + 2] = a.pos.getZ(i)
      normals[(vOff + i) * 3 + 2] = a.norm ? a.norm.getZ(i) : 0
    }
    const count = a.index ? a.index.count : a.pos.count
    for (let i = 0; i < count; i++) {
      indices[iOff + i] = (a.index ? a.index.getX(i) : i) + vOff
    }
    vOff += a.pos.count
    iOff += count
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  g.setIndex(new THREE.BufferAttribute(indices, 1))
  return g
}
