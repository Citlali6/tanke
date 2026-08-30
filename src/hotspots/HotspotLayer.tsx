import { hotspots } from '../content'
import { useStore } from '../app/store'
import { Hotspot } from './Hotspot'

/**
 * All 16 core hotspots (PRD §11). In Crew mode only the four crew roles stay
 * visible so the mode reads as "who sits where".
 */
export function HotspotLayer() {
  const experienceMode = useStore((s) => s.experienceMode)
  const displayMode = useStore((s) => s.displayMode)
  if (experienceMode === 'intro' || experienceMode === 'guided') return null

  const visible = displayMode === 'crew' ? hotspots.filter((h) => h.systemId === 'S8_CREW') : hotspots

  return (
    <group>
      {visible.map((h) => (
        <Hotspot key={h.id} hotspot={h} />
      ))}
    </group>
  )
}
