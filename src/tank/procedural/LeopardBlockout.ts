import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { getPart, type SystemId } from '../../content'
import type { TankAssetAdapter } from '../TankAssetAdapter'

/**
 * TEMPORARY M0 asset: a procedural blockout of the Leopard 2 A7V built from
 * primitives. It exists so every downstream system (camera, hotspots, x-ray,
 * explode) can be developed against the REAL node architecture of PRD §15.2 —
 * correct turret/gun pivots, per-side track groups, semantic part IDs — before
 * the production GLB exists. Everything registers through the TankAssetAdapter;
 * no business code knows these meshes exist.
 *
 * Rough public-dimension targets: hull ≈ 7.5 m, overall (gun forward) ≈ 11 m,
 * width incl. skirts ≈ 3.7 m, turret roof ≈ 2.6 m (+ panoramic sight ≈ 2.9 m).
 * Coordinate convention: +X forward, +Y up, +Z vehicle right.
 */

const DECK_Y = 1.62
const TURRET_PIVOT_X = 0.35
const GUN_PIVOT = new THREE.Vector3(2.0, 2.05, 0)

function box(w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.BoxGeometry {
  const g = new THREE.BoxGeometry(w, h, d)
  g.translate(x, y, z)
  return g
}

function cylX(r: number, len: number, x = 0, y = 0, z = 0, seg = 24): THREE.CylinderGeometry {
  const g = new THREE.CylinderGeometry(r, r, len, seg)
  g.rotateZ(Math.PI / 2)
  g.translate(x, y, z)
  return g
}

/** Extrude a closed 2D profile (x = length axis, y = up) centered on z. */
function extrudeProfile(points: Array<[number, number]>, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1])
  shape.closePath()
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 })
  g.translate(0, 0, -depth / 2)
  return g
}

/** Extrude a closed 2D plan (x = length, y = plan-z) upward along +Y. */
function extrudePlanUp(points: Array<[number, number]>, height: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1])
  shape.closePath()
  const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 12 })
  g.rotateX(-Math.PI / 2)
  return g
}

export interface BlockoutResult {
  root: THREE.Group
  edgeProxy: THREE.Object3D
}

export function buildLeopardBlockout(adapter: TankAssetAdapter): BlockoutResult {
  const root = new THREE.Group()
  root.name = 'TankRoot'

  /** Create a mesh, auto-registering it as its own part (or into an existing group). */
  const mesh = (
    partId: string,
    systemId: SystemId,
    geometry: THREE.BufferGeometry,
    slot: string,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial())
    m.name = partId
    if (!adapter.getPart(partId)) {
      adapter.registerPart(partId, systemId, m, getPart(partId)?.explode)
    }
    adapter.registerMesh(partId, m, slot)
    return m
  }

  /** Register an additional mesh into a part that is a group node. */
  const groupMesh = (partId: string, geometry: THREE.BufferGeometry, slot: string): THREE.Mesh => {
    const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial())
    m.name = `${partId}_mesh`
    adapter.registerMesh(partId, m, slot)
    return m
  }

  // ---------------------------------------------------------------- S1 HULL
  const s1 = new THREE.Group()
  s1.name = 'S1_HULL'
  root.add(s1)

  const hullProfile: Array<[number, number]> = [
    [-3.45, 0.5],
    [3.3, 0.5],
    [4.05, 0.78],
    [3.55, DECK_Y],
    [-3.45, DECK_Y],
  ]
  const hullGeo = extrudeProfile(hullProfile, 3.3)
  const hullMesh = mesh('hull_shell', 'S1_HULL', hullGeo, 'hull')
  s1.add(hullMesh)

  // driver hatch + periscopes (front-right deck)
  const driverHatch = new THREE.Group()
  driverHatch.name = 'driver_hatch'
  adapter.registerPart('driver_hatch', 'S1_HULL', driverHatch)
  const hatchPlate = groupMesh('driver_hatch', box(0.8, 0.1, 0.8, 2.95, DECK_Y + 0.05, 0.75), 'hull')
  driverHatch.add(hatchPlate)
  for (let i = 0; i < 3; i++) {
    driverHatch.add(groupMesh('driver_hatch', box(0.12, 0.12, 0.18, 3.32, DECK_Y + 0.12, 0.45 + i * 0.3), 'detail'))
  }
  s1.add(driverHatch)

  // engine deck grills, rear exhaust boxes, headlights (hull details)
  const grills = mergeGeometries([
    box(0.95, 0.05, 2.6, -3.0, DECK_Y + 0.025, 0),
    box(0.8, 0.05, 2.6, -2.05, DECK_Y + 0.025, 0),
  ])!
  s1.add(groupMesh('hull_shell', grills, 'detail'))
  const exhaust = mergeGeometries([
    box(0.25, 0.3, 0.5, -3.55, 0.9, -0.75),
    box(0.25, 0.3, 0.5, -3.55, 0.9, 0.75),
  ])!
  s1.add(groupMesh('hull_shell', exhaust, 'detail'))
  const headlights = mergeGeometries([
    box(0.16, 0.14, 0.3, 3.6, 1.45, -1.42),
    box(0.16, 0.14, 0.3, 3.6, 1.45, 1.42),
  ])!
  s1.add(groupMesh('hull_shell', headlights, 'detail'))

  // side skirts
  s1.add(mesh('side_skirt_L', 'S1_HULL', box(6.5, 0.5, 0.08, -0.05, 1.28, -1.83), 'hull'))
  s1.add(mesh('side_skirt_R', 'S1_HULL', box(6.5, 0.5, 0.08, -0.05, 1.28, 1.83), 'hull'))

  // --------------------------------------------------------- S4 TRACK GROUPS
  const roadWheelXs = [-2.4, -1.6, -0.8, 0.0, 0.8, 1.6, 2.4]

  for (const side of [-1, 1] as const) {
    const groupId = side < 0 ? 'track_group_L' : 'track_group_R'
    const suffix = side < 0 ? '_L' : '_R'
    const zc = side * 1.44
    const sys: SystemId = 'S4_MOBILITY'

    const group = new THREE.Group()
    group.name = groupId
    adapter.registerPart(groupId, sys, group, getPart(groupId)?.explode)
    root.add(group)

    // continuous track band around the idler / sprocket envelope
    const band = new THREE.Shape()
    band.absarc(3.05, 0.5, 0.48, -Math.PI / 2, Math.PI / 2, false)
    band.lineTo(-2.95, 0.98)
    band.absarc(-2.95, 0.5, 0.48, Math.PI / 2, (3 * Math.PI) / 2, false)
    band.closePath()
    const bandGeo = new THREE.ExtrudeGeometry(band, { depth: 0.6, bevelEnabled: false, curveSegments: 24 })
    bandGeo.translate(0, 0, -0.3)
    const bandMesh = groupMesh(groupId, bandGeo, 'track')
    bandMesh.name = 'track' + suffix
    bandMesh.position.z = zc
    group.add(bandMesh)

    // 7 road wheels per side: rubber ring + steel hub
    const rims: THREE.BufferGeometry[] = []
    const hubs: THREE.BufferGeometry[] = []
    for (const wx of roadWheelXs) {
      rims.push(cylX(0.31, 0.34, wx, 0.52, zc))
      hubs.push(cylX(0.19, 0.42, wx, 0.52, zc))
    }
    const rimsMesh = groupMesh(groupId, mergeGeometries(rims)!, 'rubberWheel')
    rimsMesh.name = 'roadwheels' + suffix
    group.add(rimsMesh)
    const hubsMesh = groupMesh(groupId, mergeGeometries(hubs)!, 'steelWheel')
    hubsMesh.name = 'roadwheels_hub' + suffix
    group.add(hubsMesh)
    adapter.registerPart('roadwheels' + suffix, sys, rimsMesh)
    adapter.registerMesh('roadwheels' + suffix, hubsMesh, 'steelWheel')

    // drive sprocket (rear) with teeth
    const sprocketParts: THREE.BufferGeometry[] = [cylX(0.29, 0.22, -2.95, 0.56, zc)]
    for (let t = 0; t < 10; t++) {
      const a = (t / 10) * Math.PI * 2
      sprocketParts.push(box(0.1, 0.12, 0.2, -2.95 + Math.cos(a) * 0.32, 0.56 + Math.sin(a) * 0.32, zc))
    }
    const sprocket = groupMesh(groupId, mergeGeometries(sprocketParts)!, 'steelWheel')
    sprocket.name = 'drive_sprocket' + suffix
    group.add(sprocket)
    adapter.registerPart('drive_sprocket' + suffix, sys, sprocket)

    // idler (front)
    const idler = groupMesh(groupId, cylX(0.26, 0.2, 3.05, 0.5, zc), 'steelWheel')
    idler.name = 'idler' + suffix
    group.add(idler)
    adapter.registerPart('idler' + suffix, sys, idler)
  }

  // suspension proxy (conceptual, stays with hull)
  const susp = mergeGeometries([
    box(5.2, 0.14, 0.16, 0, 0.32, -1.28),
    box(5.2, 0.14, 0.16, 0, 0.32, 1.28),
  ])!
  root.add(mesh('suspension_proxy', 'S4_MOBILITY', susp, 'proxy'))

  // ------------------------------------------- S5 POWER (conceptual volumes)
  root.add(mesh('engine_volume', 'S5_POWER', box(0.95, 0.8, 1.9, -2.85, 1.1, 0), 'proxy'))
  root.add(mesh('transmission_volume', 'S5_POWER', box(0.6, 0.55, 1.5, -2.0, 0.88, 0), 'proxy'))
  root.add(mesh('cooling_volume', 'S5_POWER', box(1.0, 0.28, 2.4, -2.9, 1.44, 0), 'proxy'))
  root.add(mesh('apu_volume', 'S5_POWER', box(0.5, 0.45, 0.5, -1.2, 1.25, 0.6), 'proxy'))
  root.add(mesh('nbc_proxy', 'S7_PROTECTION', box(0.5, 0.4, 0.5, -1.7, 0.8, -0.6), 'proxy'))

  // ------------------------------------------------------------- S2 TURRET
  const s2 = new THREE.Group()
  s2.name = 'S2_TURRET'
  s2.position.set(TURRET_PIVOT_X, DECK_Y, 0)
  root.add(s2)
  adapter.registerPart('group_turret', 'S2_TURRET', s2, getPart('group_turret')?.explode)

  const turretPlan: Array<[number, number]> = [
    [1.8, 0],
    [1.4, -1.0],
    [0.2, -1.28],
    [-1.5, -1.15],
    [-1.85, -0.6],
    [-1.85, 0.6],
    [-1.5, 1.15],
    [0.2, 1.28],
    [1.4, 1.0],
  ]
  const turretGeo = extrudePlanUp(turretPlan, 0.95)
  turretGeo.translate(-TURRET_PIVOT_X, 0, 0)
  s2.add(groupMesh('group_turret', turretGeo, 'turret'))

  // bustle + flank stowage bins
  const bustleParts = mergeGeometries([
    box(0.75, 0.67, 1.6, -2.15 - TURRET_PIVOT_X, 2.08 - DECK_Y, 0),
    box(0.5, 0.32, 0.24, -2.1 - TURRET_PIVOT_X, 2.05 - DECK_Y, 0.98),
    box(0.5, 0.32, 0.24, -2.1 - TURRET_PIVOT_X, 2.05 - DECK_Y, -0.98),
  ])!
  const bustleMesh = groupMesh('group_turret', bustleParts, 'turret')
  bustleMesh.name = 'turret_bustle'
  s2.add(bustleMesh)
  adapter.registerPart('turret_bustle', 'S2_TURRET', bustleMesh)

  // commander / loader hatches
  const cmdHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 20), new THREE.MeshStandardMaterial())
  cmdHatch.name = 'commander_hatch'
  cmdHatch.position.set(-1.15 - TURRET_PIVOT_X, 2.6 - DECK_Y, 0.55)
  s2.add(cmdHatch)
  adapter.registerPart('commander_hatch', 'S2_TURRET', cmdHatch)
  adapter.registerMesh('commander_hatch', cmdHatch, 'turret')

  const ldrHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 20), new THREE.MeshStandardMaterial())
  ldrHatch.name = 'loader_hatch'
  ldrHatch.position.set(-1.15 - TURRET_PIVOT_X, 2.6 - DECK_Y, -0.55)
  s2.add(ldrHatch)
  adapter.registerPart('loader_hatch', 'S2_TURRET', ldrHatch)
  adapter.registerMesh('loader_hatch', ldrHatch, 'turret')

  // smoke launchers (both flanks)
  const smoke: THREE.BufferGeometry[] = []
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const g = new THREE.CylinderGeometry(0.045, 0.045, 0.3, 10)
      g.rotateZ(Math.PI / 2)
      g.rotateZ(-0.35)
      g.translate(1.3 - TURRET_PIVOT_X - i * 0.14, 2.0 - DECK_Y, side * 1.05)
      smoke.push(g)
    }
  }
  const smokeMesh = groupMesh('group_turret', mergeGeometries(smoke)!, 'detail')
  smokeMesh.name = 'smoke_launcher_groups'
  s2.add(smokeMesh)
  adapter.registerPart('smoke_launcher_groups', 'S3_ARMAMENT', smokeMesh)

  // ------------------------------------------------------------ S3 GUN GROUP
  // parented to the turret, so the pivot must be expressed in turret-local
  // space (world gun pivot − turret pivot)
  const s3 = new THREE.Group()
  s3.name = 'S3_GUN'
  s3.position.set(GUN_PIVOT.x - TURRET_PIVOT_X, GUN_PIVOT.y - DECK_Y, GUN_PIVOT.z)
  s2.add(s3)
  adapter.registerPart('group_gun', 'S3_ARMAMENT', s3, getPart('group_gun')?.explode)

  const mantlet = groupMesh('group_gun', box(0.55, 0.52, 0.92, 0.28, 0, 0), 'turret')
  mantlet.name = 'gun_mantlet'
  s3.add(mantlet)
  adapter.registerPart('gun_mantlet', 'S3_ARMAMENT', mantlet)

  const barrelLen = 5.15
  const barrel = groupMesh('group_gun', cylX(0.085, barrelLen, 2.35 + barrelLen / 2 - GUN_PIVOT.x, 0, 0, 20), 'barrel')
  barrel.name = 'main_gun'
  s3.add(barrel)
  const collar = groupMesh('group_gun', cylX(0.105, 0.45, 5.0 - GUN_PIVOT.x, 0, 0, 20), 'barrel')
  const boreEvac = groupMesh('group_gun', cylX(0.115, 0.7, 3.1 - GUN_PIVOT.x, 0, 0, 20), 'barrel')
  s3.add(collar, boreEvac)
  adapter.registerPart('main_gun', 'S3_ARMAMENT', barrel)
  adapter.registerMesh('main_gun', collar, 'barrel')
  adapter.registerMesh('main_gun', boreEvac, 'barrel')

  const coax = groupMesh('group_gun', cylX(0.03, 0.35, 0.35, -0.08, 0.32), 'detail')
  coax.name = 'coax_mg_proxy'
  s3.add(coax)
  adapter.registerPart('coax_mg_proxy', 'S3_ARMAMENT', coax)

  // ------------------------------------------------------------- S6 VISION
  const peri = new THREE.Group()
  peri.name = 'commander_sight'
  peri.position.set(-0.55 - TURRET_PIVOT_X, 0, -0.72)
  s2.add(peri)
  adapter.registerPart('commander_sight', 'S6_VISION', peri)
  const periBase = new THREE.Mesh(cylX(0.085, 0.2, 0, 0.1, 0), new THREE.MeshStandardMaterial())
  const periHead = new THREE.Mesh(box(0.32, 0.22, 0.24, 0, 0.31, 0), new THREE.MeshStandardMaterial())
  peri.add(periBase, periHead)
  adapter.registerMesh('commander_sight', periBase, 'optic')
  adapter.registerMesh('commander_sight', periHead, 'optic')

  const gunnerSight = new THREE.Group()
  gunnerSight.name = 'gunner_sight'
  gunnerSight.position.set(0.85 - TURRET_PIVOT_X, 0, 0.72)
  s2.add(gunnerSight)
  adapter.registerPart('gunner_sight', 'S6_VISION', gunnerSight)
  const gsBody = new THREE.Mesh(box(0.55, 0.15, 0.4, 0, 0.08, 0), new THREE.MeshStandardMaterial())
  gunnerSight.add(gsBody)
  adapter.registerMesh('gunner_sight', gsBody, 'optic')

  const driverVision = new THREE.Group()
  driverVision.name = 'driver_vision'
  driverVision.position.set(2.95, DECK_Y, 0.75)
  s1.add(driverVision)
  adapter.registerPart('driver_vision', 'S6_VISION', driverVision)
  const dvGlass = new THREE.Mesh(box(0.14, 0.14, 0.6, 0.35, 0.18, 0), new THREE.MeshStandardMaterial())
  driverVision.add(dvGlass)
  adapter.registerMesh('driver_vision', dvGlass, 'optic')

  const crosswind = new THREE.Mesh(cylX(0.02, 0.55, -2.3 - TURRET_PIVOT_X, 0.28, 0), new THREE.MeshStandardMaterial())
  crosswind.name = 'crosswind_sensor'
  s2.add(crosswind)
  adapter.registerPart('crosswind_sensor', 'S6_VISION', crosswind)
  adapter.registerMesh('crosswind_sensor', crosswind, 'detail')

  // ------------------------------------------------------------- S8 CREW
  const crewSpecs: Array<{ id: string; parent: THREE.Object3D; local: THREE.Vector3 }> = [
    { id: 'driver_proxy', parent: root, local: new THREE.Vector3(2.85, 1.05, 0.85) },
    { id: 'gunner_proxy', parent: s2, local: new THREE.Vector3(1.0 - TURRET_PIVOT_X, 2.05 - DECK_Y, 0.55) },
    { id: 'commander_proxy', parent: s2, local: new THREE.Vector3(-0.85 - TURRET_PIVOT_X, 2.1 - DECK_Y, 0.55) },
    { id: 'loader_proxy', parent: s2, local: new THREE.Vector3(-0.55 - TURRET_PIVOT_X, 2.05 - DECK_Y, -0.6) },
  ]
  for (const spec of crewSpecs) {
    const g = new THREE.Group()
    g.name = spec.id
    g.position.copy(spec.local)
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.32, 6, 12), new THREE.MeshStandardMaterial())
    body.position.y = 0.16
    g.add(body)
    adapter.registerPart(spec.id, 'S8_CREW', g)
    adapter.registerMesh(spec.id, body, 'crew')
    adapter.track(body.geometry)
    spec.parent.add(g)
  }

  // ------------------------------------- edge proxy for low-tier stylized x-ray
  const edgeProxy = new THREE.Group()
  edgeProxy.name = 'xray_edge_proxy'
  for (const geo of [hullGeo, turretGeo]) {
    const edges = new THREE.EdgesGeometry(geo, 28)
    const lines = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x7fb7c6, transparent: true, opacity: 0.35 }),
    )
    adapter.track(edges)
    adapter.track(lines.material as THREE.Material)
    edgeProxy.add(lines)
  }
  root.add(edgeProxy)

  return { root, edgeProxy }
}
