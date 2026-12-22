'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, FileText, Heart, Pencil, Trash2 } from 'lucide-react'
import { href, type Comment, type Query } from '@/lib/comments'
import { useComments, useViewer } from '@/lib/store'
import { Avatar } from './Avatar'
import { DeleteDialog } from './DeleteDialog'

type Props = { item: Comment, query: Query, details?: boolean }

export function CommentCard({ item, query, details = false }: Props) {
  const [deleting, setDeleting] = useState(false)
  const { id, user, likes, postId } = item
  const body = useComments(s => s.edits[id] ?? item.body)
  const liked = useComments(s => !!s.liked[id])
  const like = useComments(s => s.like)
  const viewer = useViewer()
  const edit = href(query, '/' + id + '/edit')
  const target = details ? edit + (edit.includes('?') ? '&' : '?') + 'from=details' : edit

  return (
    <article className={details ? 'card detail' : 'card'}>
      <Avatar user={user} />
      <div className="author">
        <h2>{user.fullName}</h2><span>@{user.username}</span>
      </div>
      {viewer && (
        <div className="actions">
          <Link className="icon" href={target} prefetch={false} aria-label="Редактировать" title="Редактировать">
            <Pencil size={18} />
          </Link>
          {viewer.role === 'admin' && (
            <button className="icon" onClick={() => setDeleting(true)} aria-label="Удалить" title="Удалить">
              <Trash2 size={19} />
            </button>
          )}
        </div>
      )}
      <p className="body">{body}</p>
      <div className="meta">
        <button disabled={!viewer} onClick={() => like(id)} aria-pressed={liked} aria-label={`Нравится: ${likes + Number(liked)}`}>
          <Heart size={17} fill={liked ? 'currentColor' : 'none'} /> {likes + Number(liked)}
        </button>
        <Link href={href({ ...query, postId })} prefetch={false}>
          <FileText size={15} />Публикация № {postId}
        </Link>
        {!details && (
          <Link className="open" href={href(query, '/' + id)} prefetch={false}>
            Подробнее<ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      {deleting && <DeleteDialog item={{ ...item, body }} onClose={() => setDeleting(false)}
        returnTo={details ? href(query) : undefined} />}
    </article>
  )
}
