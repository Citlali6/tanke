import { motion } from 'framer-motion'
import { useStore, type DisplayMode } from '../app/store'
import { tick } from '../lib/audio'

const MODES: Array<{ id: DisplayMode; en: string; zh: string; enabled: boolean }> = [
  { id: 'exterior', en: 'EXPLORE', zh: '外观', enabled: true },
  { id: 'systems', en: 'SYSTEMS', zh: '系统', enabled: true },
  { id: 'crew', en: 'CREW', zh: '乘员', enabled: true },
  { id: 'xray', en: 'X-RAY', zh: '透视', enabled: true },
  { id: 'exploded', en: 'EXPLODE', zh: '拆解', enabled: true },
]

/** Bottom mode dock — the only persistent control cluster (PRD §8.1). */
export function ModeDock() {
  const displayMode = useStore((s) => s.displayMode)
  const setDisplayMode = useStore((s) => s.setDisplayMode)
  const experienceMode = useStore((s) => s.experienceMode)

  if (experienceMode === 'intro') return null

  return (
    <motion.nav
      className="dock"
      aria-label="Display modes"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.6, 0.3, 1], delay: 0.15 }}
    >
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          className={`dock__btn ${displayMode === m.id ? 'is-active' : ''}`}
          onClick={() => {
            if (m.enabled) {
              tick()
              setDisplayMode(m.id)
            }
          }}
          aria-pressed={displayMode === m.id}
        >
          <span className="dock__en">{m.en}</span>
          <span className="dock__zh">{m.zh}</span>
          {displayMode === m.id && (
            <motion.span layoutId="dock-underline" className="dock__underline" transition={{ duration: 0.3 }} />
          )}
        </button>
      ))}
    </motion.nav>
  )
}
