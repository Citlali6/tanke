import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'
import { tour } from '../content'
import { useStore } from '../app/store'
import { cameraDirector } from '../camera/CameraDirector'

/**
 * Guided Story player (PRD §10, M3): plays the chapter list from tour.json —
 * per step: display mode / system / highlight / SCALE props / camera move,
 * caption held for `duration`. Chapters auto-flow; the user's first grab of
 * the camera ends the tour (takeover, PRD §33 tour_takeover).
 */
export function GuidedTour() {
  const experienceMode = useStore((s) => s.experienceMode)
  const tourChapter = useStore((s) => s.tourChapter)
  const language = useStore((s) => s.language)
  const reducedMotion = useStore((s) => s.reducedMotion)

  const [stepIndex, setStepIndex] = useState(0)
  const timer = useRef<number | null>(null)

  const active = experienceMode === 'guided'
  const chapter = tour.chapters[tourChapter] ?? tour.chapters[0]
  const step = chapter?.steps[stepIndex]

  // chapter change → restart at step 0
  useEffect(() => {
    setStepIndex(0)
  }, [tourChapter])

  // play the current step
  useEffect(() => {
    if (!active || !chapter || !step) return
    const store = useStore.getState()

    if (step.mode) store.setDisplayMode(step.mode)
    if (step.system) store.selectSystem(step.system)
    if (step.highlight !== undefined) store.selectPart(step.highlight)
    if (step.scaleStage) store.setScaleStage(step.scaleStage)
    if (step.camera) {
      cameraDirector.goTo(
        new THREE.Vector3(...step.camera.position),
        new THREE.Vector3(...step.camera.target),
        { duration: reducedMotion ? 0.05 : step.camera.duration ?? 1.4, ease: 'power2.inOut' },
      )
    }

    const total = (step.duration + (reducedMotion ? 0 : step.camera?.duration ?? 0)) * 1000
    timer.current = window.setTimeout(() => {
      if (stepIndex + 1 < chapter.steps.length) {
        setStepIndex(stepIndex + 1)
      } else if (tourChapter + 1 < tour.chapters.length) {
        useStore.getState().nextChapter()
      } else {
        useStore.getState().stopTour()
      }
    }, total)

    return () => {
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = null
    }
  }, [active, tourChapter, stepIndex, chapter, step, reducedMotion])

  if (!active || !chapter || !step) return null

  const stepProgress = (stepIndex + 1) / chapter.steps.length
  const zh = language === 'zh'

  const jumpChapter = (dir: 1 | -1) => {
    const next = tourChapter + dir
    if (next < 0) return
    if (next >= tour.chapters.length) {
      useStore.getState().stopTour()
      return
    }
    if (dir === 1) useStore.getState().nextChapter()
    else useStore.getState().prevChapter()
  }

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={`${tourChapter}-${stepIndex}`}
          className="tour-caption"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: reducedMotion ? 0.05 : 0.35, ease: [0.25, 0.6, 0.3, 1] }}
          aria-live="polite"
        >
          <p className="tour-caption__chapter">
            {String(tourChapter + 1).padStart(2, '0')} · {zh ? chapter.titleZh : chapter.titleEn}
            <span className="tour-caption__question">{zh ? chapter.questionZh : chapter.questionEn}</span>
          </p>
          <p className="tour-caption__text">{zh ? step.captionZh : step.captionEn}</p>
          <div className="tour-caption__progress" aria-hidden="true">
            <span className="tour-caption__bar" style={{ width: `${stepProgress * 100}%` }} />
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="tour-controls">
        <button type="button" onClick={() => jumpChapter(-1)} disabled={tourChapter === 0}>
          ← {zh ? '上一章' : 'PREV'}
        </button>
        <span className="tour-controls__dots" aria-hidden="true">
          {tour.chapters.map((c, i) => (
            <i key={c.id} className={i === tourChapter ? 'is-active' : ''} />
          ))}
        </span>
        {tourChapter + 1 < tour.chapters.length ? (
          <button type="button" onClick={() => jumpChapter(1)}>
            {zh ? '下一章' : 'NEXT'} →
          </button>
        ) : (
          <button type="button" onClick={() => useStore.getState().stopTour()}>
            {zh ? '完成' : 'DONE'}
          </button>
        )}
        <button type="button" className="tour-controls__exit" onClick={() => useStore.getState().stopTour()}>
          {zh ? '退出导览' : 'EXIT TOUR'} ✕
        </button>
      </div>
    </>
  )
}

/** Tour entry chip — lives above the dock in explore mode. */
export function TourEntryButton() {
  const experienceMode = useStore((s) => s.experienceMode)
  const language = useStore((s) => s.language)
  if (experienceMode !== 'explore') return null
  return (
    <button
      type="button"
      className="tour-entry"
      onClick={() => {
        useStore.getState().startTour()
      }}
    >
      {language === 'zh' ? '▶ 导览' : '▶ TOUR'}
    </button>
  )
}
