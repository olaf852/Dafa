// Tiny sound engine built on the Web Audio API.
// Every effect is synthesised in code, so there are no files to download.
// To use real recordings later, put MP3s in /public/audio and call playFile().
let ctx
let master

export function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.8
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function noiseBuffer(c, seconds = 1) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}

// Old wooden door: latch click, then a slow creak, then a soft thud against the wall.
export function doorOpen() {
  const c = getCtx()
  const t = c.currentTime

  // latch
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.2)
  const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2400; nf.Q.value = 3
  const ng = c.createGain(); env(ng, t, 0.003, 0.5, 0.06)
  n.connect(nf).connect(ng).connect(master); n.start(t); n.stop(t + 0.2)

  // creak: sawtooth sweeping through a resonant filter, with wobble
  const o = c.createOscillator(); o.type = 'sawtooth'
  o.frequency.setValueAtTime(95, t + 0.15)
  o.frequency.linearRampToValueAtTime(150, t + 1.0)
  o.frequency.linearRampToValueAtTime(110, t + 2.0)
  const lfo = c.createOscillator(); lfo.frequency.value = 13
  const lfoG = c.createGain(); lfoG.gain.value = 14
  lfo.connect(lfoG).connect(o.frequency)
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 9
  f.frequency.setValueAtTime(700, t + 0.15)
  f.frequency.linearRampToValueAtTime(1500, t + 1.1)
  f.frequency.linearRampToValueAtTime(900, t + 2.0)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t + 0.15)
  g.gain.linearRampToValueAtTime(0.22, t + 0.5)
  g.gain.linearRampToValueAtTime(0.16, t + 1.5)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
  o.connect(f).connect(g).connect(master)
  o.start(t + 0.15); lfo.start(t + 0.15); o.stop(t + 2.3); lfo.stop(t + 2.3)

  // soft thud at the end
  const th = c.createOscillator(); th.type = 'sine'
  th.frequency.setValueAtTime(90, t + 2.2); th.frequency.exponentialRampToValueAtTime(40, t + 2.5)
  const tg = c.createGain(); env(tg, t + 2.2, 0.01, 0.35, 0.3)
  th.connect(tg).connect(master); th.start(t + 2.2); th.stop(t + 2.7)
}

export function switchClick() {
  const c = getCtx(); const t = c.currentTime
  for (const [dt, fr] of [[0, 1800], [0.07, 1200]]) {
    const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.1)
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = 5
    const g = c.createGain(); env(g, t + dt, 0.002, 0.6, 0.04)
    n.connect(f).connect(g).connect(master); n.start(t + dt); n.stop(t + dt + 0.1)
  }
  // faint electric hum bloom as the bulb warms up
  const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 120
  const g = c.createGain(); env(g, t + 0.1, 0.1, 0.05, 0.6)
  o.connect(g).connect(master); o.start(t + 0.1); o.stop(t + 1)
}

// One footstep on a wooden floor.
export function footstep() {
  const c = getCtx(); const t = c.currentTime
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.2)
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 450 + Math.random() * 150
  const g = c.createGain(); env(g, t, 0.004, 0.22, 0.11)
  n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + 0.2)
  const o = c.createOscillator(); o.type = 'sine'
  o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.1)
  const og = c.createGain(); env(og, t, 0.004, 0.15, 0.1)
  o.connect(og).connect(master); o.start(t); o.stop(t + 0.15)
}

// Play a real audio file from /public/audio (for later phases).
export async function playFile(name, volume = 1) {
  const c = getCtx()
  const res = await fetch(`/audio/${name}`)
  const buf = await c.decodeAudioData(await res.arrayBuffer())
  const src = c.createBufferSource(); src.buffer = buf
  const g = c.createGain(); g.gain.value = volume
  src.connect(g).connect(master); src.start()
  return src
}

/* ------------------------------------------------------------------ *
 *  Radio: three public-domain Christmas songs played by a music-box
 *  synth, filtered to sound like a small old radio.
 * ------------------------------------------------------------------ */
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
function freq(n) {
  const m = /^([A-G])(#?)(\d)$/.exec(n)
  const semis = SEMI[m[1]] + (m[2] ? 1 : 0) + (parseInt(m[3], 10) - 4) * 12 - 9 // from A4
  return 440 * Math.pow(2, semis / 12)
}
export const SONGS = [
  {
    name: 'Jingle Bells', beat: 0.3,
    notes: [['E4',1],['E4',1],['E4',2],['E4',1],['E4',1],['E4',2],['E4',1],['G4',1],['C4',1.5],['D4',.5],['E4',4],
            ['F4',1],['F4',1],['F4',1.5],['F4',.5],['F4',1],['E4',1],['E4',1],['E4',.5],['E4',.5],['E4',1],['D4',1],['D4',1],['E4',1],['D4',2],['G4',2]],
  },
  {
    name: 'Silent Night', beat: 0.36,
    notes: [['G4',1.5],['A4',.5],['G4',1],['E4',3],['G4',1.5],['A4',.5],['G4',1],['E4',3],['D5',2],['D5',1],['B4',3],['C5',2],['C5',1],['G4',3],
            ['A4',2],['A4',1],['C5',1.5],['B4',.5],['A4',1],['G4',1.5],['A4',.5],['G4',1],['E4',3],['A4',2],['A4',1],['C5',1.5],['B4',.5],['A4',1],['G4',1.5],['A4',.5],['G4',1],['E4',3],
            ['D5',2],['D5',1],['F5',1.5],['D5',.5],['B4',1],['C5',3],['E5',3],['C5',1],['G4',1],['E4',1],['G4',1.5],['F4',.5],['D4',1],['C4',3]],
  },
  {
    name: 'We Wish You a Merry Christmas', beat: 0.4,
    notes: [['D4',1],['G4',1],['G4',.5],['A4',.5],['G4',.5],['F#4',.5],['E4',1],['E4',1],['E4',1],['A4',1],['A4',.5],['B4',.5],['A4',.5],['G4',.5],['F#4',1],['D4',1],['D4',1],
            ['B4',1],['B4',.5],['C5',.5],['B4',.5],['A4',.5],['G4',1],['E4',1],['D4',.5],['D4',.5],['E4',1],['A4',1],['F#4',1],['G4',3]],
  },
]

let radio = null
function bell(c, out, f, t, dur, vol) {
  for (const [mult, v, d] of [[1, 1, 1], [2, 0.35, 0.6], [3.01, 0.12, 0.35]]) {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * mult
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol * v, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * d + 0.25)
    o.connect(g).connect(out); o.start(t); o.stop(t + dur * d + 0.3)
  }
}

export function startRadio(index) {
  stopRadio()
  const c = getCtx()
  const song = SONGS[index % SONGS.length]
  const out = c.createGain(); out.gain.value = 0.0001
  out.gain.exponentialRampToValueAtTime(0.9, c.currentTime + 0.4)
  // small-speaker colour
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200
  out.connect(hp).connect(lp).connect(master)
  // faint tuning static
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 2); n.loop = true
  const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 3000
  const ng = c.createGain(); ng.gain.value = 0.012
  n.connect(nf).connect(ng).connect(out); n.start()

  const state = { out, n, timer: null, stopped: false, index }
  const total = song.notes.reduce((s, [, b]) => s + b, 0) * song.beat

  const schedule = () => {
    if (state.stopped) return
    let t = c.currentTime + 0.15
    for (const [name, beats] of song.notes) {
      const dur = beats * song.beat
      bell(c, out, freq(name), t, dur, 0.17)
      t += dur
    }
    state.timer = setTimeout(schedule, (total + 1.6) * 1000)
  }
  schedule()
  radio = state
  return song.name
}

export function stopRadio() {
  if (!radio) return
  const r = radio; radio = null; r.stopped = true
  clearTimeout(r.timer)
  const c = getCtx()
  r.out.gain.cancelScheduledValues(c.currentTime)
  r.out.gain.setValueAtTime(r.out.gain.value, c.currentTime)
  r.out.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.25)
  setTimeout(() => { try { r.n.stop() } catch {} }, 400)
}

/* ------------------------------------------------------------------ *
 *  Fireplace: low rumble plus random crackles.
 * ------------------------------------------------------------------ */
let fire = null
export function startFire() {
  if (fire) return
  const c = getCtx()
  const out = c.createGain(); out.gain.value = 0.0001
  out.gain.exponentialRampToValueAtTime(0.55, c.currentTime + 2)
  out.connect(master)
  const rumble = c.createBufferSource(); rumble.buffer = noiseBuffer(c, 3); rumble.loop = true
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380
  const rg = c.createGain(); rg.gain.value = 0.28
  rumble.connect(lp).connect(rg).connect(out); rumble.start()
  const timer = setInterval(() => {
    const t = c.currentTime
    const pops = 1 + Math.floor(Math.random() * 3)
    for (let i = 0; i < pops; i++) {
      const s = c.createBufferSource(); s.buffer = noiseBuffer(c, 0.1)
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500 + Math.random() * 2500
      const g = c.createGain(); env(g, t + i * 0.04, 0.001, 0.25 * Math.random() + 0.05, 0.02 + Math.random() * 0.03)
      s.connect(f).connect(g).connect(out); s.start(t + i * 0.04); s.stop(t + i * 0.04 + 0.1)
    }
  }, 380)
  fire = { out, rumble, timer }
}

// Soft camera-shutter style click when a photo is hung on the tree.
export function photoPop() {
  const c = getCtx(); const t = c.currentTime
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.15)
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 2
  const g = c.createGain(); env(g, t, 0.003, 0.4, 0.05)
  n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + 0.15)
  for (const [dt, fr] of [[0.08, 880], [0.16, 1318]]) bell(c, master, fr, t + dt, 0.3, 0.12)
}

/* ------------------------------------------------------------------ *
 *  Kitchen sounds (all synthesised)
 * ------------------------------------------------------------------ */
export function pop() {
  const c = getCtx(); const t = c.currentTime
  const o = c.createOscillator(); o.type = 'sine'
  o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.12)
  const g = c.createGain(); env(g, t, 0.005, 0.35, 0.12)
  o.connect(g).connect(master); o.start(t); o.stop(t + 0.2)
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.1)
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900
  const ng = c.createGain(); env(ng, t + 0.05, 0.003, 0.25, 0.08)
  n.connect(f).connect(ng).connect(master); n.start(t + 0.05); n.stop(t + 0.2)
}

export function mixerBuzz(seconds = 3) {
  const c = getCtx(); const t = c.currentTime
  const o = c.createOscillator(); o.type = 'sawtooth'
  o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(190, t + 0.5)
  o.frequency.setValueAtTime(190, t + seconds - 0.4); o.frequency.linearRampToValueAtTime(60, t + seconds)
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.14, t + 0.15); g.gain.setValueAtTime(0.14, t + seconds - 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  const lfo = c.createOscillator(); lfo.frequency.value = 24
  const lg = c.createGain(); lg.gain.value = 0.05; lfo.connect(lg).connect(g.gain)
  o.connect(f).connect(g).connect(master)
  o.start(t); lfo.start(t); o.stop(t + seconds + 0.1); lfo.stop(t + seconds + 0.1)
}

export function rollSwish(seconds = 2.2) {
  const c = getCtx(); const t = c.currentTime
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, seconds + 0.2)
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 0.7
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t)
  for (let i = 0; i < 4; i++) {
    const a = t + (i / 4) * seconds
    g.gain.linearRampToValueAtTime(0.16, a + seconds / 8)
    g.gain.linearRampToValueAtTime(0.03, a + seconds / 4 - 0.02)
  }
  g.gain.linearRampToValueAtTime(0.0001, t + seconds)
  n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + seconds + 0.2)
}

export function stamp() {
  const c = getCtx(); const t = c.currentTime
  const o = c.createOscillator(); o.type = 'triangle'
  o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.1)
  const g = c.createGain(); env(g, t, 0.004, 0.4, 0.12)
  o.connect(g).connect(master); o.start(t); o.stop(t + 0.2)
}

export function ovenClunk() {
  const c = getCtx(); const t = c.currentTime
  for (const [dt, f0] of [[0, 140], [0.12, 100]]) {
    const o = c.createOscillator(); o.type = 'square'
    o.frequency.setValueAtTime(f0, t + dt); o.frequency.exponentialRampToValueAtTime(f0 / 2, t + dt + 0.15)
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500
    const g = c.createGain(); env(g, t + dt, 0.004, 0.3, 0.16)
    o.connect(lp).connect(g).connect(master); o.start(t + dt); o.stop(t + dt + 0.25)
  }
}

// Gentle sizzle while the cookies bake. Returns a stop() function.
export function sizzle(seconds = 12) {
  const c = getCtx(); const t = c.currentTime
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 2); n.loop = true
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3500
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.05, t + 1); g.gain.setValueAtTime(0.05, t + seconds - 1)
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + seconds + 0.1)
}

// Oven timer "ding!"
export function ding() {
  const c = getCtx(); const t = c.currentTime
  for (let i = 0; i < 3; i++) bell(c, master, 1568, t + i * 0.5, 1.2, 0.22)
  for (let i = 0; i < 3; i++) bell(c, master, 2093, t + i * 0.5 + 0.02, 0.8, 0.08)
}

export function crunch() {
  const c = getCtx(); const t = c.currentTime
  for (let i = 0; i < 4; i++) {
    const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.1)
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1500; f.Q.value = 1.2
    const g = c.createGain(); env(g, t + i * 0.07, 0.002, 0.3, 0.04)
    n.connect(f).connect(g).connect(master); n.start(t + i * 0.07); n.stop(t + i * 0.07 + 0.1)
  }
}

export function pour() {
  const c = getCtx(); const t = c.currentTime
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 1.6)
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1800, t + 1.4); f.Q.value = 2
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12, t + 0.2); g.gain.linearRampToValueAtTime(0.0001, t + 1.5)
  n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + 1.6)
}

export function gulp() {
  const c = getCtx(); const t = c.currentTime
  for (const dt of [0, 0.28]) {
    const o = c.createOscillator(); o.type = 'sine'
    o.frequency.setValueAtTime(220, t + dt); o.frequency.exponentialRampToValueAtTime(120, t + dt + 0.15)
    const g = c.createGain(); env(g, t + dt, 0.01, 0.25, 0.15)
    o.connect(g).connect(master); o.start(t + dt); o.stop(t + dt + 0.3)
  }
}

export function creamSpray() {
  const c = getCtx(); const t = c.currentTime
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.7)
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500
  const g = c.createGain(); env(g, t, 0.03, 0.18, 0.5)
  n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + 0.7)
}

// Door closing: short creak, then a solid thud.
export function doorClose() {
  const c = getCtx(); const t = c.currentTime
  const o = c.createOscillator(); o.type = 'sawtooth'
  o.frequency.setValueAtTime(140, t); o.frequency.linearRampToValueAtTime(95, t + 0.6)
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 8
  f.frequency.setValueAtTime(1300, t); f.frequency.linearRampToValueAtTime(800, t + 0.6)
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.13, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7)
  o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 0.8)
  const th = c.createOscillator(); th.type = 'sine'
  th.frequency.setValueAtTime(100, t + 0.62); th.frequency.exponentialRampToValueAtTime(40, t + 0.9)
  const tg = c.createGain(); env(tg, t + 0.62, 0.008, 0.45, 0.3)
  th.connect(tg).connect(master); th.start(t + 0.62); th.stop(t + 1)
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 0.2)
  const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2200; nf.Q.value = 3
  const ng = c.createGain(); env(ng, t + 0.62, 0.003, 0.3, 0.05)
  n.connect(nf).connect(ng).connect(master); n.start(t + 0.62); n.stop(t + 0.85)
}
