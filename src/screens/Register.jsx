import { useState } from 'react'
import { STRINGS } from '../i18n'

export default function Register({ lang, setLang, initial, onDone }) {
  const t = STRINGS[lang]
  const [name, setName] = useState(initial?.name || '')
  const [age, setAge] = useState(initial?.age || '')
  const [err, setErr] = useState('')

  const submit = () => {
    const n = name.trim()
    const a = parseInt(age, 10)
    if (!n) return setErr(t.errName)
    if (!(a >= 3 && a <= 120)) return setErr(t.errAge)
    onDone({ name: n, age: a, lang })
  }

  return (
    <div className="register">
      <div className="snow" aria-hidden="true" />
      <div className="glow" aria-hidden="true" />
      <div className="register-body">
        <h1>{t.title}</h1>
        <p className="tagline">{t.tagline}</p>

        <div className="field">
          <label htmlFor="name">{t.nameLabel}</label>
          <input id="name" value={name} maxLength={20} placeholder={t.namePlaceholder}
            onChange={(e) => { setName(e.target.value); setErr('') }}
            onKeyDown={(e) => e.key === 'Enter' && submit()} autoComplete="given-name" />
        </div>

        <div className="field">
          <label htmlFor="age">{t.ageLabel}</label>
          <input id="age" inputMode="numeric" value={age} maxLength={3}
            onChange={(e) => { setAge(e.target.value.replace(/\D/g, '')); setErr('') }}
            onKeyDown={(e) => e.key === 'Enter' && submit()} />
        </div>

        <div className="field">
          <span className="label">{t.langLabel}</span>
          <div className="seg" role="group">
            <button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>العربية</button>
            <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
          </div>
        </div>

        <p className="err" role="alert">{err}</p>
        <button className="primary" onClick={submit}>{t.start}</button>
      </div>
    </div>
  )
}
