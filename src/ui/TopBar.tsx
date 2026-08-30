import { motion } from 'framer-motion'
import { useStore } from '../app/store'
import { vehicle } from '../content'
import { isMuted, setMuted, tick } from '../lib/audio'

/** Minimal top chrome: wordmark + vehicle name + sound + language + replay. */
export function TopBar() {
  const language = useStore((s) => s.language)
  const setLanguage = useStore((s) => s.setLanguage)
  const experienceMode = useStore((s) => s.experienceMode)
  const replayIntro = useStore((s) => s.replayIntro)
  const muted = isMuted()

  if (experienceMode === 'intro') return null

  return (
    <motion.header
      className="topbar"
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.6, 0.3, 1] }}
    >
      <div className="topbar__left">
        <span className="topbar__brand">IRON ATLAS</span>
        <span className="topbar__divider" aria-hidden="true" />
        <span className="topbar__vehicle">{vehicle.name}</span>
      </div>
      <div className="topbar__right">
        <button
          type="button"
          className="topbar__icon-btn"
          onClick={() => {
            setMuted(!muted)
            if (muted) tick()
          }}
          title={muted ? (language === 'zh' ? '开启声音' : 'Unmute') : language === 'zh' ? '静音' : 'Mute'}
          aria-label={muted ? (language === 'zh' ? '开启声音' : 'Unmute') : language === 'zh' ? '静音' : 'Mute'}
          aria-pressed={!muted}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button
          type="button"
          className="topbar__icon-btn"
          onClick={replayIntro}
          title={language === 'zh' ? '重播开场' : 'Replay intro'}
          aria-label={language === 'zh' ? '重播开场' : 'Replay intro'}
        >
          ⟲
        </button>
        <div className="topbar__lang" role="group" aria-label="Language">
          <button
            type="button"
            className={language === 'zh' ? 'is-active' : ''}
            onClick={() => setLanguage('zh')}
            aria-pressed={language === 'zh'}
          >
            中
          </button>
          <button
            type="button"
            className={language === 'en' ? 'is-active' : ''}
            onClick={() => setLanguage('en')}
            aria-pressed={language === 'en'}
          >
            EN
          </button>
        </div>
      </div>
    </motion.header>
  )
}
