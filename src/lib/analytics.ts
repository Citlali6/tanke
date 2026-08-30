/**
 * Analytics stub (PRD §33). M0: events are queued locally, no transport —
 * a real sink is a product decision for later milestones.
 */
type EventName =
  | 'app_loaded'
  | 'low_lod_ready'
  | 'intro_skip'
  | 'intro_complete'
  | 'fps_quality_downgrade'
  | 'first_orbit'
  | 'hotspot_open'
  | 'system_select'
  | 'xray_enter'
  | 'explode_enter'
  | 'explode_max_depth'
  | 'crew_select'
  | 'camera_preset'

const queue: Array<{ name: EventName; payload?: Record<string, unknown>; t: number }> = []

export function track(name: EventName, payload?: Record<string, unknown>): void {
  if (queue.length < 500) {
    queue.push({ name, payload, t: performance.now() })
  }
}
