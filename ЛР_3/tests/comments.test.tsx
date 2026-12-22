import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { saveComment } from '@/app/comments/actions'
import { CommentCard } from '@/components/CommentCard'
import { CommentForm } from '@/components/CommentForm'
import { CommentList } from '@/components/CommentList'
import { CommentsProvider } from '@/lib/store'
import type { Comment, Viewer, Query } from '@/lib/comments'

const replace = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }))
vi.mock('@/app/comments/actions', () => ({ saveComment: vi.fn() }))

const viewer: Viewer = { id: 1, fullName: 'Анна Волкова', username: 'anna.volkova', role: 'user' }
const item: Comment = { id: '18', user: viewer, body: 'Красивый снимок!', postId: 12, likes: 7 }
const query: Query = { sort: 'new' }
const card = <CommentCard item={item} query={query} />
const form = <CommentForm query={query} />
const page = { comments: [item], total: 1, skip: 0, nextSkip: null }

function show(element: React.ReactNode, role: Viewer['role'] | null = 'user') {
  render(<CommentsProvider viewer={role && { ...viewer, role }}>{element}</CommentsProvider>)
  return userEvent.setup()
}

beforeEach(() => vi.clearAllMocks())

test('Карточка показывает автора, текст, номер публикации и лайки', () => {
  show(card)
  expect(screen.getByText('Анна Волкова')).toBeVisible()
  expect(screen.getByText('@anna.volkova')).toBeVisible()
  expect(screen.getByText(item.body)).toBeVisible()
  expect(screen.getByText('Публикация № 12')).toHaveAttribute('href', '/comments?postId=12')
  expect(screen.getByRole('button', { name: 'Нравится: 7' })).toBeVisible()
})

test('Гость читает ленту без кнопок создания, правки и удаления', () => {
  show(<CommentList initial={page} query={query} />, null)
  expect(screen.getByText('Подробнее')).toBeVisible()
  expect(screen.queryByText('Добавить комментарий')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Редактировать')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('Удалить')).not.toBeInTheDocument()
})

test('Пользователь может редактировать, но не удалять', () => {
  show(card)
  expect(screen.getByLabelText('Редактировать')).toHaveAttribute('href', '/comments/18/edit')
  expect(screen.queryByLabelText('Удалить')).not.toBeInTheDocument()
})

test('Администратор удаляет запись после подтверждения', async () => {
  const request = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', request)
  const user = show(<CommentList initial={page} query={query} />, 'admin')
  await user.click(screen.getByLabelText('Удалить'))
  expect(request).not.toHaveBeenCalled()
  await user.click(within(screen.getByRole('dialog')).getByText('Удалить'))
  expect(request).toHaveBeenCalledWith('/api/comments/18', { method: 'DELETE' })
  expect(await screen.findByText('Пока нет комментариев')).toBeVisible()
})

test('При отказе сервера запись остаётся в ленте', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ error: 'Доступ запрещён' }, { status: 403 })))
  const user = show(card, 'admin')
  await user.click(screen.getByLabelText('Удалить'))
  await user.click(within(screen.getByRole('dialog')).getByText('Удалить'))
  expect(await screen.findByText('Доступ запрещён')).toBeVisible()
  await user.click(screen.getByText('Отмена'))
  expect(screen.getByText(item.body)).toBeVisible()
})

test('Форма показывает обе ошибки Zod и не отправляет пробелы', async () => {
  const user = show(form)
  await user.type(screen.getByLabelText('Номер публикации'), '0')
  await user.type(screen.getByLabelText('Текст комментария'), '   ')
  await user.click(screen.getByText('Добавить'))
  expect(screen.getByText('Номер публикации должен быть больше нуля')).toBeVisible()
  expect(screen.getByText('Введите текст комментария')).toBeVisible()
  expect(saveComment).not.toHaveBeenCalled()
})

test('Форма один раз отправляет текст и номер без подмены автора', async () => {
  vi.mocked(saveComment).mockResolvedValue({ comment: item })
  const user = show(form)
  expect(screen.getByText(/Анна Волкова/)).toBeVisible()
  await user.type(screen.getByLabelText('Номер публикации'), '12')
  await user.type(screen.getByLabelText('Текст комментария'), '  Красивый снимок!  ')
  await user.click(screen.getByText('Добавить'))
  expect(saveComment).toHaveBeenCalledExactlyOnceWith({ action: 'add', postId: 12, body: item.body })
  expect(replace).toHaveBeenCalledWith('/comments')
})

test('При правке меняется только текст, номер публикации доступен для чтения', async () => {
  vi.mocked(saveComment).mockResolvedValue({ body: 'Здорово!' })
  const user = show(<CommentForm query={query} id={item.id} original={item} fromDetails />)
  expect(screen.getByLabelText('Номер публикации')).toHaveAttribute('readonly')
  const body = screen.getByLabelText('Текст комментария')
  await user.clear(body)
  await user.type(body, 'Здорово!')
  await user.click(screen.getByText('Сохранить'))
  expect(saveComment).toHaveBeenCalledExactlyOnceWith({ action: 'edit', id: '18', body: 'Здорово!' })
  expect(replace).toHaveBeenCalledWith('/comments/18')
})

test('После ошибки подгрузки можно повторить запрос без дублирования записей', async () => {
  const second = { ...item, id: '19', body: 'Новый ракурс' }
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 502 }))
    .mockResolvedValueOnce(Response.json({ ...page, comments: [item, second], total: 2 })))
  const user = show(<CommentList initial={{ ...page, total: 2, nextSkip: 1 }} query={query} />)
  await user.click(screen.getByText('Загрузить ещё'))
  expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить следующую часть')
  await user.click(screen.getByText('Загрузить ещё'))
  expect(await screen.findByText(second.body)).toBeVisible()
  expect(screen.getAllByText(item.body)).toHaveLength(1)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.queryByText('Загрузить ещё')).not.toBeInTheDocument()
})

test('Обновление ленты заменяет устаревшие данные', async () => {
  const comments = [{ ...item, body: 'Исправленный текст' }]
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ ...page, comments })))
  const user = show(<CommentList initial={page} query={query} />)
  await user.click(screen.getByLabelText('Обновить ленту'))
  expect(await screen.findByText('Исправленный текст')).toBeVisible()
  expect(screen.queryByText(item.body)).not.toBeInTheDocument()
})
