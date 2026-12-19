import { notFound } from 'next/navigation'
import { ApiError, getComment } from './api'
import { localId, parseQuery, validId, type Params } from './comments'

export type RecordProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<Params>
}

export async function readRecord({ params, searchParams }: RecordProps) {
  const { id } = await params
  const query = parseQuery(await searchParams)
  if (!query || !(localId(id) || validId(id))) notFound()
  if (localId(id)) return { id, query }
  try {
    return { id, query, original: await getComment(id) }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
}
