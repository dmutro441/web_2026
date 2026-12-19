'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { href, localId, type Comment, type Query } from '@/lib/comments'
import { useRecord } from '@/lib/store'
import { CommentCard } from './CommentCard'

type Props = { id: string, original?: Comment, query: Query, children: React.ReactNode }

export function CommentDetails({ id, original, query, children }: Props) {
  const item = useRecord(id, original)
  if (!item) return <Unavailable id={id} query={query} />
  return (
    <>
      <CommentCard item={item} query={query} details />
      <div className="related">
        <span>Публикация № {item.postId}</span>
        <Link href={href({ ...query, postId: item.postId })}>К обсуждению<ArrowRight size={17} /></Link>
      </div>
      {children}
      {localId(id) && <p className="notice">Этот комментарий доступен до перезагрузки страницы.</p>}
    </>
  )
}

export function Unavailable({ id, query }: { id: string, query: Query }) {
  return (
    <div className="empty">
      <h2>Комментарий недоступен</h2>
      <p>{localId(id) ? 'Временная запись удалена или страница была перезагружена.' : 'Запись удалена.'}</p>
      <Link className="secondary" href={href(query)}>Вернуться к комментариям</Link>
    </div>
  )
}
