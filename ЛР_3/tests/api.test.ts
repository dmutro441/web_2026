import { expect, test, vi } from 'vitest'
import { GET } from '@/app/api/comments/route'
import { createComment, changeComment, deleteComment, getComment } from '@/lib/api'

const api = 'https://dummyjson.com/comments'
const record = {
  id: 340, postId: 96, likes: 5, body: 'Nice idea!',
  user: { id: 35, username: 'jackw', fullName: 'Jack Ward' },
}
const page = (params = '') => GET(new Request('http://localhost/api/comments' + params))

test('В первой десятке восемь записей ЛР1 и две из API', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({
    total: 340, comments: [record, { ...record, id: 339 }],
  }))
  vi.stubGlobal('fetch', request)
  const result = await (await page()).json()
  expect(request).toHaveBeenCalledWith(api + '?limit=2&skip=0&sortBy=id&order=desc',
    expect.objectContaining({ next: { revalidate: 60 } }))
  expect(result).toMatchObject({ total: 348, nextSkip: 10 })
  expect(result.comments).toHaveLength(10)
  expect(result.comments[8]).toMatchObject({ id: '340', user: { fullName: 'Джек Уорд' }, body: 'Хорошая идея!' })
})

test('Последняя порция учитывает фильтр и отключает подгрузку', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ total: 1, comments: [record] }))
  vi.stubGlobal('fetch', request)
  const result = await (await page('?postId=96&sort=popular&refresh=1')).json()
  expect(result.nextSkip).toBeNull()
  expect(request).toHaveBeenCalledWith(api + '/post/96?limit=10&skip=0&sortBy=likes&order=desc',
    expect.objectContaining({ cache: 'no-store' }))
})

test('Обработчик различает неверный запрос, отсутствие записи и ошибку ответа', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ total: 10 })))
  expect((await page('?skip=-2')).status).toBe(400)
  expect((await page('?postId=9999')).status).toBe(404)
  expect((await page()).status).toBe(502)
})

test('Создание сохраняет авторский текст и выдаёт разные временные ключи', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(() => Promise.resolve(Response.json(record))))
  const a = await createComment(96, 35, record.body)
  const b = await createComment(96, 35, record.body)
  expect(a.id).not.toBe(b.id)
  expect(a.body).toBe(record.body)
  expect((await getComment('340')).body).toBe('Хорошая идея!')
})

test('Правка и удаление обращаются к выбранной записи без кэша', async () => {
  const request = vi.fn().mockImplementation(() => Promise.resolve(Response.json(record)))
  vi.stubGlobal('fetch', request)
  await changeComment('340', 'Уточнение')
  await deleteComment('340')
  expect(request).toHaveBeenCalledWith(api + '/340', expect.objectContaining({
    method: 'PATCH', body: JSON.stringify({ body: 'Уточнение' }), cache: 'no-store',
  }))
  expect(request).toHaveBeenCalledWith(api + '/340', expect.objectContaining({ method: 'DELETE' }))
})
