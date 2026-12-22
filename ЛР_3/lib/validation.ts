import { z } from 'zod'
import { localId, validId } from './comments'

const body = z.string().trim().min(1, 'Введите текст комментария')
  .max(500, 'Допустимо не более 500 символов')

export const commentId = z.string().refine(id =>
  validId(id) || localId(id) || /^lab1-[1-8]$/.test(id), 'Неверный номер комментария')

export const createSchema = z.strictObject({
  action: z.literal('add'),
  postId: z.int('Укажите целый номер публикации').positive('Номер публикации должен быть больше нуля'),
  body,
})

// При правке нельзя перенести комментарий в другую публикацию
export const editSchema = z.strictObject({ action: z.literal('edit'), id: commentId, body })
export const operationSchema = z.discriminatedUnion('action', [createSchema, editSchema])
export type Operation = z.infer<typeof operationSchema>

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Введите логин').max(64, 'Слишком длинный логин'),
  password: z.string().min(1, 'Введите пароль').max(128, 'Слишком длинный пароль'),
})

export const apiComment = z.object({
  id: z.int().positive(),
  body: z.string(),
  likes: z.int().nonnegative().default(0),
  postId: z.int().positive(),
  user: z.object({ id: z.int().positive(), username: z.string(), fullName: z.string() }),
})
export const apiPage = z.object({ comments: z.array(apiComment), total: z.int().nonnegative() })

export function fieldErrors(error: z.ZodError) {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    fields[key] ??= issue.code === 'unrecognized_keys' ? 'Проверьте поля формы' : issue.message
  }
  return fields
}
