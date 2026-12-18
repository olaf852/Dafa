import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Cyl } from './Furniture'
import { Cookie } from './CookieGame'
import { useCookie, PLATE_POS } from './kitchenStore'

// Where each cookie sits on the plate (up to 8): an outer ring and a middle one.
const SLOTS = [[0.07, 0], [0.05, 0.05], [0, 0.07], [-0.05, 0.05], [-0.07, 0], [-0.05, -0.05], [0, -0.07], [0.05, -0.05]]

function PlateModel({ s }) {
  const left = s.plated ? s.cuts.slice(s.eaten) : []
  return (
    <group>
      <Cyl r={0.15} r2={0.105} h={0.018} pos={[0, 0.009, 0]} color="#f7f2e8" rough={0.2} />
      <mesh position={[0, 0.0185, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.108, 0.145, 40]} /><meshStandardMaterial color="#b3262d" roughness={0.3} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2
        return <mesh key={i} position={[Math.cos(a) * 0.127, 0.0195, Math.sin(a) * 0.127]} rotation={[-Math.PI / 2, 0, a]}><circleGeometry args={[0.009, 5]} /><meshStandardMaterial color="#1f5a3a" roughness={0.6} /></mesh>
      })}
      {left.map((c, k) => {
        const i = s.eaten + k
        const [x, z] = SLOTS[k % SLOTS.length]
        return <Cookie key={i} shape={c.shape} baked creamed={s.creamed} scale={0.78} index={i} pos={[x * 1.15, 0.018 + (k % 2) * 0.003, z * 1.15]} />
      })}
    </group>
  )
}

// The plate of cookies: on the kitchen table, in your hands, or on the coffee table.
export default function Plate() {
  const s = useCookie()
  const g = useRef()
  const { camera } = useThree()
  const fwd = useRef(new THREE.Vector3())
  const up = useRef(new THREE.Vector3())
  const right = useRef(new THREE.Vector3())

  useFrame((_, dt) => {
    const gp = g.current
    if (!gp) return
    gp.visible = true
    const loc = s.plated ? s.plateLoc : 'kitchen'
    if (loc === 'carried') {
      // held at hand height in front of you, so it stays put when you look up or down
      camera.getWorldDirection(fwd.current)
      fwd.current.y = 0
      if (fwd.current.lengthSq() < 1e-4) fwd.current.set(0, 0, -1)
      fwd.current.normalize()
      right.current.crossVectors(fwd.current, camera.up).normalize()
      const target = new THREE.Vector3(camera.position.x, camera.position.y - 0.45, camera.position.z)
        .addScaledVector(fwd.current, 0.5).addScaledVector(right.current, 0.14)
      gp.position.lerp(target, Math.min(1, dt * 14))
      gp.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, camera.rotation.y, 0)), Math.min(1, dt * 14))
    } else {
      const [x, y, z] = PLATE_POS[loc]
      gp.position.lerp(new THREE.Vector3(x, y, z), Math.min(1, dt * 10))
      gp.quaternion.slerp(new THREE.Quaternion(), Math.min(1, dt * 10))
    }
  })

  return <group ref={g} position={PLATE_POS.kitchen}><PlateModel s={s} /></group>
}
