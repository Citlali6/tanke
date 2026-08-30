/**
 * Sound baseline (PRD §29): synthesized with WebAudio — no audio assets, no
 * war noises. Weight, not battle: low rumble for the intro, soft ticks for
 * UI, a mechanical thock for explode snaps. Restrained by default (master
 * 0.4) with a persistent mute.
 */
let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false

const MUTE_KEY = 'ironatlas:muted'

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}
muted = readMuted()

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 0.4
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Call on the first user gesture so the AudioContext can start. */
export function unlockAudio(): void {
  ensure()
}

export function isMuted(): boolean {
  return muted
}

export function setMuted(value: boolean): void {
  muted = value
  try {
    window.localStorage.setItem(MUTE_KEY, value ? '1' : '0')
  } catch {
    /* ignore */
  }
  if (master && ctx) {
    master.gain.setTargetAtTime(value ? 0 : 0.4, ctx.currentTime, 0.02)
  }
}

/** Short soft UI tick — mode switches, hotspot selection. */
export function tick(): void {
  const c = ensure()
  if (!c || !master || muted) return
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'square'
  osc.frequency.value = 1650
  gain.gain.setValueAtTime(0.03, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.055)
  osc.connect(gain).connect(master)
  osc.start()
  osc.stop(c.currentTime + 0.06)
}

/** Low mechanical thock — explode magnet snap. */
export function thock(): void {
  const c = ensure()
  if (!c || !master || muted) return
  const len = Math.floor(c.sampleRate * 0.09)
  const buffer = c.createBuffer(1, len, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  }
  const src = c.createBufferSource()
  src.buffer = buffer
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 340
  const gain = c.createGain()
  gain.gain.setValueAtTime(0.22, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.09)
  src.connect(filter).connect(gain).connect(master)
  src.start()
}

/** Low industrial rumble — intro/reveal bed. Safe to call pre-gesture: the
 *  context simply stays suspended until the user interacts. */
export function rumble(seconds = 5): void {
  const c = ensure()
  if (!c || !master || muted) return
  const now = c.currentTime
  for (const freq of [42, 44.5]) {
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.05, now + seconds * 0.35)
    gain.gain.linearRampToValueAtTime(0.0001, now + seconds)
    osc.connect(gain).connect(master)
    osc.start(now)
    osc.stop(now + seconds)
  }
}
