import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import CommentsPage from '@/app/comments/page'
import Details from '@/app/comments/[id]/page'
import NewComment from '@/app/comments/new/page'
import EditComment from '@/app/comments/[id]/edit/page'
import LoginPage from '@/app/login/page'
import { CommentsProvider } from '@/lib/store'
import { originals } from '@/lib/orbita'
import { currentUser, requireUser } from '@/auth'
import { login } from '@/app/login/actions'
import type { Viewer } from '@/lib/comments'

vi.mock('@/auth', () => ({ currentUser: vi.fn(), requireUser: vi.fn() }))
vi.mock('@/app/login/actions', () => ({ login: vi.fn(), logout: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))

const viewer: Viewer = { ...originals[0].user, role: 'user' }
const searchParams = Promise.resolve({ postId: '12' })
const params = Promise.resolve({ id: 'lab1-8' })

function show(page: React.ReactNode, user: Viewer | null = viewer) {
  render(<CommentsProvider viewer={user}>{page}</CommentsProvider>)
  return userEvent.setup()
}

test('В ленте видны имя, роль и общее количество записей', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ comments: [], total: 0 })))
  const user = show(await CommentsPage({ searchParams }), { ...viewer, role: 'admin' })
  expect(screen.getByText('Администратор')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Выйти' })).toBeVisible()
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(screen.getByText('2', { selector: 'sup' })).toBeVisible()
  await user.click(screen.getByLabelText('Нравится: 24'))
  expect(screen.getByLabelText('Нравится: 25')).toHaveAttribute('aria-pressed', 'true')
})

test('Страница записи показывает публикацию и ссылку на обсуждение', async () => {
  show(await Details({ params, searchParams }), null)
  expect(screen.getByText('Почему океан меняет цвет')).toBeVisible()
  expect(screen.getByText('К обсуждению')).toHaveAttribute('href', '/comments?postId=12')
  expect(screen.getByRole('link', { name: 'Войти' })).toBeVisible()
})

test('При создании подставляется номер выбранной публикации', async () => {
  show(await NewComment({ searchParams }))
  expect(requireUser).toHaveBeenCalledWith('/comments/new?postId=12')
  expect(screen.getByLabelText('Номер публикации')).toHaveValue(12)
})

test('Страница редактирования загружает исходный текст', async () => {
  show(await EditComment({ params, searchParams }))
  expect(requireUser).toHaveBeenCalledWith('/comments/lab1-8/edit')
  expect(screen.getByLabelText('Текст комментария')).toHaveValue(originals[0].body)
})

test('Форма входа переключает видимость пароля и сообщает об ошибке', async () => {
  vi.mocked(currentUser).mockResolvedValue(null)
  vi.mocked(login).mockResolvedValue({ form: 'Неверный логин или пароль' })
  const user = show(await LoginPage({ searchParams }), null)
  const password = screen.getByLabelText('Пароль')
  await user.type(screen.getByLabelText('Логин'), 'user')
  await user.type(password, 'ошибка')
  expect(password).toHaveAttribute('type', 'password')
  await user.click(screen.getByLabelText('Показать пароль'))
  expect(password).toHaveAttribute('type', 'text')
  await user.click(screen.getByRole('button', { name: 'Войти' }))
  expect(await screen.findByText('Неверный логин или пароль')).toBeVisible()
})
