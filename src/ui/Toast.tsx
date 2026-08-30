import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../app/store'

/** Gentle notices (PRD §36): quality downgrade etc. Never technical errors. */
export function Toast() {
  const language = useStore((s) => s.language)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let timer = 0
    const onDowngrade = () => {
      setMessage(language === 'zh' ? '已为当前设备降低部分视觉效果' : 'Visual quality adjusted for this device')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setMessage(null), 4200)
    }
    window.addEventListener('ironatlas:quality-downgrade', onDowngrade)
    return () => {
      window.removeEventListener('ironatlas:quality-downgrade', onDowngrade)
      window.clearTimeout(timer)
    }
  }, [language])

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className="toast"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.3 }}
          role="status"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
