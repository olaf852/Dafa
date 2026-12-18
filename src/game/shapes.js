import * as THREE from 'three'

// Outlines (unit box, y up) of the cookie shapes.
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2))
export const OUTLINES = {
  circle: ring(36, (a) => [Math.cos(a) * 0.5, Math.sin(a) * 0.5]),
  star: ring(10, (a) => { const k = Math.round((a / (Math.PI * 2)) * 10); const r = k % 2 ? 0.21 : 0.52; const b = a + Math.PI / 2; return [Math.cos(b) * r, Math.sin(b) * r - 0.02] }),
  heart: ring(48, (t) => [(16 * Math.sin(t) ** 3) / 36, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 6) / 30]),
  tree: [[0, 0.5], [0.18, 0.2], [0.1, 0.2], [0.26, -0.08], [0.16, -0.08], [0.38, -0.36], [0.08, -0.36], [0.08, -0.5], [-0.08, -0.5], [-0.08, -0.36], [-0.38, -0.36], [-0.16, -0.08], [-0.26, -0.08], [-0.1, 0.2], [-0.18, 0.2]],
  man: [[-0.07, 0.22], [-0.13, 0.25], [-0.15, 0.33], [-0.12, 0.42], [-0.06, 0.47], [0, 0.48], [0.06, 0.47], [0.12, 0.42], [0.15, 0.33], [0.13, 0.25], [0.07, 0.22],
    [0.2, 0.2], [0.42, 0.22], [0.46, 0.14], [0.4, 0.07], [0.22, 0.04], [0.16, 0.0], [0.2, -0.2], [0.26, -0.42], [0.2, -0.48], [0.1, -0.45], [0.04, -0.28],
    [0, -0.22], [-0.04, -0.28], [-0.1, -0.45], [-0.2, -0.48], [-0.26, -0.42], [-0.2, -0.2], [-0.16, 0.0], [-0.22, 0.04], [-0.4, 0.07], [-0.46, 0.14], [-0.42, 0.22], [-0.2, 0.2]],
}

const path = (pts, k = 1) => {
  const s = new THREE.Shape()
  pts.forEach(([x, y], i) => (i ? s.lineTo(x * k, y * k) : s.moveTo(x * k, y * k)))
  s.closePath()
  return s
}

const cache = {}
const flatten = (g, size) => {
  g.scale(size, size, size)
  g.rotateX(-Math.PI / 2)          // extrusion now points up (+y); the shape's "up" points away from the player
  g.computeBoundingBox()
  g.translate(0, -g.boundingBox.min.y, 0)
  return g
}

export function cookieGeometry(name, size = 0.125) {
  const key = 'c' + name + size
  if (!cache[key]) {
    const g = new THREE.ExtrudeGeometry(path(OUTLINES[name]), { depth: 0.09, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 2, curveSegments: 6 })
    cache[key] = flatten(g, size)
  }
  return cache[key]
}

export function cutterGeometry(name, size = 0.11) {
  const key = 't' + name + size
  if (!cache[key]) {
    const shape = path(OUTLINES[name], 1.06)
    shape.holes.push(path(OUTLINES[name], 0.93))
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false })
    cache[key] = flatten(g, size)
  }
  return cache[key]
}
