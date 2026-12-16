import { FileText, Heart, Pencil, Trash2 } from 'lucide-react'
import type { Comment } from './comments'
import s from './App.module.css'

type Props = {
  comment: Comment
  onEdit: () => void
  onDelete: () => void
  onLike: () => void
  onFilter: () => void
}

export function CommentCard({ comment, onEdit, onDelete, onLike, onFilter }: Props) {
  const { user, body, likes, liked, postId } = comment

  return (
    <article className={s.card}>
      <img className={s.avatar} src={`/avatars/${user.avatar}.jpg`} alt="" />
      <div className={s.author}>
        <h2>{user.fullName}</h2>
        <span>@{user.username}</span>
      </div>
      <div className={s.actions}>
        <button onClick={onEdit} aria-label="Редактировать" title="Редактировать">
          <Pencil size={18} />
        </button>
        <button onClick={onDelete} aria-label="Удалить" title="Удалить">
          <Trash2 size={19} />
        </button>
      </div>
      <p className={s.body}>{body}</p>
      <div className={s.meta}>
        <button onClick={onLike} aria-pressed={!!liked} aria-label={`Нравится: ${likes}`}>
          <Heart size={17} fill={liked ? 'currentColor' : 'none'} /> {likes}
        </button>
        <button onClick={onFilter} title="Показать обсуждение публикации">
          <FileText size={15} /> Публикация № {postId}
        </button>
      </div>
    </article>
  )
}
