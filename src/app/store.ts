/**
 * Central experience state (PRD §20). Deliberately a small set of orthogonal
 * enums + ids — no boolean explosion. Per-frame values (explode progress,
 * camera position) never live here.
 */
import { create } from 'zustand'
import { detectQualityTier, reducedMotionPreferred, skipIntroForced, type QualityTier } from '../lib/detect'

export type { QualityTier }

export type ExperienceMode = 'intro' | 'explore' | 'guided'
export type DisplayMode = 'exterior' | 'systems' | 'crew' | 'xray' | 'exploded'
export type CameraMode = 'cinematic' | 'free' | 'focusing'
export type Language = 'zh' | 'en'

const STORAGE_KEY = 'ironatlas:options'

interface PersistedOptions {
  introSeen: boolean
}

function readPersisted(): PersistedOptions {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as PersistedOptions
  } catch {
    /* storage unavailable — defaults apply */
  }
  return { introSeen: false }
}

function persist(options: PersistedOptions): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(options))
  } catch {
    /* ignore */
  }
}

interface AppState {
  experienceMode: ExperienceMode
  displayMode: DisplayMode
  cameraMode: CameraMode
  qualityTier: QualityTier
  language: Language
  reducedMotion: boolean
  introSeen: boolean
  introActive: boolean

  selectedPartId: string | null
  selectedSystemId: string | null
  infoCardOpen: boolean

  /** target explode amount 0..1; runtime integration happens in the scene */
  explodedTarget: number

  /** bumped when the user requests a full intro replay from the UI */
  replayNonce: number

  /** Guided tour state (experienceMode === 'guided'); chapter index */
  tourChapter: number
  /** SCALE chapter silhouette stage (PRD §10 Chapter 01) */
  scaleStage: 'none' | 'human' | 'car' | 'both'

  setExperienceMode: (mode: ExperienceMode) => void
  setDisplayMode: (mode: DisplayMode) => void
  setCameraMode: (mode: CameraMode) => void
  setQualityTier: (tier: QualityTier) => void
  setLanguage: (lang: Language) => void
  setIntroActive: (active: boolean) => void
  markIntroSeen: () => void
  selectPart: (partId: string | null) => void
  selectSystem: (systemId: string | null) => void
  setInfoCardOpen: (open: boolean) => void
  setExplodedTarget: (value: number) => void
  resetView: () => void
  replayIntro: () => void
  startTour: () => void
  stopTour: () => void
  nextChapter: () => void
  prevChapter: () => void
  setScaleStage: (stage: 'none' | 'human' | 'car' | 'both') => void
}

export const useStore = create<AppState>((set, get) => {
  const persisted = readPersisted()
  const skipIntro = skipIntroForced()
  // dev/testing: ?mode=xray|exploded|... and ?explode=75 pin the display state
  const modeParam = new URLSearchParams(window.location.search).get('mode')
  const explodeParam = new URLSearchParams(window.location.search).get('explode')
  const initialDisplayMode =
    modeParam === 'systems' || modeParam === 'crew' || modeParam === 'xray' || modeParam === 'exploded'
      ? modeParam
      : 'exterior'
  return {
    experienceMode: skipIntro ? 'explore' : 'intro',
    displayMode: initialDisplayMode,
    cameraMode: 'cinematic',
    qualityTier: detectQualityTier(),
    language: 'zh',
    reducedMotion: reducedMotionPreferred(),
    introSeen: persisted.introSeen || skipIntro,
    introActive: !skipIntro,

    selectedPartId: null,
    selectedSystemId: null,
    infoCardOpen: false,

    explodedTarget: explodeParam ? Math.min(1, Math.max(0, Number(explodeParam) / 100)) : 0,
    replayNonce: 0,

    tourChapter: 0,
    scaleStage: 'none',

    setExperienceMode: (mode) => set({ experienceMode: mode }),
    setDisplayMode: (mode) =>
      set((s) => ({
        displayMode: mode,
        // switching modes clears the current selection unless it stays visible
        selectedPartId: mode === 'exterior' ? s.selectedPartId : s.selectedPartId,
        selectedSystemId: null,
      })),
    setCameraMode: (mode) => set({ cameraMode: mode }),
    setQualityTier: (tier) => set({ qualityTier: tier }),
    setLanguage: (language) => set({ language }),
    setIntroActive: (introActive) => set({ introActive }),
    markIntroSeen: () => {
      persist({ introSeen: true })
      set({ introSeen: true })
    },
    selectPart: (partId) =>
      set({
        selectedPartId: partId,
        infoCardOpen: partId !== null,
      }),
    selectSystem: (systemId) =>
      set({
        selectedSystemId: systemId,
        selectedPartId: null,
        infoCardOpen: false,
      }),
    setInfoCardOpen: (open) => set({ infoCardOpen: open }),
    setExplodedTarget: (value) => set({ explodedTarget: Math.min(1, Math.max(0, value)) }),
    resetView: () =>
      set({
        selectedPartId: null,
        selectedSystemId: null,
        infoCardOpen: false,
        explodedTarget: 0,
      }),
    replayIntro: () =>
      set({
        experienceMode: 'intro',
        introActive: true,
        replayNonce: get().replayNonce + 1,
        selectedPartId: null,
        selectedSystemId: null,
        infoCardOpen: false,
        explodedTarget: 0,
      }),
    startTour: () =>
      set({
        experienceMode: 'guided',
        tourChapter: 0,
        selectedPartId: null,
        selectedSystemId: null,
        infoCardOpen: false,
        explodedTarget: 0,
      }),
    stopTour: () =>
      set({
        experienceMode: 'explore',
        displayMode: 'exterior',
        selectedPartId: null,
        selectedSystemId: null,
        infoCardOpen: false,
        scaleStage: 'none',
      }),
    nextChapter: () => set({ tourChapter: get().tourChapter + 1 }),
    prevChapter: () => set({ tourChapter: Math.max(0, get().tourChapter - 1) }),
    setScaleStage: (scaleStage) => set({ scaleStage }),
  }
})

/** Convenience selector: whether the info card has content to show. */
export function useSelectedPartId(): string | null {
  return useStore((s) => s.selectedPartId)
}

// debug hook for test harnesses (?debug sessions)
if (typeof window !== 'undefined') {
  ;(window as unknown as { __store?: typeof useStore }).__store = useStore
}

export function currentIntroSeen(): boolean {
  return useStore.getState().introSeen
}

export function currentLanguage(): Language {
  return useStore.getState().language
}
