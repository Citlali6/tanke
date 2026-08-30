import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

/**
 * ?debug=1 overlay: live FPS / draw calls / triangles, DOM-updated without
 * React re-renders. Development + M0 report measurements only.
 */
export function DebugStats() {
  if (!new URLSearchParams(window.location.search).has('debug')) return null
  return <DebugStatsLive />
}

function DebugStatsLive() {
  const gl = useThree((s) => s.gl)
  const el = useMemo(() => {
    const div = document.createElement('div')
    div.className = 'debug-stats'
    document.body.appendChild(div)
    return div
  }, [])

  useMemo(() => {
    // accumulate across the frame (composer passes included), reset after read
    gl.info.autoReset = false
  }, [gl])

  useFrame((_, delta) => {
    const info = gl.info
    const fps = delta > 0 ? Math.round(1 / delta) : 0
    el.textContent = `FPS ${String(fps).padStart(3)} · DC ${info.render.calls} · TRIS ${(info.render.triangles / 1000).toFixed(0)}k`
    info.reset()
  })

  return null
}
