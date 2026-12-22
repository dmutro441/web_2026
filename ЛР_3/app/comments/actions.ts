'use server'

import { redirect } from 'next/navigation'
import { currentUser } from '@/auth'
import { ApiError, changeComment, createComment } from '@/lib/api'
import { validId, type Comment } from '@/lib/comments'
import { operationSchema, fieldErrors, type Operation } from '@/lib/validation'

type Result = { comment: Comment } | { body: string } | { errors: Record<string, string> }

export async function saveComment(input: Operation): Promise<Result> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const result = operationSchema.safeParse(input)
  if (!result.success) return { errors: fieldErrors(result.error) }
  const data = result.data

  try {
    if (data.action === 'add') {
      return { comment: await createComment(data.postId, user.id, data.body) }
    }
    if (validId(data.id)) await changeComment(data.id, data.body)
    return { body: data.body }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { errors: data.action === 'add'
        ? { postId: 'Публикация не найдена' } : { form: 'Комментарий не найден' } }
    }
    return { errors: { form: 'Не удалось сохранить изменения. Повторите попытку.' } }
  }
}
