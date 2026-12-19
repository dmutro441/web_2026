'use server'

import { ApiError, changeComment, createComment, deleteComment } from '@/lib/api'
import { localId, validId } from '@/lib/comments'

type Operation =
  | { action: 'add', postId: number, userId: number, body: string }
  | { action: 'edit', id: string, body: string }
  | { action: 'delete', id: string }

export async function saveComment(input: Operation) {
  try {
    if (input.action === 'delete' || input.action === 'edit') {
      if (typeof input.id !== 'string' || !(validId(input.id) || localId(input.id))) {
        return { error: 'Неверный номер комментария' }
      }
      if (input.action === 'delete') {
        if (!localId(input.id)) await deleteComment(input.id)
        return { deleted: true }
      }
    }

    const body = typeof input.body === 'string' ? input.body.trim() : ''
    if (!body || body.length > 500) return { error: 'Введите текст от 1 до 500 символов' }
    if (input.action === 'edit') {
      // Новых записей нет в базе DummyJSON, их текст хранится в браузере
      if (localId(input.id)) return { body }
      return { body: (await changeComment(input.id, body)).body }
    }
    if (input.action !== 'add' || ![input.postId, input.userId].every(n => Number.isSafeInteger(n) && n > 0)) {
      return { error: 'Укажите автора и положительный целый номер публикации' }
    }
    return { comment: await createComment(input.postId, input.userId, body) }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { error: input.action === 'add' ? 'Публикация или автор не найдены' : 'Комментарий не найден' }
    }
    return { error: 'Не удалось сохранить изменения. Повторите попытку.' }
  }
}
