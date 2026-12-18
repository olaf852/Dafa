import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RBox, Cyl, Frame } from './Furniture'
import { BulbString } from './Lights'
import { makeBrick } from './textures'
import { world } from '../input'
import { FIRE } from './layout'
import { startFire } from '../audio'

const WOOD = '#5a3a1f'
const BRASS = '#c9a24a'

function brickMaterial(w, h) {
  const t = makeBrick()
  t.repeat.set(Math.max(1, w / 0.45), Math.max(1, h / 0.45))
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })
}

function Stocking({ x, color, trim = '#f4efe6' }) {
  return (
    <group position={[x, 1.1, 0.53]}>
      <RBox size={[0.11, 0.3, 0.04]} pos={[0, -0.17, 0]} color={color} rough={0.9} r={0.012} />
      <RBox size={[0.17, 0.1, 0.04]} pos={[0.035, -0.31, 0]} color={color} rough={0.9} r={0.02} />
      <RBox size={[0.125, 0.07, 0.05]} pos={[0, -0.03, 0]} color={trim} rough={1} r={0.015} />
      <mesh position={[-0.05, 0.0, 0]}><torusGeometry args={[0.012, 0.003, 6, 12]} /><meshStandardMaterial color={BRASS} metalness={0.8} roughness={0.3} /></mesh>
    </group>
  )
}

export default function Fireplace() {
  const matSide = useMemo(() => brickMaterial(0.47, 0.82), [])
  const matLintel = useMemo(() => brickMaterial(1.8, 0.2), [])
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ece3d2', roughness: 0.95 }), [])
  const flames = useRef([]), light = useRef(), embers = useRef(), group = useRef()
  const started = useRef(false)

  const garland = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 12; i++) { const x = -0.95 + (i / 12) * 1.9; pts.push(new THREE.Vector3(x, 1.215 + Math.sin(i * 1.7) * 0.012 + (i % 2) * 0.012, 0.42 + Math.cos(i * 1.3) * 0.02)) }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.04, 8, false)
  }, [])
  const gBalls = useMemo(() => Array.from({ length: 11 }, (_, i) => [-0.9 + i * 0.18, 1.24 + (i % 2) * 0.02, 0.5, i % 3]), [])

  useFrame(({ clock }, dt) => {
    const on = world.lightsOn
    if (on && !started.current) { started.current = true; startFire() }
    const t = clock.elapsedTime
    const flick = 0.85 + Math.sin(t * 11) * 0.08 + Math.sin(t * 5.3 + 1) * 0.07 + Math.random() * 0.05
    if (light.current) light.current.intensity += ((on ? 11 * flick : 0.6) - light.current.intensity) * Math.min(1, dt * 8)
    flames.current.forEach((m, i) => {
      if (!m) return
      m.visible = on
      const s = 0.75 + 0.35 * Math.sin(t * (6 + i * 1.3) + i * 2) + Math.random() * 0.08
      m.scale.set(1 + 0.2 * Math.sin(t * 7 + i), s, 1 + 0.2 * Math.cos(t * 6 + i))
      m.position.y = 0.16 + (0.14 * s) / 1
      m.rotation.z = Math.sin(t * 3 + i) * 0.12
    })
    if (embers.current) embers.current.emissiveIntensity = on ? 1.6 + Math.sin(t * 4) * 0.4 : 0.35
  })

  const flameDefs = [[-0.2, 0.2, '#ff6a1a'], [-0.08, 0.28, '#ff8a2a'], [0.05, 0.32, '#ffb347'], [0.17, 0.24, '#ff7a1f'], [0.0, 0.2, '#ffd27a']]

  return (
    <group ref={group} position={[FIRE.x, 0, FIRE.z]}>
      {/* masonry */}
      <mesh position={[-0.665, 0.5, 0.19]} material={matSide} castShadow receiveShadow><boxGeometry args={[0.47, 0.84, 0.38]} /></mesh>
      <mesh position={[0.665, 0.5, 0.19]} material={matSide} castShadow receiveShadow><boxGeometry args={[0.47, 0.84, 0.38]} /></mesh>
      <mesh position={[0, 1.0, 0.19]} material={matLintel} castShadow receiveShadow><boxGeometry args={[1.8, 0.24, 0.38]} /></mesh>
      <mesh position={[0, 1.95, 0.15]} material={plaster} castShadow receiveShadow><boxGeometry args={[1.8, 1.66, 0.3]} /></mesh>
      <RBox size={[0.86, 0.82, 0.03]} pos={[0, 0.5, 0.03]} color="#120b08" rough={1} shadow={false} r={0.005} />
      {/* hearth + mantel */}
      <RBox size={[2.1, 0.08, 0.75]} pos={[0, 0.04, 0.375]} color="#8d8780" rough={0.8} r={0.01} />
      <RBox size={[2.1, 0.09, 0.52]} pos={[0, 1.16, 0.26]} color="#7a5230" rough={0.5} r={0.02} />
      {/* logs, embers, flames */}
      {[[-0.08, 0.12, 0.17, 0.12], [0.1, 0.13, 0.14, -0.1], [0.0, 0.2, 0.15, 0.03]].map(([x, y, z, rz], i) => (
        <Cyl key={i} r={0.055} h={0.62} pos={[x, y, z]} rot={[Math.PI / 2 + 0.05, 0, Math.PI / 2 + rz]} color="#3b2412" rough={1} seg={10} />
      ))}
      <mesh position={[0, 0.095, 0.17]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.7, 0.28]} />
        <meshStandardMaterial ref={embers} color="#401006" emissive="#ff4a10" emissiveIntensity={0.35} roughness={1} />
      </mesh>
      {flameDefs.map(([x, h, c], i) => (
        <mesh key={i} ref={(m) => (flames.current[i] = m)} position={[x, 0.3, 0.17]} visible={false}>
          <coneGeometry args={[0.09, h * 1.6, 8]} />
          <meshBasicMaterial color={c} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, 0.45, 0.55]} color="#ff8a3a" intensity={0.6} distance={7} decay={2} />
      {/* painting above the mantel */}
      <Frame pos={[0, 1.9, 0.32]} w={0.8} h={0.6} variant={1} />
      {/* stockings, garland, candles */}
      <Stocking x={-0.62} color="#b3262d" />
      <Stocking x={-0.15} color="#1f5a3a" />
      <Stocking x={0.34} color="#b3262d" />
      <mesh geometry={garland}><meshStandardMaterial color="#1f4d2e" roughness={0.95} /></mesh>
      {gBalls.map(([x, y, z, k], i) => (
        <mesh key={i} position={[x, y, z - 0.07]}>
          <sphereGeometry args={[0.027, 10, 10]} />
          <meshStandardMaterial color={['#c8222b', BRASS, '#e8e4dc'][k]} metalness={k ? 0.8 : 0.2} roughness={0.3} />
        </mesh>
      ))}
      <BulbString points={[[-0.95, 1.255, 0.5], [-0.5, 1.275, 0.52], [0, 1.26, 0.5], [0.5, 1.275, 0.52], [0.95, 1.255, 0.5]]} count={16} palette={[0, 3, 0, 2]} />
      {[-0.82, 0.82].map((x, i) => (
        <group key={i} position={[x, 1.205, 0.28]}>
          <Cyl r={0.045} h={0.025} pos={[0, 0.0125, 0]} color={BRASS} metal={0.85} rough={0.3} />
          <Cyl r={0.028} h={0.2} pos={[0, 0.125, 0]} color="#f1e6cd" rough={0.9} />
        </group>
      ))}
    </group>
  )
}
