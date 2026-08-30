import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import '@fontsource/barlow-condensed/500.css'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/noto-sans-sc/400.css'
import '@fontsource/noto-sans-sc/500.css'
import './index.css'
import App from './app/App'

;(window as unknown as { __mainRan?: boolean }).__mainRan = true

// Dev affordance for throttled/headless test environments: keep GSAP on wall
// clock even when rAF stalls (has no effect on normal browsers).
if (new URLSearchParams(window.location.search).has('turbo')) {
  gsap.ticker.lagSmoothing(0)
}

// surface runtime errors for debugging (?debug diagnostics)
const errBag = (window as unknown as { __errs?: string[] }).__errs ?? []
;(window as unknown as { __errs?: string[] }).__errs = errBag
window.addEventListener('error', (e) => errBag.push(String(e.message)))
window.addEventListener('unhandledrejection', (e) => errBag.push(`rejection: ${String(e.reason)}`))

// No StrictMode: deliberate — GSAP timelines / adapter registration are
// single-ownership side effects; double-invocation would fight them.
createRoot(document.getElementById('root')!, {
  // React 19 routes uncaught errors here instead of window.onerror —
  // surface them in the same debug bag.
  onUncaughtError: (error) => {
    errBag.push(`uncaught: ${String(error)}`)
  },
  onCaughtError: (error) => {
    errBag.push(`caught: ${String(error)}`)
  },
}).render(<App />)

// retire the stage-0 shell once React has painted (setTimeout still fires in
// throttled/hidden tabs where requestAnimationFrame never does)
window.setTimeout(() => {
  const boot = document.getElementById('boot')
  if (boot) {
    boot.style.transition = 'opacity 0.4s ease'
    boot.style.opacity = '0'
    window.setTimeout(() => boot.remove(), 450)
  }
}, 60)
