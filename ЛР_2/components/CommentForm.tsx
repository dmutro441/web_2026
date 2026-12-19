'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { saveComment } from '@/app/comments/actions'
import { href, type Author, type Comment, type Query } from '@/lib/comments'
import { useComments, useRecord } from '@/lib/store'
import { Avatar } from './Avatar'
import { Unavailable } from './CommentDetails'

type Props = {
  query: Query
  authors?: Author[]
  id?: string
  original?: Comment
  fromDetails?: boolean
}

export function CommentForm({ query, authors, id = '', original, fromDetails }: Props) {
  const item = useRecord(id, original)
  const add = useComments(s => s.add)
  const edit = useComments(s => s.edit)
  const router = useRouter()
  const [user, setUser] = useState(authors?.[0] ?? item?.user)
  const [body, setBody] = useState(item?.body ?? '')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const back = href(query, fromDetails ? '/' + id : '')

  if (id && !item) return <Unavailable id={id} query={query} />
  if (!user) return <p className="empty">Список авторов пуст. <Link href={back}>К ленте</Link></p>

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user || pending) return
    if (!body.trim()) return setError('Введите текст комментария')
    const postId = Number(new FormData(event.currentTarget).get('postId'))
    setPending(true)
    setError('')
    try {
      const result = await saveComment(item
        ? { action: 'edit', id, body }
        : { action: 'add', userId: user.id, postId, body })
      if (result.error) {
        setError(result.error)
        setPending(false)
      } else if (result.comment) {
        add(result.comment)
        router.replace(href({ postId: query.postId ? postId : undefined, sort: 'new' }))
      } else if (result.body) {
        edit(id, result.body)
        router.replace(back)
      }
    } catch {
      setError('Нет связи с сервером. Проверьте подключение и повторите попытку.')
      setPending(false)
    }
  }

  return (
    <section className="editor">
      <Link className="back" href={back}><ArrowLeft size={18} />{fromDetails ? 'К комментарию' : 'К ленте'}</Link>
      <h2>{item ? 'Редактировать комментарий' : 'Новый комментарий'}</h2>
      <form onSubmit={submit}>
        <fieldset disabled={pending}>
          <div className="fields">
            <label>Автор
              <span className="identity">
                <Avatar user={user} />
                {authors ? (
                  <select name="userId" value={user.id}
                    onChange={event => setUser(authors.find(a => a.id === Number(event.target.value)))}>
                    {authors.map(a => <option value={a.id} key={a.id}>{a.fullName} · @{a.username}</option>)}
                  </select>
                ) : <span>{user.fullName} · @{user.username}</span>}
              </span>
            </label>
            <label>Номер публикации
              <input name="postId" type="number" min="1" max={Number.MAX_SAFE_INTEGER} required
                readOnly={!!item} defaultValue={item?.postId ?? query.postId} placeholder="Например, 12" />
            </label>
          </div>
          <label>Текст комментария
            <textarea name="body" rows={5} value={body} maxLength={500} placeholder="Напишите комментарий…"
              onChange={event => { setBody(event.target.value); setError('') }} />
          </label>
          <div className="status">
            {error && <span role="alert">{error}</span>}
            <span>{body.length} / 500</span>
          </div>
          <footer>
            <button type="button" className="secondary" onClick={() => router.replace(back)}>Отмена</button>
            <button className="primary">{pending ? 'Сохранение…' : item ? 'Сохранить' : 'Добавить'}</button>
          </footer>
        </fieldset>
      </form>
      <p className="notice">Изменения сохраняются до перезагрузки страницы.</p>
    </section>
  )
}
