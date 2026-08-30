import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../app/store'
import { vehicle } from '../content'
import { cameraDirector } from '../camera/CameraDirector'
import { lightMood, MOOD_DEFAULT } from '../lib/lightMood'
import { getPreset } from '../camera/presets'
import { playIntroTimeline, type IntroPhase } from './introTimeline'
import { rumble } from '../lib/audio'

/**
 * Cinematic intro orchestration:
 *  - first visit: full ~10s shot list, skippable at any time
 *  - second visit: 1.5s hero reveal
 *  - prefers-reduced-motion: straight to the static hero state (PRD §7.3)
 */
export function CinematicIntro() {
  const [phase, setPhase] = useState<IntroPhase>('black')
  const [variant, setVariant] = useState<'full' | 'short' | null>(null)
  const handleRef = useRef<{ kill: () => void } | null>(null)

  const replayNonce = useStore((s) => s.replayNonce)
  const introSeen = useStore((s) => s.introSeen)
  const reducedMotion = useStore((s) => s.reducedMotion)

  const finish = () => {
    const store = useStore.getState()
    store.setExperienceMode('explore')
    store.setCameraMode('free')
    store.setIntroActive(false)
    store.markIntroSeen()
  }

  const skip = () => {
    handleRef.current?.kill()
    gsap.killTweensOf(lightMood)
    gsap.set(lightMood, MOOD_DEFAULT)
    const hero = getPreset('HERO_3Q')
    cameraDirector.snapTo(hero.position, hero.target)
    setPhase('handoff')
    finish()
  }

  useEffect(() => {
    let cancelled = false
    const store = useStore.getState()
    store.resetView()
    store.setCameraMode('cinematic')

    const start = async () => {
      // the shot list needs the camera bound first
      await cameraDirector.waitReady()
      if (cancelled) return

      if (reducedMotion) {
        gsap.set(lightMood, MOOD_DEFAULT)
        const hero = getPreset('HERO_3Q')
        cameraDirector.snapTo(hero.position, hero.target)
        setPhase('handoff')
        finish()
        return
      }

      const isReplay = replayNonce > 0
      if (introSeen && !isReplay) {
        // second visit → 1.5s hero reveal
        setVariant('short')
        setPhase('title')
        const hero = getPreset('HERO_3Q')
        cameraDirector.snapTo(hero.position, hero.target)
        gsap.set(lightMood, { ...MOOD_DEFAULT, env: 0, key: 0, fill: 0, rim: 0.4 })
        gsap.to(lightMood, { env: 1, key: 1, fill: 1, rim: 1, duration: 1.3, ease: 'power2.out' })
        window.setTimeout(() => {
          if (cancelled) return
          setPhase('handoff')
          finish()
        }, 1500)
        return
      }

      setVariant('full')
      // PRD §29: low industrial bed under the reveal (starts silently until
      // the browser allows audio — replays after a gesture get the rumble)
      rumble(9)
      handleRef.current = playIntroTimeline(setPhase, finish)
    }

    void start()
    return () => {
      cancelled = true
      handleRef.current?.kill()
      handleRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayNonce])

  return (
    <IntroOverlay phase={phase} variant={variant} reducedMotion={reducedMotion} onSkip={skip} />
  )
}

const EASE = [0.25, 0.6, 0.3, 1] as const

function IntroOverlay({
  phase,
  variant,
  reducedMotion,
  onSkip,
}: {
  phase: IntroPhase
  variant: 'full' | 'short' | null
  reducedMotion: boolean
  onSkip: () => void
}) {
  const stats = [
    { value: `${vehicle.combatWeightTonnes} t`, label: 'COMBAT WEIGHT' },
    { value: `${vehicle.enginePowerPS.toLocaleString()} PS`, label: 'ENGINE POWER' },
    { value: '120 mm', label: 'MAIN GUN' },
    { value: `${vehicle.crew} CREW`, label: 'CREW' },
  ]

  return (
    <div className="intro-overlay">
      {/* black veil: full cover only through the logo beat, then hands the
          stage to the lighting reveal; re-covers nothing afterwards */}
      <motion.div
        className="intro-veil"
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'black' || phase === 'logo' ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0.15 : 1.1, ease: 'easeOut' }}
      />

      {variant === 'full' && (
        <>
          <AnimatePresence>
            {phase === 'logo' && (
              <motion.div
                className="intro-logo"
                key="logo"
                initial={{ opacity: 0, letterSpacing: '0.7em' }}
                animate={{ opacity: 1, letterSpacing: '0.55em' }}
                exit={{ opacity: 0, transition: { duration: 0.5 } }}
                transition={{ duration: 1.3, ease: EASE }}
              >
                <h1>IRON ATLAS</h1>
                <p>AN INTERACTIVE MACHINE ARCHIVE</p>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {(phase === 'hero' || phase === 'title') && (
              <motion.div className="intro-stats" key="stats" exit={{ opacity: 0, y: -12, transition: { duration: 0.45 } }}>
                {stats.map((s, i) => (
                  <motion.div
                    key={s.label}
                    className="intro-stat"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + i * 0.22, duration: 0.55, ease: EASE }}
                  >
                    <span className="intro-stat__value">{s.value}</span>
                    <span className="intro-stat__label">{s.label}</span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {phase === 'title' && (
              <motion.div
                className="intro-title"
                key="title"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
              >
                <h2>{vehicle.name}</h2>
                <p>{vehicle.category.toUpperCase()}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {variant === 'short' && (
        <motion.div
          className="intro-title"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}
        >
          <h2>{vehicle.name}</h2>
          <p>{vehicle.category.toUpperCase()}</p>
        </motion.div>
      )}

      {variant === 'full' && phase !== 'handoff' && (
        <button type="button" className="intro-skip" onClick={onSkip}>
          SKIP INTRO
        </button>
      )}

      {phase === 'handoff' && <ExplorePrompt />}
    </div>
  )
}

/** "DRAG TO EXPLORE" — disappears on the user's first drag (PRD §19). */
function ExplorePrompt() {
  const [visible, setVisible] = useState(true)
  const reducedMotion = useStore((s) => s.reducedMotion)

  useEffect(() => {
    const onFirstDrag = () => setVisible(false)
    window.addEventListener('ironatlas:first-drag', onFirstDrag)
    const t = window.setTimeout(() => setVisible(false), 8000)
    return () => {
      window.removeEventListener('ironatlas:first-drag', onFirstDrag)
      window.clearTimeout(t)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className={`explore-prompt ${reducedMotion ? '' : 'explore-prompt--breathe'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <span>DRAG TO EXPLORE</span>
          <span className="explore-prompt__zh">拖动以探索</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
