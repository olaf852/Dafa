import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { world } from '../input'

const PALETTE = ['#ffd9a0', '#ff4a3d', '#ffb347', '#fff1d6', '#4aa3ff', '#7dff9a']

// A wire with little glowing bulbs that twinkle. Used on the tree, walls and mantel.
export function BulbString({ points, count = 20, size = 0.017, palette = [0, 1, 2, 3], wire = '#1b2a1f', always = false }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), [points])
  const tube = useMemo(() => new THREE.TubeGeometry(curve, Math.max(16, count * 2), 0.004, 5, false), [curve, count])
  const mesh = useRef()
  const base = useMemo(() => Array.from({ length: count }, (_, i) => new THREE.Color(PALETTE[palette[i % palette.length]])), [count, palette])
  const tmp = useMemo(() => new THREE.Color(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const frame = useRef(0)

  useMemo(() => { /* positions set once in ref callback below */ }, [])

  const setRef = (m) => {
    mesh.current = m
    if (!m) return
    for (let i = 0; i < count; i++) {
      const p = curve.getPointAt((i + 0.5) / count)
      dummy.position.copy(p).add(new THREE.Vector3(0, -size * 0.8, 0))
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      m.setColorAt(i, base[i])
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }

  useFrame(({ clock }) => {
    if (!mesh.current) return
    if (frame.current++ % 5) return
    const t = clock.elapsedTime
    const on = always || world.lightsOn
    for (let i = 0; i < count; i++) {
      const k = on ? 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7) : 0.04
      tmp.copy(base[i]).multiplyScalar(k * 1.6)
      mesh.current.setColorAt(i, tmp)
    }
    mesh.current.instanceColor.needsUpdate = true
  })

  return (
    <group>
      <mesh geometry={tube}><meshStandardMaterial color={wire} roughness={0.8} /></mesh>
      <instancedMesh ref={setRef} args={[null, null, count]}>
        <sphereGeometry args={[size, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

// Swags of lights hung along the top of a wall.
export function Swags({ from, to, y = 2.62, sag = 0.14, step = 1.5, axis = 'x', fixed }) {
  const swags = useMemo(() => {
    const n = Math.max(1, Math.round(Math.abs(to - from) / step))
    const out = []
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n
      const b = from + ((to - from) * (i + 1)) / n
      const pts = []
      for (let k = 0; k <= 6; k++) {
        const t = k / 6
        const v = a + (b - a) * t
        const yy = y - Math.sin(t * Math.PI) * sag
        pts.push(axis === 'x' ? [v, yy, fixed] : [fixed, yy, v])
      }
      out.push(pts)
    }
    return out
  }, [from, to, y, sag, step, axis, fixed])
  return swags.map((pts, i) => <BulbString key={i} points={pts} count={8} palette={i % 2 ? [0, 3, 2] : [1, 0, 5, 0]} />)
}
