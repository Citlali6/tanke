import { AnimatePresence, motion } from 'framer-motion'
import { systems } from '../content'
import { useStore } from '../app/store'

/**
 * "ALL SYSTEMS" directory (PRD §8.3 / §9.2): opens only in Systems mode.
 * Selecting a system lights it up on the vehicle and draws its key relation
 * lines; selecting again clears it.
 */
export function SystemsPanel() {
  const displayMode = useStore((s) => s.displayMode)
  const selectedSystemId = useStore((s) => s.selectedSystemId)
  const selectSystem = useStore((s) => s.selectSystem)
  const language = useStore((s) => s.language)
  const reducedMotion = useStore((s) => s.reducedMotion)

  const open = displayMode === 'systems'

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          className="systemspanel"
          aria-label={language === 'zh' ? '系统目录' : 'All systems'}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.3, ease: [0.25, 0.6, 0.3, 1] }}
        >
          <p className="systemspanel__hint">
            {language === 'zh' ? '选择一个系统，查看它在整车中的位置' : 'Select a system to locate it on the vehicle'}
          </p>
          <div className="systemspanel__list" role="list">
            {systems.map((s) => (
              <button
                key={s.id}
                type="button"
                role="listitem"
                className={`systemspanel__item ${selectedSystemId === s.id ? 'is-active' : ''}`}
                onClick={() => selectSystem(selectedSystemId === s.id ? null : s.id)}
                aria-pressed={selectedSystemId === s.id}
              >
                <span className="systemspanel__short">{s.short}</span>
                <span className="systemspanel__name">{language === 'zh' ? s.nameZh : s.nameEn}</span>
              </button>
            ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
