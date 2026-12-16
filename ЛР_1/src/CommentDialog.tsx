import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import type { Author, Comment } from './comments'
import { Avatar } from './Avatar'
import s from './App.module.css'

export type DialogState =
  | { action: 'add', postId: number }
  | { action: 'edit' | 'delete', comment: Comment }

type Props = {
  dialog: DialogState
  onClose: () => void
  onSubmit: (body: string, postId: number, author: Author) => void
}

export function CommentDialog({ dialog, onClose, onSubmit }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const adding = dialog.action === 'add'
  const deleting = dialog.action === 'delete'
  const [fullName, setFullName] = useState('')
  const [body, setBody] = useState(adding ? '' : dialog.comment.body)
  const [error, setError] = useState(false)
  const postId = adding ? dialog.postId : dialog.comment.postId

  useEffect(() => {
    const opener = document.activeElement
    const modal = ref.current!
    modal.showModal()
    return () => {
      modal.close()
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!deleting && !body.trim()) {
      setError(true)
      return
    }
    const data = new FormData(event.currentTarget)
    const author = adding ? {
      fullName: fullName.trim().replace(/\s+/g, ' '),
      username: String(data.get('username')).trim().replace(/^@/, ''),
    } : dialog.comment.user
    onSubmit(body.trim(), Number(data.get('postId') ?? postId), author)
  }

  return (
    <dialog ref={ref} className={s.dialog} aria-labelledby="dialog-title" onCancel={onClose}>
      <form onSubmit={submit}>
        <header>
          <h2 id="dialog-title">
            {adding ? 'Новый комментарий' : deleting ? 'Удалить комментарий?' : 'Редактировать комментарий'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Закрыть"><X /></button>
        </header>
        {deleting ? (
          <>
            <p>Комментарий к публикации № {postId} будет удалён. Отменить это действие нельзя.</p>
            <blockquote>{body}</blockquote>
          </>
        ) : (
          <>
            {adding ? (
              <>
                <div className={s.authorFields}>
                  <Avatar fullName={fullName} />
                  <label>Имя и фамилия
                    <input name="fullName" placeholder="Александр Петров" maxLength={60}
                      required pattern="\s*\p{L}[\p{L}\p{M}\s'’\-]*" title="Введите имя буквами"
                      value={fullName} onChange={event => setFullName(event.target.value)} />
                  </label>
                  <label>Никнейм
                    <input name="username" placeholder="@alex.petrov" maxLength={32}
                      required pattern="\s*@?[\p{L}\d_][\p{L}\d_.\-]*\s*"
                      title="Используйте буквы, цифры, точку, дефис или подчёркивание" />
                  </label>
                </div>
                <label>Номер публикации
                  <input name="postId" type="number" min="1" max={Number.MAX_SAFE_INTEGER}
                    defaultValue={postId || ''} placeholder="Например, 12" required />
                </label>
              </>
            ) : <p>Публикация № {postId}</p>}
            <label>Текст комментария
              <textarea rows={5} value={body} maxLength={500} placeholder="Напишите комментарий…"
                aria-invalid={error} onChange={event => {
                  setBody(event.target.value)
                  setError(false)
                }} />
            </label>
            <div className={s.status}>
              {error && <span role="alert">Введите текст комментария</span>}
              <span>{body.length} / 500</span>
            </div>
          </>
        )}
        <footer>
          <button type="button" className={s.secondary} onClick={onClose}>Отмена</button>
          <button className={deleting ? s.danger : s.primary}>
            {adding ? 'Добавить' : deleting ? 'Удалить' : 'Сохранить'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
