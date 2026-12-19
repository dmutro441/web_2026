import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { saveComment } from '@/app/comments/actions'
import type { Comment } from '@/lib/comments'
import { useComments } from '@/lib/store'

type Props = { item: Comment, onClose: () => void, returnTo?: string }

export function DeleteDialog({ item, onClose, returnTo }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const remove = useComments(s => s.remove)
  const router = useRouter()

  useEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    return () => modal.close()
  }, [])

  async function confirm() {
    setPending(true)
    setError('')
    try {
      const result = await saveComment({ action: 'delete', id: item.id })
      if (result.error) return setError(result.error)
      remove(item)
      onClose()
      if (returnTo) router.replace(returnTo)
    } catch {
      setError('Не удалось удалить комментарий. Попробуйте ещё раз.')
    } finally {
      setPending(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="delete-title"
      onCancel={e => pending ? e.preventDefault() : onClose()}>
      <header>
        <h2 id="delete-title">Удалить комментарий?</h2>
        <button className="icon" disabled={pending} onClick={onClose} aria-label="Закрыть"><X /></button>
      </header>
      <p>Комментарий к публикации № {item.postId} будет удалён.</p>
      <blockquote>{item.body}</blockquote>
      {error && <p role="alert">{error}</p>}
      <footer>
        <button className="secondary" disabled={pending} onClick={onClose}>Отмена</button>
        <button className="danger" disabled={pending} onClick={confirm}>
          {pending ? 'Удаление…' : 'Удалить'}
        </button>
      </footer>
    </dialog>
  )
}
