import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RBox, Cyl, Frame, Wreath } from './Furniture'
import { Swags, BulbString } from './Lights'
import { makeCheckerFloor, makeKitchenWall, makeTileSplash, makeGingham, makeWindowView, makeWood } from './textures'
import { world } from '../input'
import { useCookie, K, OVEN, FRIDGE } from './kitchenStore'

const RED = '#b3262d', RED_D = '#8c1d23', GREEN = '#2e6b47', GREEN_D = '#1f5a3a'
const CREAM = '#f1e7d2', WOOD = '#5a3a1f', WOOD_L = '#7a5230', CHROME = '#cfd4d8', BRASS = '#c9a24a'
const cx = (K.x0 + K.x1) / 2

function Ball({ r = 0.03, pos, color, rough = 0.5, metal = 0 }) {
  return <mesh position={pos}><sphereGeometry args={[r, 12, 12]} /><meshStandardMaterial color={color} roughness={rough} metalness={metal} /></mesh>
}

/* ------------------------------------------------------------ cabinets */
function Base({ x0, x1 }) {
  const w = x1 - x0, x = (x0 + x1) / 2
  const doors = Math.max(1, Math.round(w / 0.55))
  return (
    <group>
      <RBox size={[w, 0.9, 0.66]} pos={[x, 0.45, -2.17]} color={GREEN} rough={0.5} r={0.015} />
      {Array.from({ length: doors }, (_, i) => {
        const dw = w / doors, dx = x0 + dw * (i + 0.5)
        return (
          <group key={i}>
            <RBox size={[dw - 0.06, 0.74, 0.012]} pos={[dx, 0.45, -1.835]} color="#3a8058" rough={0.45} r={0.004} />
            <Ball r={0.022} pos={[dx + (dw > 0.5 ? 0.12 : 0), 0.72, -1.82]} color={RED} rough={0.3} />
          </group>
        )
      })}
      <RBox size={[w + 0.03, 0.045, 0.72]} pos={[x, 0.92, -2.15]} color="#f4ead6" rough={0.35} r={0.01} />
    </group>
  )
}

function Upper({ x0, x1 }) {
  const w = x1 - x0, x = (x0 + x1) / 2
  const doors = Math.max(1, Math.round(w / 0.6))
  return (
    <group>
      <RBox size={[w, 0.75, 0.36]} pos={[x, 1.93, -2.32]} color={GREEN} rough={0.5} r={0.015} />
      {Array.from({ length: doors }, (_, i) => {
        const dw = w / doors, dx = x0 + dw * (i + 0.5)
        return (
          <group key={i}>
            <RBox size={[dw - 0.06, 0.64, 0.012]} pos={[dx, 1.93, -2.135]} color="#3a8058" rough={0.45} r={0.004} />
            <Ball r={0.02} pos={[dx + (dw > 0.5 ? 0.12 : 0), 1.7, -2.12]} color={RED} rough={0.3} />
          </group>
        )
      })}
      {/* snow on top */}
      <RBox size={[w + 0.02, 0.035, 0.38]} pos={[x, 2.32, -2.32]} color="#f7fbff" rough={1} r={0.015} />
      {[0.2, 0.5, 0.8].map((t, i) => <Ball key={i} r={0.04} pos={[x0 + w * t, 2.34, -2.3]} color="#f7fbff" rough={1} />)}
    </group>
  )
}

/* --------------------------------------------------------------- fridge */
function Fridge() {
  const { x, z } = { x: 3.7, z: -2.14 }
  return (
    <group position={[x, 0, z]}>
      <RBox size={[0.8, 1.85, 0.72]} pos={[0, 0.95, 0]} color={RED} rough={0.3} r={0.08} />
      <RBox size={[0.74, 0.012, 0.02]} pos={[0, 1.3, 0.358]} color="#5e1217" r={0.004} />
      {[0.7, 1.45].map((y, i) => <Cyl key={i} r={0.014} h={i ? 0.35 : 0.5} pos={[0.3, y, 0.4]} color={CHROME} metal={0.9} rough={0.25} />)}
      <RBox size={[0.74, 0.04, 0.6]} pos={[0, 0.03, 0.02]} color="#2a1e14" r={0.01} />
      {[[-0.2, 1.55, '#ffd27a'], [-0.1, 1.5, '#4aa3ff'], [0.05, 1.6, '#f4efe6']].map(([mx, my, c], i) => <Ball key={i} r={0.022} pos={[mx, my, 0.365]} color={c} rough={0.4} />)}
      <RBox size={[0.18, 0.14, 0.004]} pos={[-0.18, 1.35, 0.364]} color="#f4efe6" r={0.002} />
    </group>
  )
}

/* ---------------------------------------------------------------- stove */
function Stove() {
  const s = useCookie()
  const door = useRef(), glow = useRef(), light = useRef()
  const a = useRef(0)
  useFrame(({ clock }, dt) => {
    a.current += ((s.ovenDoor ? 1.45 : 0) - a.current) * Math.min(1, dt * 7)
    if (door.current) door.current.rotation.x = a.current
    const baking = s.oven === 'baking'
    if (glow.current) glow.current.emissiveIntensity = baking ? 1.6 + Math.sin(clock.elapsedTime * 3) * 0.3 : 0.05
    if (light.current) light.current.intensity += (((baking ? 2.2 : 0) + (s.ovenDoor && s.oven === 'done' ? 1.2 : 0)) - light.current.intensity) * Math.min(1, dt * 5)
  })
  const knobs = [-0.3, -0.1, 0.1, 0.3]
  return (
    <group position={[5.85, 0, -2.15]}>
      <RBox size={[0.9, 0.92, 0.7]} pos={[0, 0.46, 0]} color={RED} rough={0.3} r={0.03} />
      <RBox size={[0.7, 0.46, 0.01]} pos={[0, 0.4, 0.37]} color="#14100e" r={0.002} />
      {[0.3, 0.5].map((y, i) => <RBox key={i} size={[0.66, 0.008, 0.008]} pos={[0, y, 0.376]} color="#555" metal={0.8} r={0.002} />)}
      <RBox size={[0.86, 0.02, 0.66]} pos={[0, 0.93, 0]} color="#17110d" rough={0.25} metal={0.3} r={0.005} />
      {[[-0.2, 0.15], [0.2, 0.15], [-0.2, -0.15], [0.2, -0.15]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.945, z]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.08, 0.012, 8, 24]} /><meshStandardMaterial color="#333" roughness={0.5} metalness={0.5} /></mesh>
      ))}
      {knobs.map((x, i) => <Cyl key={i} r={0.026} h={0.03} pos={[x, 0.82, 0.37]} rot={[Math.PI / 2, 0, 0]} color={CREAM} rough={0.4} />)}
      {/* oven door (hinged at the bottom) */}
      <group ref={door} position={[0, 0.15, 0.36]}>
        <RBox size={[0.74, 0.5, 0.04]} pos={[0, 0.25, 0.02]} color={RED} rough={0.3} r={0.01} />
        <mesh position={[0, 0.27, 0.042]}>
          <planeGeometry args={[0.5, 0.26]} />
          <meshStandardMaterial ref={glow} color="#1a0f0a" emissive="#ff7a1f" emissiveIntensity={0.05} roughness={0.2} />
        </mesh>
        <Cyl r={0.012} h={0.62} pos={[0, 0.455, 0.085]} rot={[0, 0, Math.PI / 2]} color={CHROME} metal={0.9} rough={0.25} />
        {[-0.28, 0.28].map((x, i) => <Cyl key={i} r={0.008} h={0.05} pos={[x, 0.455, 0.06]} rot={[Math.PI / 2, 0, 0]} color={CHROME} metal={0.9} rough={0.25} />)}
        <mesh position={[0.14, 0.34, 0.095]}><planeGeometry args={[0.2, 0.3]} /><meshStandardMaterial map={useMemo(() => makeGingham(GREEN_D, 3), [])} roughness={1} side={THREE.DoubleSide} /></mesh>
      </group>
      {/* kettle + pot on the burners */}
      <group position={[-0.2, 0.95, -0.15]}>
        <mesh scale={[1, 0.85, 1]} position={[0, 0.1, 0]}><sphereGeometry args={[0.11, 20, 16]} /><meshStandardMaterial color={RED} roughness={0.25} metalness={0.2} /></mesh>
        <Cyl r={0.03} h={0.03} pos={[0, 0.21, 0]} color={RED_D} />
        <Cyl r={0.012} h={0.1} pos={[0.12, 0.13, 0]} rot={[0, 0, -0.9]} color={RED} />
        <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.07, 0.01, 8, 16, Math.PI]} /><meshStandardMaterial color="#222" /></mesh>
      </group>
      <group position={[0.2, 0.95, -0.15]}>
        <Cyl r={0.1} h={0.12} pos={[0, 0.06, 0]} color="#f2a9b8" rough={0.3} />
        <Cyl r={0.104} h={0.02} pos={[0, 0.13, 0]} color="#f7e9d0" rough={0.3} />
        <Ball r={0.022} pos={[0, 0.16, 0]} color="#f2a9b8" />
      </group>
      <pointLight ref={light} position={[0, 0.45, 0.6]} color="#ff9a4a" intensity={0} distance={3} decay={2} />
    </group>
  )
}

function Hood() {
  return (
    <group position={[5.85, 0, -2.25]}>
      <mesh position={[0, 1.83, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.55, 1, 0.95]}>
        <cylinderGeometry args={[0.2, 0.42, 0.56, 4]} />
        <meshStandardMaterial color={RED} roughness={0.3} />
      </mesh>
      <RBox size={[0.34, 0.75, 0.3]} pos={[0, 2.45, -0.1]} color={RED_D} rough={0.35} r={0.01} />
      <RBox size={[0.66, 0.03, 0.3]} pos={[0, 2.14, 0]} color="#f7fbff" rough={1} r={0.012} />
      {/* utensils on a rail */}
      <Cyl r={0.008} h={0.7} pos={[0, 1.32, 0.19]} rot={[0, 0, Math.PI / 2]} color={CHROME} metal={0.9} rough={0.25} />
      {[-0.25, -0.1, 0.06, 0.2].map((x, i) => (
        <group key={i} position={[x, 1.32, 0.19]}>
          <Cyl r={0.006} h={0.2} pos={[0, -0.12, 0]} color={RED} rough={0.3} />
          <mesh position={[0, -0.26, 0]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color={RED} roughness={0.3} /></mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------------------------------------------------------------- window */
function KitchenWindow() {
  const view = useMemo(() => makeWindowView(), [])
  const n = useRef(0)
  const gingham = useMemo(() => makeGingham(RED, 2), [])
  useFrame(() => { if (n.current++ % 2 === 0) view.draw() })
  return (
    <group position={[K.x1 - 0.01, 1.55, -0.9]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh><planeGeometry args={[1.3, 1.1]} /><meshBasicMaterial map={view.tex} toneMapped={false} /></mesh>
      {[[0, 0.58, 1.42, 0.08], [0, -0.58, 1.42, 0.08]].map(([x, y, w, h], i) => <RBox key={i} size={[w, h, 0.07]} pos={[x, y, 0.03]} color={CREAM} rough={0.6} r={0.01} />)}
      {[-0.7, 0.7, 0].map((x, i) => <RBox key={i} size={[0.07, 1.16, 0.07]} pos={[x, 0, 0.03]} color={CREAM} rough={0.6} r={0.01} />)}
      <RBox size={[1.3, 0.04, 0.07]} pos={[0, 0, 0.03]} color={CREAM} r={0.005} />
      <RBox size={[1.55, 0.05, 0.2]} pos={[0, -0.63, 0.1]} color={CREAM} rough={0.6} r={0.01} />
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.82, 0.05, 0.09]}><boxGeometry args={[0.24, 1.3, 0.03]} /><meshStandardMaterial map={gingham} roughness={1} /></mesh>)}
      <Cyl r={0.014} h={1.9} pos={[0, 0.72, 0.1]} rot={[0, 0, Math.PI / 2]} color={BRASS} metal={0.9} rough={0.3} />
    </group>
  )
}

/* ------------------------------------------------------- door to the living room */
function KitchenDoor() {
  const g = useRef(), a = useRef(0)
  useFrame((_, dt) => {
    a.current += ((world.kitchenDoorOpen ? 1.6 : 0) - a.current) * Math.min(1, dt * 3)
    if (g.current) g.current.rotation.y = a.current
  })
  return (
    <group ref={g} position={[2.97, 0, -0.47]}>
      <mesh position={[0, 1.04, 0.47]}><boxGeometry args={[0.05, 2.08, 0.94]} /><meshStandardMaterial color={GREEN_D} roughness={0.55} /></mesh>
      {[-0.04, 0.04].map((x, i) => <Ball key={i} r={0.04} pos={[x, 1.0, 0.82]} color={BRASS} metal={0.9} rough={0.3} />)}
      <Wreath pos={[-0.05, 1.6, 0.47]} rot={[0, -Math.PI / 2, 0]} />
    </group>
  )
}

/* ----------------------------------------------------------- table, chairs */
function Chair({ pos, rot = 0 }) {
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <RBox size={[0.44, 0.05, 0.44]} pos={[0, 0.46, 0]} color={WOOD_L} rough={0.55} r={0.012} />
      <RBox size={[0.04, 0.5, 0.44]} pos={[-0.2, 0.74, 0]} color={WOOD_L} rough={0.55} r={0.012} />
      <RBox size={[0.04, 0.1, 0.4]} pos={[-0.2, 0.9, 0]} color={RED} rough={0.6} r={0.012} />
      {[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([x, z], i) => <Cyl key={i} r={0.022} h={0.44} pos={[x, 0.22, z]} color={WOOD} />)}
    </group>
  )
}

function Table() {
  const cloth = useMemo(() => makeGingham(RED, 1), [])
  useMemo(() => { cloth.repeat.set(9, 4) }, [cloth])
  return (
    <group position={[5.7, 0, 0.6]}>
      {[[-0.98, -0.4], [0.98, -0.4], [-0.98, 0.4], [0.98, 0.4]].map(([x, z], i) => <Cyl key={i} r={0.05} r2={0.04} h={0.88} pos={[x, 0.44, z]} color={WOOD} />)}
      <RBox size={[2.2, 0.06, 1.0]} pos={[0, 0.89, 0]} color={WOOD_L} rough={0.5} r={0.015} />
      <RBox size={[2.0, 0.04, 0.84]} pos={[0, 0.78, 0]} color={WOOD} rough={0.6} r={0.01} />
      <mesh position={[0, 0.9205, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.0, 0.9]} /><meshStandardMaterial map={cloth} roughness={1} /></mesh>
    </group>
  )
}

/* ------------------------------------------------------------ shelves etc. */
function Shelves() {
  return (
    <group position={[6.9, 0, 2.4]}>
      {[1.35, 1.75].map((y, k) => <RBox key={k} size={[1.5, 0.04, 0.2]} pos={[0, y, 0]} color={WOOD_L} rough={0.5} r={0.01} />)}
      {[-0.6, 0.6].map((x, k) => <RBox key={k} size={[0.04, 0.45, 0.16]} pos={[x, 1.55, 0]} color={WOOD} r={0.008} />)}
      {/* jars */}
      {[-0.5, -0.3].map((x, i) => (
        <group key={i} position={[x, 1.37, 0]}>
          <Cyl r={0.055} h={0.14} pos={[0, 0.07, 0]} color="#e9efe9" rough={0.15} />
          <Cyl r={0.058} h={0.025} pos={[0, 0.15, 0]} color={i ? GREEN : RED} rough={0.4} />
        </group>
      ))}
      {/* mugs */}
      {[-0.05, 0.12, 0.29].map((x, i) => (
        <group key={i} position={[x, 1.37, 0]}>
          <Cyl r={0.04} h={0.09} pos={[0, 0.045, 0]} color={i % 2 ? '#f4efe6' : RED} rough={0.3} />
        </group>
      ))}
      {/* cookie tin */}
      <group position={[0.5, 1.37, 0]}>
        <Cyl r={0.08} h={0.1} pos={[0, 0.05, 0]} color={RED} rough={0.3} />
        <Cyl r={0.083} h={0.02} pos={[0, 0.11, 0]} color={RED_D} rough={0.3} />
        {[-0.04, 0.0, 0.04].map((x, i) => <Ball key={i} r={0.01} pos={[x, 0.08, 0.08]} color="#f4efe6" />)}
      </group>
      {/* little tree + gift on the upper shelf */}
      <group position={[-0.3, 1.77, 0]}>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.06 + i * 0.09, 0]}><coneGeometry args={[0.09 - i * 0.022, 0.14, 10]} /><meshStandardMaterial color={GREEN_D} roughness={0.9} /></mesh>)}
        <Ball r={0.014} pos={[0, 0.36, 0]} color={BRASS} metal={0.9} rough={0.3} />
      </group>
      <RBox size={[0.14, 0.12, 0.14]} pos={[0.1, 1.83, 0]} color={RED} r={0.008} />
      <RBox size={[0.145, 0.12, 0.02]} pos={[0.1, 1.83, 0]} color={BRASS} metal={0.7} r={0.003} />
      <RBox size={[0.02, 0.12, 0.145]} pos={[0.1, 1.83, 0]} color={BRASS} metal={0.7} r={0.003} />
    </group>
  )
}

function Clock() {
  const hand = useRef()
  useFrame(({ clock }) => { if (hand.current) hand.current.rotation.z = -clock.elapsedTime * 0.1 })
  return (
    <group position={[4.5, 1.95, K.z1 - 0.03]} rotation={[0, Math.PI, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.04, 28]} /><meshStandardMaterial color={RED} roughness={0.4} /></mesh>
      <mesh position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.145, 0.145, 0.01, 28]} /><meshStandardMaterial color="#f7f2e8" roughness={0.6} /></mesh>
      <mesh position={[0, 0.05, 0.03]}><boxGeometry args={[0.012, 0.1, 0.006]} /><meshStandardMaterial color="#222" /></mesh>
      <group ref={hand} position={[0, 0, 0.035]}><mesh position={[0.04, 0, 0]}><boxGeometry args={[0.08, 0.01, 0.005]} /><meshStandardMaterial color="#222" /></mesh></group>
    </group>
  )
}

function MiniTree() {
  return (
    <group position={[4.5, 0.945, -2.2]}>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.1 + i * 0.12, 0]}><coneGeometry args={[0.16 - i * 0.033, 0.2, 12]} /><meshStandardMaterial color={GREEN_D} roughness={0.9} /></mesh>)}
      {[[0.06, 0.15, 0.12], [-0.08, 0.3, 0.07], [0.03, 0.43, 0.06], [-0.05, 0.12, 0.13]].map(([x, y, z], i) => <Ball key={i} r={0.018} pos={[x, y, z]} color={i % 2 ? BRASS : RED} metal={0.6} rough={0.25} />)}
      <Ball r={0.02} pos={[0, 0.62, 0]} color="#f0c24d" metal={0.8} rough={0.3} />
    </group>
  )
}

/* ------------------------------------------------------------ shell (static) */
const Shell = memo(function Shell() {
  const floor = useMemo(() => makeCheckerFloor(5), [])
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ map: makeKitchenWall(3, 1.4), roughness: 0.95 }), [])
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: makeWood(2, 1), roughness: 0.7 }), [])
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efe3cb', roughness: 0.7 }), [])
  const ceil = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e6dcc8', roughness: 1 }), [])
  const tile = useMemo(() => new THREE.MeshStandardMaterial({ map: makeTileSplash(8, 1.4), roughness: 0.3 }), [])
  const { x0, x1, z0, z1, h } = K
  const W = x1 - x0
  const Box = ({ pos, size, mat }) => <mesh position={pos} material={mat}><boxGeometry args={size} /></mesh>
  return (
    <group>
      {/* floor + ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.002, 0]}><planeGeometry args={[W, 5]} /><meshStandardMaterial map={floor} roughness={0.3} metalness={0.05} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[cx, h, 0]} material={ceil}><planeGeometry args={[W, 5]} /></mesh>
      {[4.2, 5.7, 7.2].map((x, i) => <Box key={i} pos={[x, h - 0.11, 0]} size={[0.2, 0.22, 5]} mat={wood} />)}
      {/* walls */}
      <Box pos={[cx, h / 2, z0 - 0.1]} size={[W + 0.4, h, 0.2]} mat={wallMat} />
      <Box pos={[cx, h / 2, z1 + 0.1]} size={[W + 0.4, h, 0.2]} mat={wallMat} />
      <Box pos={[x1 + 0.1, h / 2, 0]} size={[0.2, h, 5.4]} mat={wallMat} />
      {/* kitchen side of the shared wall (door opening z -0.5..0.5) */}
      <Box pos={[x0 + 0.02, h / 2, -1.5]} size={[0.03, h, 2]} mat={wallMat} />
      <Box pos={[x0 + 0.02, h / 2, 1.5]} size={[0.03, h, 2]} mat={wallMat} />
      <Box pos={[x0 + 0.02, (2.1 + h) / 2, 0]} size={[0.03, h - 2.1, 1]} mat={wallMat} />
      {/* cream wainscot + rail + crown */}
      <Box pos={[x1 - 0.02, 0.475, 0]} size={[0.04, 0.95, 5]} mat={cream} />
      <Box pos={[cx, 0.475, z1 - 0.02]} size={[W, 0.95, 0.04]} mat={cream} />
      <Box pos={[x0 + 0.045, 0.475, -1.5]} size={[0.03, 0.95, 2]} mat={cream} />
      <Box pos={[x0 + 0.045, 0.475, 1.5]} size={[0.03, 0.95, 2]} mat={cream} />
      <Box pos={[x1 - 0.03, 0.97, 0]} size={[0.07, 0.05, 5]} mat={cream} />
      <Box pos={[cx, 0.97, z1 - 0.03]} size={[W, 0.05, 0.07]} mat={cream} />
      <Box pos={[cx, h - 0.05, z0 + 0.04]} size={[W, 0.1, 0.08]} mat={cream} />
      <Box pos={[cx, h - 0.05, z1 - 0.04]} size={[W, 0.1, 0.08]} mat={cream} />
      <Box pos={[x1 - 0.04, h - 0.05, 0]} size={[0.08, 0.1, 5]} mat={cream} />
      {/* door frame on the kitchen side */}
      <Box pos={[x0 + 0.06, 1.05, -0.53]} size={[0.08, 2.1, 0.06]} mat={cream} />
      <Box pos={[x0 + 0.06, 1.05, 0.53]} size={[0.08, 2.1, 0.06]} mat={cream} />
      <Box pos={[x0 + 0.06, 2.13, 0]} size={[0.08, 0.06, 1.12]} mat={cream} />
      {/* back-splash tiles */}
      <mesh position={[(4.1 + x1) / 2, 1.23, z0 + 0.005]} material={tile}><planeGeometry args={[x1 - 4.1, 0.6]} /></mesh>

      {/* run of cabinets along the north wall */}
      <Fridge />
      <Base x0={4.1} x1={5.4} />
      <Base x0={6.3} x1={8.15} />
      <Upper x0={4.1} x1={5.4} />
      <Upper x0={6.3} x1={7.2} />
      <Upper x0={7.2} x1={8.15} />
      <Hood />
      <MiniTree />
      {/* jars on the counter */}
      <group position={[7.5, 0.945, -2.2]}>
        <Cyl r={0.07} h={0.2} pos={[0, 0.1, 0]} color="#e9efe9" rough={0.15} />
        <Cyl r={0.074} h={0.03} pos={[0, 0.21, 0]} color={RED} rough={0.35} />
        <Cyl r={0.06} h={0.16} pos={[0.2, 0.08, 0.05]} color="#e9efe9" rough={0.15} />
        <Cyl r={0.064} h={0.03} pos={[0.2, 0.17, 0.05]} color={GREEN} rough={0.35} />
      </group>

      <KitchenWindow />
      <Table />
      <Chair pos={[4.1, 0, 0.6]} rot={0} />
      <Chair pos={[7.3, 0, 0.6]} rot={Math.PI} />
      <Shelves />
      <Clock />
      <Wreath pos={[4.6, 1.7, z1 - 0.04]} rot={[0, Math.PI, 0]} scale={0.95} />
      <Frame pos={[5.55, 1.65, z1 - 0.03]} rot={[0, Math.PI, 0]} w={0.5} h={0.4} variant={0} />
      <Wreath pos={[x1 - 0.04, 1.75, 1.45]} rot={[0, -Math.PI / 2, 0]} />
      <Swags from={x0 + 0.15} to={x1 - 0.1} y={2.62} fixed={z1 - 0.06} axis="x" />
      <Swags from={x0 + 0.15} to={x1 - 0.1} y={2.62} fixed={z0 + 0.06} axis="x" />
      <Swags from={-2.3} to={2.3} y={2.62} fixed={x1 - 0.06} axis="z" />
    </group>
  )
})

/* ------------------------------------------------------------- lights */
function KitchenLights() {
  const a = useRef(), b = useRef(), bulb = useRef()
  useFrame((_, dt) => {
    const on = world.lightsOn && (world.kitchenDoorOpen || world.inKitchen)
    const k = Math.min(1, dt * 4)
    if (a.current) a.current.intensity += ((on ? 15 : 0) - a.current.intensity) * k
    if (b.current) b.current.intensity += ((on ? 5 : 0) - b.current.intensity) * k
    if (bulb.current) bulb.current.emissiveIntensity += ((on ? 3 : 0) - bulb.current.emissiveIntensity) * k
  })
  return (
    <>
      <pointLight ref={a} position={[5.7, 2.1, 0.0]} color="#ffd2a0" intensity={0} distance={7} decay={2} />
      <pointLight ref={b} position={[5.7, 1.8, 1.4]} color="#ffe2b8" intensity={0} distance={5} decay={2} />
      <group position={[5.7, 0, 0]}>
        <Cyl r={0.008} h={0.4} pos={[0, 2.6, 0]} color="#222" />
        <mesh position={[0, 2.38, 0]}><cylinderGeometry args={[0.07, 0.22, 0.2, 24, 1, true]} /><meshStandardMaterial color={RED} roughness={0.4} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 2.3, 0]}><sphereGeometry args={[0.07, 16, 16]} /><meshStandardMaterial ref={bulb} color="#fff4de" emissive="#ffc98a" emissiveIntensity={0} /></mesh>
      </group>
    </>
  )
}

// Everything inside the kitchen is only drawn once the door is open (saves work on phones).
function Gate({ children }) {
  const g = useRef()
  useFrame(() => { if (g.current) g.current.visible = !!(world.kitchenDoorOpen || world.inKitchen) })
  return <group ref={g} visible={false}>{children}</group>
}

export default function KitchenRoom({ children }) {
  return (
    <>
      <KitchenLights />
      <KitchenDoor />
      <Gate>
        <Shell />
        <Stove />
        {children}
      </Gate>
    </>
  )
}
