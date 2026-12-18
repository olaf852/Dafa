import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RBox, Cyl } from './Furniture'
import { BulbString } from './Lights'
import { world } from '../input'
import { TREE } from './layout'

const BASES = [0.3, 0.7, 1.08, 1.42, 1.74]
const HEIGHTS = [0.8, 0.75, 0.7, 0.62, 0.55]
const RADII = [0.78, 0.65, 0.52, 0.4, 0.28]

// Outer radius of the tree at a given height (used to stick ornaments to the surface).
export function treeRadius(y) {
  let r = 0
  for (let i = 0; i < BASES.length; i++) {
    if (y >= BASES[i] && y <= BASES[i] + HEIGHTS[i]) r = Math.max(r, RADII[i] * (1 - (y - BASES[i]) / HEIGHTS[i]) * 1.02)
  }
  return r
}

function tierGeometry(base, h, R, seed) {
  const pts = [new THREE.Vector2(0.001, base + h)]
  const rows = 8
  for (let i = 1; i <= rows; i++) {
    const t = i / rows
    pts.push(new THREE.Vector2(R * t * (i % 2 ? 1.0 : 0.8), base + h * (1 - t)))
  }
  pts.push(new THREE.Vector2(R * 0.55, base - 0.03), new THREE.Vector2(0.001, base))
  const g = new THREE.LatheGeometry(pts, 32)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i)
    const a = Math.atan2(z, x)
    const k = 1 + 0.1 * Math.sin(a * 9 + seed) + 0.05 * Math.sin(a * 17 + seed * 2)
    pos.setX(i, x * k + (Math.sin(i * 12.9898 + seed) * 0.5) * 0.012)
    pos.setZ(i, z * k + (Math.cos(i * 78.233 + seed) * 0.5) * 0.012)
    pos.setY(i, pos.getY(i) + Math.sin(i * 3.1 + seed) * 0.01)
  }
  g.computeVertexNormals()
  return g
}

function Star() {
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.045 : 0.1
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 })
    g.translate(0, 0, -0.015)
    return g
  }, [])
  const mat = useRef()
  useFrame(({ clock }) => { if (mat.current) mat.current.emissiveIntensity = world.lightsOn ? 1.2 + Math.sin(clock.elapsedTime * 2) * 0.3 : 0.05 })
  return (
    <mesh geometry={geo} position={[0, 2.4, 0]}>
      <meshStandardMaterial ref={mat} color="#f0c24d" emissive="#ffb300" emissiveIntensity={0.05} metalness={0.7} roughness={0.3} />
    </mesh>
  )
}

function Ornaments() {
  const ref = useRef()
  const N = 62
  const setRef = (m) => {
    ref.current = m
    if (!m) return
    const d = new THREE.Object3D()
    const cols = ['#c8222b', '#e0b252', '#d9dde6', '#c8222b', '#1f6b8f']
    let seed = 11
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < N; i++) {
      const y = 0.42 + Math.pow(rnd(), 0.85) * 1.78
      const a = rnd() * Math.PI * 2
      const r = treeRadius(y) * 0.95 + 0.02
      if (r < 0.06) d.position.set(0, -5, 0)
      else d.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
      d.scale.setScalar(0.75 + rnd() * 0.5)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
      m.setColorAt(i, new THREE.Color(cols[i % cols.length]))
    }
    m.instanceMatrix.needsUpdate = true
    m.instanceColor.needsUpdate = true
  }
  return (
    <instancedMesh ref={setRef} args={[null, null, N]}>
      <sphereGeometry args={[0.036, 14, 14]} />
      <meshStandardMaterial roughness={0.18} metalness={0.7} />
    </instancedMesh>
  )
}

const SLOTS = [ // [azimuth in degrees, height] on the side facing the room
  [150, 1.3], [125, 1.6], [175, 1.45], [140, 1.0], [168, 1.7], [112, 1.25],
  [185, 1.1], [135, 1.85], [160, 0.85], [105, 1.65], [180, 0.8], [125, 0.75],
]

function Polaroid({ texture, slot }) {
  const [deg, y] = SLOTS[slot % SLOTS.length]
  const a = (deg * Math.PI) / 180
  const r = treeRadius(y) + 0.045
  const yaw = Math.atan2(Math.cos(a), Math.sin(a))
  const roll = ((slot * 37) % 11 - 5) * 0.012
  return (
    <group position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={new THREE.Euler(-0.3, yaw, roll, 'YXZ')}>
      <RBox size={[0.17, 0.2, 0.006]} pos={[0, -0.095, 0]} color="#f7f4ec" rough={0.7} r={0.002} />
      <mesh position={[0, -0.075, 0.0036]}>
        <planeGeometry args={[0.14, 0.14]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <RBox size={[0.025, 0.03, 0.014]} pos={[0, 0.0, 0.002]} color="#9c6b3a" r={0.003} />
      <Cyl r={0.0015} h={0.05} pos={[0, 0.03, 0]} color="#d8c9a8" />
    </group>
  )
}

function Presents() {
  const gifts = [
    [-0.55, 0.42, 0.28, 0.2, 0.26, '#b3262d', '#e0b252', 0.3],
    [-0.72, -0.08, 0.22, 0.22, 0.2, '#1f5a3a', '#f4efe6', -0.2],
    [-0.3, 0.72, 0.18, 0.16, 0.2, '#e8e0d0', '#b3262d', 0.1],
    [0.22, 0.66, 0.26, 0.18, 0.22, '#2a4b8d', '#e0b252', -0.4],
    [0.72, 0.38, 0.2, 0.24, 0.18, '#b3262d', '#f4efe6', 0.6],
    [0.78, -0.32, 0.24, 0.16, 0.2, '#c9a24a', '#8c1d23', 0.2],
    [-0.08, 0.5, 0.12, 0.12, 0.12, '#1f5a3a', '#e0b252', 0.9],
  ]
  return gifts.map(([x, z, w, h, d, c, rib, ry], i) => (
    <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
      <RBox size={[w, h, d]} pos={[0, h / 2 + 0.02, 0]} color={c} rough={0.6} r={0.008} />
      <RBox size={[w + 0.004, h + 0.004, 0.03]} pos={[0, h / 2 + 0.02, 0]} color={rib} rough={0.4} r={0.003} shadow={false} />
      <RBox size={[0.03, h + 0.004, d + 0.004]} pos={[0, h / 2 + 0.02, 0]} color={rib} rough={0.4} r={0.003} shadow={false} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.035, h + 0.05, 0]} rotation={[0, 0, s * 0.9]}><torusGeometry args={[0.03, 0.009, 6, 12]} /><meshStandardMaterial color={rib} roughness={0.4} /></mesh>
      ))}
    </group>
  ))
}

export default function Tree({ photos = [] }) {
  const tiers = useMemo(() => BASES.map((b, i) => tierGeometry(b, HEIGHTS[i], RADII[i], i * 3.7)), [])
  const lights = useMemo(() => {
    const pts = []
    for (let k = 0; k <= 70; k++) {
      const t = k / 70
      const y = 0.5 + t * 1.75
      const a = t * Math.PI * 2 * 6.5
      const r = treeRadius(y) * 1.0 + 0.04
      pts.push([Math.cos(a) * r, y, Math.sin(a) * r])
    }
    return pts
  }, [])
  const glow = useRef()
  useFrame((_, dt) => { if (glow.current) glow.current.intensity += ((world.lightsOn ? 4.5 : 0) - glow.current.intensity) * Math.min(1, dt * 4) })

  return (
    <group position={[TREE.x, 0, TREE.z]}>
      <Cyl r={0.07} r2={0.05} h={0.4} pos={[0, 0.25, 0]} color="#4a2c14" rough={1} seg={10} />
      {tiers.map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial color={['#1b4a2c', '#1f5232', '#1b4a2c', '#235a37', '#1f5232'][i]} roughness={0.95} />
        </mesh>
      ))}
      {/* tree skirt */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.95, 40]} /><meshStandardMaterial color="#b3262d" roughness={1} /></mesh>
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.88, 0.95, 40]} /><meshStandardMaterial color="#f4efe6" roughness={1} /></mesh>
      <Ornaments />
      <BulbString points={lights} count={78} size={0.016} palette={[0, 1, 2, 3, 4, 0]} wire="#173d27" />
      <Star />
      <Presents />
      {photos.map((tex, i) => <Polaroid key={tex.uuid} texture={tex} slot={i} />)}
      <pointLight ref={glow} position={[-0.5, 1.3, 0.5]} color="#ffc98a" intensity={0} distance={5} decay={2} />
    </group>
  )
}
