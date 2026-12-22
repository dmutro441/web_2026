import { beforeEach, expect, test, vi } from 'vitest'
import { currentUser } from '@/auth'
import { saveComment } from '@/app/comments/actions'
import { DELETE } from '@/app/api/comments/[id]/route'
import { apiPage, editSchema } from '@/lib/validation'
import { createComment, deleteComment } from '@/lib/api'
import type { Viewer } from '@/lib/comments'

vi.mock('@/auth', () => ({ currentUser: vi.fn() }))
vi.mock('@/lib/api', () => ({ createComment: vi.fn(), deleteComment: vi.fn() }))

const user: Viewer = { id: 1, fullName: 'Анна Волкова', username: 'anna.volkova', role: 'user' }
const remove = (id: string) => DELETE(new Request('http://localhost/api/comments/' + id, { method: 'DELETE' }),
  { params: Promise.resolve({ id }) })

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(currentUser).mockResolvedValue(user)
})

test('Гость получает 401 при удалении и перенаправление при создании', async () => {
  vi.mocked(currentUser).mockResolvedValue(null)
  expect((await remove('8')).status).toBe(401)
  await expect(saveComment({ action: 'add', postId: 12, body: 'Текст' })).rejects.toThrow('NEXT_REDIRECT')
  expect(createComment).not.toHaveBeenCalled()
  expect(deleteComment).not.toHaveBeenCalled()
})

test('Сервер запрещает пользователю удалять и исходные, и временные записи', async () => {
  for (const id of ['8', 'lab1-8', 'local-' + crypto.randomUUID()]) {
    expect((await remove(id)).status).toBe(403)
  }
  expect(deleteComment).not.toHaveBeenCalled()
})

test('Администратор может удалить существующую запись', async () => {
  vi.mocked(currentUser).mockResolvedValue({ ...user, role: 'admin' })
  expect((await remove('8')).status).toBe(204)
  expect(deleteComment).toHaveBeenCalledExactlyOnceWith('8')
  expect((await remove('abc')).status).toBe(400)
})

test('Сервер повторно проверяет текст, автора и номер публикации', async () => {
  const data = { action: 'add', postId: 12, body: 'Текст', userId: 2 } as const
  expect(await saveComment(data)).toHaveProperty('errors.form')
  expect(await saveComment({ action: 'add', postId: -1, body: ' ' })).toHaveProperty('errors.body')
  expect(await saveComment({ action: 'add', postId: 1, body: 'а'.repeat(501) })).toHaveProperty('errors.body')
  expect(createComment).not.toHaveBeenCalled()
  await saveComment({ action: 'add', postId: 12, body: 'Текст' })
  expect(createComment).toHaveBeenCalledExactlyOnceWith(12, user.id, 'Текст')
})

test('При правке нельзя перенести комментарий в другую публикацию', async () => {
  const data = { action: 'edit', id: 'lab1-8', body: 'Текст', postId: 8 } as const
  expect(editSchema.safeParse(data).success).toBe(false)
  expect(await saveComment(data)).toHaveProperty('errors.form')
})

test('Zod отклоняет ответ API без полей комментария', () => {
  expect(apiPage.safeParse({ comments: [{ id: 1 }], total: 1 }).success).toBe(false)
})
