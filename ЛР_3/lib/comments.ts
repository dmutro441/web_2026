export type Author = { id: number, fullName: string, username: string, avatar?: string }
export type Viewer = Author & { role: 'user' | 'admin' }
export type Comment = {
  id: string
  body: string
  likes: number
  postId: number
  user: Author
}

export type Page = { comments: Comment[], total: number, skip: number, nextSkip: number | null }
export type Query = { postId?: number, sort: 'new' | 'old' | 'popular' }
export type Params = Record<string, string | string[] | undefined>

export const pageSize = 10

export function validId(value: string) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
}

export function localId(id: string) {
  return /^local-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)
}

export function parseQuery({ postId, sort }: Params): Query | null {
  if (postId !== undefined && (typeof postId !== 'string' || !validId(postId))) return null
  if (sort !== undefined && sort !== 'new' && sort !== 'old' && sort !== 'popular') return null
  return { postId: postId ? Number(postId) : undefined, sort: sort ?? 'new' }
}

export function href(query: Query, path = '') {
  const params = new URLSearchParams()
  if (query.postId) params.set('postId', String(query.postId))
  if (query.sort !== 'new') params.set('sort', query.sort)
  return '/comments' + path + (params.size ? '?' + params : '')
}
