import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RBox, Cyl } from './Furniture'
import { makeGingham, makeLabel } from './textures'
import { cookieGeometry, cutterGeometry } from './shapes'
import { useCookie, TABLE, SPOTS, SHAPES, CUTTER_X, CUTTER_Z, OVEN, addedCount } from './kitchenStore'

const Y = TABLE.top + 0.0005
const ease = (k) => k * k * (3 - 2 * k)
const BOWL = SPOTS.bowl

function Ball({ r = 0.03, pos, color, rough = 0.5, metal = 0, scale }) {
  return <mesh position={pos} scale={scale}><sphereGeometry args={[r, 14, 14]} /><meshStandardMaterial color={color} roughness={rough} metalness={metal} /></mesh>
}

/* --------------------------------------------------------- ingredients */
// An ingredient sits on the table until it is added: then it hops over the bowl and vanishes.
function Hop({ id, added, children }) {
  const g = useRef(), t = useRef(added ? 1 : 0)
  const [x, z] = SPOTS[id]
  useFrame((_, dt) => {
    const target = added ? 1 : 0
    const d = target - t.current
    t.current += Math.sign(d) * Math.min(Math.abs(d), dt / 0.8)
    const e = ease(t.current), gp = g.current
    if (!gp) return
    gp.visible = t.current < 0.98
    gp.position.set(x + (BOWL[0] - x) * e, Y + Math.sin(Math.PI * e) * 0.32 + 0.2 * e, z + (BOWL[1] - z) * e)
    gp.scale.setScalar(1 - Math.max(0, (e - 0.7) / 0.3) * 0.9)
    gp.rotation.z = Math.sin(Math.PI * e) * 1.0
  })
  return <group ref={g} position={[x, Y, z]}>{children}</group>
}

function FlourJar() {
  const label = useMemo(() => makeLabel('FLOUR'), [])
  const cloth = useMemo(() => makeGingham('#b3262d', 2), [])
  return (
    <group>
      <Cyl r={0.062} h={0.17} pos={[0, 0.085, 0]} color="#e8e4d8" rough={0.2} />
      <Cyl r={0.056} h={0.13} pos={[0, 0.085, 0]} color="#fbf8f0" rough={1} />
      <Cyl r={0.075} r2={0.07} h={0.022} pos={[0, 0.18, 0]} color="#ffffff" rough={1} />
      <mesh position={[0, 0.192, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.078, 20]} /><meshStandardMaterial map={cloth} roughness={1} /></mesh>
      <mesh position={[0, 0.095, 0.064]}><planeGeometry args={[0.09, 0.034]} /><meshStandardMaterial map={label} roughness={0.8} /></mesh>
    </group>
  )
}
function SugarJar() {
  const label = useMemo(() => makeLabel('Sugar', '#b9a8e8', '#2a1e5a'), [])
  return (
    <group>
      <mesh position={[0, 0.085, 0]} scale={[1, 0.95, 1]}><sphereGeometry args={[0.085, 20, 16]} /><meshStandardMaterial color="#cfc3f0" roughness={0.25} /></mesh>
      <Cyl r={0.05} h={0.02} pos={[0, 0.165, 0]} color="#a692e0" rough={0.3} />
      <Ball r={0.018} pos={[0, 0.19, 0]} color="#8a72d8" rough={0.3} />
      <mesh position={[0, 0.09, 0.083]}><planeGeometry args={[0.09, 0.034]} /><meshStandardMaterial map={label} roughness={0.8} /></mesh>
    </group>
  )
}
function SaltShaker() {
  return (
    <group>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.032, 0.038, 0.1, 6]} /><meshStandardMaterial color="#cfe6ef" roughness={0.15} /></mesh>
      <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.027, 0.03, 0.07, 6]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>
      <Cyl r={0.034} h={0.03} pos={[0, 0.115, 0]} color="#b5bcc2" metal={0.85} rough={0.3} />
      {[[-0.01, 0], [0.01, 0], [0, 0.01]].map(([x, z], i) => <mesh key={i} position={[x, 0.131, z]}><cylinderGeometry args={[0.004, 0.004, 0.002, 6]} /><meshStandardMaterial color="#333" /></mesh>)}
    </group>
  )
}
function ButterPlate() {
  return (
    <group>
      <Cyl r={0.11} r2={0.1} h={0.012} pos={[0, 0.006, 0]} color="#e4e9ec" rough={0.25} />
      <RBox size={[0.13, 0.05, 0.07]} pos={[0.0, 0.037, -0.01]} color="#f3d56a" rough={0.5} r={0.008} />
      <RBox size={[0.05, 0.012, 0.07]} pos={[-0.08, 0.018, 0.025]} rot={[0, 0.3, 0]} color="#f6dd80" rough={0.5} r={0.004} />
      <RBox size={[0.03, 0.004, 0.14]} pos={[0.07, 0.07, 0.03]} rot={[0, 0.5, 0.25]} color="#d6dbdf" metal={0.9} rough={0.25} r={0.001} />
    </group>
  )
}
function EggCarton() {
  return (
    <group>
      <RBox size={[0.21, 0.04, 0.14]} pos={[0, 0.02, 0]} color="#d9c6a3" rough={0.9} r={0.01} />
      {[-0.07, 0, 0.07].flatMap((x) => [-0.03, 0.03].map((z) => [x, z])).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.058, z]} scale={[0.8, 1, 0.8]}><sphereGeometry args={[0.032, 14, 12]} /><meshStandardMaterial color="#c98a4b" roughness={0.6} /></mesh>
      ))}
    </group>
  )
}
function Chocolate() {
  return (
    <group rotation={[0, 0.3, 0]}>
      <RBox size={[0.07, 0.012, 0.15]} pos={[0, 0.006, 0]} color="#b3262d" rough={0.4} r={0.003} />
      <RBox size={[0.056, 0.014, 0.1]} pos={[0, 0.016, -0.018]} color="#4a2a18" rough={0.35} r={0.003} />
      {[-0.02, 0, 0.02].map((z, i) => <RBox key={i} size={[0.058, 0.003, 0.002]} pos={[0, 0.0235, z - 0.018]} color="#2e180d" r={0.0005} shadow={false} />)}
      <RBox size={[0.072, 0.008, 0.05]} pos={[0, 0.013, 0.05]} rot={[-0.25, 0, 0]} color="#e0b252" rough={0.3} r={0.003} />
    </group>
  )
}
const MODEL = { flour: FlourJar, sugar: SugarJar, salt: SaltShaker, butter: ButterPlate, eggs: EggCarton, chocolate: Chocolate }

/* ------------------------------------------------------ the pink pot (bowl) */
function Bowl({ s }) {
  const mound = useRef(), ball = useRef(), lid = useRef()
  const n = addedCount(s)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (mound.current) {
      mound.current.visible = n > 0 && !s.rolling && !s.rolled
      const wob = s.mixing ? 1 + Math.sin(t * 14) * 0.04 : 1
      mound.current.scale.set(0.095 * wob, 0.015 + 0.012 * n, 0.095 * wob)
      mound.current.material.color.set(s.mixed || s.mixing ? '#e8cf9c' : '#f1e8d4')
    }
    if (ball.current) ball.current.visible = false
    if (lid.current) lid.current.visible = true
  })
  return (
    <group position={[BOWL[0], Y, BOWL[1]]}>
      <mesh position={[0, 0.075, 0]}><cylinderGeometry args={[0.13, 0.105, 0.15, 28, 1, true]} /><meshStandardMaterial color="#f4a9b9" roughness={0.3} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.105, 24]} /><meshStandardMaterial color="#f4a9b9" roughness={0.3} /></mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.13, 0.008, 8, 28]} /><meshStandardMaterial color="#f7e9d0" roughness={0.3} /></mesh>
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.14, 0.1, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.025, 0.007, 8, 16]} /><meshStandardMaterial color="#f4a9b9" roughness={0.3} /></mesh>)}
      {/* little face */}
      {[-0.04, 0.04].map((x, i) => <Ball key={i} r={0.008} pos={[x, 0.09, 0.12]} color="#3a2020" rough={0.4} />)}
      {[-0.075, 0.075].map((x, i) => <mesh key={i} position={[x, 0.07, 0.118]}><circleGeometry args={[0.014, 12]} /><meshStandardMaterial color="#ff8aa0" roughness={0.8} /></mesh>)}
      <mesh position={[0, 0.072, 0.121]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.014, 0.003, 6, 12, Math.PI]} /><meshStandardMaterial color="#3a2020" /></mesh>
      <mesh ref={mound} position={[0, 0.07, 0]}><sphereGeometry args={[1, 18, 12]} /><meshStandardMaterial color="#f1e8d4" roughness={0.9} /></mesh>
      {/* lid resting next to the pot */}
      <group ref={lid} position={[0.26, 0.0, 0.08]}>
        <Cyl r={0.14} r2={0.12} h={0.035} pos={[0, 0.02, 0]} color="#f7e9d0" rough={0.3} />
        <Ball r={0.022} pos={[0, 0.05, 0]} color="#f4a9b9" rough={0.3} />
      </group>
    </group>
  )
}

/* ----------------------------------------------------------- hand mixer */
function Mixer({ s }) {
  const g = useRef(), beaters = useRef(), p = useRef(0)
  const rest = [SPOTS.mixer[0], Y + 0.045, SPOTS.mixer[1]]
  useFrame(({ clock }, dt) => {
    p.current += (s.mixing ? 1 : -1) * dt / 0.6
    p.current = Math.max(0, Math.min(1, p.current))
    const e = ease(p.current), t = clock.elapsedTime, gp = g.current
    if (!gp) return
    const wx = s.mixing ? Math.sin(t * 7) * 0.02 : 0, wz = s.mixing ? Math.cos(t * 7) * 0.02 : 0
    gp.position.set(rest[0] + (BOWL[0] - rest[0]) * e + wx, rest[1] + (0.27 - 0.045) * e, rest[2] + (BOWL[1] - rest[2]) * e + wz)
    gp.rotation.set((Math.PI / 2) * (1 - e), 0.5 * (1 - e), 0)
    if (beaters.current && s.mixing) beaters.current.rotation.y += dt * 30
  })
  return (
    <group ref={g} position={rest}>
      <RBox size={[0.075, 0.13, 0.07]} pos={[0, 0.02, 0]} color="#d7dadd" metal={0.2} rough={0.35} r={0.02} />
      <RBox size={[0.035, 0.045, 0.12]} pos={[0, 0.1, 0]} color="#3a3d42" rough={0.5} r={0.012} />
      <RBox size={[0.04, 0.02, 0.025]} pos={[0, 0.03, 0.04]} color="#b3262d" r={0.006} />
      <group ref={beaters} position={[0, -0.05, 0]}>
        {[-0.022, 0.022].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <Cyl r={0.004} h={0.09} pos={[0, -0.04, 0]} color="#cfd4d8" metal={0.9} rough={0.25} />
            <mesh position={[0, -0.075, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.5, 1]}><torusGeometry args={[0.016, 0.0025, 6, 14]} /><meshStandardMaterial color="#cfd4d8" metalness={0.9} roughness={0.25} /></mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------- cookies */
export function Cookie({ shape, baked, creamed, scale = 1, index = 0, born = 0, pos }) {
  const geo = useMemo(() => cookieGeometry(shape), [shape])
  const g = useRef()
  const chips = useMemo(() => Array.from({ length: 4 }, (_, k) => {
    const a = (index * 2.3 + k * 1.7) % 6.28, r = 0.012 + ((k * 7 + index * 3) % 5) * 0.006
    return [Math.cos(a) * r, Math.sin(a) * r]
  }), [index])
  const dots = useMemo(() => Array.from({ length: 6 }, (_, k) => [Math.cos((k / 6) * 6.28) * 0.026, Math.sin((k / 6) * 6.28) * 0.026]), [])
  useFrame(() => {
    if (!g.current) return
    const k = born ? Math.min(1, (performance.now() - born) / 280) : 1
    g.current.scale.setScalar(scale * (k < 1 ? 0.3 + 0.7 * ease(k) + Math.sin(k * Math.PI) * 0.15 : 1))
  })
  return (
    <group ref={g} position={pos}>
      <mesh geometry={geo}><meshStandardMaterial color={baked ? '#c98a48' : '#d9b574'} roughness={0.9} /></mesh>
      {chips.map(([x, z], i) => <mesh key={i} position={[x, 0.0105, z]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.0065, 6, 6]} /><meshStandardMaterial color="#3a2212" roughness={0.45} /></mesh>)}
      {creamed && (
        <group position={[0, 0.011, 0]}>
          {dots.map(([x, z], i) => <Ball key={i} r={0.0085} pos={[x, 0.004, z]} color="#fffaf0" rough={0.35} />)}
          <Ball r={0.011} pos={[0, 0.007, 0]} color="#fffaf0" rough={0.35} />
        </group>
      )}
    </group>
  )
}

/* -------------------------------------------- rolled dough + rolling pin + cutters */
const SHEET = { x: SPOTS.dough[0], z: SPOTS.dough[1] }
const sheetSlot = (i) => [SHEET.x - 0.24 + (i % 4) * 0.16, SHEET.z - 0.1 + Math.floor(i / 4) * 0.2]
const traySlot = (i) => [-0.15 + (i % 4) * 0.1, -0.055 + Math.floor(i / 4) * 0.11]

function DoughArea({ s }) {
  const sheet = useRef(), pin = useRef(), sp = useRef(0)
  const rest = [SPOTS.pin[0], Y + 0.026, SPOTS.pin[1]]
  useFrame(({ clock }, dt) => {
    const on = (s.rolling || s.rolled) && !s.onTray
    sp.current += (on ? 1 : -3) * dt / 2.2
    sp.current = Math.max(0, Math.min(1, sp.current))
    const e = ease(sp.current)
    if (sheet.current) { sheet.current.visible = sp.current > 0.01; sheet.current.scale.set(0.3 + 0.7 * e, 1, 0.3 + 0.7 * e) }
    if (pin.current) {
      const t = clock.elapsedTime
      const tx = s.rolling ? SHEET.x : rest[0], tz = s.rolling ? SHEET.z + Math.sin(t * 5) * 0.13 : rest[2]
      const ty = s.rolling ? Y + 0.04 : rest[1]
      const k = Math.min(1, dt * 6)
      pin.current.position.x += (tx - pin.current.position.x) * k
      pin.current.position.y += (ty - pin.current.position.y) * k
      pin.current.position.z += (tz - pin.current.position.z) * k
    }
  })
  return (
    <group>
      <group ref={sheet} position={[SHEET.x, Y, SHEET.z]} visible={false}>
        <RBox size={[0.66, 0.012, 0.44]} pos={[0, 0.006, 0]} color="#f2dfb3" rough={1} r={0.005} />
      </group>
      {!s.onTray && s.cuts.map((c, i) => {
        const [x, z] = sheetSlot(i)
        return <Cookie key={i} shape={c.shape} baked={false} index={i} born={c.at} pos={[x, Y + 0.012, z]} />
      })}
      <group ref={pin} position={rest}>
        <Cyl r={0.026} h={0.26} rot={[0, 0, Math.PI / 2]} color="#c99a5b" rough={0.6} />
        {[-1, 1].map((sx) => <Cyl key={sx} r={0.012} h={0.09} pos={[sx * 0.175, 0, 0]} rot={[0, 0, Math.PI / 2]} color="#a8743e" rough={0.6} />)}
      </group>
    </group>
  )
}

function Cutters({ s }) {
  const refs = useRef({})
  useFrame(() => {
    for (const shape of SHAPES) {
      const g = refs.current[shape]; if (!g) continue
      const k = s.lastCut && s.lastCut.shape === shape ? (performance.now() - s.lastCut.at) / 450 : 2
      g.position.y = k < 1 ? Y + Math.sin(k * Math.PI) * 0.1 : Y
    }
  })
  return SHAPES.map((shape) => (
    <group key={shape} ref={(el) => (refs.current[shape] = el)} position={[CUTTER_X[shape], Y, CUTTER_Z]}>
      <mesh geometry={cutterGeometry(shape, 0.1)}><meshStandardMaterial color="#cfd4d8" metalness={0.85} roughness={0.28} /></mesh>
      <RBox size={[0.06, 0.012, 0.014]} pos={[0, 0.032, 0]} color="#b3262d" rough={0.4} r={0.004} />
    </group>
  ))
}

/* ------------------------------------------------------------------ tray */
function Tray({ s }) {
  const g = useRef(), p = useRef(0)
  const from = [SPOTS.tray[0], Y + 0.009, SPOTS.tray[1]]
  useFrame((_, dt) => {
    p.current += ((s.trayInOven ? 1 : 0) - p.current) * 0 + Math.sign((s.trayInOven ? 1 : 0) - p.current) * Math.min(Math.abs((s.trayInOven ? 1 : 0) - p.current), dt / 1.3)
    const e = ease(p.current), gp = g.current
    if (!gp) return
    gp.position.set(from[0] + (OVEN.x - from[0]) * e, from[1] + (OVEN.y - from[1]) * e + Math.sin(Math.PI * e) * 0.3, from[2] + (OVEN.z - from[2]) * e)
    gp.rotation.y = e * 0.0
  })
  const total = s.cuts.length
  return (
    <group ref={g} position={from}>
      <RBox size={[0.46, 0.012, 0.33]} pos={[0, 0.006, 0]} color="#9fb3bd" metal={0.55} rough={0.4} r={0.004} />
      {[-1, 1].map((sz) => <RBox key={sz} size={[0.46, 0.022, 0.012]} pos={[0, 0.011, sz * 0.165]} color="#8aa0ab" metal={0.55} rough={0.4} r={0.003} />)}
      {[-1, 1].map((sx) => <RBox key={sx} size={[0.012, 0.022, 0.33]} pos={[sx * 0.23, 0.011, 0]} color="#8aa0ab" metal={0.55} rough={0.4} r={0.003} />)}
      {s.onTray && !s.plated && s.cuts.map((c, i) => {
        if (i < s.eaten) return null
        const [x, z] = traySlot(i)
        return <Cookie key={i} shape={c.shape} baked={s.baked} creamed={s.creamed} scale={0.8} index={i} pos={[x, 0.012, z]} />
      })}
    </group>
  )
}

/* ------------------------------------------ cream bottle + glass of milk */
function Extras({ s }) {
  const milk = useRef()
  useFrame((_, dt) => {
    if (!milk.current) return
    const target = Math.max(0.001, s.milk / 3)
    milk.current.scale.y += (target - milk.current.scale.y) * Math.min(1, dt * 6)
    milk.current.position.y = 0.004 + (0.085 * milk.current.scale.y) / 2
    milk.current.visible = s.milk > 0 || milk.current.scale.y > 0.02
  })
  return (
    <group>
      <group position={[SPOTS.cream[0], Y, SPOTS.cream[1]]}>
        <Cyl r={0.034} h={0.15} pos={[0, 0.075, 0]} color="#8fc7f0" rough={0.3} />
        <Cyl r={0.0345} h={0.06} pos={[0, 0.07, 0]} color="#fbd1de" rough={0.4} />
        <Cyl r={0.03} r2={0.034} h={0.025} pos={[0, 0.16, 0]} color="#e8e8ec" rough={0.4} />
        <mesh position={[0, 0.19, 0]}><coneGeometry args={[0.014, 0.04, 10]} /><meshStandardMaterial color="#d93a3a" roughness={0.4} /></mesh>
        <mesh position={[0, 0.083, 0.0346]}><planeGeometry args={[0.04, 0.022]} /><meshStandardMaterial map={useMemo(() => makeLabel('CREAM', '#fbd1de', '#5a2a3a'), [])} roughness={0.8} /></mesh>
      </group>
      {s.milkEver && (
        <group position={[SPOTS.glass[0], Y, SPOTS.glass[1]]}>
          <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.038, 0.032, 0.1, 18, 1, true]} /><meshStandardMaterial color="#dcecf5" transparent opacity={0.3} roughness={0.05} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.032, 16]} /><meshStandardMaterial color="#dcecf5" transparent opacity={0.5} /></mesh>
          <mesh ref={milk} position={[0, 0.045, 0]} scale={[1, 1, 1]}><cylinderGeometry args={[0.033, 0.0295, 0.085, 18]} /><meshStandardMaterial color="#fbfbf6" roughness={0.3} /></mesh>
        </group>
      )}
    </group>
  )
}

/* ------------------------------------------- greeting card standing on the table */
function GreetingCard() {
  const g = useRef()
  useFrame(({ clock }) => { if (g.current) g.current.position.y = Y + Math.sin(clock.elapsedTime * 2) * 0.002 })
  return (
    <group ref={g} position={[SPOTS.card[0], Y, SPOTS.card[1]]} rotation={[0, -0.5, 0]}>
      {/* folded card: two leaves leaning together */}
      <group position={[0, 0.0, -0.005]} rotation={[0.28, 0, 0]}><RBox size={[0.15, 0.1, 0.006]} pos={[0, 0.05, 0]} color="#b3262d" rough={0.5} r={0.002} /></group>
      <group position={[0, 0.0, 0.005]} rotation={[-0.28, 0, 0]}><RBox size={[0.15, 0.1, 0.006]} pos={[0, 0.05, 0]} color="#c9302f" rough={0.5} r={0.002} /></group>
      {/* gold star + heart on the cover */}
      <mesh position={[0, 0.058, 0.0125]} rotation={[-0.28, 0, 0]}>
        <circleGeometry args={[0.022, 5]} /><meshStandardMaterial color="#e0b252" metalness={0.8} roughness={0.3} />
      </mesh>
      <RBox size={[0.11, 0.004, 0.003]} pos={[0, 0.02, 0.0155]} rot={[-0.28, 0, 0]} color="#f4efe6" r={0.001} shadow={false} />
    </group>
  )
}

export default function CookieGame() {
  const s = useCookie()
  return (
    <group>
      {Object.entries(MODEL).map(([id, Model]) => <Hop key={id} id={id} added={s.added[id]}><Model /></Hop>)}
      <Bowl s={s} />
      <Mixer s={s} />
      <DoughArea s={s} />
      <Cutters s={s} />
      <Tray s={s} />
      <Extras s={s} />
      <GreetingCard />
    </group>
  )
}
