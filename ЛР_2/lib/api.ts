import 'server-only'
import { pageSize, type Author, type Comment, type Page, type Query } from './comments'

type ApiComment = Omit<Comment, 'id'> & { id: number }

export class ApiError extends Error {
  constructor(public status: number) {
    super(`DummyJSON: HTTP ${status}`)
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch('https://dummyjson.com/' + path, {
    signal: AbortSignal.timeout(10000),
    ...(options.method || options.cache ? { cache: 'no-store' } : { next: { revalidate: 60 } }),
    ...options,
  })
  if (!response.ok) throw new ApiError(response.status)
  return response.json()
}

function fromApi(item: ApiComment): Comment {
  return { ...item, id: String(item.id), likes: item.likes ?? 0 }
}

export async function getComments(query: Query, skip = 0, refresh = false): Promise<Page> {
  const path = query.postId ? 'comments/post/' + query.postId : 'comments'
  const sortBy = query.sort === 'popular' ? 'likes' : 'id'
  const order = query.sort === 'old' ? 'asc' : 'desc'
  const url = `${path}?limit=${pageSize}&skip=${skip}&sortBy=${sortBy}&order=${order}`
  const data = await request<{ comments: ApiComment[], total: number }>(
    url, refresh ? { cache: 'no-store' } : {},
  )
  // Смещение зависит только от полученных с сервера записей
  const offset = skip + data.comments.length
  const nextSkip = data.comments.length && offset < data.total ? offset : null
  return { comments: data.comments.map(fromApi), total: data.total, skip, nextSkip }
}

export async function getComment(id: string) {
  return fromApi(await request<ApiComment>('comments/' + id))
}

export function getPost(id: number) {
  return request<{ title: string, body: string }>(`posts/${id}?select=title,body`)
}

export async function getAuthors(): Promise<Author[]> {
  type User = { id: number, firstName: string, lastName: string, username: string }
  const { users } = await request<{ users: User[] }>(
    'users?limit=20&select=firstName,lastName,username',
  )
  return users.map(({ id, firstName, lastName, username }) => ({
    id, fullName: firstName + ' ' + lastName, username,
  }))
}

export async function createComment(postId: number, userId: number, body: string) {
  const data = await request<ApiComment>('comments/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ postId, userId, body }),
  })
  // DummyJSON может возвращать один и тот же id при каждом добавлении
  return { ...fromApi(data), id: 'local-' + crypto.randomUUID() }
}

export function changeComment(id: string, body: string) {
  return request<ApiComment>('comments/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  })
}

export function deleteComment(id: string) {
  return request('comments/' + id, { method: 'DELETE' })
}
