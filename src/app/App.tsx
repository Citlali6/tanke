import { Component, useEffect, type ReactNode } from 'react'
import gsap from 'gsap'
import { TankScene } from '../scene/TankScene'
import { CinematicIntro } from '../intro/CinematicIntro'
import { TopBar } from '../ui/TopBar'
import { ModeDock } from '../ui/ModeDock'
import { PresetBar } from '../ui/PresetBar'
import { InfoCard } from '../ui/InfoCard'
import { ExplodeSlider } from '../ui/ExplodeSlider'
import { SystemsPanel } from '../ui/SystemsPanel'
import { CrewHUD } from '../ui/CrewHUD'
import { Toast } from '../ui/Toast'
import { GuidedTour, TourEntryButton } from '../tour/GuidedTour'
import { useStore } from './store'
import { cameraDirector } from '../camera/CameraDirector'
import { lightMood, MOOD_DEFAULT } from '../lib/lightMood'
import { getPreset } from '../camera/presets'
import { skipIntroForced } from '../lib/detect'
import { unlockAudio } from '../lib/audio'
import { track } from '../lib/analytics'

/** PRD §36: model failed → retry / light mode, no technical dump. */
class SceneErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="scene-fallback" role="alert">
          <p>3D ASSET FAILED TO LOAD</p>
          <div>
            <button type="button" onClick={() => window.location.reload()}>
              RETRY
            </button>
            <button type="button" onClick={() => {
              const url = new URL(window.location.href)
              url.searchParams.set('light', '1')
              window.location.href = url.toString()
            }}>
              ENTER LIGHT MODE
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const introActive = useStore((s) => s.introActive)
  const experienceMode = useStore((s) => s.experienceMode)
  const chrome = experienceMode === 'explore'

  useEffect(() => {
    track('app_loaded')
    // ?skipintro dev path: straight to the hero framing once the camera binds
    if (skipIntroForced()) {
      void cameraDirector.waitReady().then(() => {
        gsap.set(lightMood, MOOD_DEFAULT)
        const hero = getPreset('HERO_3Q')
        cameraDirector.snapTo(hero.position, hero.target)
        useStore.setState({ cameraMode: 'free' })
      })
    }

    // audio unlock + keyboard mode shortcuts
    const onFirstGesture = () => unlockAudio()
    window.addEventListener('pointerdown', onFirstGesture, { once: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const s = useStore.getState()
      if (s.experienceMode !== 'explore') return
      switch (e.key.toLowerCase()) {
        case 's': s.setDisplayMode('systems'); break
        case 'c': s.setDisplayMode('crew'); break
        case 'x': s.setDisplayMode('xray'); break
        case 'e': s.setDisplayMode('exploded'); break
        case '0': s.setDisplayMode('exterior'); break
        default: return
      }
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="app-root">
      <SceneErrorBoundary>
        <TankScene />
      </SceneErrorBoundary>
      <TopBar />
      {chrome && <SystemsPanel />}
      {chrome && <CrewHUD />}
      {chrome && <TourEntryButton />}
      {chrome && <ModeDock />}
      {chrome && <PresetBar />}
      {chrome && <ExplodeSlider />}
      {chrome && <InfoCard />}
      <Toast />
      {experienceMode === 'guided' && <GuidedTour />}
      {introActive && <CinematicIntro />}
    </div>
  )
}
