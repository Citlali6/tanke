/**
 * Typed access to all vehicle content. Nothing about the vehicle may be
 * hardcoded in components — everything reads from here (PRD §9, §21, Rule 3).
 */
import vehicleJson from './vehicle.json'
import systemsJson from './systems.json'
import partsJson from './parts.json'
import hotspotsJson from './hotspots.json'
import sourcesJson from './sources.json'
import modelJson from './model.json'
import tourJson from './tour.json'

export type SystemId =
  | 'S1_HULL'
  | 'S2_TURRET'
  | 'S3_ARMAMENT'
  | 'S4_MOBILITY'
  | 'S5_POWER'
  | 'S6_VISION'
  | 'S7_PROTECTION'
  | 'S8_CREW'

export interface VehicleData {
  id: string
  name: string
  nameZh: string
  category: string
  categoryZh: string
  crew: number
  crewRoles: string[]
  crewRolesZh: string[]
  combatWeightTonnes: number
  enginePowerPS: number
  enginePowerKW: number
  mainGun: string
  lengthM: number
  widthM: number
  heightM: number
  topSpeedKmh: number
  driverVision: string
  activeProtectionOnBaseA7V: boolean
  sourceRefs: string[]
}

export interface SystemData {
  id: SystemId
  short: string
  nameEn: string
  nameZh: string
  summaryEn: string
  summaryZh: string
  /** key relationship polylines (tank space) shown in Systems mode */
  relations?: [number, number, number][][]
}

export interface ExplodeMeta {
  /** unit vector in tank space */
  dir: [number, number, number]
  /** meters at 100% */
  distance: number
  /** sub-range within the global 0..1 explode amount this group uses */
  range: [number, number]
}

export interface PartData {
  id: string
  systemId: SystemId
  nodeName: string
  nameEn: string
  nameZh: string
  summaryEn: string
  summaryZh: string
  materialSlot: string
  isConceptual?: boolean
  factsZh?: string[]
  factsEn?: string[]
  descriptionZh?: string
  descriptionEn?: string
  related?: string[]
  sourceRefs?: string[]
  explode?: ExplodeMeta
}

export interface HotspotData {
  id: string
  partId: string
  systemId: SystemId
  /** anchor point in tank space (meters) */
  anchor: [number, number, number]
  focusDistance: number
  /** internal parts: auto-enter this display mode on click so they are visible */
  suggestMode?: 'xray' | 'crew'
  /** override the part used for 3D highlight when the content part has no node */
  highlight?: string
  labelEn: string
  labelZh: string
  questionZh: string
}

export interface SourceData {
  id: string
  organization: string
  title: string
  url: string
  type: string
  verifiedAt: string
}

export const vehicle = vehicleJson as VehicleData
export const systems = systemsJson.systems as SystemData[]
export const parts = partsJson.parts as PartData[]
export const hotspots = hotspotsJson.hotspots as HotspotData[]
export const sources = sourcesJson.sources as SourceData[]

/** External GLB model configuration (M1 asset pipeline). */
export interface ModelSource {
  modelId: string
  variant: string
  author: string
  url: string
  license: string
  attribution: string
  obtainedVia: string
}

export interface ModelMappingRule {
  part: string
  shell: boolean
}

export interface ModelConfig {
  glbPath: string
  /** simplified mesh for low-tier devices (same mapping applies) */
  lowGlbPath?: string
  source: ModelSource
  normalize: { rotateYDeg: number; groundOffsetY: number; scale: number }
  mapping: {
    exact: Record<string, ModelMappingRule>
    pattern: Record<string, ModelMappingRule>
    fallback: ModelMappingRule
  }
}

export const model = modelJson as ModelConfig

/** Guided tour (PRD §10 / §22). */
export interface TourCameraMove {
  position: [number, number, number]
  target: [number, number, number]
  duration?: number
}

export interface TourStep {
  /** caption hold time in seconds (camera move runs in parallel) */
  duration: number
  camera?: TourCameraMove
  mode?: 'exterior' | 'systems' | 'crew' | 'xray' | 'exploded'
  system?: SystemId
  highlight?: string | null
  scaleStage?: 'none' | 'human' | 'car' | 'both'
  captionZh: string
  captionEn: string
}

export interface TourChapter {
  id: string
  titleEn: string
  titleZh: string
  questionEn: string
  questionZh: string
  steps: TourStep[]
}

export const tour = tourJson as { chapters: TourChapter[] }

const partById = new Map(parts.map((p) => [p.id, p]))
const systemById = new Map(systems.map((s) => [s.id, s]))
const sourceById = new Map(sources.map((s) => [s.id, s]))

export function getPart(id: string): PartData | undefined {
  return partById.get(id)
}

export function getSystem(id: SystemId): SystemData | undefined {
  return systemById.get(id)
}

export function getSource(id: string): SourceData | undefined {
  return sourceById.get(id)
}

export function systemShort(id: SystemId): string {
  return systemById.get(id)?.short ?? id
}
