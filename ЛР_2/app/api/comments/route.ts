import { ApiError, getComments } from '@/lib/api'
import { parseQuery, validId } from '@/lib/comments'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const query = parseQuery(Object.fromEntries(params))
  const skip = params.get('skip') ?? '0'
  if (!query || (skip !== '0' && !validId(skip))) {
    return Response.json({ error: 'Неверные параметры запроса' }, { status: 400 })
  }
  try {
    const page = await getComments(query, Number(skip), params.get('refresh') === '1')
    return Response.json(page)
  } catch (error) {
    const missing = error instanceof ApiError && error.status === 404
    return Response.json({ error: missing ? 'Публикация не найдена' : 'Не удалось загрузить комментарии' },
      { status: missing ? 404 : 502 })
  }
}
