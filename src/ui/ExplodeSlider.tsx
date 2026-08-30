import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '../app/store'
import { explodeRuntime, snapExplode } from '../systems/ExplodedMode'

const SNAP_NODES = [0, 0.25, 0.5, 0.75, 1]

/**
 * ASSEMBLED ─── STRUCTURE slider (PRD §9.5). Dragging writes the *target*
 * only; the model integrates per frame. On release the thumb magnet-snaps to
 * the nearest node. The % readout follows the animated runtime, not the raw
 * input, so it glides into each node.
 */
export function ExplodeSlider() {
  const displayMode = useStore((s) => s.displayMode)
  const setExplodedTarget = useStore((s) => s.setExplodedTarget)
  const language = useStore((s) => s.language)
  const inputRef = useRef<HTMLInputElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const [dragging, setDragging] = useState(false)

  const visible = displayMode === 'exploded'

  // follow the animated runtime value while not dragging
  useEffect(() => {
    if (!visible) return
    let raf = 0
    const tick = () => {
      const v = explodeRuntime.current
      if (!dragging && inputRef.current) {
        inputRef.current.value = String(Math.round(v * 100))
      }
      if (readoutRef.current) {
        readoutRef.current.textContent = `${Math.round(v * 100)}%`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [visible, dragging])

  if (!visible) return null

  const zh = language === 'zh'

  return (
    <motion.div
      className="explodeslider"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.3, ease: [0.25, 0.6, 0.3, 1] }}
    >
      <div className="explodeslider__row">
        <span className="explodeslider__end">{zh ? '装配完成' : 'ASSEMBLED'}</span>
        <input
          ref={inputRef}
          type="range"
          min={0}
          max={100}
          step={1}
          defaultValue={0}
          aria-label={zh ? '拆解程度' : 'Explosion amount'}
          onPointerDown={() => setDragging(true)}
          onPointerUp={(e) => {
            setDragging(false)
            const v = Number((e.target as HTMLInputElement).value) / 100
            const nearest = SNAP_NODES.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), 0)
            snapExplode(nearest)
          }}
          onInput={(e) => {
            const v = Number((e.target as HTMLInputElement).value) / 100
            setExplodedTarget(v)
          }}
        />
        <span className="explodeslider__end">{zh ? '结构展开' : 'STRUCTURE'}</span>
      </div>
      <div className="explodeslider__nodes" aria-hidden="true">
        {SNAP_NODES.map((n) => (
          <span key={n} className="explodeslider__node" data-major={n === 0 || n === 1 ? '1' : '0'} />
        ))}
      </div>
      <span ref={readoutRef} className="explodeslider__readout">
        0%
      </span>
    </motion.div>
  )
}
