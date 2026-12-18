import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { world } from '../input'
import { ROOM, DOOR } from './Room'
import { SEAT, STAND, blocked, inside } from './layout'
import { doorOpen, footstep } from '../audio'

const EYE = 1.6
const SPEED = 2.1
const BOUNDS = { x0: -ROOM.w / 2 + 0.4, x1: ROOM.w / 2 - 0.4, z0: -ROOM.d / 2 + 0.4, z1: ROOM.d / 2 - 0.4 }
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t))
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// First-person camera: arrival through the door, walking, and sitting on the sofa.
export default function Player({ doorRef, onArrived }) {
  const { camera, gl } = useThree()
  const yaw = useRef(-Math.PI / 2)   // facing east (+x), into the room
  const pitch = useRef(0)
  const pos = useRef(new THREE.Vector3(-5, EYE, (DOOR.z0 + DOOR.z1) / 2))
  const t = useRef(0)
  const stepT = useRef(0)
  const wasSeated = useRef(false)
  const seatT = useRef(0)

  useEffect(() => {
    world.startArrival = () => { world.phase = 'arriving'; t.current = 0; world.frontDoorOpen = true; doorOpen() }
    return () => { world.startArrival = null }
  }, [])

  useEffect(() => {
    const el = gl.domElement
    const onClick = () => {
      if (world.phase !== 'free' || world.isTouch) return
      if (!world.locked) el.requestPointerLock?.()
      else world.use?.()
    }
    const onLock = () => { world.locked = document.pointerLockElement === el }
    const onMove = (e) => {
      if (!world.locked) return
      world.look.dx += e.movementX * 0.0022
      world.look.dy += e.movementY * 0.0022
    }
    const kd = (e) => {
      const tag = e.target?.tagName
      if (world.paused || tag === 'INPUT' || tag === 'TEXTAREA') return
      world.keys[e.code] = true
      if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); world.use?.() }
    }
    const ku = (e) => { world.keys[e.code] = false }
    el.addEventListener('click', onClick)
    document.addEventListener('pointerlockchange', onLock)
    document.addEventListener('mousemove', onMove)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    return () => {
      el.removeEventListener('click', onClick)
      document.removeEventListener('pointerlockchange', onLock)
      document.removeEventListener('mousemove', onMove)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
    }
  }, [gl])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)

    if (world.teleport) { // debugging helper: window.__world.teleport = { x, z, yaw, pitch }
      const tp = world.teleport; world.teleport = null
      pos.current.set(tp.x, EYE, tp.z); yaw.current = tp.yaw ?? yaw.current; pitch.current = tp.pitch ?? 0
      if (tp.skip) t.current = 5 // jump to the end of the door sequence
    }

    if (world.phase === 'free' && doorRef.current) {
      doorRef.current.rotation.y += ((world.frontDoorOpen ? 1.62 : 0) - doorRef.current.rotation.y) * Math.min(1, dt * 3)
    }

    if (world.phase === 'arriving') {
      t.current += dt
      if (doorRef.current) doorRef.current.rotation.y = ease(t.current / 2.4) * 1.62
      const walk = ease((t.current - 1.4) / 3.2)
      pos.current.x = -5 + walk * (5 - 1.7)
      pos.current.y = EYE + Math.sin(t.current * 7) * 0.012 * (walk > 0 && walk < 1 ? 1 : 0)
      yaw.current = -Math.PI / 2
      pitch.current = 0
      if (t.current > 4.8) { world.phase = 'free'; onArrived?.() }
    } else if (world.phase === 'free' && world.paused) {
      world.look.dx = world.look.dy = 0
      world.keys = {}
    } else if (world.phase === 'free') {
      // ----- look -----
      const lookDx = world.look.dx, lookDy = world.look.dy
      world.look.dx = world.look.dy = 0
      if (!world.seated || seatT.current > 0.9) {
        yaw.current -= lookDx
        pitch.current = clamp(pitch.current - lookDy, -1.25, 1.25)
      }

      if (world.seated) {
        // glide onto the sofa, looking toward the TV, with a limited head turn
        if (!wasSeated.current) { wasSeated.current = true; seatT.current = 0 }
        seatT.current += dt
        const k = 1 - Math.exp(-5 * dt)
        pos.current.x += (SEAT.x - pos.current.x) * k
        pos.current.y += (SEAT.y - pos.current.y) * k
        pos.current.z += (SEAT.z - pos.current.z) * k
        const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
        if (seatT.current <= 0.9) {
          // first turn to face the TV
          yaw.current += wrap(SEAT.yaw - yaw.current) * k
          pitch.current += (-0.05 - pitch.current) * k
        } else {
          const d = clamp(wrap(yaw.current - SEAT.yaw), -1.25, 1.25)
          yaw.current = SEAT.yaw + d
          pitch.current = clamp(pitch.current, -0.7, 0.6)
        }
      } else {
        if (wasSeated.current) {
          wasSeated.current = false
          pos.current.set(STAND.x, EYE, STAND.z)
        }
        // ----- move -----
        let mx = world.move.x, my = world.move.y
        const kk = world.keys
        if (kk.KeyW || kk.ArrowUp) my += 1
        if (kk.KeyS || kk.ArrowDown) my -= 1
        if (kk.KeyD || kk.ArrowRight) mx += 1
        if (kk.KeyA || kk.ArrowLeft) mx -= 1
        const len = Math.hypot(mx, my)
        if (len > 1) { mx /= len; my /= len }
        const sy = Math.sin(yaw.current), cy = Math.cos(yaw.current)
        const vx = (-sy * my + cy * mx) * SPEED * dt
        const vz = (-cy * my - sy * mx) * SPEED * dt
        const nx = pos.current.x + vx
        if (inside(nx, pos.current.z) && !blocked(nx, pos.current.z)) pos.current.x = nx
        const nz = pos.current.z + vz
        if (inside(pos.current.x, nz) && !blocked(pos.current.x, nz)) pos.current.z = nz

        if (len > 0.1) {
          stepT.current += dt * SPEED * 1.1
          pos.current.y = EYE + Math.sin(stepT.current * Math.PI * 2 * 0.9) * 0.012
          if (stepT.current > 0.55) { stepT.current = 0; footstep() }
        } else {
          stepT.current = 0.35
          pos.current.y += (EYE - pos.current.y) * 0.2
        }
      }
    }

    world.inKitchen = pos.current.x > 3.3
    world.px = pos.current.x; world.pz = pos.current.z
    camera.position.copy(pos.current)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(pitch.current, yaw.current, 0)
  })

  return null
}
