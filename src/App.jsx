import { useEffect, useRef, useState, useCallback } from 'react'
import * as THREE from 'three'
import { STRINGS } from './i18n'
import { world } from './input'
import { getCtx, photoPop, stopRadio, switchClick } from './audio'
import Game from './game/Game'
import Register from './screens/Register'
import Story from './screens/Story'
import HUD from './ui/HUD'
import TouchControls from './ui/Touch'
import { CardPanel, TVPanel } from './ui/Panels'

const MAX_PHOTOS = 12

// Crops any image to a square and turns it into a texture for the tree.
function imageToTexture(img) {
  const S = 1024
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  const side = Math.min(img.width, img.height)
  g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// screen flow: register -> story (black screen + door) -> play
export default function App() {
  const [player, setPlayer] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cookie-player')) } catch { return null }
  })
  const [lang, setLang] = useState(player?.lang || 'ar')
  const [screen, setScreen] = useState('register')
  const [target, setTarget] = useState(null)
  const [arrived, setArrived] = useState(false)
  const [tick, setTick] = useState(0)
  const [photos, setPhotos] = useState([])
  const [toast, setToast] = useState('')
  const [panel, setPanel] = useState(null)      // null | 'card' | 'tv'
  const [videoSrc, setVideoSrc] = useState('')
  const [tvPaused, setTvPaused] = useState(false)
  const doorRef = useRef()
  const fileRef = useRef()
  const toastTimer = useRef()
  const t = STRINGS[lang]

  world.t = t // hotspot actions read the current language from here

  useEffect(() => {
    document.documentElement.dir = t.dir
    document.documentElement.lang = lang
  }, [lang, t.dir])

  const showToast = useCallback((msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3200)
  }, [])

  useEffect(() => {
    world.toast = showToast
    world.notify = () => setTick((n) => n + 1)
    world.pickPhoto = () => {
      document.exitPointerLock?.()
      fileRef.current?.click()
    }
    return () => { world.toast = world.notify = world.pickPhoto = null }
  }, [showToast])

  const openPanel = useCallback((name) => {
    world.paused = true
    document.exitPointerLock?.()
    setPanel(name)
  }, [])
  const closePanel = useCallback(() => { world.paused = false; setPanel(null) }, [])
  const playVideo = useCallback((src) => {
    if (world.radio >= 0) { world.radio = -1; stopRadio() }
    world.tvOn = true; world.hasVideo = true
    setTvPaused(false)
    setVideoSrc(src)
    world.paused = false
    setPanel(null)          // close the remote so you see the video on the TV
  }, [])
  const togglePause = useCallback(() => {
    setTvPaused((p) => { world.tvCommand?.(p ? 'playVideo' : 'pauseVideo'); return !p })
  }, [])
  const stopTv = useCallback(() => {
    world.tvOn = false; world.hasVideo = false
    setVideoSrc('')
    switchClick()
    closePanel()
  }, [closePanel])
  useEffect(() => { world.openPanel = openPanel; return () => { world.openPanel = null } }, [openPanel])

  const onFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const tex = imageToTexture(img)
      URL.revokeObjectURL(url)
      setPhotos((p) => [...p, tex].slice(-MAX_PHOTOS))
      photoPop()
      showToast(world.t.photoAdded)
    }
    img.onerror = () => { URL.revokeObjectURL(url); showToast(world.t.photoError) }
    img.src = url
  }

  const onRegister = (p) => {
    localStorage.setItem('cookie-player', JSON.stringify(p))
    setPlayer(p)
    setLang(p.lang)
    getCtx() // unlock audio on this user gesture
    setScreen('story')
  }

  const onOpenDoor = () => {
    world.startArrival?.()
    setTimeout(() => setScreen('play'), 2600)
  }

  const handleUse = useCallback(() => { world.use?.() }, [])
  const onTarget = useCallback((id) => setTarget(id), [])
  const onArrived = useCallback(() => setArrived(true), [])

  return (
    <div className="app">
      <div id="tv-layer" className="tv-layer" />
      {screen !== 'register' && (
        <>
          <Game doorRef={doorRef} onTarget={onTarget} onArrived={onArrived} photos={photos} videoSrc={videoSrc} />
          {world.isTouch && arrived && <TouchControls />}
        </>
      )}
      {screen === 'register' && (
        <Register lang={lang} setLang={setLang} initial={player} onDone={onRegister} />
      )}
      {(screen === 'story' || screen === 'play') && (
        <Story t={t} name={player?.name || ''} leaving={screen === 'play'} onOpen={onOpenDoor} />
      )}
      {screen === 'play' && (
        <HUD t={t} arrived={arrived} target={target} tick={tick} toast={toast} onUse={handleUse} />
      )}
      {panel === 'card' && <CardPanel t={t} name={player?.name || ''} onClose={closePanel} />}
      <TVPanel t={t} open={panel === 'tv'} hasVideo={!!videoSrc} paused={tvPaused} onPlay={playVideo} onPause={togglePause} onClose={closePanel} onStop={stopTv} />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
    </div>
  )
}
