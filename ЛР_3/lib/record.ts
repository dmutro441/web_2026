import { notFound } from 'next/navigation'
import { ApiError, getComment } from './api'
import { localId, parseQuery, validId, type Params } from './comments'
import { originalComment } from './orbita'

export type RecordProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<Params>
}

export async function readRecord({ params, searchParams }: RecordProps) {
  const { id } = await params
  const query = parseQuery(await searchParams)
  if (!query) notFound()
  if (localId(id)) return { id, query }
  const original = originalComment(id)
  if (original) return { id, query, original }
  if (!validId(id)) notFound()
  try {
    return { id, query, original: await getComment(id) }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
}
