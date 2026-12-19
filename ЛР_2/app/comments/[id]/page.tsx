import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Header } from '@/components/Header'
import { CommentDetails } from '@/components/CommentDetails'
import { readRecord, type RecordProps } from '@/lib/record'
import { getPost } from '@/lib/api'
import { href } from '@/lib/comments'

export const metadata = { title: 'Комментарий' }

export default async function Details(props: RecordProps) {
  const record = await readRecord(props)
  const post = record.original && await getPost(record.original.postId)
  return (
    <>
      <Header>Комментарий</Header>
      <main className="wrap">
        <Link className="back" href={href(record.query)}><ArrowLeft size={18} />К ленте</Link>
        <CommentDetails {...record}>
          {post && (
            <section className="post">
              <h2>{post.title}</h2>
              <p>{post.body}</p>
            </section>
          )}
        </CommentDetails>
      </main>
    </>
  )
}
