/**
 * M5 content QA (PRD §38 Content checklist). Run: npm run check
 * Exits non-zero on any violation so it can gate CI later.
 */
import { readFileSync } from 'node:fs'

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))

const vehicle = read('../src/content/vehicle.json')
const systems = read('../src/content/systems.json').systems
const parts = read('../src/content/parts.json').parts
const hotspots = read('../src/content/hotspots.json').hotspots
const sources = read('../src/content/sources.json').sources
const tour = read('../src/content/tour.json').chapters

const errors = []
const warns = []
const err = (id, msg) => errors.push(`✗ ${id}: ${msg}`)
const warn = (id, msg) => warns.push(`⚠ ${id}: ${msg}`)

// ---------------------------------------------------------------- data lock
const LOCK = {
  crew: 4,
  combatWeightTonnes: 63.9,
  enginePowerPS: 1500,
  mainGun: '120 mm L55 A1',
  lengthM: 10.97,
  widthM: 3.76,
  heightM: 3.03,
  topSpeedKmh: 68,
  activeProtectionOnBaseA7V: false,
}
for (const [k, v] of Object.entries(LOCK)) {
  if (JSON.stringify(vehicle[k]) !== JSON.stringify(v)) err('vehicle', `data lock mismatch: ${k}`)
}

// ---------------------------------------------------------------- indexes
const partById = new Map(parts.map((p) => [p.id, p]))
const systemIds = new Set(systems.map((s) => s.id))
const sourceIds = new Set(sources.map((s) => s.id))

// ---------------------------------------------------------------- forbidden nodes (PRD 附录 B)
const FORBIDDEN_NODES = ['autoloader', 'ammo_carousel', '125mm_gun', 'aps_trophy', 'aps_launcher', 'aps_radar', 'crew_3']
for (const p of parts) {
  if (FORBIDDEN_NODES.some((f) => p.nodeName.toLowerCase().includes(f))) {
    err(p.id, `forbidden node name "${p.nodeName}"`)
  }
}

// ---------------------------------------------------------------- content compliance
const FORBIDDEN_TERMS = ['穿深', '等效厚度', '弱点', '秒杀', '无敌', '击毁率']
for (const p of parts) {
  const texts = [
    p.summaryZh, p.summaryEn, p.descriptionZh, p.descriptionEn,
    ...(p.factsZh ?? []), ...(p.factsEn ?? []),
  ].filter(Boolean)
  for (const t of texts) {
    for (const term of FORBIDDEN_TERMS) {
      if (t.includes(term)) err(p.id, `forbidden term "${term}"`)
    }
  }
  if (p.sourceRefs) {
    for (const s of p.sourceRefs) {
      if (!sourceIds.has(s)) err(p.id, `unknown sourceRef "${s}"`)
    }
  }
}

// ---------------------------------------------------------------- hotspot coverage + cards
const seenSystems = new Set()
for (const h of hotspots) {
  const p = partById.get(h.partId)
  if (!p) err(h.id, `partId "${h.partId}" missing in parts.json`)
  else {
    if (!systemIds.has(p.systemId)) err(h.id, `unknown systemId ${p.systemId}`)
    seenSystems.add(p.systemId)
    const facts = p.factsZh ?? []
    if (facts.length === 0 || facts.length > 3) err(h.id, `facts must be 1..3 (got ${facts.length})`)
    const dz = p.descriptionZh ?? ''
    if (dz.length < 80 || dz.length > 420) err(h.id, `descriptionZh length ${dz.length} outside 80..420`)
    if (!p.descriptionEn) warn(h.id, 'missing descriptionEn')
    if (!p.sourceRefs?.length) err(h.id, 'missing sourceRefs')
  }
}

// every system referenced by at least one hotspot OR tour chapter
for (const s of systemIds) {
  if (!seenSystems.has(s)) warn('systems', `${s} has no hotspot`)
}

// tour chapters reference valid parts/systems
for (const c of tour) {
  for (const step of c.steps) {
    if (step.system && !systemIds.has(step.system)) err(`tour/${c.id}`, `unknown system ${step.system}`)
    if (step.highlight && step.highlight !== null && !partById.has(step.highlight)) {
      err(`tour/${c.id}`, `highlight part "${step.highlight}" missing`)
    }
  }
}

// ---------------------------------------------------------------- report
for (const w of warns) console.log(w)
if (errors.length) {
  for (const e of errors) console.error(e)
  console.error(`\ncontent-check: ${errors.length} error(s), ${warns.length} warning(s)`)
  process.exit(1)
}
console.log(`content-check: OK — ${parts.length} parts, ${hotspots.length} hotspots, ${systems.length} systems, ${sources.length} sources, ${tour.length} chapters (${warns.length} warnings)`)
