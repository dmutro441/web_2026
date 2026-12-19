import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { CommentList, Count } from '@/components/CommentList'
import { ApiError, getComments } from '@/lib/api'
import { href, parseQuery, type Params } from '@/lib/comments'

export const metadata = { title: 'Комментарии' }

export default async function CommentsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const query = parseQuery(await searchParams)
  if (!query) notFound()
  const initial = await getComments(query).catch(error => {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  })
  return (
    <>
      <Header>Комментарии{initial && <Count total={initial.total} query={query} />}</Header>
      <main className="wrap">
        {initial ? <CommentList key={href(query)} query={query} initial={initial} /> : (
          <div className="empty">
            <h2>Публикация № {query.postId} не найдена</h2>
            <Link className="secondary" href="/comments">Сбросить фильтр</Link>
          </div>
        )}
      </main>
    </>
  )
}
