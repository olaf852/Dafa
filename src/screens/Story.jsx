import { useEffect, useState } from 'react'

// Black screen with the opening lines, then the "open the door" button.
export default function Story({ t, name, leaving, onOpen }) {
  const lines = t.story(name)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (shown >= lines.length) return
    const id = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 700 : 2400)
    return () => clearTimeout(id)
  }, [shown, lines.length])

  return (
    <div className={'story' + (leaving ? ' leaving' : '')}>
      <div className="story-lines">
        {lines.map((l, i) => (
          <p key={i} className={i < shown ? 'show' : ''}>{l}</p>
        ))}
      </div>
      <button className={'primary door-btn' + (shown >= lines.length ? ' show' : '')}
        disabled={shown < lines.length || leaving} onClick={onOpen}>
        {t.openDoor}
      </button>
    </div>
  )
}
