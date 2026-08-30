import { motion } from 'framer-motion'
import { useStore } from '../app/store'
import { CAMERA_PRESETS } from '../camera/presets'
import { cameraDirector } from '../camera/CameraDirector'
import { useEffect } from 'react'

/** Camera presets (HERO_3Q / FRONT_LOW / LEFT_PROFILE / REAR_POWER / TOP_SYSTEM). */
export function PresetBar() {
  const experienceMode = useStore((s) => s.experienceMode)
  const cameraMode = useStore((s) => s.cameraMode)
  const language = useStore((s) => s.language)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      const idx = ['1', '2', '3', '4', '5'].indexOf(e.key)
      if (idx >= 0) {
        const p = CAMERA_PRESETS[idx]
        cameraDirector.goToPreset(p, 1.2)
        window.dispatchEvent(new CustomEvent('ironatlas:camera-preset', { detail: p.id }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (experienceMode === 'intro') return null

  return (
    <motion.div
      className="presetbar"
      role="group"
      aria-label="Camera presets"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.6, 0.3, 1], delay: 0.25 }}
    >
      {CAMERA_PRESETS.map((p, i) => (
        <button
          key={p.id}
          type="button"
          className="presetbar__btn"
          onClick={() => {
            cameraDirector.goToPreset(p, 1.2)
            window.dispatchEvent(new CustomEvent('ironatlas:camera-preset', { detail: p.id }))
          }}
          disabled={cameraMode === 'cinematic'}
          title={`${p.id} · ${i + 1}`}
        >
          <span className="presetbar__num">{i + 1}</span>
          {language === 'zh' ? p.labelZh : p.labelEn}
        </button>
      ))}
    </motion.div>
  )
}
