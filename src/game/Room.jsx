import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { makeParquet, makeWall, makeWood, makeWindowView } from './textures'
import { Wreath, Frame, Curtains } from './Furniture'
import { Swags } from './Lights'
import { world } from '../input'

// Room footprint: x from -3 to 3, z from -2.5 to 2.5, ceiling at 2.8 m.
export const ROOM = { w: 6, d: 5, h: 2.8 }
export const DOOR = { z0: 0, z1: 1, h: 2.1 }       // opening in the west wall
export const SWITCH_POS = new THREE.Vector3(-2.3, 1.3, 2.46)

const WALL_T = 0.2

function Box({ pos, size, mat, shadow = false }) {
  return (
    <mesh position={pos} material={mat} castShadow={shadow} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  )
}

function NightWindow() {
  const view = useMemo(() => makeWindowView(), [])
  const n = useRef(0)
  useFrame(() => { if (n.current++ % 2 === 0) view.draw() })
  return <mesh><planeGeometry args={[1.5, 1.2]} /><meshBasicMaterial map={view.tex} toneMapped={false} /></mesh>
}

export default function Room({ doorRef }) {
  const floorTex = useMemo(() => makeParquet(3, 2.5), [])
  const wallTex = useMemo(() => makeWall(3, 1.4), [])
  const woodTex = useMemo(() => makeWood(2, 1), [])

  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95 }), [wallTex])
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.6 }), [])
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), [woodTex])
  const doorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7a1f1f', roughness: 0.55 }), [])
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a24a', metalness: 0.9, roughness: 0.3 }), [])
  const kitchenDoor = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1f5a3a', roughness: 0.55 }), [])
  const ceilMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9cfbd', roughness: 1 }), [])

  const { w, d, h } = ROOM
  const hw = w / 2, hd = d / 2

  // lights
  const hemi = useRef(), pendant = useRef(), moon = useRef(), bulb = useRef(), switchLed = useRef()
  useFrame((_, dt) => {
    const on = world.lightsOn
    const k = 1 - Math.pow(0.002, dt) // smooth fade
    hemi.current.intensity += ((on ? 0.38 : 0.18) - hemi.current.intensity) * k
    pendant.current.intensity += ((on ? 17 : 0) - pendant.current.intensity) * k
    moon.current.intensity += ((on ? 0.3 : 0.5) - moon.current.intensity) * k
    bulb.current.emissiveIntensity += ((on ? 3 : 0) - bulb.current.emissiveIntensity) * k
    switchLed.current.emissiveIntensity = on ? 0.2 : 1.2
  })

  const westSouthLen = hd - DOOR.z1          // 1.5
  const westNorthLen = DOOR.z0 + hd          // 2.5

  return (
    <group>
      {/* ---------- lighting ---------- */}
      <hemisphereLight ref={hemi} args={['#fff1da', '#6b4a2a', 0.18]} />
      <directionalLight ref={moon} color="#7f9dff" intensity={0.5} position={[0, 4, -8]} />
      <pointLight
        ref={pendant} position={[0, h - 0.55, 0]} color="#ffc98a" intensity={0}
        distance={0} decay={2} castShadow shadow-mapSize={[768, 768]} shadow-bias={-0.0006}
      />

      {/* ---------- floor & ceiling ---------- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} roughness={0.42} metalness={0.02} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, h, 0]} material={ceilMat}>
        <planeGeometry args={[w, d]} />
      </mesh>

      {/* ---------- walls ---------- */}
      {/* north (with window) */}
      <Box pos={[0, h / 2, -hd - WALL_T / 2]} size={[w + 0.4, h, WALL_T]} mat={wall} />
      {/* south */}
      <Box pos={[0, h / 2, hd + WALL_T / 2]} size={[w + 0.4, h, WALL_T]} mat={wall} />
      {/* east */}
      <Box pos={[hw + WALL_T / 2, h / 2, -1.5]} size={[WALL_T, h, 2]} mat={wall} />
      <Box pos={[hw + WALL_T / 2, h / 2, 1.5]} size={[WALL_T, h, 2]} mat={wall} />
      <Box pos={[hw + WALL_T / 2, (2.1 + h) / 2, 0]} size={[WALL_T, h - 2.1, 1]} mat={wall} />
      {/* west: two segments + lintel around the door opening */}
      <Box pos={[-hw - WALL_T / 2, h / 2, -hd + westNorthLen / 2]} size={[WALL_T, h, westNorthLen]} mat={wall} />
      <Box pos={[-hw - WALL_T / 2, h / 2, DOOR.z1 + westSouthLen / 2]} size={[WALL_T, h, westSouthLen]} mat={wall} />
      <Box pos={[-hw - WALL_T / 2, (DOOR.h + h) / 2, (DOOR.z0 + DOOR.z1) / 2]} size={[WALL_T, h - DOOR.h, DOOR.z1 - DOOR.z0]} mat={wall} />

      {/* ---------- door ---------- */}
      <group ref={doorRef} position={[-hw + 0.02, 0, DOOR.z0 + 0.03]}>
        <mesh position={[0, DOOR.h / 2, (DOOR.z1 - DOOR.z0 - 0.06) / 2]} material={doorMat} castShadow>
          <boxGeometry args={[0.05, DOOR.h - 0.02, DOOR.z1 - DOOR.z0 - 0.06]} />
        </mesh>
        <mesh position={[0.04, 1.0, 0.82]} material={brass}><sphereGeometry args={[0.04, 16, 16]} /></mesh>
        <mesh position={[-0.04, 1.0, 0.82]} material={brass}><sphereGeometry args={[0.04, 16, 16]} /></mesh>
        {/* wreath on the outside of the door */}
        <mesh position={[-0.05, 1.6, 0.45]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.18, 0.05, 12, 32]} />
          <meshStandardMaterial color="#1f5a3a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.08, 1.42, 0.45]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#b3262d" roughness={0.5} /></mesh>
      </group>
      {/* door frame */}
      <Box pos={[-hw + 0.02, DOOR.h / 2, DOOR.z0 - 0.03]} size={[0.24, DOOR.h, 0.06]} mat={trim} />
      <Box pos={[-hw + 0.02, DOOR.h / 2, DOOR.z1 + 0.03]} size={[0.24, DOOR.h, 0.06]} mat={trim} />
      <Box pos={[-hw + 0.02, DOOR.h + 0.03, (DOOR.z0 + DOOR.z1) / 2]} size={[0.24, 0.06, DOOR.z1 - DOOR.z0 + 0.12]} mat={trim} />

      {/* ---------- window on north wall ---------- */}
      <group position={[0.9, 1.55, -hd + 0.01]}>
        <NightWindow />
        {[[0, 0.65, 1.62, 0.1], [0, -0.65, 1.62, 0.1]].map(([x, y, sw, sh], i) => (
          <Box key={'h' + i} pos={[x, y, 0.03]} size={[sw, sh, 0.08]} mat={trim} />
        ))}
        {[-0.8, 0.8, 0].map((x, i) => (
          <Box key={'v' + i} pos={[x, 0, 0.03]} size={[0.07, 1.3, 0.08]} mat={trim} />
        ))}
        <Box pos={[0, 0, 0.03]} size={[1.6, 0.05, 0.08]} mat={trim} />
        <Box pos={[0, -0.72, 0.1]} size={[1.8, 0.05, 0.22]} mat={trim} />
      </group>

      {/* ---------- trim: skirting, rail, crown ---------- */}
      {/* skirting */}
      <Box pos={[0, 0.08, -hd + 0.02]} size={[w, 0.16, 0.04]} mat={trim} />
      <Box pos={[0, 0.08, hd - 0.02]} size={[w, 0.16, 0.04]} mat={trim} />
      <Box pos={[hw - 0.02, 0.08, -1.5]} size={[0.04, 0.16, 2]} mat={trim} />
      <Box pos={[hw - 0.02, 0.08, 1.5]} size={[0.04, 0.16, 2]} mat={trim} />
      <Box pos={[-hw + 0.02, 0.08, -(hd + DOOR.z0) / 2 + 0]} size={[0.04, 0.16, hd + DOOR.z0]} mat={trim} />
      <Box pos={[-hw + 0.02, 0.08, (DOOR.z1 + hd) / 2]} size={[0.04, 0.16, hd - DOOR.z1]} mat={trim} />
      {/* wainscot rail */}
      <Box pos={[0, 1.0, -hd + 0.02]} size={[w, 0.05, 0.05]} mat={trim} />
      <Box pos={[0, 1.0, hd - 0.02]} size={[w, 0.05, 0.05]} mat={trim} />
      <Box pos={[hw - 0.02, 1.0, -1.5]} size={[0.05, 0.05, 2]} mat={trim} />
      <Box pos={[hw - 0.02, 1.0, 1.5]} size={[0.05, 0.05, 2]} mat={trim} />
      {/* crown */}
      <Box pos={[0, h - 0.05, -hd + 0.04]} size={[w, 0.1, 0.08]} mat={trim} />
      <Box pos={[0, h - 0.05, hd - 0.04]} size={[w, 0.1, 0.08]} mat={trim} />
      <Box pos={[hw - 0.04, h - 0.05, 0]} size={[0.08, 0.1, d]} mat={trim} />
      <Box pos={[-hw + 0.04, h - 0.05, 0]} size={[0.08, 0.1, d]} mat={trim} />

      {/* ---------- ceiling beams ---------- */}
      {[-1.8, 0, 1.8].map((x, i) => (
        <Box key={i} pos={[x, h - 0.12, 0]} size={[0.22, 0.24, d]} mat={wood} shadow />
      ))}

      {/* ---------- pendant lamp ---------- */}
      <mesh position={[0, h - 0.25, 0]} material={wood}>
        <cylinderGeometry args={[0.01, 0.01, 0.5, 6]} />
      </mesh>
      <mesh position={[0, h - 0.55, 0]}>
        <sphereGeometry args={[0.13, 24, 24]} />
        <meshStandardMaterial ref={bulb} color="#fff4de" emissive="#ffc98a" emissiveIntensity={0} />
      </mesh>

      {/* ---------- kitchen door (east wall) ---------- */}
      <Box pos={[hw - 0.02, 1.05, -0.53]} size={[0.24, 2.1, 0.06]} mat={trim} />
      <Box pos={[hw - 0.02, 1.05, 0.53]} size={[0.24, 2.1, 0.06]} mat={trim} />
      <Box pos={[hw - 0.02, 2.13, 0]} size={[0.24, 0.06, 1.12]} mat={trim} />

      {/* ---------- wall decor ---------- */}
      <Curtains x={0.9} />
      <Wreath pos={[-hw + 0.04, 1.65, -1.35]} rot={[0, Math.PI / 2, 0]} />
      <Wreath pos={[hw - 0.04, 1.7, -1.45]} rot={[0, -Math.PI / 2, 0]} scale={0.9} />
      <Frame pos={[-1.0, 1.6, hd - 0.03]} rot={[0, Math.PI, 0]} w={0.5} h={0.65} variant={0} />
      <Frame pos={[2.0, 1.65, hd - 0.03]} rot={[0, Math.PI, 0]} w={0.45} h={0.58} variant={2} />
      <Frame pos={[-hw + 0.03, 1.55, -0.6]} rot={[0, Math.PI / 2, 0]} w={0.4} h={0.5} variant={1} />
      <Frame pos={[hw - 0.03, 1.7, 1.75]} rot={[0, -Math.PI / 2, 0]} w={0.55} h={0.42} variant={0} />
      <Swags from={-2.9} to={2.9} fixed={-hd + 0.06} axis="x" />
      <Swags from={-2.9} to={2.9} fixed={hd - 0.06} axis="x" />
      <Swags from={-2.4} to={2.4} fixed={hw - 0.06} axis="z" />
      <Swags from={-2.4} to={2.4} fixed={-hw + 0.06} axis="z" />

      {/* ---------- light switch (south wall, right of the door as you walk in) ---------- */}
      <group position={[SWITCH_POS.x, SWITCH_POS.y, hd - 0.005]} rotation={[0, Math.PI, 0]}>
        <mesh><boxGeometry args={[0.09, 0.14, 0.015]} /><meshStandardMaterial color="#f7f2e8" roughness={0.5} /></mesh>
        <mesh position={[0, 0.0, 0.012]}><boxGeometry args={[0.03, 0.06, 0.012]} /><meshStandardMaterial color="#e5dccb" roughness={0.4} /></mesh>
        <mesh position={[0, 0.05, 0.009]}><sphereGeometry args={[0.006, 8, 8]} /><meshStandardMaterial ref={switchLed} color="#ffb347" emissive="#ff9a1f" emissiveIntensity={1.2} /></mesh>
      </group>
    </group>
  )
}
