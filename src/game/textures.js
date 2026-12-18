import * as THREE from 'three'

// Deterministic pseudo-random so the floor looks the same on every load.
function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function toTexture(canvas, repeatX, repeatY, aniso = 8) {
  const t = new THREE.CanvasTexture(canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeatX, repeatY)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = aniso
  return t
}

// Chevron wood parquet floor, drawn procedurally (no image files needed).
export function makeParquet(repeatX = 4, repeatY = 3.4) {
  const S = 1024, w = 64, T = 128, n = 4
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  const rand = rng(7)
  g.fillStyle = '#2a1608'; g.fillRect(0, 0, S, S)
  const period = 2 * n * w
  const f = (x) => {
    const m = ((x % period) + period) % period
    return m < n * w ? m : period - m
  }
  const rows = S / T
  for (let r = -1; r <= rows; r++) {
    for (let x = 0; x < S; x += w) {
      const y0 = f(x) + r * T - 128
      const y1 = f(x + w) + r * T - 128
      const hue = 26 + rand() * 6
      const sat = 48 + rand() * 12
      const lit = 25 + rand() * 11
      g.fillStyle = `hsl(${hue} ${sat}% ${lit}%)`
      g.beginPath()
      g.moveTo(x, y0); g.lineTo(x + w, y1)
      g.lineTo(x + w, y1 + T - 4); g.lineTo(x, y0 + T - 4)
      g.closePath(); g.fill()
      // grain
      g.strokeStyle = `hsla(${hue} ${sat}% ${lit - 9}% / .35)`
      g.lineWidth = 1
      for (let k = 0; k < 7; k++) {
        const t = 0.1 + rand() * 0.8
        g.beginPath()
        g.moveTo(x + 2, y0 + (y1 - y0) * 0 + t * T)
        g.lineTo(x + w - 2, y1 + t * T + (rand() - 0.5) * 4)
        g.stroke()
      }
      g.strokeStyle = 'rgba(20,10,3,.7)'; g.lineWidth = 2
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + T - 4); g.stroke()
    }
  }
  return toTexture(c, repeatX, repeatY)
}

// Warm off-white painted wall with faint roller texture.
export function makeWall(repeatX = 3, repeatY = 1.5) {
  const S = 512
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#efe5d3'; g.fillRect(0, 0, S, S)
  const rand = rng(21)
  for (let i = 0; i < 9000; i++) {
    const a = rand() * 0.05
    g.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(120,95,60,${a})`
    g.fillRect(rand() * S, rand() * S, 2 + rand() * 6, 1 + rand() * 2)
  }
  return toTexture(c, repeatX, repeatY, 4)
}

// Dark beam / trim wood.
export function makeWood(repeatX = 1, repeatY = 1) {
  const W = 512, H = 128
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#6e4626'; g.fillRect(0, 0, W, H)
  const rand = rng(99)
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(${20 + rand() * 40},${10 + rand() * 20},5,${0.2 + rand() * 0.3})`
    g.lineWidth = 1 + rand() * 2
    const y = rand() * H
    g.beginPath(); g.moveTo(0, y)
    g.bezierCurveTo(W * 0.3, y + (rand() - 0.5) * 10, W * 0.6, y + (rand() - 0.5) * 10, W, y + (rand() - 0.5) * 6)
    g.stroke()
  }
  return toTexture(c, repeatX, repeatY, 4)
}

// Night sky with soft snowfall, shown through the window.
export function makeNightWindow() {
  const W = 256, H = 256
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#0a1330'); grad.addColorStop(0.7, '#1b2f5c'); grad.addColorStop(1, '#dfe9ff')
  g.fillStyle = grad; g.fillRect(0, 0, W, H)
  const rand = rng(5)
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(255,255,255,${0.4 + rand() * 0.6})`
    g.beginPath(); g.arc(rand() * W, rand() * H * 0.85, 0.8 + rand() * 1.8, 0, 7); g.fill()
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}

/* ---------- additions for the furnished room ---------- */
const fabricCache = {}
// Velvet / wool style fabric: base colour plus fine fibre noise.
export function makeFabric(hex, repeat = 2) {
  const key = hex + repeat
  if (fabricCache[key]) return fabricCache[key]
  const S = 128
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = hex; g.fillRect(0, 0, S, S)
  const rand = rng(hex.charCodeAt(1) * 31 + hex.charCodeAt(3))
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'
    g.fillRect(rand() * S, rand() * S, 1 + rand() * 2, 1)
  }
  return (fabricCache[key] = toTexture(c, repeat, repeat, 4))
}

// Red / green tartan, used for the rug and blankets.
export function makeTartan(repeatX = 3, repeatY = 2.2) {
  const S = 256
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#8c1d23'; g.fillRect(0, 0, S, S)
  const bands = [[0, 40, 'rgba(31,90,58,.85)'], [70, 16, 'rgba(10,18,38,.8)'], [120, 6, 'rgba(224,178,82,.9)'], [150, 40, 'rgba(31,90,58,.85)'], [210, 10, 'rgba(243,231,208,.85)']]
  for (const [p, w, col] of bands) { g.fillStyle = col; g.fillRect(p, 0, w, S); g.fillRect(0, p, S, w) }
  const rand = rng(3)
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(0,0,0,${rand() * 0.08})`; g.fillRect(rand() * S, rand() * S, 1, 2) }
  return toTexture(c, repeatX, repeatY, 8)
}

// Painted winter scenes for the picture frames (three variants).
export function makeArt(variant = 0) {
  const W = 256, H = 320
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  const skies = [['#16264a', '#e8b5a0'], ['#2b3a67', '#f3d9b0'], ['#0e2a3a', '#9fc9d8']]
  const [top, bot] = skies[variant % 3]
  const grad = g.createLinearGradient(0, 0, 0, H * 0.7); grad.addColorStop(0, top); grad.addColorStop(1, bot)
  g.fillStyle = grad; g.fillRect(0, 0, W, H)
  g.fillStyle = '#eef3ff'
  g.beginPath(); g.moveTo(0, H * 0.7); g.quadraticCurveTo(W * 0.4, H * 0.6, W, H * 0.72); g.lineTo(W, H); g.lineTo(0, H); g.fill()
  const rand = rng(40 + variant)
  const pine = (x, y, s) => {
    g.fillStyle = '#12301f'
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x, y - s * (1.2 - i * 0.28)); g.lineTo(x - s * (0.35 + i * 0.12), y - s * (0.8 - i * 0.28)); g.lineTo(x + s * (0.35 + i * 0.12), y - s * (0.8 - i * 0.28)); g.fill() }
  }
  for (let i = 0; i < 6; i++) pine(30 + rand() * 200, H * (0.68 + rand() * 0.22), 40 + rand() * 40)
  if (variant !== 1) { // cabin with a lit window
    g.fillStyle = '#4a2c14'; g.fillRect(100, H * 0.62, 56, 36)
    g.fillStyle = '#b3262d'; g.beginPath(); g.moveTo(94, H * 0.62); g.lineTo(128, H * 0.62 - 26); g.lineTo(162, H * 0.62); g.fill()
    g.fillStyle = '#ffd27a'; g.fillRect(116, H * 0.62 + 10, 14, 14)
  } else { // moon
    g.fillStyle = '#fff6dd'; g.beginPath(); g.arc(190, 70, 24, 0, 7); g.fill()
  }
  for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(rand() * W, rand() * H, 0.8 + rand() * 1.6, 0, 7); g.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}

// Brick for the fireplace.
export function makeBrick() {
  const S = 256
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#d8c9b0'; g.fillRect(0, 0, S, S)
  const rand = rng(11)
  const bw = 64, bh = 32
  for (let r = 0; r < S / bh; r++) {
    for (let x = -bw; x < S + bw; x += bw) {
      const ox = (r % 2) * (bw / 2)
      const h = 12 + rand() * 8, s = 38 + rand() * 12, l = 38 + rand() * 12
      g.fillStyle = `hsl(${h} ${s}% ${l}%)`
      g.fillRect(x + ox + 2, r * bh + 2, bw - 4, bh - 4)
      for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(0,0,0,${rand() * 0.12})`; g.fillRect(x + ox + 2 + rand() * (bw - 4), r * bh + 2 + rand() * (bh - 4), 2, 2) }
    }
  }
  return toTexture(c, 1, 1, 8)
}

// Animated "Christmas movie" for the TV: snowy cabin, falling snow, twinkling window.
export function makeTV() {
  const W = 512, H = 288
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  const flakes = Array.from({ length: 140 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % H, s: 0.6 + ((i * 13) % 10) / 6, v: 0.4 + ((i * 7) % 10) / 8 }))
  const draw = (time) => {
    const grad = g.createLinearGradient(0, 0, 0, H)
    grad.addColorStop(0, '#0b1633'); grad.addColorStop(0.6, '#2a3f78'); grad.addColorStop(1, '#f1c9a0')
    g.fillStyle = grad; g.fillRect(0, 0, W, H)
    g.fillStyle = '#fff6dd'; g.beginPath(); g.arc(400, 60, 20, 0, 7); g.fill()
    g.fillStyle = '#e9efff'
    g.beginPath(); g.moveTo(0, 200); g.quadraticCurveTo(200, 160, W, 205); g.lineTo(W, H); g.lineTo(0, H); g.fill()
    const pine = (x, y, s) => { g.fillStyle = '#0f2a1b'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x, y - s * (1.2 - i * 0.28)); g.lineTo(x - s * (0.35 + i * 0.12), y - s * (0.8 - i * 0.28)); g.lineTo(x + s * (0.35 + i * 0.12), y - s * (0.8 - i * 0.28)); g.fill() } }
    ;[40, 90, 420, 470, 380].forEach((x, i) => pine(x, 235 + (i % 2) * 14, 55 + (i % 3) * 8))
    g.fillStyle = '#3a2210'; g.fillRect(200, 170, 110, 60)
    g.fillStyle = '#b3262d'; g.beginPath(); g.moveTo(190, 170); g.lineTo(255, 120); g.lineTo(320, 170); g.fill()
    const glow = 0.8 + 0.2 * Math.sin(time * 5)
    g.fillStyle = `rgba(255,205,120,${glow})`; g.fillRect(225, 188, 28, 26); g.fillRect(268, 188, 28, 26)
    for (const f of flakes) {
      f.y += f.v; f.x += Math.sin((f.y + f.s * 40) / 22) * 0.35
      if (f.y > H) { f.y = -4; f.x = Math.random() * W }
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(f.x, f.y, f.s, 0, 7); g.fill()
    }
    tex.needsUpdate = true
  }
  draw(0)
  return { tex, draw }
}

// Window view: night sky, pines, falling snow. Redrawn a few times a second.
export function makeWindowView() {
  const W = 256, H = 256
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  const rand = rng(5)
  const stars = Array.from({ length: 50 }, () => [rand() * W, rand() * H * 0.5, 0.6 + rand() * 1.2])
  const flakes = Array.from({ length: 110 }, () => ({ x: rand() * W, y: rand() * H, s: 0.8 + rand() * 1.8, v: 0.5 + rand() * 1.2 }))
  const draw = () => {
    const grad = g.createLinearGradient(0, 0, 0, H)
    grad.addColorStop(0, '#0a1330'); grad.addColorStop(0.65, '#1b2f5c'); grad.addColorStop(1, '#dfe9ff')
    g.fillStyle = grad; g.fillRect(0, 0, W, H)
    for (const [x, y, r] of stars) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
    g.fillStyle = '#0d2417'
    for (const px of [20, 70, 190, 235]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(px, 150 + i * 14 - 50); g.lineTo(px - 26 - i * 6, 180 + i * 14 - 40); g.lineTo(px + 26 + i * 6, 180 + i * 14 - 40); g.fill() }
    g.fillStyle = '#eaf1ff'; g.fillRect(0, 215, W, 41)
    for (const f of flakes) {
      f.y += f.v; f.x += Math.sin((f.y + f.s * 30) / 18) * 0.4
      if (f.y > H) { f.y = -4; f.x = Math.random() * W }
      g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(f.x, f.y, f.s, 0, 7); g.fill()
    }
    tex.needsUpdate = true
  }
  draw()
  return { tex, draw }
}

/* ---------- kitchen textures ---------- */
// Red and cream checkered tiles (each texture repeat = 2x2 squares).
export function makeCheckerFloor(repeat = 5) {
  const S = 256
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  const rand = rng(17)
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    g.fillStyle = (i + j) % 2 ? '#f1e7d2' : '#b3262d'
    g.fillRect(i * 128, j * 128, 128, 128)
    for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(0,0,0,${rand() * 0.05})`; g.fillRect(i * 128 + rand() * 128, j * 128 + rand() * 128, 2, 2) }
  }
  g.strokeStyle = 'rgba(60,40,30,.55)'; g.lineWidth = 3
  g.strokeRect(0, 0, S, S); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, S); g.moveTo(0, 128); g.lineTo(S, 128); g.stroke()
  return toTexture(c, repeat, repeat, 8)
}

// Pine-green wall with little snowflakes, like the reference picture.
export function makeKitchenWall(repeatX = 3, repeatY = 1.4) {
  const S = 256
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#3d7a56'; g.fillRect(0, 0, S, S)
  const rand = rng(33)
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${rand() * 0.04})`; g.fillRect(rand() * S, rand() * S, 2, 2) }
  g.strokeStyle = 'rgba(243,231,208,.5)'; g.lineWidth = 2
  for (const [x, y, r] of [[40, 40, 9], [168, 90, 8], [96, 180, 10], [220, 200, 7], [210, 30, 6], [30, 140, 6]]) {
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke() }
  }
  return toTexture(c, repeatX, repeatY, 4)
}

// Red / green / cream diamond tile for the back-splash.
export function makeTileSplash(repeatX = 8, repeatY = 1.4) {
  const S = 128
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#f1e7d2'; g.fillRect(0, 0, S, S)
  const d = (cx, cy, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy - 32); g.lineTo(cx + 32, cy); g.lineTo(cx, cy + 32); g.lineTo(cx - 32, cy); g.fill() }
  d(32, 32, '#b3262d'); d(96, 96, '#b3262d'); d(96, 32, '#1f5a3a'); d(32, 96, '#1f5a3a')
  g.strokeStyle = 'rgba(80,60,40,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, S, S)
  return toTexture(c, repeatX, repeatY, 4)
}

// Red & cream gingham cloth (jar lids, table runner).
export function makeGingham(col = '#b3262d', repeat = 2) {
  const S = 64
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#f4efe6'; g.fillRect(0, 0, S, S)
  g.fillStyle = col; g.globalAlpha = 0.55; g.fillRect(0, 0, S, S / 2); g.fillRect(0, 0, S / 2, S)
  g.globalAlpha = 1
  return toTexture(c, repeat, repeat, 4)
}

// Small text label for jars and cartons.
export function makeLabel(text, bg = '#f4efe6', fg = '#2a1e14') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96
  const g = c.getContext('2d')
  g.fillStyle = bg; g.fillRect(0, 0, 256, 96)
  g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(6, 6, 244, 84)
  g.fillStyle = fg; g.font = 'bold 52px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(text, 128, 52)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
