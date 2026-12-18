import { useEffect, useState } from 'react'
import { world } from '../input'
import { byId } from '../game/hotspots'
import { useCookie, currentStep, addedCount, INGREDIENTS, BAKE_SECONDS } from '../game/kitchenStore'

function Recipe({ t }) {
  const s = useCookie()
  const [now, setNow] = useState(performance.now())
  useEffect(() => {
    if (s.oven !== 'baking') return
    const id = setInterval(() => setNow(performance.now()), 200)
    return () => clearInterval(id)
  }, [s.oven])
  const step = currentStep(s)
  const progress = s.oven === 'baking' ? Math.min(1, (now - s.bakeStart) / (BAKE_SECONDS * 1000)) : 0
  const extra = [`${addedCount(s)}/${INGREDIENTS.length}`, '', '', `${s.cuts.length}`, '', '', '', ''][step]
  return (
    <aside className="recipe" aria-label={t.recipeTitle}>
      <h2>{t.recipeTitle}</h2>
      <ol>
        {t.steps.map((label, i) => (
          <li key={i} className={i < step ? 'done' : i === step ? 'now' : ''}>
            <span className="tick">{i < step ? '✓' : i + 1}</span>
            <span>{label}{i === step && extra ? ` (${extra})` : ''}</span>
          </li>
        ))}
      </ol>
      {s.oven === 'baking' && <div className="bar" title={t.baking}><i style={{ width: `${progress * 100}%` }} /></div>}
    </aside>
  )
}

export default function HUD({ t, arrived, target, toast, onUse }) {
  const [locked, setLocked] = useState(false)
  const [stage, setStage] = useState('switch') // switch -> explore -> none
  const [inKitchen, setInKitchen] = useState(false)

  useEffect(() => {
    const id = setInterval(() => { setLocked(world.locked); setInKitchen(world.inKitchen) }, 150)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!arrived) return
    let timer
    const id = setInterval(() => {
      if (world.lightsOn) {
        clearInterval(id)
        setStage('explore')
        timer = setTimeout(() => setStage('none'), 9000)
      }
    }, 300)
    return () => { clearInterval(id); clearTimeout(timer) }
  }, [arrived])

  if (!arrived) return null
  const hs = target ? byId(target) : null
  const label = hs ? hs.label(t) : null
  const hint = stage === 'switch' ? t.hintSwitch : stage === 'explore' ? t.hintExplore : null

  return (
    <div className="hud">
      {!world.isTouch && locked && <div className="crosshair" />}
      {inKitchen && <Recipe t={t} />}
      {toast && <div className="toast" role="status">{toast}</div>}
      {hint && !label && !toast && <div className="hint">{hint}</div>}
      {label && (
        <button className="use" onClick={onUse} onPointerDown={(e) => e.stopPropagation()}>
          {!world.isTouch && <kbd>E</kbd>}
          {label}
        </button>
      )}
      {!world.isTouch && !locked && !world.seated && <div className="lockhint">{t.clickToLook}</div>}
      <div className="controls">{world.isTouch ? t.controlsMobile : t.controlsDesktop}</div>
    </div>
  )
}
