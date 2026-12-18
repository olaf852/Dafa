import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js'
import { TV } from './layout'
import { world } from '../input'

// The YouTube player lives in an HTML layer *behind* the (transparent) 3D canvas, placed and
// angled exactly on the TV screen. The TV has a fully transparent patch, so the video shows
// through it and furniture or walls in front of the TV correctly cover it.
const W = 1220, H = 686          // css pixels; with scale 0.001 this is 1.22 m x 0.686 m

export default function TVVideo({ src }) {
  const { camera, size } = useThree()
  const st = useRef({})

  useEffect(() => {
    const layer = document.getElementById('tv-layer')
    if (!layer) return
    const renderer = new CSS3DRenderer()
    const dom = renderer.domElement
    dom.style.position = 'absolute'
    dom.style.inset = '0'
    dom.style.pointerEvents = 'none'
    dom.style.display = 'none'
    layer.appendChild(dom)

    const scene = new THREE.Scene()
    const wrap = document.createElement('div')
    wrap.style.cssText = `width:${W}px;height:${H}px;background:#000;pointer-events:none;`
    const obj = new CSS3DObject(wrap)
    obj.position.set(TV.x, 1.25, TV.z + 0.04 - 0.029)   // on the TV screen
    obj.rotation.y = Math.PI                              // facing into the room
    obj.scale.setScalar(0.001)
    scene.add(obj)

    st.current = { renderer, scene, wrap, dom }
    world.tvCommand = (func) => {
      wrap.querySelector('iframe')?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: '' }), '*')
    }
    return () => { dom.remove(); world.tvCommand = null; st.current = {} }
  }, [])

  useEffect(() => { st.current.renderer?.setSize(size.width, size.height) }, [size.width, size.height])

  useEffect(() => {
    const { wrap, dom } = st.current
    if (!wrap) return
    wrap.innerHTML = ''
    dom.style.display = src ? 'block' : 'none'
    if (src) {
      const f = document.createElement('iframe')
      f.src = src
      f.title = 'TV'
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      f.setAttribute('allowfullscreen', '')
      f.style.cssText = 'width:100%;height:100%;border:0;pointer-events:none;'
      wrap.appendChild(f)
    }
  }, [src])

  useFrame(() => {
    const s = st.current
    if (s.renderer && src) s.renderer.render(s.scene, camera)
  })

  return null
}
