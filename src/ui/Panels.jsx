import { useEffect, useRef, useState } from 'react'

// Turns a YouTube link (watch, youtu.be, shorts, embed, playlist) into an embeddable address.
export function parseYouTube(input) {
  try {
    const u = new URL(input.trim())
    const host = u.hostname.replace(/^(www|m)\./, '')
    const list = u.searchParams.get('list')
    let id = null
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v')
      else { const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{6,})/); if (m) id = m[2] }
    } else return null
    const tail = 'autoplay=1&rel=0&playsinline=1&enablejsapi=1'
    if (id && /^[\w-]{6,}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}?${tail}${list ? `&list=${encodeURIComponent(list)}` : ''}`
    if (list) return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}&${tail}`
    return null
  } catch { return null }
}

function useEscape(active, fn) {
  useEffect(() => {
    if (!active) return
    const k = (e) => { if (e.key === 'Escape') fn() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [active, fn])
}

// The greeting card from the programmer.
export function CardPanel({ t, name, onClose }) {
  useEscape(true, onClose)
  const lines = t.cardMessage(name)
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <article className="card-paper" role="dialog" aria-label={t.cardFrom} onClick={(e) => e.stopPropagation()}>
        <div className="card-top" aria-hidden="true">🎄</div>
        <h2>{t.cardFrom}</h2>
        {lines.map((l, i) => <p key={i} className={i === 0 ? 'greet' : ''}>{l}</p>)}
        <p className="sign">{t.cardSign}</p>
        <button className="primary" onClick={onClose} autoFocus>{t.cardClose}</button>
      </article>
    </div>
  )
}

// The TV remote: paste a YouTube link, it plays on the 3D TV. Pause / resume / turn off.
export function TVPanel({ t, open, hasVideo, paused, onPlay, onPause, onClose, onStop }) {
  const [url, setUrl] = useState(() => { try { return localStorage.getItem('cookie-video-url') || '' } catch { return '' } })
  const [err, setErr] = useState('')
  const input = useRef()
  useEscape(open, onClose)
  useEffect(() => { if (open) input.current?.focus() }, [open])
  if (!open) return null

  const play = () => {
    const embed = parseYouTube(url)
    if (!embed) return setErr(t.tvBadLink)
    try { localStorage.setItem('cookie-video-url', url.trim()) } catch {}
    setErr('')
    onPlay(embed)
  }

  return (
    <div className="panel-backdrop remote-bg" onClick={onClose}>
      <section className="tv-remote" role="dialog" aria-label={t.tvTitle} onClick={(e) => e.stopPropagation()}>
        <h2>{t.tvTitle} 📺</h2>
        <p className="tv-help">{t.tvHelp}</p>
        <div className="tv-row">
          <input ref={input} dir="ltr" value={url} placeholder={t.tvPlaceholder} inputMode="url"
            onChange={(e) => { setUrl(e.target.value); setErr('') }}
            onKeyDown={(e) => e.key === 'Enter' && play()} />
          <button className="primary" onClick={play}>{t.tvPlay}</button>
        </div>
        <p className={err ? 'err' : 'info'} role={err ? 'alert' : undefined}>{err || (hasVideo ? t.tvPlayingHint : '')}</p>
        <div className="tv-row">
          {hasVideo && <button className="ghost" onClick={onPause}>{paused ? t.tvResume : t.tvPause}</button>}
          <button className="ghost" onClick={onStop}>{t.tvStop}</button>
          <button className="ghost" onClick={onClose}>{t.tvClose}</button>
        </div>
      </section>
    </div>
  )
}
