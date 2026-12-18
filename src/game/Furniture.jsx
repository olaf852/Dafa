import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { makeFabric, makeTartan, makeArt, makeTV } from './textures'
import { world } from '../input'
import { SOFA, TV, RADIO } from './layout'

const WOOD = '#5a3a1f'
const WOOD_L = '#7a5230'
const BRASS = '#c9a24a'

export function RBox({ size, r = 0.03, pos = [0, 0, 0], rot = [0, 0, 0], color = '#fff', map, rough = 0.85, metal = 0, shadow = false }) {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 3, Math.min(r, Math.min(...size) / 2 - 0.001)), [size.join()])
  return (
    <mesh geometry={geo} position={pos} rotation={rot} castShadow={shadow} receiveShadow>
      <meshStandardMaterial color={color} map={map} roughness={rough} metalness={metal} />
    </mesh>
  )
}

export function Cyl({ r = 0.05, r2, h = 0.1, pos = [0, 0, 0], rot = [0, 0, 0], color = '#fff', rough = 0.7, metal = 0, seg = 20, shadow = false, emissive, ei = 0 }) {
  return (
    <mesh position={pos} rotation={rot} castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive} emissiveIntensity={ei} />
    </mesh>
  )
}

function Ball({ r = 0.03, pos, color, rough = 0.5, metal = 0 }) {
  return (
    <mesh position={pos}>
      <sphereGeometry args={[r, 12, 12]} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ sofa */
export function Sofa() {
  const green = useMemo(() => makeFabric('#2f5d43', 3), [])
  const red = useMemo(() => makeFabric('#9a2229', 2), [])
  const cream = useMemo(() => makeFabric('#e9dcc2', 2), [])
  const tartan = useMemo(() => makeTartan(1.2, 1.2), [])
  return (
    <group position={[SOFA.x, 0, SOFA.z]}>
      {[[-0.95, -0.38], [0.95, -0.38], [-0.95, 0.38], [0.95, 0.38]].map(([x, z], i) => (
        <Cyl key={i} r={0.03} r2={0.02} h={0.13} pos={[x, 0.065, z]} color={WOOD} />
      ))}
      <RBox size={[2.1, 0.26, 0.95]} pos={[0, 0.26, 0]} map={green} r={0.05} shadow />
      <RBox size={[2.1, 0.6, 0.26]} pos={[0, 0.69, -0.345]} map={green} r={0.08} shadow />
      {[-1, 1].map((s) => <RBox key={s} size={[0.24, 0.5, 0.95]} pos={[s * 0.93, 0.5, 0]} map={green} r={0.09} shadow />)}
      {[-1, 1].map((s) => <RBox key={'c' + s} size={[0.86, 0.17, 0.72]} pos={[s * 0.45, 0.47, 0.1]} map={green} r={0.07} />)}
      {[-1, 1].map((s) => <RBox key={'b' + s} size={[0.86, 0.46, 0.2]} pos={[s * 0.45, 0.7, -0.15]} rot={[-0.18, 0, 0]} map={green} r={0.08} />)}
      <RBox size={[0.4, 0.4, 0.13]} pos={[-0.72, 0.74, -0.02]} rot={[-0.3, 0.5, 0.1]} map={red} r={0.05} />
      <RBox size={[0.4, 0.4, 0.13]} pos={[0.72, 0.72, -0.02]} rot={[-0.3, -0.5, -0.1]} map={tartan} r={0.05} />
      <RBox size={[0.34, 0.34, 0.12]} pos={[0.2, 0.7, -0.05]} rot={[-0.25, 0.2, 0.05]} map={cream} r={0.05} />
      <RBox size={[0.55, 0.035, 0.62]} pos={[0.46, 0.575, 0.12]} rot={[0, 0.15, 0]} map={tartan} r={0.015} />
    </group>
  )
}

export function Armchair() {
  const red = useMemo(() => makeFabric('#9a2229', 3), [])
  const buttons = useMemo(() => { const a = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) a.push([-0.25 + i * 0.25, 0.64 + j * 0.2]); return a }, [])
  return (
    <group position={[-2.3, 0, -1.35]} rotation={[0, Math.PI / 4, 0]}>
      {[[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].map(([x, z], i) => (
        <Cyl key={i} r={0.035} r2={0.02} h={0.14} pos={[x, 0.07, z]} color={WOOD} />
      ))}
      <RBox size={[0.9, 0.26, 0.9]} pos={[0, 0.27, 0]} map={red} r={0.06} shadow />
      <RBox size={[0.9, 0.72, 0.22]} pos={[0, 0.75, -0.34]} map={red} r={0.1} shadow />
      {[-1, 1].map((s) => <RBox key={s} size={[0.18, 0.5, 0.9]} pos={[s * 0.36, 0.52, 0]} map={red} r={0.08} />)}
      <RBox size={[0.55, 0.14, 0.66]} pos={[0, 0.47, 0.1]} map={red} r={0.06} />
      {buttons.map(([x, y], i) => <Ball key={i} r={0.02} pos={[x, y, -0.225]} color="#5e1217" />)}
    </group>
  )
}

/* ---------------------------------------------------------- coffee table */
export function CoffeeTable() {
  const flame = useRef(), candleLight = useRef()
  useFrame(({ clock }) => {
    const on = world.lightsOn
    const f = 0.85 + Math.sin(clock.elapsedTime * 13) * 0.08 + Math.sin(clock.elapsedTime * 7.3) * 0.07
    if (flame.current) { flame.current.visible = on; flame.current.scale.set(1, 1.7 * f, 1) }
    if (candleLight.current) candleLight.current.intensity = on ? 0.9 * f : 0
  })
  return (
    <group position={[0.5, 0, 1.35]}>
      {[[-0.5, -0.26], [0.5, -0.26], [-0.5, 0.26], [0.5, 0.26]].map(([x, z], i) => (
        <Cyl key={i} r={0.03} r2={0.022} h={0.4} pos={[x, 0.2, z]} color={WOOD} shadow />
      ))}
      <RBox size={[1.1, 0.06, 0.62]} pos={[0, 0.42, 0]} color={WOOD_L} rough={0.5} r={0.02} shadow />
      <RBox size={[0.95, 0.03, 0.5]} pos={[0, 0.14, 0]} color={WOOD} rough={0.6} r={0.01} />
      {/* mug */}
      <group position={[-0.34, 0.45, 0.1]}>
        <Cyl r={0.04} h={0.085} pos={[0, 0.043, 0]} color="#f4efe6" rough={0.3} shadow />
        <Cyl r={0.034} h={0.004} pos={[0, 0.082, 0]} color="#5b3a22" rough={0.2} />
        <mesh position={[0.045, 0.045, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.022, 0.006, 8, 16]} /><meshStandardMaterial color="#f4efe6" roughness={0.3} /></mesh>
        <Cyl r={0.0405} h={0.02} pos={[0, 0.02, 0]} color="#b3262d" rough={0.3} />
      </group>
      {/* candle */}
      <group position={[0.34, 0.45, -0.1]}>
        <Cyl r={0.04} h={0.04} pos={[0, 0.02, 0]} color={BRASS} metal={0.8} rough={0.3} />
        <Cyl r={0.026} h={0.12} pos={[0, 0.1, 0]} color="#f1e6cd" rough={0.9} />
        <mesh ref={flame} position={[0, 0.19, 0]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshBasicMaterial color="#ffd27a" toneMapped={false} />
        </mesh>
        <pointLight ref={candleLight} position={[0, 0.25, 0]} color="#ffb45e" intensity={0} distance={2.4} decay={2} />
      </group>
      {/* books */}
      <RBox size={[0.22, 0.03, 0.16]} pos={[-0.38, 0.465, -0.17]} rot={[0, 0.2, 0]} color="#8c1d23" r={0.005} />
      <RBox size={[0.2, 0.025, 0.14]} pos={[-0.38, 0.493, -0.17]} rot={[0, 0.5, 0]} color="#1f5a3a" r={0.005} />
    </group>
  )
}

/* ------------------------------------------------------------ TV + cabinet */
export function TVUnit() {
  const screenOn = useRef(), light = useRef(), hole = useRef(), dark = useRef()
  const movie = useMemo(() => makeTV(), [])
  const n = useRef(0)
  useFrame(({ clock }, dt) => {
    const on = world.tvOn
    const video = !!world.hasVideo
    if (screenOn.current) screenOn.current.visible = on && !video
    if (hole.current) hole.current.visible = video
    if (dark.current) dark.current.visible = !video
    if (on && !video && (n.current++ % 3 === 0)) movie.draw(clock.elapsedTime)
    if (light.current) light.current.intensity += ((on ? 3.2 : 0) - light.current.intensity) * Math.min(1, dt * 6)
  })
  return (
    <group>
      <group position={[TV.x, 0, TV.z - 0.15]}>
        {[[-0.78, -0.17], [0.78, -0.17], [-0.78, 0.17], [0.78, 0.17]].map(([x, z], i) => <Cyl key={i} r={0.025} r2={0.018} h={0.1} pos={[x, 0.05, z]} color={WOOD} />)}
        <RBox size={[1.7, 0.46, 0.44]} pos={[0, 0.33, 0]} color={WOOD} rough={0.55} r={0.02} shadow />
        {[-1, 1].map((s) => <RBox key={s} size={[0.8, 0.36, 0.012]} pos={[s * 0.42, 0.33, -0.222]} color={WOOD_L} rough={0.5} r={0.004} />)}
        {[-1, 1].map((s) => <Ball key={s} r={0.015} pos={[s * 0.08, 0.33, -0.236]} color={BRASS} metal={0.9} rough={0.3} />)}
        <RBox size={[0.9, 0.05, 0.1]} pos={[0.2, 0.585, 0.02]} color="#0c0c0e" rough={0.4} r={0.012} />
        {/* mini tree on the cabinet */}
        <group position={[-0.68, 0.56, 0.0]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.07 + i * 0.1, 0]}><coneGeometry args={[0.1 - i * 0.025, 0.16, 10]} /><meshStandardMaterial color="#1f5a3a" roughness={0.9} /></mesh>
          ))}
          <Ball r={0.015} pos={[0, 0.4, 0]} color={BRASS} metal={0.9} rough={0.3} />
        </group>
      </group>
      <group position={[TV.x, 1.25, TV.z + 0.04]}>
        <RBox size={[1.3, 0.76, 0.05]} color="#0b0b0d" rough={0.4} r={0.015} />
        <mesh ref={dark} position={[0, 0, -0.027]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.22, 0.69]} />
          <meshStandardMaterial color="#05070a" roughness={0.12} metalness={0.7} />
        </mesh>
        {/* fully transparent pixels: the YouTube video (in a layer behind the canvas) shows through here */}
        <mesh ref={hole} position={[0, 0, -0.031]} rotation={[0, Math.PI, 0]} visible={false}>
          <planeGeometry args={[1.22, 0.69]} />
          <meshBasicMaterial color="#000000" opacity={0} blending={THREE.NoBlending} fog={false} toneMapped={false} />
        </mesh>
        <mesh ref={screenOn} position={[0, 0, -0.03]} rotation={[0, Math.PI, 0]} visible={false}>
          <planeGeometry args={[1.22, 0.69]} />
          <meshBasicMaterial map={movie.tex} toneMapped={false} />
        </mesh>
        <pointLight ref={light} position={[0, 0, -0.7]} color="#9fb8ff" intensity={0} distance={4} decay={2} />
      </group>
    </group>
  )
}

/* ---------------------------------------------------- radio on its cabinet */
export function RadioUnit() {
  const dial = useRef(), glow = useRef()
  useFrame(({ clock }) => {
    const on = world.radio >= 0
    if (dial.current) dial.current.emissiveIntensity = on ? 1.6 + Math.sin(clock.elapsedTime * 3) * 0.2 : 0
    if (glow.current) glow.current.intensity = on ? 0.8 : 0
  })
  return (
    <group position={[RADIO.x, 0, RADIO.z]}>
      <RBox size={[0.42, 0.75, 1.1]} pos={[0, 0.375, 0]} color={WOOD} rough={0.55} r={0.02} shadow />
      {[-1, 1].map((s) => <RBox key={s} size={[0.012, 0.58, 0.46]} pos={[-0.216, 0.37, s * 0.26]} color={WOOD_L} rough={0.5} r={0.004} />)}
      {[-1, 1].map((s) => <Ball key={s} r={0.014} pos={[-0.226, 0.37, s * 0.06]} color={BRASS} metal={0.9} rough={0.3} />)}
      {/* the radio: cream body, speaker grille, glowing dial, two knobs */}
      <RBox size={[0.26, 0.24, 0.52]} pos={[0, 0.87, 0]} color="#d9c7a5" rough={0.4} r={0.03} />
      <RBox size={[0.012, 0.17, 0.26]} pos={[-0.135, 0.87, -0.1]} color="#2a1e14" rough={0.9} r={0.004} />
      {[-0.05, -0.025, 0, 0.025, 0.05].map((y, i) => <RBox key={i} size={[0.004, 0.004, 0.24]} pos={[-0.142, 0.87 + y, -0.1]} color="#8a6a3c" r={0.001} shadow={false} />)}
      <mesh position={[-0.137, 0.9, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.008, 24]} />
        <meshStandardMaterial ref={dial} color="#f6d9a0" emissive="#ffb347" emissiveIntensity={0} roughness={0.3} />
      </mesh>
      {[0.12, 0.19].map((z, i) => <Cyl key={i} r={0.016} h={0.02} pos={[-0.14, 0.83, z]} rot={[0, 0, Math.PI / 2]} color={BRASS} metal={0.9} rough={0.3} />)}
      <Cyl r={0.003} h={0.32} pos={[0.05, 1.12, 0.2]} rot={[0, 0, 0.5]} color="#aaa" metal={0.9} rough={0.3} />
      <pointLight ref={glow} position={[-0.3, 0.95, 0.15]} color="#ffb347" intensity={0} distance={1.8} decay={2} />
    </group>
  )
}

/* ------------------------------------------------------------------ rug */
export function Rug() {
  const tex = useMemo(() => makeTartan(3, 2.2), [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.006, 0.7]} receiveShadow>
      <planeGeometry args={[3.2, 2.6]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  )
}

/* ---------------------------------------------------------- floor lamp */
export function FloorLamp({ pos = [1.9, 0, -0.2] }) {
  const light = useRef(), shade = useRef()
  useFrame((_, dt) => {
    const on = world.lightsOn
    if (light.current) light.current.intensity += ((on ? 5 : 0) - light.current.intensity) * Math.min(1, dt * 4)
    if (shade.current) shade.current.emissiveIntensity += ((on ? 1.2 : 0) - shade.current.emissiveIntensity) * Math.min(1, dt * 4)
  })
  return (
    <group position={pos}>
      <Cyl r={0.12} h={0.025} pos={[0, 0.0125, 0]} color="#222" metal={0.8} rough={0.4} />
      <Cyl r={0.012} h={1.35} pos={[0, 0.7, 0]} color={BRASS} metal={0.9} rough={0.3} />
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.15, 0.24, 0.3, 24, 1, true]} />
        <meshStandardMaterial ref={shade} color="#f1e2c4" emissive="#ffc27a" emissiveIntensity={0} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight ref={light} position={[0, 1.45, 0]} color="#ffbf70" intensity={0} distance={5} decay={2} />
    </group>
  )
}

/* ------------------------------------------------------ frames & wreaths */
export function Frame({ pos, rot = [0, 0, 0], w = 0.5, h = 0.65, variant = 0 }) {
  const art = useMemo(() => makeArt(variant), [variant])
  return (
    <group position={pos} rotation={rot}>
      <RBox size={[w + 0.1, h + 0.1, 0.04]} color={BRASS} metal={0.7} rough={0.35} r={0.01} />
      <RBox size={[w + 0.02, h + 0.02, 0.045]} pos={[0, 0, 0.002]} color="#f4efe6" rough={0.9} r={0.003} shadow={false} />
      <mesh position={[0, 0, 0.026]}><planeGeometry args={[w - 0.06, h - 0.06]} /><meshStandardMaterial map={art} roughness={0.6} /></mesh>
    </group>
  )
}

export function Wreath({ pos, rot = [0, 0, 0], scale = 1 }) {
  const leafRef = (m) => {
    if (!m) return
    const d = new THREE.Object3D()
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2
      d.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.03)
      d.rotation.set(0, 0, a + (i % 2 ? 0.5 : -0.5))
      d.updateMatrix(); m.setMatrixAt(i, d.matrix)
      m.setColorAt(i, new THREE.Color(i % 3 ? '#245c3a' : '#173d27'))
    }
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true
  }
  const berryRef = (m) => {
    if (!m) return
    const d = new THREE.Object3D()
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3
      d.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.045)
      d.updateMatrix(); m.setMatrixAt(i, d.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh><torusGeometry args={[0.2, 0.05, 12, 36]} /><meshStandardMaterial color="#1b4a2f" roughness={0.95} /></mesh>
      <instancedMesh ref={leafRef} args={[null, null, 28]}>
        <coneGeometry args={[0.025, 0.1, 5]} /><meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={berryRef} args={[null, null, 9]}>
        <sphereGeometry args={[0.017, 8, 8]} /><meshStandardMaterial color="#c8222b" roughness={0.35} />
      </instancedMesh>
      <group position={[0, -0.2, 0.06]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.05, 0, 0]} rotation={[0, 0, s * Math.PI / 2]}><coneGeometry args={[0.045, 0.1, 8]} /><meshStandardMaterial color="#b3262d" roughness={0.5} /></mesh>
        ))}
        <Ball r={0.025} pos={[0, 0, 0.01]} color="#8c1d23" />
        {[-1, 1].map((s) => (
          <mesh key={'t' + s} position={[s * 0.035, -0.09, 0]} rotation={[0, 0, s * 0.18]}><boxGeometry args={[0.035, 0.14, 0.008]} /><meshStandardMaterial color="#b3262d" roughness={0.5} /></mesh>
        ))}
      </group>
    </group>
  )
}

/* -------------------------------------------------------------- curtains */
export function Curtains({ x = 0.9, y = 1.55, z = -2.38 }) {
  const mats = ['#8c1d23', '#9a2229', '#7d191f']
  return (
    <group position={[x, y, z]}>
      <Cyl r={0.018} h={2.0} pos={[0, 0.98, 0]} rot={[0, 0, Math.PI / 2]} color={BRASS} metal={0.9} rough={0.3} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.97, 0, 0]}>
          {[0, 1, 2, 3].map((i) => (
            <RBox key={i} size={[0.085, 1.95, 0.1]} pos={[(i - 1.5) * 0.075, -0.0, (i % 2) * 0.03]} color={mats[i % 3]} rough={0.95} r={0.03} shadow={false} />
          ))}
        </group>
      ))}
      {[-1, 1].map((s) => <Ball key={s} r={0.03} pos={[s * 1.02, 0.98, 0]} color={BRASS} metal={0.9} rough={0.3} />)}
    </group>
  )
}
