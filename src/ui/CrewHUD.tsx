import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'
import { hotspots, getPart } from '../content'
import { useStore } from '../app/store'
import { cameraDirector } from '../camera/CameraDirector'

/**
 * Crew mode HUD (PRD §9.3): one line of mode framing + four role chips.
 * Clicking a chip focuses the crew position and opens its info card — the
 * same loop as the crew hotspots in the scene.
 */
export function CrewHUD() {
  const displayMode = useStore((s) => s.displayMode)
  const language = useStore((s) => s.language)
  const reducedMotion = useStore((s) => s.reducedMotion)

  const open = displayMode === 'crew'
  const crew = hotspots.filter((h) => h.systemId === 'S8_CREW')

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="crewhud"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.3, ease: [0.25, 0.6, 0.3, 1] }}
        >
          <p className="crewhud__hint">
            {language === 'zh'
              ? '四个人如何共享同一台复杂机器 — 点击角色查看职责'
              : 'Four people sharing one complex machine — select a role'}
          </p>
          <div className="crewhud__roles" role="group" aria-label="Crew roles">
            {crew.map((h) => {
              const part = getPart(h.partId)
              return (
                <button
                  key={h.id}
                  type="button"
                  className="crewhud__role"
                  onClick={() => {
                    const store = useStore.getState()
                    store.selectPart(h.partId)
                    cameraDirector.focusOn(
                      new THREE.Vector3(...h.anchor),
                      h.focusDistance,
                      1.0,
                    )
                  }}
                >
                  <span className="crewhud__en">{h.labelEn}</span>
                  <span className="crewhud__zh">{part ? (language === 'zh' ? part.nameZh : part.nameEn) : h.labelZh}</span>
                </button>
              )
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
