import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../app/store'
import { getPart, getSource, getSystem, systemShort } from '../content'

/**
 * Data-driven info card (PRD §12): one-liner → ≤3 facts → expandable detail →
 * sources. Floating panel on desktop, bottom sheet on mobile; never squeezes
 * the 3D viewport permanently.
 */
export function InfoCard() {
  const selectedPartId = useStore((s) => s.selectedPartId)
  const infoCardOpen = useStore((s) => s.infoCardOpen)
  const setInfoCardOpen = useStore((s) => s.setInfoCardOpen)
  const selectPart = useStore((s) => s.selectPart)
  const language = useStore((s) => s.language)
  const experienceMode = useStore((s) => s.experienceMode)
  const [detailOpen, setDetailOpen] = useState(false)

  const part = selectedPartId ? getPart(selectedPartId) : undefined
  const visible = part && infoCardOpen && experienceMode !== 'guided'

  useEffect(() => {
    setDetailOpen(false)
  }, [selectedPartId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInfoCardOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setInfoCardOpen])

  const zh = language === 'zh'
  const name = part ? (zh ? part.nameZh : part.nameEn) : ''
  const summary = part ? (zh ? part.summaryZh : part.summaryEn) : ''
  const description = part ? (zh ? part.descriptionZh : part.descriptionEn) : undefined
  const facts = part ? (zh ? part.factsZh : part.factsEn) : undefined
  const system = part ? getSystem(part.systemId) : undefined

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          className="infocard"
          key={part.id}
          role="dialog"
          aria-label={name}
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 32 }}
          transition={{ duration: 0.28, ease: [0.25, 0.6, 0.3, 1] }}
        >
          <header className="infocard__header">
            <span className="infocard__system" data-system={systemShort(part.systemId)}>
              {system ? (zh ? system.nameZh : system.nameEn) : part.systemId}
            </span>
            <button
              type="button"
              className="infocard__close"
              onClick={() => setInfoCardOpen(false)}
              aria-label={zh ? '关闭' : 'Close'}
            >
              ×
            </button>
          </header>

          <h2 className="infocard__name">{name}</h2>
          {part.isConceptual && (
            <span className="infocard__conceptual">{zh ? '概念示意 CONCEPTUAL VISUALIZATION' : 'CONCEPTUAL VISUALIZATION'}</span>
          )}
          <p className="infocard__summary">{summary}</p>

          {facts && facts.length > 0 && (
            <ul className="infocard__facts">
              {facts.slice(0, 3).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}

          {description && (
            <div className={`infocard__detail ${detailOpen ? 'is-open' : ''}`}>
              <p>{description}</p>
              <button type="button" className="infocard__more" onClick={() => setDetailOpen((v) => !v)}>
                {detailOpen ? (zh ? '收起' : 'SHOW LESS') : zh ? '了解更多' : 'LEARN MORE'}
              </button>
            </div>
          )}

          {part.related && part.related.length > 0 && (
            <div className="infocard__related">
              {part.related.map((relId) => {
                const rel = getPart(relId)
                if (!rel) return null
                return (
                  <button key={relId} type="button" onClick={() => selectPart(relId)}>
                    {zh ? rel.nameZh : rel.nameEn}
                  </button>
                )
              })}
            </div>
          )}

          {part.sourceRefs && part.sourceRefs.length > 0 && (
            <footer className="infocard__sources">
              <span>{zh ? '资料来源' : 'SOURCES'}</span>
              <div className="infocard__source-list">
                {part.sourceRefs.map((id) => {
                  const s = getSource(id)
                  if (!s) return null
                  return (
                    <a key={id} href={s.url} target="_blank" rel="noreferrer" title={s.title}>
                      {id} · {s.organization}
                    </a>
                  )
                })}
              </div>
            </footer>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
