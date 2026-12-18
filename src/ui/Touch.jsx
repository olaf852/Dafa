import { useRef, useState } from 'react'
import { world } from '../input'

// Mobile controls: left thumb = joystick, anywhere else = drag to look.
export default function TouchControls() {
  const stick = useRef(null)        // { id, cx, cy }
  const look = useRef(null)         // { id, x, y }
  const [knob, setKnob] = useState({ x: 0, y: 0, on: false, bx: 0, by: 0 })
  const R = 56

  const down = (e) => {
    const x = e.clientX, y = e.clientY
    const leftHalf = x < window.innerWidth * 0.45
    e.currentTarget.setPointerCapture(e.pointerId)
    if (leftHalf && !stick.current) {
      stick.current = { id: e.pointerId, cx: x, cy: y }
      setKnob({ x: 0, y: 0, on: true, bx: x, by: y })
    } else if (!look.current) {
      look.current = { id: e.pointerId, x, y }
    }
  }
  const move = (e) => {
    const s = stick.current
    if (s && s.id === e.pointerId) {
      let dx = e.clientX - s.cx, dy = e.clientY - s.cy
      const len = Math.hypot(dx, dy)
      if (len > R) { dx = (dx / len) * R; dy = (dy / len) * R }
      world.move.x = dx / R
      world.move.y = -dy / R
      setKnob((k) => ({ ...k, x: dx, y: dy }))
    }
    const l = look.current
    if (l && l.id === e.pointerId) {
      world.look.dx += (e.clientX - l.x) * 0.006
      world.look.dy += (e.clientY - l.y) * 0.006
      l.x = e.clientX; l.y = e.clientY
    }
  }
  const up = (e) => {
    if (stick.current?.id === e.pointerId) {
      stick.current = null
      world.move.x = world.move.y = 0
      setKnob({ x: 0, y: 0, on: false, bx: 0, by: 0 })
    }
    if (look.current?.id === e.pointerId) look.current = null
  }

  return (
    <div className="touch-surface" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {knob.on && (
        <div className="stick-base" style={{ left: knob.bx - R, top: knob.by - R, width: R * 2, height: R * 2 }}>
          <div className="stick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
        </div>
      )}
    </div>
  )
}
