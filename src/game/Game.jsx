import { memo, Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Room from './Room'
import Player from './Player'
import Tree from './Tree'
import Fireplace from './Fireplace'
import KitchenRoom from './KitchenRoom'
import CookieGame from './CookieGame'
import Plate from './Plate'
import TVVideo from './TVVideo'
import { Sofa, Armchair, CoffeeTable, TVUnit, RadioUnit, Rug, FloorLamp } from './Furniture'
import { HOTSPOTS, byId } from './hotspots'
import { world } from '../input'

// Finds which hotspot the player is looking at and runs it on use.
function Interaction({ onTarget }) {
  const { camera } = useThree()
  const last = useRef(null)
  const dir = useRef(new THREE.Vector3())
  const to = useRef(new THREE.Vector3())

  useEffect(() => {
    world.use = () => {
      const h = byId(last.current)
      if (h && world.phase === 'free' && !world.paused) { h.action(world.t); world.notify?.() }
    }
    return () => { world.use = null }
  }, [])

  useFrame(() => {
    let best = null, bestScore = 0, fallback = null
    if (world.phase === 'free') {
      camera.getWorldDirection(dir.current)
      for (const h of HOTSPOTS) {
        if (!h.enabled()) continue
        if (h.always) { fallback = h.id; continue }
        to.current.copy(h.getPos ? h.getPos() : h.pos).sub(camera.position)
        const dist = to.current.length()
        if (dist > h.maxDist) continue
        const align = dir.current.dot(to.current.normalize())
        if (align > (h.minAlign ?? 0.93) && align > bestScore) { best = h.id; bestScore = align }
      }
    }
    const id = best || fallback
    if (id !== last.current) { last.current = id; onTarget(id) }
  })
  return null
}

function Outside() {
  return (
    <>
      <fog attach="fog" args={['#0a1226', 6, 22]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8, -0.02, 0]} receiveShadow>
        <planeGeometry args={[14, 20]} />
        <meshStandardMaterial color="#cdd9f2" roughness={1} />
      </mesh>
      <pointLight position={[-5.2, 2.4, 0.5]} color="#ffd9a0" intensity={7} distance={10} decay={2} />
    </>
  )
}

function Game({ doorRef, onTarget, onArrived, photos, videoSrc }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ fov: 70, near: 0.05, far: 60, position: [-5, 1.6, 0.5] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.95
        gl.shadowMap.type = THREE.PCFSoftShadowMap
        window.__gl = gl // debugging: inspect gl.info in the console
      }}
      style={{ touchAction: 'none' }}
    >
      <Suspense fallback={null}>
        <Outside />
        <Room doorRef={doorRef} />
        <Rug />
        <Sofa />
        <Armchair />
        <CoffeeTable />
        <TVUnit />
        <RadioUnit />
        <FloorLamp />
        <Fireplace />
        <Tree photos={photos} />
        <KitchenRoom><CookieGame /></KitchenRoom>
        <Plate />
        <TVVideo src={videoSrc} />
        <Player doorRef={doorRef} onArrived={onArrived} />
        <Interaction onTarget={onTarget} />
      </Suspense>
    </Canvas>
  )
}

export default memo(Game)
