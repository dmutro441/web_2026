'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { saveComment } from '@/app/comments/actions'
import { href, type Comment, type Query } from '@/lib/comments'
import { fieldErrors, operationSchema } from '@/lib/validation'
import { useComments, useRecord, useViewer } from '@/lib/store'
import { Avatar } from './Avatar'
import { Unavailable } from './CommentDetails'

type Props = { query: Query, id?: string, original?: Comment, fromDetails?: boolean }

export function CommentForm({ query, id = '', original, fromDetails }: Props) {
  const item = useRecord(id, original)
  const viewer = useViewer()
  const add = useComments(s => s.add)
  const edit = useComments(s => s.edit)
  const router = useRouter()
  const [body, setBody] = useState(item?.body ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const back = href(query, fromDetails ? '/' + id : '')
  const author = item?.user ?? viewer

  if (id && !item) return <Unavailable id={id} query={query} />
  if (!viewer || !author) return <Link className="back" href="/login">Войдите, чтобы оставить комментарий</Link>

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const postId = Number(new FormData(event.currentTarget).get('postId'))
    const parsed = operationSchema.safeParse(item ? { action: 'edit', id, body } : { action: 'add', postId, body })
    if (!parsed.success) return setErrors(fieldErrors(parsed.error))
    setPending(true)
    setErrors({})
    try {
      const result = await saveComment(parsed.data)
      if ('errors' in result) {
        setErrors(result.errors)
        setPending(false)
      } else if ('comment' in result) {
        add(result.comment)
        router.replace(href({ postId: query.postId ? postId : undefined, sort: 'new' }))
      } else {
        edit(id, result.body)
        router.replace(back)
      }
    } catch {
      setErrors({ form: 'Нет связи с сервером. Проверьте подключение и повторите попытку.' })
      setPending(false)
    }
  }

  return (
    <section className="editor">
      <Link className="back" href={back}><ArrowLeft size={18} />{fromDetails ? 'К комментарию' : 'К ленте'}</Link>
      <h2>{item ? 'Редактировать комментарий' : 'Новый комментарий'}</h2>
      <form onSubmit={submit} noValidate>
        <fieldset disabled={pending}>
          <div className="fields">
            <div>
              <p className="fieldTitle">Автор</p>
              <div className="identity"><Avatar user={author} />{author.fullName} · @{author.username}</div>
            </div>
            <div>
              <label htmlFor="postId">Номер публикации</label>
              <input id="postId" name="postId" type="number" min="1" readOnly={!!item}
                defaultValue={item?.postId ?? query.postId} placeholder="Например, 12"
                aria-invalid={!!errors.postId} aria-describedby="post-error"
                onChange={() => setErrors({ ...errors, postId: '' })} />
              <p id="post-error" role="alert">{errors.postId}</p>
            </div>
          </div>
          <label htmlFor="body">Текст комментария</label>
          <textarea id="body" name="body" rows={5} value={body} maxLength={500}
            aria-invalid={!!errors.body} aria-describedby="body-error" placeholder="Напишите комментарий…"
            onChange={event => { setBody(event.target.value); setErrors({ ...errors, body: '' }) }} />
          <div className="status">
            <span id="body-error" role="alert">{errors.body || errors.id || errors.form}</span>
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
