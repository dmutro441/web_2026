'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { login } from '@/app/login/actions'

export function LoginForm({ next }: { next: string }) {
  const [errors, submit, pending] = useActionState<Record<string, string>, FormData>(login.bind(null, next), {})
  const [visible, setVisible] = useState(false)
  const [username, setUsername] = useState('')
  return (
    <section className="editor login">
      <Link className="back" href="/comments"><ArrowLeft size={18} />К ленте</Link>
      <h2>Вход в «Орбиту»</h2>
      <p className="hint">Войдите, чтобы добавлять и редактировать комментарии.</p>
      <form action={submit} noValidate>
        <fieldset disabled={pending}>
          <label htmlFor="username">Логин</label>
          <input id="username" name="username" autoComplete="username" autoCapitalize="none"
            value={username} onChange={event => setUsername(event.target.value)} aria-invalid={!!errors.username} />
          {errors.username && <p role="alert">{errors.username}</p>}
          <label htmlFor="password">Пароль</label>
          <div className="password">
            <input id="password" name="password" type={visible ? 'text' : 'password'}
              autoComplete="current-password" aria-invalid={!!errors.password || !!errors.form} />
            <button type="button" className="icon" aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
              onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          {(errors.password || errors.form) && <p role="alert">{errors.password || errors.form}</p>}
          <button className="primary">{pending ? 'Вход…' : 'Войти'}</button>
        </fieldset>
      </form>
    </section>
  )
}
