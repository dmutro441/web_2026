import 'server-only'
import { pageSize, type Author, type Comment, type Page, type Query } from './comments'
import { articles, originals } from './orbita'
import authorsRu from './ru/authors.json'
import commentsRu from './ru/comments.json'
import postsRu from './ru/posts.json'

type ApiComment = Omit<Comment, 'id'> & { id: number }
const names: Record<string, string> = authorsRu
const texts: Record<string, string> = commentsRu
const posts: Record<string, { title: string, body: string }> = postsRu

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

function author(user: Author): Author {
  const known = originals.find(item => item.user.id === user.id)
  if (known) return known.user
  const fullName = names[user.fullName] ?? `Автор № ${user.id}`
  return { ...user, fullName }
}

function fromApi(item: ApiComment, body = texts[item.body] ?? 'Перевод комментария пока недоступен.'): Comment {
  return { ...item, id: String(item.id), user: author(item.user), body, likes: item.likes ?? 0 }
}

export async function getComments(query: Query, skip = 0, refresh = false): Promise<Page> {
  const path = query.postId ? 'comments/post/' + query.postId : 'comments'
  const sortBy = query.sort === 'popular' ? 'likes' : 'id'
  const order = query.sort === 'old' ? 'asc' : 'desc'
  const saved = originals.filter(c => !query.postId || c.postId === query.postId)
  // В страницу могут попасть до восьми записей из первой работы
  const start = Math.max(0, skip - saved.length)
  const end = skip - start + pageSize
  const limit = query.sort === 'new' ? end - saved.length : end
  const url = `${path}?limit=${limit}&skip=${start}&sortBy=${sortBy}&order=${order}`
  const data = await request<{ comments: ApiComment[], total: number }>(
    url, refresh ? { cache: 'no-store' } : {},
  )
  const remote = data.comments.map(item => fromApi(item))
  const items = query.sort === 'old' ? [...remote, ...saved.reverse()] : [...saved, ...remote]
  if (query.sort === 'popular') items.sort((a, b) => b.likes - a.likes)
  const comments = items.slice(skip - start, end)
  const total = data.total + saved.length
  const offset = skip + comments.length
  return { comments, total, skip, nextSkip: comments.length && offset < total ? offset : null }
}

export async function getComment(id: string) {
  return fromApi(await request<ApiComment>('comments/' + id))
}

export async function getPost(id: number) {
  if (articles[id]) return articles[id]
  const { body } = await request<{ body: string }>(`posts/${id}?select=body`)
  return posts[body] ?? { title: `Публикация № ${id}`, body: 'Перевод публикации пока недоступен.' }
}

export async function getAuthors(): Promise<Author[]> {
  type User = { id: number, firstName: string, lastName: string, username: string }
  const { users } = await request<{ users: User[] }>(
    'users?limit=20&select=firstName,lastName,username',
  )
  return users.map(({ id, firstName, lastName, username }) => author({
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
  return { ...fromApi(data, body), id: 'local-' + crypto.randomUUID() }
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
