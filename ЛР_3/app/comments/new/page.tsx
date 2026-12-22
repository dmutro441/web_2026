import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { CommentForm } from '@/components/CommentForm'
import { requireUser } from '@/auth'
import { href, parseQuery, type Params } from '@/lib/comments'

export const metadata = { title: 'Новый комментарий' }

export default async function NewComment({ searchParams }: { searchParams: Promise<Params> }) {
  const query = parseQuery(await searchParams)
  if (!query) notFound()
  await requireUser(href(query, '/new'))
  return (
    <>
      <Header>Комментарии</Header>
      <main className="wrap"><CommentForm query={query} /></main>
    </>
  )
}
