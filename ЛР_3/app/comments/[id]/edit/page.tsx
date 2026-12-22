import { requireUser } from '@/auth'
import { Header } from '@/components/Header'
import { CommentForm } from '@/components/CommentForm'
import { readRecord, type RecordProps } from '@/lib/record'

export const metadata = { title: 'Редактирование комментария' }

export default async function EditComment(props: RecordProps) {
  const { id } = await props.params
  await requireUser('/comments/' + encodeURIComponent(id) + '/edit')
  const record = await readRecord(props)
  const fromDetails = (await props.searchParams).from === 'details'
  return (
    <>
      <Header>Комментарий</Header>
      <main className="wrap"><CommentForm {...record} fromDetails={fromDetails} /></main>
    </>
  )
}
